/* TELLY X — Cloudflare Pages worker (advanced mode).
 * Auth (PBKDF2), sessions w/ expiry, throttled login, validated capped sync with
 * server-stamped revisions + pagination, tombstone compaction, account export/delete,
 * cookieless analytics, real health check. Secrets via Pages env — never in repo.
 */

const json = (o, h = {}, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: Object.assign({ 'Content-Type': 'application/json' }, h) });

/* CORS: strict allowlist (site + preview subdomains + Capacitor localhost shell) */
const corsFor = req => {
  const o = req.headers.get('Origin') || '';
  const ok = o === new URL(req.url).origin ||
             o === 'https://localhost' || o === 'http://localhost';
  return ok ? {
    'Access-Control-Allow-Origin': o,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'content-type,authorization,x-admin-key',
    'Vary': 'Origin',
  } : {};
};
const NOSTORE = { 'Cache-Control': 'no-store' };

const S = v => ({ type: 'text', value: String(v) });
const I = v => ({ type: 'integer', value: String(Math.trunc(Number(v) || 0)) });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const hexBytes = h => new Uint8Array((h.match(/../g) || []).map(b => parseInt(b, 16)));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const PBKDF2_ITER = 100000; /* workerd caps PBKDF2 at 100k iterations */
const SESSION_DAYS = 30;
const MAX_BODY = 300000, MAX_CHANGES = 200, MAX_TASK_JSON = 20000, MAX_META_JSON = 120000;
const TOMBSTONE_DAYS = 90;
const CODE_TTL = 15 * 60000, CODE_MAX_ATTEMPTS = 5, CODE_RESEND_GAP = 60000, CODE_HOURLY_LIMIT = 5;

async function pipeline(env, steps) {
  // Normalize base URL (accept both libsql:// and https://)
  let base = String(env.TURSO_URL || env.DB_HOST || '');
  if (!base) throw new Error('TURSO_URL not configured');
  base = base.replace(/\/+$/, '').replace(/^libsql:/, 'https:');
  if (base.includes('/v2/pipeline')) base = base.replace(/\/v2\/pipeline.*$/, '');
  const token = env.TURSO_TOKEN || env.TURSO_AUTH_TOKEN || env.DB_TOKEN;
  const res = await fetch(base + '/v2/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: steps.map(s => ({ type: 'execute', stmt: s.stmt })) }),
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!res.ok) throw new Error('turso http ' + res.status);
  const j = await res.json();
  const out = [];
  for (const r of (j.results || [])) {
    if (r.type === 'error') throw new Error('turso: ' + (r.error ? r.error.message : 'pipeline error'));
    if (r.type === 'ok' && r.response && r.response.type === 'execute') {
      out.push(r.response.result.rows);
    } else {
      out.push([]);
    }
  }
  return out;
}

let _schemaReady = null;
async function ensureSchema(env) {
  if (_schemaReady) return;
  if (_schemaReady === false) {
    // Already trying — small spin-wait
    await new Promise(r => setTimeout(r, 200));
    if (!_schemaReady) return;
  }
  _schemaReady = false;
  try {
    await pipeline(env, [{ stmt: { sql: 'CREATE TABLE IF NOT EXISTS schema_migrations(version TEXT PRIMARY KEY, applied_at INTEGER)', args: [] } }]);
    const sr = await pipeline(env, [{ stmt: { sql: 'SELECT version FROM schema_migrations', args: [] } }]);
    const done = new Set((sr[0]||[]).map(r => String(r[0])));
    const names = ['0001_init.sql', '0002_analytics.sql', '0003_security.sql', '0004_email.sql', '0005_login_fix.sql', '0005_login_fix.sql'];
    for (const n of names) {
      if (done.has(n)) continue;
      try {
        const res = await env.ASSETS.fetch(new Request('https://assets.local/migrations/' + n));
        if (!res.ok) continue;
        const sql = await res.text();
        for (const st of sql.split(/;\s*\n/).map(x => x.trim()).filter(Boolean)) {
          await pipeline(env, [{ stmt: { sql: st, args: [] } }]);
        }
        await pipeline(env, [{ stmt: { sql: 'INSERT INTO schema_migrations(version, applied_at) VALUES(?,?)', args: [S(n), I(Date.now())] } }]);
      } catch (e) { console.error('TELLY-X migration failed', n, e); break; }
    }
    _schemaReady = true;
  } catch (e) {
    _schemaReady = null;
    console.error('TELLY-X schema init failed', e);
  }
}
const cellVal = c => (c && c.value !== undefined ? c.value : null);
const rowsOf = step => ((Array.isArray(step)?step:step.rows)||[]).map(row => row.map(cellVal));
const tokenOf = req => {
  const a = req.headers.get('Authorization') || '';
  return a.startsWith('Bearer ') ? a.slice(7).trim() : '';
};
const ipOf = req => req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown';
const readJson = async (req) => {
  const t = await req.text();
  if (t.length > MAX_BODY) throw new Error('payload too large');
  try { return JSON.parse(t || '{}'); } catch { return {}; }
};

/* ---------- password KDF: PBKDF2-SHA256, format p2$<iter>$<saltHex>$<hashHex> ---------- */
async function pbkdf2Hex(pass, saltHex, iter) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexBytes(saltHex), iterations: iter, hash: 'SHA-256' }, key, 256);
  return hex(bits);
}
const hashNew = async pass => {
  const salt = rand(16);
  return { salt, pass_hash: `p2$${PBKDF2_ITER}$${salt}$${await pbkdf2Hex(pass, salt, PBKDF2_ITER)}` };
};
async function verifyPass(pass, row) {
  const stored = row.pass_hash || '';
  if (stored.startsWith('p2$')) {
    const [, it, salt, h] = stored.split('$');
    return (await pbkdf2Hex(pass, salt, Math.min(Number(it) || PBKDF2_ITER, 100000))) === h ? { ok: true, legacy: false } : { ok: false };
  }
  /* legacy single-sha256(salt:pass) — verified once, then rehashed by caller */
  return (await sha256(row.salt + ':' + pass)) === stored ? { ok: true, legacy: true } : { ok: false };
}

/* ---------- email codes: password reset + email verification ---------- */
const genCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
const emailCfg = env => ({
  resendKey: String(env.RESEND_API_KEY || ''),
  brevoKey: String(env.BREVO_API_KEY || ''),
  from: String(env.EMAIL_FROM || ''),
  debug: String(env.EMAIL_DEBUG || '') === '1',
});
const emailHtml = (name, code, line) => `<!doctype html><html><body style="margin:0;background:#08080a">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px;font-family:system-ui,Segoe UI,Roboto,sans-serif">
<table width="420" cellpadding="0" cellspacing="0" style="background:#111114;border:1px solid rgba(255,255,255,.10);border-radius:18px;overflow:hidden">
<tr><td style="padding:26px 28px 6px;color:#ffffff;font-size:18px;font-weight:700">TELLY <span style="color:#4ade80">X</span></td></tr>
<tr><td style="padding:4px 28px;color:#9b9ba3;font-size:14px">Hi ${name} &mdash; ${line}</td></tr>
<tr><td style="padding:18px 28px"><div style="border:1px dashed rgba(74,222,128,.55);border-radius:12px;padding:16px;text-align:center;color:#4ade80;font-size:30px;font-weight:800;letter-spacing:10px">${code}</div></td></tr>
<tr><td style="padding:0 28px 6px;color:#9b9ba3;font-size:12px">Expires in 15 minutes. If you didn't request this, ignore this email.</td></tr>
<tr><td style="padding:14px 28px 22px;color:#55555c;font-size:11px">TELLY X &middot; example.invalid</td></tr>
</table></td></tr></table></body></html>`;
async function sendMail(cfg, to, subject, html) {
  try {
    if (cfg.resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + cfg.resendKey, 'content-type': 'application/json' },
        body: JSON.stringify({ from: 'TELLY X <' + (cfg.from || 'onboarding@resend.dev') + '>', to: [to], subject, html }),
      });
      return res.ok ? { ok: true } : { ok: false, err: 'resend ' + res.status };
    }
    if (cfg.brevoKey) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': cfg.brevoKey, 'content-type': 'application/json' },
        body: JSON.stringify({
          sender: { name: 'TELLY X', email: cfg.from || 'contact@example.invalid' },
          to: [{ email: to }], subject, htmlContent: html,
        }),
      });
      return res.ok ? { ok: true } : { ok: false, err: 'brevo ' + res.status };
    }
    return { ok: false, err: 'not_configured' };
  } catch { return { ok: false, err: 'network' }; }
}
async function issueCode(env, uid, email, kind, cfg) {
  const now = Date.now();
  const sr = await pipeline(env, [{ stmt: { sql: 'SELECT COUNT(*), MAX(created_at) FROM email_codes WHERE email=? AND kind=? AND created_at>?', args: [S(email), S(kind), I(now - 3600000)] } }]);
  const rc = rowsOf(sr[0])[0] || [0, null];
  if (Number(rc[0]) >= CODE_HOURLY_LIMIT) return { status: 429, error: 'Too many requests \u2014 try again later' };
  if (rc[1] && now - Number(rc[1]) < CODE_RESEND_GAP) return { status: 429, error: 'Please wait a minute before requesting another code' };
  const code = genCode();
  await pipeline(env, [
    { stmt: { sql: 'DELETE FROM email_codes WHERE email=? AND kind=? AND used_at IS NULL', args: [S(email), S(kind)] } },
    { stmt: { sql: 'INSERT INTO email_codes(code_hash,uid,kind,email,expires_at,attempts,created_at) VALUES(?,?,?,?,?,0,?)', args: [S(await sha256(email + ':' + code)), S(uid || ''), S(kind), S(email), I(now + CODE_TTL), I(now)] } },
  ]);
  return { status: 200, code };
}
async function consumeCode(env, email, kind, code) {
  if (!/^\d{6}$/.test(String(code || ''))) return { ok: false, error: 'Enter the 6-digit code from your email' };
  const sr = await pipeline(env, [{ stmt: { sql: 'SELECT code_hash,uid,expires_at,attempts FROM email_codes WHERE email=? AND kind=? AND used_at IS NULL ORDER BY created_at DESC LIMIT 1', args: [S(email), S(kind)] } }]);
  const r = rowsOf(sr[0])[0];
  if (!r) return { ok: false, error: 'Invalid or expired code \u2014 request a new one' };
  if (Number(r[3]) >= CODE_MAX_ATTEMPTS || Number(r[2]) < Date.now()) {
    await pipeline(env, [{ stmt: { sql: 'DELETE FROM email_codes WHERE email=? AND kind=? AND used_at IS NULL', args: [S(email), S(kind)] } }]);
    return { ok: false, error: 'Code expired \u2014 request a new one' };
  }
  if (r[0] !== await sha256(email + ':' + code)) {
    await pipeline(env, [{ stmt: { sql: 'UPDATE email_codes SET attempts=attempts+1 WHERE code_hash=?', args: [S(r[0])] } }]);
    return { ok: false, error: 'Wrong code \u2014 check your email' };
  }
  await pipeline(env, [{ stmt: { sql: 'UPDATE email_codes SET used_at=? WHERE code_hash=?', args: [I(Date.now()), S(r[0])] } }]);
  return { ok: true, uid: r[1] };
}

/* ---------- login throttle (per email+ip, 5-min window) ---------- */
async function throttled(env, ip, email) {
  const sr = await pipeline(env, [{ stmt: {
    sql: 'SELECT COUNT(*) FROM login_attempts WHERE ts>? AND ok=0 AND (ip=? OR email=?)',
    args: [I(Date.now() - 5 * 60000), S(ip), S(email)] } }]);
  return Number(rowsOf(sr[0])[0][0]) >= 8;
}
const recordAttempt = (steps, ip, email, ok) => {
  steps.push({ stmt: { sql: 'INSERT INTO login_attempts(ip,email,ok,ts) VALUES(?,?,?,?)', args: [S(ip), S(email), I(ok ? 1 : 0), I(Date.now())] } });
  steps.push({ stmt: { sql: 'DELETE FROM login_attempts WHERE ts<?', args: [I(Date.now() - 2 * 864e5)] } });
};

async function authUser(env, req) {
  const token = tokenOf(req);
  if (!token) return null;
  const now = Date.now();
  const sr = await pipeline(env, [
    { stmt: { sql: 'SELECT u.id,u.name,u.email,u.email_verified,s.last_seen FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND (s.expires_at IS NULL OR s.expires_at>?)', args: [S(token), I(now)] } },
  ]);
  const r = rowsOf(sr[0])[0];
  if (!r) return null;
  if (!r[4] || now - Number(r[4]) > 864e5) { /* rolling refresh, at most daily */
    await pipeline(env, [{ stmt: { sql: 'UPDATE sessions SET last_seen=?, expires_at=? WHERE token=?', args: [I(now), I(now + SESSION_DAYS * 864e5), S(token)] } }]);
  }
  return { id: r[0], name: r[1], email: r[2], emailVerified: Number(r[3]) === 1 };
}

async function register(env, body) {
  const name = String(body.name || '').trim().slice(0, 40);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 120);
  const password = String(body.password || '');
  const terms = Number(body.termsVersion || 0);
  if (!name) return { status: 400, body: { error: 'Please enter your name' } };
  if (!EMAIL_RE.test(email)) return { status: 400, body: { error: 'Please enter a valid email' } };
  if (password.length < 8) return { status: 400, body: { error: 'Password must be at least 8 characters' } };
  if (password.length > 200) return { status: 400, body: { error: 'Password too long' } };
  const sr = await pipeline(env, [{ stmt: { sql: 'SELECT id FROM users WHERE email=?', args: [S(email)] } }]);
  if (rowsOf(sr[0]).length) return { status: 409, body: { error: 'Email already registered — try Log In' } };
  const id = 'u_' + rand(8);
  const { salt, pass_hash } = await hashNew(password);
  const token = rand(32);
  const now = Date.now();
  await pipeline(env, [
    { stmt: { sql: 'INSERT INTO users(id,email,name,salt,pass_hash,created_at,terms_version,terms_at) VALUES(?,?,?,?,?,?,?,?)', args: [S(id), S(email), S(name), S(salt), S(pass_hash), I(now), I(terms), I(terms ? now : 0)] } },
    { stmt: { sql: 'INSERT INTO sessions(token,user_id,created_at,last_seen,expires_at) VALUES(?,?,?,?,?)', args: [S(token), S(id), I(now), I(now), I(now + SESSION_DAYS * 864e5)] } },
  ]);
  const cfg = emailCfg(env);
  const emailOn = !!(cfg.debug || cfg.resendKey || cfg.brevoKey);
  const extra = {};
  if (emailOn) {
    const issued = await issueCode(env, id, email, 'verify', cfg).catch(() => null);
    if (issued && issued.status === 200) {
      if (cfg.debug) extra.debugVerifyCode = issued.code;
      await sendMail(cfg, email, 'Verify your TELLY X email', emailHtml(name, issued.code, 'use this code to verify your email:'));
    }
  }
  return { status: 200, body: { token, user: { id, name, email, emailVerified: false }, emailEnabled: emailOn, ...extra } };
}

async function login(env, req, body) {
  const ip = ipOf(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (await throttled(env, ip, email)) return { status: 429, body: { error: 'Too many attempts — wait a few minutes' } };
  const sr = await pipeline(env, [
    { stmt: { sql: 'SELECT id,name,email,salt,pass_hash,email_verified FROM users WHERE email=?', args: [S(email)] } },
  ]);
  const r = rowsOf(sr[0])[0];
  if (!r) {
    await pipeline(env, [{ stmt: { sql: 'INSERT INTO login_attempts(ip,email,ok,ts) VALUES(?,?,0,?)', args: [S(ip), S(email), I(Date.now())] } }]);
    return { status: 401, body: { error: 'Wrong email or password' } };
  }
  const v = await verifyPass(password, { salt: r[3], pass_hash: r[4] });
  if (!v.ok) {
    await pipeline(env, [{ stmt: { sql: 'INSERT INTO login_attempts(ip,email,ok,ts) VALUES(?,?,0,?)', args: [S(ip), S(email), I(Date.now())] } }]);
    return { status: 401, body: { error: 'Wrong email or password' } };
  }
  const token = rand(32);
  const now = Date.now();
  const steps = [
    { stmt: { sql: 'INSERT INTO sessions(token,user_id,created_at,last_seen,expires_at) VALUES(?,?,?,?,?)', args: [S(token), S(r[0]), I(now), I(now), I(now + SESSION_DAYS * 864e5)] } },
    { stmt: { sql: 'INSERT INTO login_attempts(ip,email,ok,ts) VALUES(?,?,1,?)', args: [S(ip), S(email), I(now)] } },
  ];
  if (v.legacy) { /* lazy upgrade to PBKDF2 */
    const { salt, pass_hash } = await hashNew(password);
    steps.push({ stmt: { sql: 'UPDATE users SET salt=?, pass_hash=? WHERE id=?', args: [S(salt), S(pass_hash), S(r[0])] } });
  }
  await pipeline(env, steps);
  return { status: 200, body: { token, user: { id: r[0], name: r[1], email: r[2], emailVerified: Number(r[5]) === 1 } } };
}

async function sync(env, req, body, uid) {
  const changes = Array.isArray(body.changes) ? body.changes : [];
  if (changes.length > MAX_CHANGES) return { error: 'too many changes per request' };
  const srvNow = Date.now();
  const steps = [];
  let i = 0;
  for (const c of changes) {
    const id = String(c.id || '');
    const js = String(c.json || '');
    if (!ID_RE.test(id) || js.length > MAX_TASK_JSON) continue; /* reject malformed/malicious rows */
    steps.push({
      stmt: {
        sql: `INSERT INTO tasks(id,uid,json,updated_at,deleted) VALUES(?,?,?,?,?)
              ON CONFLICT(id,uid) DO UPDATE SET json=excluded.json, updated_at=excluded.updated_at, deleted=excluded.deleted`,
        args: [S(id), S(uid), S(js), I(srvNow + i), I(c.deleted ? 1 : 0)],
      },
    });
    i++;
  }
  if (body.profile) {
    const pj = String(body.profile.json || '');
    if (pj.length <= MAX_META_JSON) {
      steps.push({
        stmt: {
          sql: `INSERT INTO meta(uid,json,updated_at) VALUES(?,?,?)
                ON CONFLICT(uid) DO UPDATE SET json=excluded.json, updated_at=excluded.updated_at`,
          args: [S(uid), S(pj), I(srvNow + i)],
        },
      });
    }
  }
  /* tombstone compaction: purge deletes older than retention */
  steps.push({ stmt: { sql: 'DELETE FROM tasks WHERE uid=? AND deleted=1 AND updated_at<?', args: [S(uid), I(srvNow - TOMBSTONE_DAYS * 864e5)] } });

  /* paginated pull: cursor (updated_at,id), 500/page */
  const cur = body.cursor || null;
  steps.push(cur
    ? { stmt: { sql: 'SELECT id,json,updated_at,deleted FROM tasks WHERE uid=? AND (updated_at>? OR (updated_at=? AND id>?)) ORDER BY updated_at,id LIMIT 500', args: [S(uid), I(cur.ts), I(cur.ts), S(cur.id)] } }
    : { stmt: { sql: 'SELECT id,json,updated_at,deleted FROM tasks WHERE uid=? AND updated_at>? ORDER BY updated_at,id LIMIT 500', args: [S(uid), I(Number(body.since || 0))] } });
  steps.push({ stmt: { sql: 'SELECT json,updated_at FROM meta WHERE uid=?', args: [S(uid)] } });

  const sr = await pipeline(env, steps);
  const taskRows = rowsOf(sr[sr.length - 2]).map(r => ({ id: r[0], json: r[1], updated_at: Number(r[2]), deleted: Number(r[3]) === 1 }));
  const profRows = rowsOf(sr[sr.length - 1]);
  const out = {
    rows: taskRows,
    profile: profRows.length ? { json: profRows[0][0], updated_at: Number(profRows[0][1]) } : null,
    serverTime: srvNow,
  };
  if (taskRows.length === 500) out.cursor = { ts: taskRows[499].updated_at, id: taskRows[499].id };
  return out;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const CORS = corsFor(req);
    // Schema migrations are applied via /api/admin/migrate endpoint (uses existing tables if present)
    // Not auto-running here because migrations are fetched via ASSETS which can block during cold start
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const J = (o, status = 200) => json(o, Object.assign({}, CORS, NOSTORE), status);

    if (url.pathname === '/api/health') {
      let db = false, ms = 0, dbErr = null;
      if (env.TURSO_URL) {
        const t0 = Date.now();
        try { await pipeline(env, [{ stmt: { sql: 'SELECT 1', args: [] } }]); db = true; } catch (e) { dbErr = String(e.message||e).slice(0,120); db = false; }
        ms = Date.now() - t0;
      }
      return json({ ok: true, service: 'telly-x', db, dbMs: ms, dbErr, emailEnabled: !!(env.RESEND_API_KEY || env.BREVO_API_KEY || String(env.EMAIL_DEBUG || '') === '1') }, Object.assign({}, CORS, { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }));
    }

    try {
      if (url.pathname === '/api/analytics' && req.method === 'POST') {
        const b = await readJson(req);
        const e = String(b.e || '').slice(0, 40);
        if (!e) return J({ ok: false }, 400);
        const s = String(b.s || '').slice(0, 24), x = String(b.x || '').slice(0, 60);
        const p = String(b.p || '').slice(0, 120), ref = String(b.ref || '').slice(0, 200);
        const ua = (req.headers.get('user-agent') || '').slice(0, 200);
        try {
          await pipeline(env, [{ stmt: { sql: 'INSERT INTO analytics(ts,e,s,x,p,ref,ua) VALUES(?,?,?,?,?,?,?)', args: [I(Date.now()), S(e), S(s), S(x), S(p), S(ref), S(ua)] } }]);
        } catch (err) { /* analytics must never break the app */ }
        return J({ ok: true });
      }
      if (url.pathname === '/api/analytics/summary') {
        const key = req.headers.get('x-admin-key') || '';
        if (!env.ANALYTICS_KEY || key !== env.ANALYTICS_KEY) return J({ error: 'forbidden' }, 403);
        const days = Math.min(Number(url.searchParams.get('days') || 7) || 7, 90);
        const cut = I(Date.now() - days * 864e5);
        const sr = await pipeline(env, [
          { stmt: { sql: 'SELECT e, COUNT(*) FROM analytics WHERE ts>? GROUP BY e ORDER BY 2 DESC LIMIT 30', args: [cut] } },
          { stmt: { sql: 'SELECT COUNT(DISTINCT s), COUNT(*) FROM analytics WHERE ts>?', args: [cut] } },
        ]);
        const agg = rowsOf(sr[1])[0] || [0, 0];
        return J({ days, sessions: Number(agg[0]), events: Number(agg[1]), byEvent: rowsOf(sr[0]).map(r => [r[0], Number(r[1])]) });
      }
      if (url.pathname === '/api/auth/register' && req.method === 'POST') {
        const r = await register(env, await readJson(req));
        return J(r.body, r.status);
      }
      if (url.pathname === '/api/auth/login' && req.method === 'POST') {
        const r = await login(env, req, await readJson(req));
        return J(r.body, r.status);
      }
      if (url.pathname === '/api/auth/me') {
        const u = await authUser(env, req);
        return u ? J({ user: u }) : J({ error: 'unauthorized' }, 401);
      }
      if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
        const t = tokenOf(req);
        if (t) await pipeline(env, [{ stmt: { sql: 'DELETE FROM sessions WHERE token=?', args: [S(t)] } }]);
        return J({ ok: true });
      }
      if (url.pathname === '/api/auth/logout-all' && req.method === 'POST') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        await pipeline(env, [{ stmt: { sql: 'DELETE FROM sessions WHERE user_id=?', args: [S(u.id)] } }]);
        return J({ ok: true });
      }
      if (url.pathname === '/api/admin/migrate' && req.method === 'POST') {
        if (!env.ANALYTICS_KEY || req.headers.get('x-admin-key') !== String(env.ANALYTICS_KEY)) return J({ error: 'forbidden' }, 403);
        const names = ['0001_init.sql', '0002_analytics.sql', '0003_security.sql', '0004_email.sql', '0005_login_fix.sql'];
        await pipeline(env, [{ stmt: { sql: 'CREATE TABLE IF NOT EXISTS schema_migrations(version TEXT PRIMARY KEY, applied_at INTEGER)', args: [] } }]);
        const sr = await pipeline(env, [{ stmt: { sql: 'SELECT version FROM schema_migrations', args: [] } }]);
        const done = new Set(rowsOf(sr[0]).map(r => String(r[0])));
        const applied = [], skipped = []; let failed = null;
        for (const n of names) {
          if (done.has(n)) { skipped.push(n); continue; }
          try {
            const res = await env.ASSETS.fetch(new Request('https://assets.local/migrations/' + n));
            if (!res.ok) throw new Error('asset http ' + res.status);
            const sql = await res.text();
            for (const st of sql.split(/;\s*\n/).map(x => x.trim()).filter(Boolean)) {
              await pipeline(env, [{ stmt: { sql: st, args: [] } }]);
            }
            await pipeline(env, [{ stmt: { sql: 'INSERT INTO schema_migrations(version, applied_at) VALUES(?,?)', args: [S(n), I(Date.now())] } }]);
            applied.push(n);
          } catch (e) { failed = n + ': ' + String((e && e.message) || e); break; }
        }
        return J({ applied, skipped, failed });
      }
      if (url.pathname === '/api/auth/forgot-password' && req.method === 'POST') {
        const b = await readJson(req);
        const email = String(b.email || '').trim().toLowerCase();
        if (!EMAIL_RE.test(email)) return J({ error: 'Please enter a valid email' }, 400);
        const cfg = emailCfg(env);
        if (!cfg.debug && !cfg.resendKey && !cfg.brevoKey) return J({ error: 'Password reset by email isn\'t available yet', emailEnabled: false }, 501);
        const sr = await pipeline(env, [{ stmt: { sql: 'SELECT id,name FROM users WHERE email=?', args: [S(email)] } }]);
        const u = rowsOf(sr[0])[0];
        const issued = await issueCode(env, u ? u[0] : '', email, 'reset', cfg);
        if (issued.status !== 200) return J({ error: issued.error }, issued.status);
        if (u) await sendMail(cfg, email, 'Reset your TELLY X password', emailHtml(u[1], issued.code, 'use this code to reset your password:'));
        return J(u && cfg.debug ? { ok: true, debugCode: issued.code } : { ok: true });
      }
      if (url.pathname === '/api/auth/reset-password' && req.method === 'POST') {
        const b = await readJson(req);
        const email = String(b.email || '').trim().toLowerCase();
        const code = String(b.code || '').trim();
        const password = String(b.newPassword || '');
        if (!EMAIL_RE.test(email)) return J({ error: 'Please enter a valid email' }, 400);
        if (password.length < 8 || password.length > 200) return J({ error: 'Password must be 8\u2013200 characters' }, 400);
        const c = await consumeCode(env, email, 'reset', code);
        if (!c.ok) return J({ error: c.error }, 400);
        const { salt, pass_hash } = await hashNew(password);
        await pipeline(env, [
          { stmt: { sql: 'UPDATE users SET salt=?, pass_hash=?, email_verified=1 WHERE email=?', args: [S(salt), S(pass_hash), S(email)] } },
          { stmt: { sql: 'DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE email=?)', args: [S(email)] } },
        ]);
        return J({ ok: true });
      }
      if (url.pathname === '/api/auth/verify-email' && req.method === 'POST') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        const b = await readJson(req);
        const c = await consumeCode(env, u.email, 'verify', String(b.code || '').trim());
        if (!c.ok) return J({ error: c.error }, 400);
        await pipeline(env, [{ stmt: { sql: 'UPDATE users SET email_verified=1 WHERE id=?', args: [S(u.id)] } }]);
        return J({ ok: true, verified: true });
      }
      if (url.pathname === '/api/auth/resend-verification' && req.method === 'POST') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        if (u.emailVerified) return J({ ok: true, alreadyVerified: true });
        const cfg = emailCfg(env);
        if (!cfg.debug && !cfg.resendKey && !cfg.brevoKey) return J({ error: 'Email verification isn\'t available yet', emailEnabled: false }, 501);
        const issued = await issueCode(env, u.id, u.email, 'verify', cfg);
        if (issued.status !== 200) return J({ error: issued.error }, issued.status);
        await sendMail(cfg, u.email, 'Verify your TELLY X email', emailHtml(u.name, issued.code, 'use this code to verify your email:'));
        return J(cfg.debug ? { ok: true, debugCode: issued.code } : { ok: true });
      }
      if (url.pathname === '/api/account/export') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        const sr = await pipeline(env, [
          { stmt: { sql: 'SELECT id,json,updated_at,deleted FROM tasks WHERE uid=?', args: [S(u.id)] } },
          { stmt: { sql: 'SELECT json,updated_at FROM meta WHERE uid=?', args: [S(u.id)] } },
        ]);
        return J({
          exportedAt: new Date().toISOString(), user: u,
          tasks: rowsOf(sr[0]).map(r => ({ id: r[0], json: r[1], updated_at: Number(r[2]), deleted: Number(r[3]) === 1 })),
          profile: rowsOf(sr[1])[0] ? { json: rowsOf(sr[1])[0][0], updated_at: Number(rowsOf(sr[1])[0][1]) } : null,
        });
      }
      if (url.pathname === '/api/account/delete' && req.method === 'POST') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        const b = await readJson(req);
        const sr = await pipeline(env, [{ stmt: { sql: 'SELECT salt,pass_hash FROM users WHERE id=?', args: [S(u.id)] } }]);
        const r = rowsOf(sr[0])[0];
        if (!r || !(await verifyPass(String(b.password || ''), { salt: r[0], pass_hash: r[1] })).ok) return J({ error: 'Wrong password' }, 403);
        await pipeline(env, [
          { stmt: { sql: 'DELETE FROM tasks WHERE uid=?', args: [S(u.id)] } },
          { stmt: { sql: 'DELETE FROM meta WHERE uid=?', args: [S(u.id)] } },
          { stmt: { sql: 'DELETE FROM sessions WHERE user_id=?', args: [S(u.id)] } },
          { stmt: { sql: 'DELETE FROM users WHERE id=?', args: [S(u.id)] } },
        ]);
        return J({ ok: true });
      }
      if (url.pathname === '/api/sync' && req.method === 'POST') {
        const u = await authUser(env, req);
        if (!u) return J({ error: 'unauthorized' }, 401);
        return J(await sync(env, req, await readJson(req), u.id));
      }
      if (url.pathname.startsWith('/api/')) return J({ error: 'not found' }, 404);
    } catch (e) {
      return J({ error: 'Server error' }, 500); /* never leak internals */
    }

    // Static files: Pages ASSETS serves clean URLs natively; misses get branded 404.
    let res = await env.ASSETS.fetch(new Request(new URL(url.pathname + url.search, url.origin), req));
    if (res.status === 404) {
      const nf = await env.ASSETS.fetch(new Request(new URL('/404', url.origin), req));
      const hdrs = new Headers(nf.headers);
      hdrs.set('Cache-Control', 'no-cache');
      return new Response(nf.body, { status: 404, headers: hdrs });
    }
    return res;
  },
};
