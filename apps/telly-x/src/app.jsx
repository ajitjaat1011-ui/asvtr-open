import React, { useEffect, useSyncExternalStore, useState } from 'react';
import './glass.css';

/* ================= helpers (verbatim logic) ================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromISO = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const addD = (s, n) => { const d = fromISO(s); d.setDate(d.getDate() + n); return iso(d); };
const TODAY = () => iso(new Date());
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fD = s => { const d = fromISO(s); return d.getDate() + ' ' + MON[d.getMonth()]; };
const fDw = s => { const d = fromISO(s); return DW[d.getDay()]; };
const daysIncl = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 864e5) + 1;
const uid = () => Math.random().toString(36).slice(2, 9);

/* ================= state + render tick ================= */
const LEGACY = 'tellx-v1';
const SYNCKEY = 'tellx-sync-code', SYNCTIME = 'tellx-sync-time';
function currentCode() { let c = localStorage.getItem(SYNCKEY); if (!c) { c = 'tellx-' + Math.random().toString(36).slice(2, 8); localStorage.setItem(SYNCKEY, c); } return c; }
function wsKey() { return 'tellx-state:' + currentCode(); }
function upKey() { return 'tellx-up:' + currentCode(); }
function consentKey() { return 'tellx-consent:' + currentCode(); }
function hashState(s) { const str = JSON.stringify(s) || ''; let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(16).padStart(8, '0'); }
function dirtyNow() { return hashState(S) !== (localStorage.getItem(upKey()) || ''); }
function wsIsEmpty() { return !!S && Array.isArray(S.tasks) && Array.isArray(S.schedules) && S.tasks.length === 0 && S.schedules.length === 0; }
function isFreshWs() { return localStorage.getItem('tellx-fresh:' + currentCode()) === '1' || wsIsEmpty(); }
let tabCoord = null;
let S = null;
let TICK = 0;
const listeners = new Set();
const emit = () => { TICK++; listeners.forEach(f => f()); };
const sub = cb => { listeners.add(cb); return () => listeners.delete(cb); };
const useVer = () => useSyncExternalStore(sub, () => TICK);
function seed() {
  const t = TODAY();
  return {
    theme: 'light',
    tasks: [
      { id: 'money', name: 'Money', unit: '₹', icon: 'i-rupee', steps: [10, 20, 50] },
      { id: 'study', name: 'Study', unit: 'pages', icon: 'i-book', steps: [5, 10] },
      { id: 'water', name: 'Water', unit: 'glasses', icon: 'i-drop', steps: [1, 2] },
      { id: 'workout', name: 'Workout', unit: 'min', icon: 'i-dumb', steps: [10, 15] }
    ],
    schedules: [
      { id: uid(), taskId: 'money', start: t, end: addD(t, 22), perDay: 157, rebalance: true, rev: 1, overrides: {}, days: { [t]: { st: 'part', events: { seed: 120 }, note: 'Market day — saved from veg budget', ts: new Date().toISOString() } } },
      { id: uid(), taskId: 'study', start: t, end: null, perDay: 20, rebalance: false, rev: 1, overrides: {}, days: { [t]: { st: 'done', events: { seed: 20 }, note: '', ts: new Date().toISOString(), doneAt: new Date().toISOString() } } },
      { id: uid(), taskId: 'water', start: t, end: null, perDay: 8, rebalance: false, rev: 1, overrides: {}, days: { [t]: { st: 'part', events: { seed: 6 }, note: '', ts: new Date().toISOString() } } }
    ]
  };
}
function emptyState() { return { theme: 'light', tasks: [], schedules: [] }; }
function load() {
  let raw = localStorage.getItem(wsKey());
  if (raw === null) { const leg = localStorage.getItem(LEGACY); if (leg !== null) { raw = leg; localStorage.setItem(wsKey(), leg); localStorage.removeItem(LEGACY); } }
  try { S = raw ? JSON.parse(raw) : emptyState(); } catch (e) { S = emptyState(); }
  if (!S.tasks) S = emptyState();
  if (raw === null) { localStorage.setItem('tellx-fresh:' + currentCode(), '1'); localStorage.setItem(wsKey(), JSON.stringify(S)); } else localStorage.removeItem('tellx-fresh:' + currentCode());
  S.tasks.forEach(t => { if (!t.unit) t.unit = 'units'; if (!Array.isArray(t.steps) || !t.steps.length) t.steps = (t.unit === '₹') ? [10, 20, 50] : [1, 2, 5]; if (!t.icon) t.icon = 'i-spark'; });
  S.schedules.forEach(sc => { if (sc && sc.taskId && !sc.tombstone && !S.tasks.some(t => t.id === sc.taskId)) S.tasks.push({ id: sc.taskId, name: 'Task', unit: 'units', icon: 'i-spark', steps: [1, 2, 5] }); });
  S.schedules.forEach(sc => {
    sc.rev = sc.rev || 1; sc.days = sc.days || {};
    for (const d in sc.days) {
      const dy = sc.days[d];
      if (dy.events === undefined) { dy.events = (dy.amt > 0) ? { mig: dy.amt } : {}; delete dy.amt; }
      if (dy.st === 'done' && !dy.doneAt) dy.doneAt = dy.ts || new Date().toISOString();
    }
  });
}
let _cloudSaveTimer = null;
function scheduleCloudPush() {
  if (!location.origin.startsWith('http')) return;
  if (isAcctWs() && !getToken()) return; // need sign-in for account workspaces
  clearTimeout(_cloudSaveTimer);
  _cloudSaveTimer = setTimeout(() => {
    const code = currentCode();
    const payload = JSON.stringify(purgeTombstonesApp(S));
    setSync('syncing');
    fetch('/api/state', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, authHdr()),
      body: JSON.stringify({ id: code, data: payload }),
    }).then(r => r.json()).then(j => {
      if (j.ok) { localStorage.setItem(SYNCTIME, j.updatedAt); localStorage.setItem(upKey(), hashState(S)); setSync('synced'); }
      else setSync('fail');
    }).catch(() => setSync('fail'));
  }, 800);
}
function save() {
  S._v = (S._v || 0) + 1;
  localStorage.setItem(wsKey(), JSON.stringify(S));
  localStorage.removeItem('tellx-fresh:' + currentCode());
  if (tabCoord) tabCoord.announce(S._v);
  emit();
  // Auto-save to Turso after every change — no manual sync button needed.
  scheduleCloudPush();
}
function withLock(name, fn) { if (navigator.locks && navigator.locks.request) return navigator.locks.request(name, () => fn()); return fn(); }
const task = id => S.tasks.find(t => t.id === id);
const sch = id => S.schedules.find(s => s.id === id);
const targetFor = (sc, d) => sc.overrides[d] ?? sc.perDay;
function inRange(sc, d) { return d >= sc.start && (!sc.end || d <= sc.end); }
function getDay(sc, d) { if (!sc.days[d]) sc.days[d] = { st: 'pend', events: {}, note: '', ts: null }; return sc.days[d]; }
function val(t, v) { const u = (t && t.unit) ? t.unit : 'units'; if (u === '₹') return '₹' + Number(v).toLocaleString('en-IN'); return v + ' ' + u; }
function achieved(sc, d) { const dy = sc.days[d]; if (!dy) return 0; if (dy.st === 'miss' || dy.st === 'skip') return 0; return Engines.countOf(dy); }
function autoStatus(sc, d) {
  const dy = sc.days[d]; if (!dy) return false; const tg = targetFor(sc, d);
  if (dy.st === 'skip' || dy.st === 'miss') return false;
  const c = Engines.countOf(dy);
  dy.st = c >= tg ? 'done' : c > 0 ? 'part' : 'pend';
  let fired = false;
  if (dy.st === 'done' && !dy.doneAt) { dy.doneAt = new Date().toISOString(); fired = true; }
  if (dy.st !== 'done' && dy.doneAt) dy.doneAt = null;
  return fired;
}
/* ============ MANDATORY LOGIC ENGINES ============ */
const Engines = {
  validateAndSort(map) {
    const inDeg = {}, adj = {};
    for (const u in map) { inDeg[u] = 0; adj[u] = []; }
    for (const u in map) for (const dep of map[u]) {
      if (!(dep in map)) throw new Error("task references non-existent prerequisite '" + dep + "'");
      adj[dep].push(u); inDeg[u]++;
    }
    const q = Object.keys(inDeg).filter(u => inDeg[u] === 0), out = [];
    while (q.length) { const c = q.shift(); out.push(c); for (const n of adj[c]) if (--inDeg[n] === 0) q.push(n); }
    if (out.length !== Object.keys(map).length) throw new Error('CYCLIC_DEPENDENCY: circular prerequisite detected');
    return out;
  },
  countOf(dy) { return Object.values((dy && dy.events) || {}).reduce((a, b) => a + (+b || 0), 0); },
  applyEvent(sc, d, id, delta) {
    const dy = getDay(sc, d); dy.events = dy.events || {};
    const c = Engines.countOf(dy);
    if (!id || dy.events[id] !== undefined) return { status: 'DUPLICATE_IGNORED', count: c, fired: false };
    if (!Number.isFinite(delta) || delta === 0) return { status: 'REJECTED', count: c, fired: false };
    if (c + delta < 0) return { status: 'INVARIANT_REJECTED', count: c, fired: false };
    dy.events[id] = delta; dy.ts = new Date().toISOString();
    const fired = autoStatus(sc, d);
    return { status: 'ACCEPTED', count: Engines.countOf(dy), fired };
  },
  setCount(sc, d, target) {
    const delta = Math.round(target) - Engines.countOf(getDay(sc, d));
    if (delta === 0) return { status: 'NOOP', count: Math.round(target), fired: false };
    return Engines.applyEvent(sc, d, uid(), delta);
  }
};
const countOf = Engines.countOf;
function planDays(sc) { const end = sc.end || TODAY(); if (end < sc.start) return 0; return daysIncl(sc.start, end); }
function planTotal(sc) { const end = sc.end || TODAY(); if (end < sc.start) return 0; let n = 0; for (let d = sc.start; d <= end; d = addD(d, 1)) n += targetFor(sc, d); return n; }
function collected(sc) { const end = sc.end || TODAY(); let n = 0; for (let d = sc.start; d <= end; d = addD(d, 1)) n += achieved(sc, d); return n; }
function doneDays(sc) { const end = sc.end || TODAY(); let n = 0; for (let d = sc.start; d <= end; d = addD(d, 1)) { const dy = sc.days[d]; if (dy && dy.st === 'done') n++; } return n; }

/* ============ theme ============ */
const THEMEKEY = 'tellx-theme';
function themeMode() { const m = localStorage.getItem(THEMEKEY); return m === 'dark' || m === 'light' ? m : 'system'; }
function isDark() { return themeMode() === 'dark' || (themeMode() === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
function applyTheme() { applyPal();
  const dark = isDark();
  document.body.dataset.theme = dark ? 'dark' : 'light';
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.setAttribute('content', dark ? '#0a0d12' : '#f5f5f7');
  emit();
}
function setThemeMode(m) { localStorage.setItem(THEMEKEY, m); applyTheme(); }
function toggleTheme() { setThemeMode(isDark() ? 'light' : 'dark'); }

/* ============ toast (imperative) ============ */
let tt = null;
let syncSt = location.origin.startsWith('http') ? 'syncing' : 'off', undoSnap = null;
function setSync(x) { syncSt = x; }
function toast(m, actLabel, actFn) { const el = $('#toast'); if (!el) return; el.innerHTML = ''; const sp = document.createElement('span'); sp.textContent = m; el.appendChild(sp); if (actLabel) { const b = document.createElement('button'); b.textContent = actLabel; b.onclick = () => { el.classList.remove('on'); actFn && actFn(); }; el.appendChild(b); } el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), actLabel ? 4200 : 1900); }

/* ============ navigation / sheets (module bridges) ============ */
let view = 'home', curPlan = null;
let setViewState = null, setSheetState = null, setCurPlanState = null;
function nav(v) {
  view = v;
  if (setCurPlanState && v !== 'plans') { curPlan = null; setCurPlanState(null); }
  setViewState && setViewState(v);
  if (v === 'home') bootConsent();
  emit();
}
function openSheet(sh) { setSheetState && setSheetState(sh); }
function closeSheet() { setSheetState && setSheetState(null); }
function planSheet(editId) { openSheet({ type: 'plan', editId }); }
function daySheet(scId, date) { openSheet({ type: 'day', scId, date }); }
function accountSheet() { openSheet({ type: 'account' }); }
function tfaSheet() { openSheet({ type: 'tfa' }); }
function taskSheet() { openSheet({ type: 'tasks' }); }
function consentSheet(title, msg, actions) { openSheet({ type: 'consent', title, msg, actions }); }

/* ============ DAG guards ============ */
function isLocked(sc, t) {
  const tk = task(sc.taskId);
  return (tk.dependsOn || []).some(dep => {
    const ds = S.schedules.filter(s => s.taskId === dep && inRange(s, t));
    if (!ds.length) return false;
    return !ds.some(s => s.days[t] && s.days[t].st === 'done');
  });
}
function lockNames(tk) { return (tk.dependsOn || []).map(d => task(d) ? task(d).name : d).join(' + '); }

/* ============ accounts / sync (verbatim) ============ */
const SESSKEY = 'tellx-session';
let meCache = null;
const getToken = () => localStorage.getItem(SESSKEY) || sessionStorage.getItem(SESSKEY);
const isAcctWs = () => currentCode().startsWith('u_');
const authHdr = () => getToken() ? { Authorization: 'Bearer ' + getToken() } : {};
async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'Content-Type': 'application/json' }, authHdr()), body: body ? JSON.stringify(body) : undefined });
  return r.json();
}
async function refreshMe() {
  if (!getToken()) { meCache = null; emit(); return null; }
  try {
    const j = await api('/api/auth/me');
    if (!j.ok) throw new Error(j.error || 'session expired');
    meCache = j.user; emit(); return meCache;
  } catch (e) { localStorage.removeItem(SESSKEY); sessionStorage.removeItem(SESSKEY); meCache = null; emit(); toast('Session expired — sign in again'); return null; }
}
function mergeStates(L, R) {
  const out = JSON.parse(JSON.stringify(L));
  for (const t of (R.tasks || [])) if (!out.tasks.some(x => x.id === t.id)) out.tasks.push(JSON.parse(JSON.stringify(t)));
  for (const rs of (R.schedules || [])) {
    const ls = out.schedules.find(x => x.id === rs.id);
    if (!ls) { out.schedules.push(JSON.parse(JSON.stringify(rs))); continue; }
    if (rs.tombstone && !ls.tombstone) { ls.tombstone = true; ls.deletedAt = rs.deletedAt || new Date().toISOString(); continue; }
    if (ls.tombstone) continue;
    const lr = ls.rev || 0, rr = rs.rev || 0, src = rr > lr ? rs : ls;
    for (const f of ['start', 'end', 'perDay', 'rebalance']) if (rr !== lr) ls[f] = src[f];
    ls.overrides = ls.overrides || {};
    for (const k in (rs.overrides || {})) if (rr > lr || !(k in ls.overrides)) ls.overrides[k] = rs.overrides[k];
    ls.days = ls.days || {};
    for (const d in (rs.days || {})) {
      const rd = rs.days[d], ld = ls.days[d];
      if (!ld) { ls.days[d] = JSON.parse(JSON.stringify(rd)); continue; }
      ld.events = ld.events || {};
      for (const eid in (rd.events || {})) if (!(eid in ld.events)) ld.events[eid] = rd.events[eid];
      if ((rd.ts || '') > (ld.ts || '')) { ld.note = rd.note; ld.ts = rd.ts; if (rd.st === 'miss' || rd.st === 'skip') ld.st = rd.st; }
      autoStatus(ls, d);
    }
  }
  return out;
}
async function pullCloud(quiet) {
  if (!location.origin.startsWith('http')) return;
  try {
    const r = await fetch('/api/state?id=' + encodeURIComponent(currentCode()), { headers: authHdr() });
    const j = await r.json();
    if (j.ok && j.data) { S = mergeStates(S, JSON.parse(j.data)); save(); if (!quiet) toast('Merged from cloud ✓'); }
    else if (!quiet) toast(j.error || 'No cloud backup yet');
  } catch (e) { if (!quiet) toast('Sync error: ' + e.message); }
}
async function enterAccountWs(uidv) {
  const code = 'u_' + uidv;
  const doEnter = async () => { switchWs(code); await pullCloud(true); };
  if (currentCode() !== code && dirtyNow() && !isFreshWs()) {
    consentSheet('Unsynced tallies', 'Entering your account workspace. Upload this local workspace first, or keep it separate on this device.', [
      { label: '↑ Upload, then enter', verb: 1, fn: async () => { if (await cloudSync('up')) await doEnter(); } },
      { label: 'Enter · keep local', fn: doEnter },
      { label: 'Cancel', fn: () => { } }
    ]);
  } else await doEnter();
}
function switchWs(code) { localStorage.setItem(SYNCKEY, code); load(); applyTheme(); toast('Workspace: ' + code); }
async function cloudSync(mode) {
  setSync('syncing');
  const code = currentCode();
  if (isAcctWs() && !getToken()) { setSync('local'); toast('Sign in to sync your account workspace'); return false; }
  if (!location.origin.startsWith('http')) { setSync('off'); toast('Cloud sync works on the hosted app'); return false; }
  return withLock('tellx-sync', async () => {
    try {
      if (mode === 'up') {
        const payload = purgeTombstonesApp(S);
        const r = await fetch('/api/state', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, authHdr()), body: JSON.stringify({ id: code, data: JSON.stringify(payload) }) });
        const j = await r.json(); if (!j.ok) throw new Error(j.error || 'upload failed');
        S = payload; save();
        localStorage.setItem(SYNCTIME, j.updatedAt); localStorage.setItem(upKey(), hashState(S));
        setSync('synced'); toast('Saved to cloud ✓'); return true;
      } else {
        const r = await fetch('/api/state?id=' + encodeURIComponent(code), { headers: authHdr() });
        const j = await r.json(); if (!j.ok) throw new Error(j.error || 'load failed');
        if (!j.data) { toast('No cloud backup under this code yet'); return false; }
        S = mergeStates(S, JSON.parse(j.data)); save(); applyTheme();
        localStorage.setItem(SYNCTIME, new Date().toISOString()); setSync('synced'); toast('Merged from cloud ✓'); return true;
      }
    } catch (e) { setSync('fail'); toast('Sync failed — retry when ready'); return false; }
  });
}
function purgeTombstonesApp(st) {
  const c = JSON.parse(JSON.stringify(st));
  c.schedules = c.schedules.filter(sc => !sc.tombstone || (Date.now() - Date.parse(sc.deletedAt || '2000-01-01') < 30 * 864e5));
  return c;
}
function loadDemo() { S = seed(); save(); toast('Example data loaded'); }
function doReset() { localStorage.removeItem(wsKey()); S = emptyState(); save(); localStorage.setItem('tellx-fresh:' + currentCode(), '1'); applyTheme(); toast('Workspace cleared — fresh start'); }
async function doSignOut() {
  const fin = async () => {
    try { await api('/api/auth/logout', {}); } catch (e) { }
    localStorage.removeItem(SESSKEY); sessionStorage.removeItem(SESSKEY); localStorage.removeItem('tellx-seen'); meCache = null;
    const c = 'tellx-' + Math.random().toString(36).slice(2, 8);
    switchWs(c); closeSheet(); emit();
    location.replace('/'); /* logged-out users always return to the first page */
  };
  if (dirtyNow() && !isFreshWs()) {
    consentSheet('Unsynced tallies', 'Upload this workspace to your account cloud before logging out, or leave it on this device only.', [
      { label: '↑ Upload, then log out', verb: 1, fn: async () => { if (await cloudSync('up')) await fin(); } },
      { label: 'Log out · keep local only', fn: fin },
      { label: 'Cancel', fn: () => { } }
    ]);
  } else await fin();
}

/* ============ icon defs (duotone v7.1) ============ */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b0b0d"/><stop offset="1" stop-color="#22c07a"/></linearGradient></defs>
  <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2" opacity=".55"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4" opacity=".45"/></symbol>
    <symbol id="i-home" viewBox="0 0 24 24"><path d="M4.3 10.6 12 4.6l7.7 6v8.1a2 2 0 0 1-2 2H6.3a2 2 0 0 1-2-2Z"/><path d="M9.7 20.7v-4.6a2.3 2.3 0 0 1 4.6 0v4.6"/></symbol>
  <symbol id="i-home-f" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 3.4 3.3 10.2v8.5a3 3 0 0 0 3 3h3.4v-5.6a2.3 2.3 0 0 1 4.6 0v5.6h3.4a3 3 0 0 0 3-3v-8.5Z"/></symbol>
  <symbol id="i-list" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><path d="M9.2 9.6h5.6M9.2 14.4h4"/></symbol>
  <symbol id="i-list-f" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9 3h6a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9a6 6 0 0 1 6-6Zm.2 6.6a1.1 1.1 0 0 0 0 2.2h5.6a1.1 1.1 0 0 0 0-2.2Zm0 4.8a1.1 1.1 0 0 0 0 2.2h4a1.1 1.1 0 0 0 0-2.2Z"/></symbol>
  <symbol id="i-chart" viewBox="0 0 24 24"><path d="M6.3 19.4v-4.6M12 19.4V6.2M17.7 19.4v-7.2"/></symbol>
  <symbol id="i-chart-f" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M5 14h2.6a1.2 1.2 0 0 1 1.2 1.2v4.6A1.2 1.2 0 0 1 7.6 21H5a1.2 1.2 0 0 1-1.2-1.2v-4.6A1.2 1.2 0 0 1 5 14Zm5.7-9h2.6a1.2 1.2 0 0 1 1.2 1.2v13.6a1.2 1.2 0 0 1-1.2 1.2h-2.6a1.2 1.2 0 0 1-1.2-1.2V6.2A1.2 1.2 0 0 1 10.7 5Zm5.7 6h2.6a1.2 1.2 0 0 1 1.2 1.2v7.6a1.2 1.2 0 0 1-1.2 1.2h-2.6a1.2 1.2 0 0 1-1.2-1.2v-7.6A1.2 1.2 0 0 1 16.4 11Z"/></symbol>
  <symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M12 2.8v2.5M12 18.7v2.5M2.8 12h2.5M18.7 12h2.5M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/></symbol>
  <symbol id="i-gear-f" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 2.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z"/><path fill="currentColor" stroke="none" d="M10.9 2h2.2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2.2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm0 16h2.2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2.2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1ZM2 10.9v2.2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2.2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1Zm16 0v2.2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2.2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1ZM4.2 5.8 5.8 4.2a1 1 0 0 1 1.4 0l1.4 1.4a1 1 0 0 1 0 1.4L7.2 8.6a1 1 0 0 1-1.4 0L4.2 7.2a1 1 0 0 1 0-1.4Zm11.2 11.2 1.4-1.4a1 1 0 0 1 1.4 0l1.4 1.4a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 0 1-1.4 0l-1.4-1.4a1 1 0 0 1 0-1.4Zm2.8-12.8 1.6 1.6a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 0 1-1.4 0l-1.4-1.4a1 1 0 0 1 0-1.4l1.4-1.4a1 1 0 0 1 1.2-.2ZM5.8 19.8l1.4-1.4a1 1 0 0 1 1.4 0L10 19.8a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 0 1-1.4 0l-1.4-1.4a1 1 0 0 1 0-1.4Z"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5.6v12.8M5.6 12h12.8"/></symbol>
  <symbol id="i-chart" viewBox="0 0 24 24"><path d="M6 20v-5.4M12 20V5.6M18 20v-8.6"/><path d="M3.4 20h17.2" opacity=".55"/></symbol>
  <symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.4"/><path d="M12 2.6v2.8M12 18.6v2.8M2.6 12h2.8M18.6 12h2.8M5.2 5.2l2 2M16.8 16.8l2 2M18.8 5.2l-2 2M7.2 16.8l-2 2" opacity=".8"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none" opacity=".6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.8 9.8 17.6 19 7.2"/></symbol><symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 2.2"/></symbol><symbol id="i-kebab" viewBox="0 0 24 24"><circle cx="12" cy="5.6" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.4" r="1.7" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-pencil" viewBox="0 0 24 24"><path d="M4 20l1-4L16.4 4.6a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="M14.8 6.2l3 3" opacity=".55"/></symbol>
  <symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.6" y="5" width="16.8" height="15.2" rx="3.4"/><path d="M3.6 10h16.8" opacity=".8"/><path d="M9 3v3.6M15 3v3.6"/><circle cx="8.4" cy="14" r="1" fill="currentColor" stroke="none" opacity=".6"/><circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" opacity=".35"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M12 6.4C10.4 4.9 8.2 4.2 4.6 4.2v13.4c3.6 0 5.8.7 7.4 2.2 1.6-1.5 3.8-2.2 7.4-2.2V4.2c-3.6 0-5.8.7-7.4 2.2Z"/><path d="M12 6.4v13.4" opacity=".55"/></symbol>
  <symbol id="i-dumb" viewBox="0 0 24 24"><path d="M7.6 8.2v7.6M16.4 8.2v7.6M4.4 10.4v3.2M19.6 10.4v3.2M7.6 12h8.8"/><path d="M2.2 12h2.2M19.6 12h2.2" opacity=".55"/></symbol>
  <symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.4s5.8 6.4 5.8 10.4a5.8 5.8 0 0 1-11.6 0C6.2 9.8 12 3.4 12 3.4Z"/><path d="M9.4 13.6a2.8 2.8 0 0 0 2 2.9" opacity=".55"/></symbol>
  <symbol id="i-case" viewBox="0 0 24 24"><rect x="3.4" y="7.4" width="17.2" height="12.4" rx="2.8"/><path d="M9 7.4V6a3 3 0 0 1 3-3 3 3 0 0 1 3 3v1.4"/><path d="M3.4 12.4h17.2" opacity=".55"/><path d="M12 11.2v2.4" opacity=".8"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3.6l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8Z"/><path d="M18.8 16.6l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6Z" opacity=".6"/></symbol>
  <symbol id="i-flame" viewBox="0 0 24 24"><path d="M12 3.4s5.2 4.2 5.2 8.8a5.2 5.2 0 0 1-10.4 0c0-2 1-4 2.5-5.6C10.6 5.2 12 3.4 12 3.4Z"/><path d="M12 20.2a2.6 2.6 0 0 1-2.6-2.6c0-1.4 2.6-3.6 2.6-3.6s2.6 2.2 2.6 3.6a2.6 2.6 0 0 1-2.6 2.6Z" opacity=".6"/></symbol>
  <symbol id="i-back" viewBox="0 0 24 24"><path d="M19.6 12H4.8"/><path d="M10.4 6.2 4.6 12l5.8 5.8"/></symbol>
  <symbol id="i-repeat" viewBox="0 0 24 24"><path d="M17 3.2l3.4 3.4L17 10"/><path d="M20.4 6.6H8.4a4.6 4.6 0 0 0-4.6 4.6v.4"/><path d="M7 20.8l-3.4-3.4L7 14"/><path d="M3.6 17.4h12a4.6 4.6 0 0 0 4.6-4.6v-.4" opacity=".8"/></symbol>
  <symbol id="i-rupee" viewBox="0 0 24 24"><path d="M7 4.4h10M7 8.8h10"/><path d="M7 4.4h3.4a4.4 4.4 0 0 1 0 8.8H7l7.6 7.2"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6Z"/><path d="M17 5.4l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5Z" opacity=".6"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/></symbol>
  <symbol id="i-out" viewBox="0 0 24 24"><path d="M13.6 4H6v16h7.6"/><path d="M10 12h11M17.6 8.4 21.2 12l-3.6 3.6"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19" opacity=".85"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" opacity=".5"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4.6 6.6h14.8"/><path d="M9.6 6.6V5.2a2 2 0 0 1 2-2h.8a2 2 0 0 1 2 2v1.4"/><path d="M6.6 6.6l.9 12.6a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.6"/><path d="M10.2 10.4v6.4M13.8 10.4v6.4" opacity=".55"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.6 15.6 20 20"/></symbol><symbol id="i-chev" viewBox="0 0 24 24"><path d="M9.5 6.5 15 12l-5.5 5.5"/></symbol></svg>`;
const Ic = ({ n, cls }) => <svg className={'ic' + (cls ? ' ' + cls : '')}><use href={'#' + n} /></svg>;

/* ============ shared render strings (proven markup) ============ */
function ringSVG(pct, size) {
  const C = 351.86, off = C * (1 - Math.min(pct, 1));
  return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 132 132"><circle class="trk" cx="66" cy="66" r="56" fill="none" stroke-width="12"/><circle class="prg" cx="66" cy="66" r="56" fill="none" stroke-width="12" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '"/></svg>';
}
const fmtAdd = (tk, s) => { const u = (tk && tk.unit) ? tk.unit : 'units'; return u === '₹' ? '+₹' + s : '+' + s + ' ' + u; };
function homeCardsHTML() {
  const t = TODAY();
  const carried = (S.pick && S.pick.carried) || [];
  const act = S.schedules.filter(sc => !sc.tombstone && inRange(sc, t));
  act.sort((a, b) => (carried.includes(b.id) - carried.includes(a.id)) || task(a.taskId).name.localeCompare(task(b.taskId).name) || (a.id < b.id ? -1 : 1));
  const row = (sc, isDone) => {
    const tk = task(sc.taskId), dy = getDay(sc, t), tg = targetFor(sc, t), ac = achieved(sc, t);
    const done = dy && dy.st === 'done', locked = isLocked(sc, t);
    const over = carried.includes(sc.id) || (dy && dy.st === 'miss');
    return '<div class="card trow' + (done ? ' done' : '') + (locked ? ' locked' : '') + '" data-sc="' + sc.id + '">' +
      '<button class="ck" data-act="full" aria-label="Mark ' + tk.name + ' done"><svg class="ic"><use href="#i-check"/></svg></button>' +
      '<div class="tmain" data-act="detail"><b>' + tk.name + '</b>' +
      '<div class="mut num">' + val(tk, ac) + ' / ' + val(tk, tg) +
      (sc.when && sc.when.time ? ' \u00b7 ' + sc.when.time : '') + (streakOf(sc) ? ' \u00b7 \ud83d\udd25' + streakOf(sc) : '') +
      ((sc.fr && sc.fr.bank) ? ' \u00b7 \u2744' + sc.fr.bank : '') + (dy && dy.st === 'skip' ? ' \u00b7 rest' : '') + '</div></div>' +
      (over ? '<span class="tagb warn">Overdue</span>' : '') +
      (isDone ? '<button class="chip sm ghost" data-act="undo">Undo</button>' : '<span class="chev"><svg class="ic sm"><use href="#i-kebab"/></svg></span>') +
      '</div>';
  };
  const open = act.filter(sc => { const dy = getDay(sc, t); return !(dy && (dy.st === 'done' || dy.st === 'skip')); });
  const closed = act.filter(sc => { const dy = getDay(sc, t); return dy && (dy.st === 'done' || dy.st === 'skip'); });
  if (!S.schedules.filter(sc => !sc.tombstone).length) {
    return '<div class="card" style="text-align:center;padding:34px 22px"><span class="vicon" style="width:46px;height:46px;border-radius:15px;margin:0 auto;display:grid;place-items:center"><svg class="ic"><use href="#i-target"/></svg></span>' +
      '<b style="display:block;margin-top:12px;font-size:17px;letter-spacing:-.02em">A fresh start</b>' +
      '<div class="mut" style="margin-top:6px;line-height:1.5">Create your first daily target \u2014 money, pages, reps, anything with a unit.</div>' +
      '<div class="chips" style="justify-content:center"><button class="chip verb" data-act="new">+ New task plan</button></div></div>';
  }
  let out = carried.length ? '<div class="chips" style="margin-top:10px"><button class="chip" data-act="pick">\u27f2 ' + carried.length + ' carried from yesterday</button></div>' : '';
  out += open.map(sc => row(sc, false)).join('');
  if (!open.length) out += '<div class="card"><div class="mut">Nothing left for today. Rest is progress too.</div></div>';
  if (closed.length) out += '<details class="donebox"><summary>Completed \u00b7 ' + closed.length + '</summary>' + closed.map(sc => row(sc, true)).join('') + '</details>';
  return out;
}
function onTodayCards(e) {
  const iv = e.target.closest('[data-stx="inv"]'); if (iv) { setSheetState({ type: 'invoice' }); return; }
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const a = btn.dataset.act;
  if (a === 'new') { planSheet(null); return; }
  if (a === 'pick') { setSheetState({ type: 'pick' }); return; }
  if (a === 'focus') { const host = btn.closest('[data-sc]'); setSheetState({ type: 'focus', scId: (S.pick && S.pick.scId) || (host && host.dataset.sc) || null }); return; }
  const sc = sch(btn.closest('[data-sc]').dataset.sc), t = TODAY(), tk = task(sc.taskId), dy = getDay(sc, t), tg = targetFor(sc, t);
  if (a === 'edit') { setSheetState(null); curPlan = sc.id; setCurPlanState && setCurPlanState(sc.id); nav('plans'); return; }
  if (a === 'detail') { setSheetState({ type: 'detail', scId: sc.id }); return; }
  if (isLocked(sc, t) && a !== 'reset' && a !== 'undo') { toast('🔒 Locked — finish prerequisite first'); return; }
  if (a === 'skip') { dy.st = 'skip'; dy.doneAt = null; dy.why = 'rest'; autoStatus(sc, t); save(); toast('Rest day logged \u2014 streak stays kind'); return; }
  if (a === 'undo') { if (undoSnap && undoSnap.sc === sc.id) { sc.days[undoSnap.day] = undoSnap.snap; undoSnap = null; save(); toast('Restored'); } return; }
  if (a === 'add') { if (dy.st === 'skip' || dy.st === 'miss') dy.st = 'part'; const r = Engines.applyEvent(sc, t, uid(), +btn.dataset.v); if (r.fired) { toast('Target hit — stamped ✓'); freezeEarn(sc, t); } }
  if (a === 'full') { const c = countOf(dy); if (c < tg) { undoSnap = { sc: sc.id, day: t, snap: JSON.parse(JSON.stringify(dy)) }; const r = Engines.applyEvent(sc, t, uid(), tg - c); if (r.fired) { freezeEarn(sc, t); toast('Completed \u2014 nicely done.', 'Undo', () => { const s2 = sch(sc.id); if (s2 && undoSnap) { s2.days[undoSnap.day] = undoSnap.snap; undoSnap = null; save(); } }); } } }
  if (a === 'reset') { dy.events = {}; dy.ts = new Date().toISOString(); dy.doneAt = null; autoStatus(sc, t); }
  if (a === 'tmr-' || a === 'tmr+') {
    const tmr = addD(t, 1), st = tk.steps[0], cur = targetFor(sc, tmr);
    sc.overrides[tmr] = Math.max(st, (a === 'tmr+' ? cur + st : cur - st)); save(); toast('Tomorrow: ' + val(tk, sc.overrides[tmr]));
  }
  save();
}


/* ==== spec implant v1 — categories · NLP smart-add · streaks+freezes · focus pick · pomodoro · XP ==== */
const CATS = [
  { id: 'daily', n: 'Daily', c: '#30b0c0' },
  { id: 'once', n: 'One-Time', c: '#0a84ff' },
  { id: 'long', n: 'Long-Term', c: '#bf5af2' },
  { id: 'money', n: 'Money', c: '#ffb300' },
  { id: 'learn', n: 'Learning', c: '#4cc9f0' },
  { id: 'health', n: 'Health', c: '#34c759' },
  { id: 'social', n: 'Social', c: '#ff6482' },
];
const catOf = tk => CATS.find(c => c.id === (tk && tk.cat)) || CATS[0];
function parseSmart(txt) {
  let s = ' ' + String(txt || '').toLowerCase() + ' ';
  const out = { title: '', cat: null, date: null, time: null, dur: null };
  let m = s.match(/ for\s+(\d+)\s*(min|mins|minutes|h|hr|hrs|hours)\b/);
  if (m) { out.dur = m[2][0] === 'h' ? +m[1] * 60 : +m[1]; s = s.replace(m[0], ' '); }
  m = s.match(/ at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/) || s.match(/\s(\d{1,2}):(\d{2})\s*(am|pm)?\b/) || s.match(/\s(\d{1,2})\s*(am|pm)\b/);
  if (m) { let h = +m[1], mi = m[2] ? +m[2] : 0; const ap = m[3]; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; out.time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); s = s.replace(m[0], ' '); }
  const t = TODAY();
  if (/ (tomorrow|tmr) /.test(s)) { out.date = addD(t, 1); s = s.replace(/ (tomorrow|tmr) /, ' '); }
  else if (/ (today|tonight) /.test(s)) { out.date = t; s = s.replace(/ (today|tonight) /, ' '); }
  else {
    m = s.match(/ in (\d+) days? /);
    if (m) { out.date = addD(t, +m[1]); s = s.replace(m[0], ' '); }
    else {
      m = s.match(/ (monday|tuesday|wednesday|thursday|friday|saturday|sunday) /);
      if (m) { const want = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(m[1]); let dd = addD(t, 1); while (fromISO(dd).getDay() !== want) dd = addD(dd, 1); out.date = dd; s = s.replace(m[0], ' '); }
    }
  }
  const K = [['money', /\u20b9|rs\.? |rupee|earn|sell|invoice|paid|payment|freelance|gig|client|salary/], ['health', /workout|gym|run|steps|walk|yoga|meditate|meal|water|therapy|cardio/], ['learn', /learn|study|course|read|practice|revise|class|lecture|excel|language/], ['social', /call|mom|mum|friend|meet|date night|party|family|catch up/], ['long', /project|build|write|launch|milestone|prepare/], ['once', /book|renew|fix|buy|pay|submit|schedule|drop|pick up/]];
  for (const [id, re] of K) if (re.test(s)) { out.cat = id; break; }
  if (!out.cat) out.cat = 'daily';
  out.title = s.replace(/\s+/g, ' ').trim();
  return out;
}
const restKeep = (sc, d) => { const dy = sc.days[d]; return !!(dy && dy.st === 'skip' && /rest/i.test(dy.why || '')); };
function streakOf(sc) {
  const fr = sc.fr || (sc.fr = { bank: 0, used: {} });
  let d = TODAY();
  const ok = x => (sc.days[x] && sc.days[x].st === 'done') || !!fr.used[x] || restKeep(sc, x);
  if (!ok(d)) d = addD(d, -1);
  let n = 0; while (ok(d) && n < 4000) { n++; d = addD(d, -1); }
  return n;
}
function freezeEarn(sc, d) {
  const fr = sc.fr || (sc.fr = { bank: 0, used: {} }); fr.earn = fr.earn || {};
  const st = streakOf(sc);
  if (st > 0 && st % 7 === 0 && !fr.earn[d]) { fr.earn[d] = 1; fr.bank = Math.min(3, fr.bank + 1); toast('\u2744 Freeze token earned \u00b7 bank ' + fr.bank + '/3'); }
}
function reconcileFreezes() {
  let changed = false;
  S.schedules.forEach(sc => {
    if (sc.tombstone) return;
    const fr = sc.fr || (sc.fr = { bank: 0, used: {} });
    const y = addD(TODAY(), -1);
    if (sc.start <= y && !fr.used[y] && !restKeep(sc, y)) {
      const dy = sc.days[y];
      if (!dy || dy.st === 'miss' || dy.st === 'pend') {
        const p = addD(y, -1);
        if ((sc.days[p] && sc.days[p].st === 'done') || fr.used[p] || restKeep(sc, p)) {
          if (fr.bank > 0) { fr.bank--; fr.used[y] = 1; changed = true; }
        }
      }
    }
  });
  if (changed) save();
}
function pickReconcile() {
  const t = TODAY();
  if (!S.pick) S.pick = { date: t, scId: null, carried: 0 };
  else if (S.pick.date < t) {
    const sc = S.pick.scId && sch(S.pick.scId);
    const done = !!(sc && sc.days[S.pick.date] && sc.days[S.pick.date].st === 'done');
    S.pick = { date: t, scId: done ? null : (S.pick.scId || null), carried: done ? 0 : (S.pick.scId ? (S.pick.carried || 0) + 1 : 0) };
    save();
  } else if (S.pick.date > t) S.pick = { date: t, scId: null, carried: 0 };
}
function pickHTML(t) {
  const pk = S.pick && S.pick.date === t ? S.pick : null;
  const sc = pk && pk.scId && sch(pk.scId) && !sch(pk.scId).tombstone ? sch(pk.scId) : null;
  const tk = sc ? task(sc.taskId) : null;
  return '<div class="pickcard" data-sc="' + (sc ? sc.id : '') + '">' +
    '<div class="plbl">\u2b50 today\u2019s focus' + (pk && pk.carried ? ' \u00b7 carried \u00d7' + pk.carried : '') + '</div>' +
    (sc ? '<div class="pname">' + tk.name + ' \u00b7 ' + val(tk, targetFor(sc, t)) + '</div>' +
      '<div class="chips" style="margin-top:10px"><button class="chip verb" data-act="focus"><svg class="ic sm" style="display:inline-block;vertical-align:-3px;margin-right:5px"><use href="#i-flame"/></svg>Focus 25:00</button>' +
      '<button class="chip" data-act="pick">change</button></div>'
      : '<div class="pname mut">What\u2019s the ONE thing today?</div>' +
      '<div class="chips" style="margin-top:10px"><button class="chip verb" data-act="pick">Pick your focus</button></div>') +
    '</div>';
}
function xpOf() {
  let done = 0;
  S.schedules.forEach(sc => { if (sc.tombstone) return; Object.keys(sc.days).forEach(d => { if (sc.days[d].st === 'done') done++; }); });
  const foc = (S.focus || []).reduce((a, f) => a + (f.min || 0), 0);
  const xp = done * 10 + (S.focus || []).length * 15 + Math.floor(foc / 60) * 5;
  return { xp, level: Math.floor(xp / 250) + 1, prog: xp % 250, done, foc };
}
function achievements() {
  const live = S.schedules.filter(sc => !sc.tombstone);
  let early = 0, money = 0, past = 0, hits = 0, maxStreak = 0, warrior = true;
  live.forEach(sc => {
    const tk = task(sc.taskId); maxStreak = Math.max(maxStreak, streakOf(sc));
    Object.keys(sc.days).forEach(d => { const dy = sc.days[d]; if (dy.st === 'done') { if (dy.doneAt && new Date(dy.doneAt).getHours() < 8) early++; } if (dy.st !== 'skip') { past++; if (dy.st === 'done') hits++; } });
    if (tk && tk.unit === '\u20b9') money += collected(sc);
  });
  for (let i = 0; i < 7; i++) { const x = addD(TODAY(), -i); let all = live.length > 0; live.forEach(sc => { if (!inRange(sc, x)) return; const dy = sc.days[x]; if (!dy || dy.st !== 'done') all = false; }); if (!all) { warrior = false; break; } }
  const X = xpOf();
  return [
    { n: 'Early Bird', d: '5 completions before 8 AM', ok: early >= 5, e: '\ud83c\udf05' },
    { n: 'Streak Master', d: '30-day habit streak', ok: maxStreak >= 30, e: '\ud83d\udd25' },
    { n: 'Side Hustler', d: '\u20b910,000 earned', ok: money >= 10000, e: '\ud83d\udcb0' },
    { n: 'Deep Worker', d: '10 focus sessions', ok: (S.focus || []).length >= 10, e: '\ud83c\udfaf' },
    { n: 'Consistent', d: '90% on-target (10+ days)', ok: past >= 10 && hits / past >= .9, e: '\ud83d\udcca' },
    { n: 'Week Warrior', d: 'clear everything 7 days', ok: warrior, e: '\u2694\ufe0f' },
  ];
}
function pulseHTML() {
  const live = S.schedules.filter(sc => !sc.tombstone);
  let past = 0, hits = 0; const hrs = {};
  live.forEach(sc => Object.keys(sc.days).forEach(d => { const dy = sc.days[d]; if (dy.st === 'skip') return; past++; if (dy.st === 'done') { hits++; if (dy.doneAt) { const h = new Date(dy.doneAt).getHours(); hrs[h] = (hrs[h] || 0) + 1; } } }));
  let vel = 0; for (let i = 0; i < 7; i++) { const x = addD(TODAY(), -i); live.forEach(sc => { const dy = sc.days[x]; if (dy && dy.st === 'done') vel++; }); }
  const X = xpOf();
  let pk = '\u2014', pv = 0; Object.keys(hrs).forEach(h => { if (hrs[h] > pv) { pv = hrs[h]; pk = (+h % 12 || 12) + (+h < 12 ? 'am' : 'pm'); } });
  const cats = CATS.map(c => { let n = 0; live.forEach(sc => { if (catOf(task(sc.taskId)).id !== c.id) return; Object.keys(sc.days).forEach(d => { if (sc.days[d].st === 'done' && d >= addD(TODAY(), -30)) n++; }); }); return { c, n }; }).filter(x => x.n);
  const mx = Math.max(1, ...cats.map(x => x.n));
  return '<div class="card pulsecard"><div class="lbl">pulse \u00b7 last 7 days</div>' +
    '<div class="pulse">' +
    '<div class="ptile"><b>' + (past ? Math.round(hits / past * 100) : 0) + '%</b><span>completion</span></div>' +
    '<div class="ptile"><b>' + (vel / 7).toFixed(1) + '</b><span>velocity /day</span></div>' +
    '<div class="ptile"><b>' + (X.foc / 60).toFixed(1) + 'h</b><span>focus time</span></div>' +
    '<div class="ptile"><b>' + pk + '</b><span>peak hour</span></div></div>' +
    '<div class="xprow"><span class="mut">level ' + X.level + '</span><div class="minibar" style="flex:1"><i style="width:' + Math.round(X.prog / 250 * 100) + '%"></i></div><span class="mut">' + X.xp + ' xp</span></div>' +
    (cats.length ? '<div class="lbl" style="margin-top:12px">category split \u00b7 30d</div>' + cats.map(x => '<div class="catrow"><span class="catdot" style="--cat:' + x.c.c + '"></span><span class="mut" style="flex:1">' + x.c.n + '</span><div class="minibar" style="width:44%"><i style="width:' + Math.round(x.n / mx * 100) + '%;background:' + x.c.c + '"></i></div><b style="font-size:11px">' + x.n + '</b></div>').join('') : '') +
    '<div class="lbl" style="margin-top:12px">achievements</div><div class="achrow">' + achievements().map(a => '<span class="ach' + (a.ok ? ' ok' : '') + '" title="' + a.d + '">' + a.e + ' ' + a.n + '</span>').join('') + '</div></div>';
}

/* ============ views ============ */
function HomeView() {
  useVer();
  const t = TODAY();
  const act = S.schedules.filter(sc => !sc.tombstone && inRange(sc, t));
  let done = 0; act.forEach(sc => { const dy = sc.days[t]; if (dy && dy.st === 'done') done++; });
  const QUIET = ['A little progress goes a long way.', 'Small steps, steadily taken.', 'Progress over perfection.', 'One target at a time is enough.'];
  const q = QUIET[Math.floor(Date.now() / 864e5) % QUIET.length];
  const hr = new Date().getHours();
  const pct = act.length ? Math.round(done / act.length * 100) : 0;
  const anyDone = dd => S.schedules.some(sc => !sc.tombstone && sc.days[dd] && sc.days[dd].st === 'done');
  let stk = 0, sd = t; if (!anyDone(sd)) sd = addD(sd, -1); while (anyDone(sd)) { stk++; sd = addD(sd, -1); }
  return (
    <div className={'view' + (view === 'home' ? ' on' : '')} id="v-home">
      <div className="hhead">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="mut" id="helloTop">Hi,</div>
          <div className="big" id="hello">{(hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening') + ' \ud83d\udc4b'}</div>
          <div className="mut" style={{ marginTop: 4, fontSize: 13 }}>Let's make progress today.</div>
        </div>
        <button className="avatar" onClick={() => nav('more')} aria-label="Profile & settings">{meCache ? (meCache.email || 'T')[0].toUpperCase() : <Ic n="i-user" />}</button>
      </div>
      <div className="datechip"><svg className="ic sm"><use href="#i-cal" /></svg>{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
      <div className="card sumcard">
        <div style={{ flex: 1 }}>
          <div className="prow"><span className="plbl2">Today's Tasks</span><b className="num" id="todayCount">{done + ' / ' + act.length}</b></div>
          <div className="minibar"><i style={{ width: pct + '%' }}></i></div>
          <div className="mut" style={{ marginTop: 8 }}>{pct === 100 ? 'All done \u2014 outstanding!' : "You're doing great!"}</div>
        </div>
      </div>
      <div className="tiles">
        <div className="tile"><span className="tico g"><svg className="ic sm"><use href="#i-check" /></svg></span><b className="num">{done}</b><span>Completed</span></div>
        <div className="tile"><span className="tico"><svg className="ic sm"><use href="#i-clock" /></svg></span><b className="num">{act.length - done}</b><span>Pending</span></div>
        <div className="tile"><span className="tico o"><svg className="ic sm"><use href="#i-flame" /></svg></span><b className="num">{stk}</b><span>Day streak</span></div>
        <div className="tile"><span className="tico v"><svg className="ic sm"><use href="#i-chart" /></svg></span><b className="num">{S.tasks.length}</b><span>Total tasks</span></div>
      </div>
      <div className="lrow2"><div className="lbl" style={{ margin: 0 }}>Today's Tasks</div><button className="addpill" onClick={() => planSheet(null)}><svg className="ic sm"><use href="#i-plus" /></svg>Add</button></div>
      <div id="todayCards" onClick={onTodayCards} dangerouslySetInnerHTML={{ __html: homeCardsHTML() }}></div>
    </div>
  );
}
function habitsHTML() {
  const t = TODAY();
  const live = S.schedules.filter(sc => !sc.tombstone);
  let out = moneySchs().length ? '<div class="card elev">' + moneyHTML() + '</div>' : '';
  out += live.map(sc => {
    const tk = task(sc.taskId), dy = getDay(sc, t), tg = targetFor(sc, t), ac = achieved(sc, t);
    const pct = tg ? Math.min(ac / tg, 1) : 0;
    return '<div class="card trow" data-sc="' + sc.id + '">' +
      '<span class="vicon" style="--cat:' + catOf(tk).c + '"><svg class="ic"><use href="#' + tk.icon + '"/></svg></span>' +
      '<div class="tmain" data-act="detail"><b>' + tk.name + '</b><div class="mut num">' + val(tk, ac) + ' / ' + val(tk, tg) + ' ' + (tk.unit || 'units') +
      ' \u00b7 ' + Math.round(pct * 100) + '% today' + (streakOf(sc) ? ' \u00b7 \ud83d\udd25' + streakOf(sc) : '') + ((sc.fr && sc.fr.bank) ? ' \u00b7 \u2744' + sc.fr.bank : '') + (dy && dy.st === 'skip' ? ' \u00b7 rest' : '') +
      '</div></div><span class="chev"><svg class="ic sm"><use href="#i-chev"/></svg></span></div>';
  }).join('');
  return out || '<div class="card"><div class="mut">No habits yet \u2014 every plan you create lives here as a daily target.</div></div>';
}
function DetailSheet({ scId }) {
  const sc = scId && sch(scId); if (!sc || sc.tombstone) return null;
  const tk = task(sc.taskId), t = TODAY(), dy = getDay(sc, t), tg = targetFor(sc, t), ac = achieved(sc, t);
  const pct = tg ? Math.min(ac / tg, 1) : 0;
  return (
    <div onClick={onTodayCards} data-sc={sc.id}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="vicon" style={{ '--cat': catOf(tk).c, width: 52, height: 52, flexBasis: 52 }}><Ic n={tk.icon} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>{tk.name}</div>
          <div className="mut">{catOf(tk).n + (tk.client ? ' \u00b7 ' + tk.client : '') + ((tk.tags || []).length ? ' \u00b7 ' + tk.tags.join(' ') : '')}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
        <div className="minibar" style={{ flex: 1 }}><i style={{ width: Math.round(pct * 100) + '%' }}></i></div>
        <span className="mut num">{val(tk, ac) + ' / ' + val(tk, tg)}</span>
      </div>
      <div className="chips">
        {tk.steps.map(x => <button key={x} className="chip" data-act="add" data-v={x}>{'+' + x + (tk.unit === '\u20b9' ? '' : ' ' + tk.unit)}</button>)}
        {ac > 0 && <button className="chip ghost" data-act="reset">reset</button>}
      </div>
      <div className="chips">
        <button className="chip verb" data-act="full">Mark done</button>
        <button className="chip" data-act="skip">Rest day</button>
        <button className="chip" data-act="focus">Start focus</button>
        <button className="chip ghost" data-act="edit">Edit plan</button>
      </div>
    </div>
  );
}
function HabitsView() {
  useVer();
  if (view !== 'habits') return <div className="view" id="v-habits"></div>;
  return (
    <div className="view on" id="v-habits">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div className="big">Habits</div>
        <button className="chip" id="pulseOpen" onClick={() => nav('stats')}>Pulse & income</button>
      </div>
      <div className="quiet">Daily targets, check-ins and rest days.</div>
      <div id="habitBody" onClick={onTodayCards} dangerouslySetInnerHTML={{ __html: habitsHTML() }}></div>
    </div>
  );
}
function SearchView() {
  useVer();
  const [q, setQ] = useState('');
  if (view !== 'search') return <div className="view" id="v-search"></div>;
  const qq = q.trim().toLowerCase();
  const hits = qq ? S.schedules.filter(sc => !sc.tombstone).filter(sc => {
    const tk = task(sc.taskId);
    return (tk.name + ' ' + (tk.tags || []).join(' ') + ' ' + (tk.client || '') + ' ' + catOf(tk).n).toLowerCase().includes(qq);
  }) : [];
  return (
    <div className="view on" id="v-search">
      <div className="big">Search</div>
      <div className="quiet">Titles, tags, clients, categories \u2014 local only.</div>
      <input className="inp" id="qIc" placeholder="Find a task\u2026" value={q} onChange={e => setQ(e.target.value)} aria-label="Search tasks" />
      <div className="qres" id="qRes" onClick={onTodayCards}>
        {hits.map(sc => { const tk = task(sc.taskId); return (
          <div className="card trow" key={sc.id} data-sc={sc.id}>
            <span className="vicon" style={{ '--cat': catOf(tk).c }}><Ic n={tk.icon} /></span>
            <div className="tmain" data-act="detail"><b>{tk.name}</b><div className="mut">{catOf(tk).n + (tk.client ? ' \u00b7 ' + tk.client : '') + ((tk.tags || []).length ? ' \u00b7 ' + tk.tags.join(' ') : '')}</div></div>
            <span className="chev"><Ic n="i-chev" cls="sm" /></span>
          </div>); })}
        {qq && !hits.length && <div className="card"><div className="mut">No matches for \u201c{q}\u201d.</div></div>}
      </div>
    </div>
  );
}
const KCOLS = ['Backlog', 'Planned', 'Doing', 'Review', 'Done'];
function moneySchs() { return S.schedules.filter(sc => !sc.tombstone && task(sc.taskId) && task(sc.taskId).unit === '\u20b9'); }
function earnedBetween(a, b) { let t = 0; moneySchs().forEach(sc => { for (let d = a; d <= b; d = addD(d, 1)) { const dy = sc.days[d]; if (dy) t += achieved(sc, d); } }); return t; }
function moneyHTML() {
  const ms = moneySchs(); if (!ms.length) return '';
  const t = TODAY();
  const rows = [['today', earnedBetween(t, t)], ['7d', earnedBetween(addD(t, -6), t)], ['30d', earnedBetween(addD(t, -29), t)], ['year', earnedBetween(addD(t, -364), t)]];
  const cli = {}; ms.forEach(sc => { const c = task(sc.taskId).client || 'untagged'; cli[c] = (cli[c] || 0) + collected(sc); });
  return '<div class="card herocard pulsecard"><div class="lbl">income \u00b7 \u20b9</div><div class="pulse">' +
    rows.map(r => '<div class="ptile"><b>\u20b9' + r[1].toLocaleString('en-IN') + '</b><span>' + r[0] + '</span></div>').join('') + '</div>' +
    (Object.keys(cli).length > 1 || !cli['untagged'] ? '<div class="lbl" style="margin-top:12px">by client</div>' + Object.keys(cli).map(c => '<div class="catrow"><span class="catdot" style="--cat:var(--acc)"></span><span class="mut" style="flex:1">' + c + '</span><b style="font-size:12px">\u20b9' + cli[c].toLocaleString('en-IN') + '</b></div>').join('') : '') +
    '<div class="chips" style="margin-top:12px"><button class="chip verb" data-stx="inv">Make invoice</button></div></div>';
}
function weekStats(a) {
  const t = TODAY(), s0 = addD(t, a ? -13 : -6), s1 = addD(t, a ? -7 : 0);
  let done = 0, foc = 0; const earn = earnedBetween(s0, s1);
  S.schedules.forEach(sc => { if (sc.tombstone) return; for (let d = s0; d <= s1; d = addD(d, 1)) { const dy = sc.days[d]; if (dy && dy.st === 'done') done++; } });
  (S.focus || []).forEach(f => { const fd = new Date(f.t); const iso = fd.toISOString().slice(0, 10); if (iso >= s0 && iso <= s1) foc += f.min || 0; });
  return { done, foc, earn };
}
function dl(name, text, type) {
  let u;
  try { const b = new Blob([text], { type: type || 'text/plain' }); u = URL.createObjectURL(b); } catch (e) { u = 'data:' + (type || 'text/plain') + ';charset=utf-8,' + encodeURIComponent(text); }
  const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  try { setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (e) { }
  toast('Downloaded ' + name);
}
function exportCSV() {
  const L = ['plan,unit,date,target,achieved,status,note'];
  S.schedules.forEach(sc => { if (sc.tombstone) return; const tk = task(sc.taskId);
    Object.keys(sc.days).sort().forEach(d => { const dy = sc.days[d];
      L.push([JSON.stringify(tk.name), tk.unit, d, targetFor(sc, d), achieved(sc, d), dy.st, JSON.stringify(dy.note || '')].join(',')); }); });
  dl('tellx-export.csv', L.join('\n'), 'text/csv');
}
function importCSV(txt) {
  const lines = String(txt).split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^plan,unit/i.test(l));
  let n = 0;
  lines.forEach(l => {
    const p = l.split(','); if (p.length < 3) return;
    const name = p[0].replace(/^"|"$/g, ''), unit = p[1] || 'units', per = +p[2] || 1, start = /^\d{4}-\d{2}-\d{2}$/.test(p[3] || '') ? p[3] : TODAY(), end = /^\d{4}-\d{2}-\d{2}$/.test(p[4] || '') ? p[4] : null;
    let tk = S.tasks.find(x => x.name === name); if (!tk) { tk = { id: uid(), name, unit, icon: 'i-spark', steps: unit === '\u20b9' ? [10, 20, 50] : [1, 2, 5], cat: unit === '\u20b9' ? 'money' : 'daily', tags: [] }; S.tasks.push(tk); }
    S.schedules.push({ id: uid(), taskId: tk.id, start, end, perDay: per, rebalance: true, rev: 1, overrides: {}, days: {}, fr: { bank: 0, used: {} } }); n++;
  });
  save(); toast(n + ' plan' + (n === 1 ? '' : 's') + ' imported');
}
let remTid = null;
function fireRem() {
  const t = TODAY(); let left = 0;
  S.schedules.forEach(sc => { if (!sc.tombstone && inRange(sc, t)) { const dy = sc.days[t]; if (!dy || dy.st !== 'done') left++; } });
  const msg = left ? left + ' target' + (left === 1 ? '' : 's') + ' still open today \u2014 quick win?' : 'All targets stamped \u2713 nice.';
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') { try { new Notification('Telly X', { body: msg }); } catch (e) { } }
  toast('\u23f0 ' + msg);
  scheduleRem();
}
function scheduleRem() {
  if (remTid) clearTimeout(remTid);
  const r = S.rem; if (!r || !r.on) return;
  const [h, m] = String(r.time || '20:00').split(':').map(Number);
  const now = new Date(), nx = new Date(now); nx.setHours(h, m, 0, 0);
  if (nx <= now) nx.setDate(nx.getDate() + 1);
  remTid = setTimeout(fireRem, Math.min(nx - now, 2147000000));
}
const PALS = [['', 'Orbit'], ['ember', 'Ember'], ['aqua', 'Aqua'], ['oled', 'OLED']];
const palGet = () => localStorage.getItem('tellx-pal') || '';
function applyPal() { document.body.dataset.pal = palGet(); }
function goalProg(g) {
  if (!g.ms || !g.ms.length) return 0;
  const c = g.ms.reduce((a, m) => a + (m.done || m.k === 4 ? 1 : 0), 0);
  return Math.round(c / g.ms.length * 100);
}
function toggleFs() {
  const el = document.documentElement;
  if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); return; }
  if (el.requestFullscreen) el.requestFullscreen().catch(() => toast('Browser blocked fullscreen'));
  else toast('Use browser menu → Fullscreen');
}
function smartList(id) {
  const t = TODAY(), w7 = addD(t, 7), w14 = addD(t, -14);
  return S.schedules.filter(sc => {
    if (sc.tombstone) return false;
    const tk = task(sc.taskId);
    if (id === 'due') return !!sc.end && sc.end >= t && sc.end <= w7;
    if (id === 'over') { if (sc.end && sc.end < t && planTotal(sc) > collected(sc)) return true; for (let x = addD(t, -7); x < t; x = addD(x, 1)) { const dy = sc.days[x]; if (dy && dy.st === 'miss') return true; } return false; }
    if (id === 'quick') return targetFor(sc, t) <= tk.steps[tk.steps.length - 1];
    if (id === 'stuck') { for (let x = w14; x <= t; x = addD(x, 1)) { const dy = sc.days[x]; if (dy && dy.st === 'done') return false; } return true; }
    return true;
  });
}
function parseTags(v) { return String(v || '').split(/\s+/).map(x => x.trim()).filter(x => x && x[0] === '#').slice(0, 6); }
function PlansView() {
  useVer();
  const [pv, setPv] = useState('list');
  const [gNew, setGNew] = useState(false);
  const [plF, setPlF] = useState('all');
  const [plTag, setPlTag] = useState(null);
  const [detail, setDetail] = useState(curPlan);
  useEffect(() => { setDetail(curPlan); }, [TICK, view]);
  const allTags = [...new Set(S.tasks.flatMap(t => t.tags || []))];
  const listHTML = () => S.schedules.filter(sc => !sc.tombstone).filter(sc => plF === 'all' || smartList(plF).includes(sc)).filter(sc => !plTag || (task(sc.taskId).tags || []).includes(plTag)).map(sc => {
    const tk = task(sc.taskId), tot = planTotal(sc), col = collected(sc), dd = doneDays(sc);
    return '<div class="hrow" data-open="' + sc.id + '"><span class="vicon"><svg class="ic"><use href="#' + tk.icon + '"/></svg></span>' +
      '<div style="flex:1"><div style="font-weight:800;font-size:14.5px;letter-spacing:-.015em">' + tk.name + ' <span class="catb" style="--cat:' + catOf(tk).c + '">' + catOf(tk).n + '</span> · ' + val(tk, sc.perDay) + '/day</div>' +
      '<div class="mut">' + (sc.end ? fD(sc.start) + ' → ' + fD(sc.end) : 'ongoing') + (tk.tags && tk.tags.length ? ' ' + tk.tags.map(t => '<span class="tagb">' + t + '</span>').join('') : '') + '</div>' +
      '<div class="minibar" style="margin-top:8px"><i style="width:' + (tot ? Math.min(col / tot * 100, 100) : 0) + '%"></i></div>' +
      '<div class="mut" style="margin-top:6px">' + val(tk, col) + (tot ? ' / ' + val(tk, tot) : '') + ' · ' + dd + 'd</div></div>' +
      '<svg class="ic sm" style="color:var(--mut)"><use href="#i-back"/></svg></div>';
  }).join('') || '<div class="card" style="margin-top:12px;text-align:center;padding:30px"><div class="mut">No plans yet — tap “New plan”.</div></div>';
  const detailHTML = id => {
    const sc = sch(id), tk = task(sc.taskId);
    const end = sc.end || TODAY(), tot = planTotal(sc), col = collected(sc), rem = tot - col;
    const remStart = (sc.days[TODAY()] && sc.days[TODAY()].st === 'done') ? addD(TODAY(), 1) : TODAY();
    let remDays = 0; if (sc.end && remStart <= sc.end) remDays = daysIncl(remStart, sc.end);
    const reb = remDays > 0 ? Math.ceil(rem / remDays) : 0;
    const sum = '<div style="display:flex;justify-content:space-between;align-items:baseline"><div class="big">' + val(tk, col) + '</div><div class="mut">of ' + val(tk, tot) + ' · ' + planDays(sc) + ' days</div></div>' +
      '<div class="minibar" style="height:7px;margin-top:10px"><i style="width:' + (tot ? Math.min(col / tot * 100, 100) : 0) + '%"></i></div>' +
      '<div class="mut" style="margin-top:9px">' + doneDays(sc) + ' days done · ' + val(tk, rem) + ' remaining</div>' +
      (sc.rebalance && remDays > 0 && rem > 0 ? '<div style="margin-top:10px;display:flex;gap:9px;align-items:center;background:var(--card2);border-radius:14px;padding:9px 12px"><span class="vicon" style="width:30px;height:30px;border-radius:10px"><svg class="ic sm"><use href="#i-repeat"/></svg></span><span class="mut" style="font-size:12px">auto-rebalance: <b style="color:var(--ink)">' + val(tk, reb) + '/day</b> for next ' + remDays + ' days</span></div>' : '');
    let rows = '';
    for (let d = sc.start; d <= end; d = addD(d, 1)) {
      const dy = getDay(sc, d), tg = targetFor(sc, d), ac = achieved(sc, d);
      const pl = { done: ['done', 'done ✓'], part: ['part', val(tk, ac)], miss: ['miss', 'missed'], skip: ['skip', 'skip'], pend: ['pend', 'pending'] }[dy.st];
      rows += '<button class="drow' + (d === TODAY() ? ' today' : '') + '" data-day="' + d + '"><div class="ddate"><b>' + fromISO(d).getDate() + '</b><span>' + MON[fromISO(d).getMonth()] + ' · ' + DW[fromISO(d).getDay()][0] + DW[fromISO(d).getDay()].slice(1, 3) + '</span></div>' +
        '<div style="flex:1;text-align:left"><div style="font-size:13.5px;font-weight:600">' + val(tk, tg) + (d === TODAY() ? ' · today' : '') + '</div>' +
        (dy.note ? '<div class="mut" style="font-size:11px;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px">“' + dy.note + '”</div>' : '') + '</div>' +
        '<span class="pill ' + pl[0] + '">' + pl[1] + '</span></button>';
    }
    return { sc, tk, sum, rows };
  };
  if (view !== 'plans') return <div className="view" id="v-plans"></div>;
  const pvRail = (
    <div className="chips" style={{ margin: '10px 0 2px' }} id="pvRail">
      {[['list', 'Plans'], ['goals', 'Goals'], ['board', 'Board']].map(x => <button key={x[0]} className={'chip' + (pv === x[0] ? ' verb' : '')} data-pv={x[0]} onClick={() => { setPv(x[0]); curPlan = null; setCurPlanState && setCurPlanState(null); setDetail(null); }}>{x[1]}</button>)}
    </div>);
  if (pv === 'goals') {
    return (
      <div className="view on" id="v-plans">
        <div className="big">Goals</div>
        {pvRail}
        {gNew && (
          <div className="card" style={{ marginTop: 10, display: 'flex', gap: 8 }}>
            <input className="inp" id="gName" placeholder="Goal — e.g. Run a marathon" style={{ flex: 1 }} />
            <input className="inp" id="gDue" type="date" style={{ width: 150 }} />
            <button className="chip verb" onClick={() => {
              const n = ($('#gName') ? $('#gName').value : '').trim(); if (!n) return toast('Name the goal');
              S.goals.push({ id: uid(), name: n, due: ($('#gDue') ? $('#gDue').value : '') || null, ms: [] });
              setGNew(false); save(); toast('Goal added');
            }}>Add</button>
          </div>)}
        <div style={{ marginTop: 10 }}>
          {S.goals.map(g => (
            <div className="card" key={g.id} style={{ marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-.02em' }}>{g.name}</div>
                <span className="mut">{g.due ? fD(g.due) : 'no date'}</span>
              </div>
              <div className="minibar" style={{ height: 7, marginTop: 9 }}><i style={{ width: goalProg(g) + '%' }}></i></div>
              <div className="mut" style={{ marginTop: 6 }}>{goalProg(g)}% · {g.ms.filter(m => m.done || m.k === 4).length}/{g.ms.length} milestones</div>
              <div style={{ marginTop: 8 }}>
                {g.ms.map(m => (
                  <div key={m.id} style={{ display: 'flex', gap: 9, alignItems: 'center', padding: '7px 0' }}>
                    <button className="chip" style={{ width: 34, height: 34, padding: 0 }} onClick={() => { m.done = !(m.done || m.k === 4); m.k = m.done ? 4 : (m.k === 4 ? 0 : m.k); save(); }}>{m.done || m.k === 4 ? '✓' : ''}</button>
                    <div style={{ flex: 1, fontSize: 13.5, fontWeight: 650, textDecoration: m.done ? 'line-through' : 'none', opacity: m.done ? .6 : 1 }}>{m.name}</div>
                    <span className="mut">{m.due ? fD(m.due) : ''}</span>
                  </div>))}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <input className="inp" id={'gm-' + g.id} placeholder="+ milestone" style={{ flex: 1 }} />
                <button className="chip" onClick={() => {
                  const el = $('#gm-' + g.id), n = el ? el.value.trim() : ''; if (!n) return;
                  g.ms.push({ id: uid(), name: n, due: null, done: false, k: 0 }); save();
                }}>Add</button>
                <button className="chip ghost" style={{ color: 'var(--bad)' }} onClick={() => { S.goals = S.goals.filter(x => x.id !== g.id); save(); }}>Delete</button>
              </div>
            </div>))}
        </div>
        <button className="chip verb" style={{ width: '100%', marginTop: 12, padding: '14px 0', fontSize: 15 }} onClick={() => setGNew(!gNew)}>+ New goal</button>
      </div>);
  }
  if (pv === 'board') {
    const move = (m, d) => { m.k = Math.max(0, Math.min(4, (m.k || 0) + d)); m.done = m.k === 4; save(); };
    return (
      <div className="view on" id="v-plans">
        <div className="big">Board</div>
        {pvRail}
        <div className="kwrap">
          {KCOLS.map((c, ci) => (
            <div className="kcol" key={c} onDragOver={e => e.preventDefault()} onDrop={e => {
              const ids = (e.dataTransfer.getData('text/plain') || '').split(':');
              const g = S.goals.find(x => x.id === ids[0]); const m = g && g.ms.find(x => x.id === ids[1]);
              if (m) { m.k = ci; m.done = ci === 4; save(); }
            }}>
              <div className="klbl">{c} <span className="mut">{S.goals.reduce((a, g) => a + g.ms.filter(m => (m.k || 0) === ci).length, 0)}</span></div>
              {S.goals.flatMap(g => g.ms.filter(m => (m.k || 0) === ci).map(m => (
                <div className="kcard" key={m.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', g.id + ':' + m.id)}>
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>{m.name}</div>
                  <div className="mut" style={{ marginTop: 3, fontSize: 10.5 }}>{g.name}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
                    <button className="stepb" style={{ width: 28, height: 28 }} onClick={() => move(m, -1)}>←</button>
                    <button className="stepb" style={{ width: 28, height: 28 }} onClick={() => move(m, 1)}>→</button>
                  </div>
                </div>)))}
            </div>))}
        </div>
      </div>);
  }
  if (!detail || !sch(detail) || sch(detail).tombstone) {
    return (
      <div className="view on" id="v-plans">
        <div id="plansListWrap">
          {pvRail}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div className="big" style={{ fontSize: 22 }}>Plans</div>
            <button className="chip verb" id="newPlanBtn" onClick={() => planSheet(null)}><Ic n="i-plus" cls="sm" />New plan</button>
          </div>
          <div className="chips" id="plFilters" style={{ margin: '10px 0 2px', flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: 4 }} onClick={e => {
            const b = e.target.closest('[data-pl]'); if (b) { setPlF(b.dataset.pl); return; }
            const g = e.target.closest('[data-pt]'); if (g) { setPlTag(g.dataset.pt === plTag ? null : g.dataset.pt); }
          }}>
            {[['all', 'All'], ['due', 'Due this week'], ['over', 'Overdue'], ['quick', 'Quick wins'], ['stuck', 'Stuck']].map(f => <button key={f[0]} className={'chip' + (plF === f[0] ? ' verb' : '')} data-pl={f[0]}>{f[1]}</button>)}
            {allTags.map(t => <button key={t} className={'chip' + (plTag === t ? ' on' : '')} data-pt={t}>{t}</button>)}
          </div>
          <div id="planCards" onClick={e => { const r = e.target.closest('[data-open]'); if (r) { curPlan = r.dataset.open; setCurPlanState && setCurPlanState(curPlan); setDetail(curPlan); } }} dangerouslySetInnerHTML={{ __html: listHTML() }}></div>
        </div>
        <div id="planDetailWrap" style={{ display: 'none' }}></div>
      </div>
    );
  }
  const D = detailHTML(detail);
  return (
    <div className="view on" id="v-plans">
      <div id="plansListWrap" style={{ display: 'none' }}></div>
      <div id="planDetailWrap">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="gbtn" id="backPlans" onClick={() => { curPlan = null; setCurPlanState && setCurPlanState(null); setDetail(null); }}><Ic n="i-back" cls="sm" /></button>
          <div style={{ flex: 1 }}>
            <div className="tdate" id="pdRange">{D.sc.end ? (fD(D.sc.start) + ' → ' + fD(D.sc.end)).toUpperCase() : ('ONGOING SINCE ' + fD(D.sc.start)).toUpperCase()}</div>
            <div className="big" style={{ fontSize: 22 }} id="pdTitle">{D.tk.name + ' · ' + val(D.tk, D.sc.perDay) + '/day'}</div>
          </div>
          <button className="gbtn" id="pdEdit" onClick={() => planSheet(detail)}><Ic n="i-pencil" cls="sm" /></button>
        </div>
        <div className="card" style={{ marginTop: 12 }} id="pdSum" dangerouslySetInnerHTML={{ __html: D.sum }}></div>
        <div className="card" style={{ marginTop: 10, padding: 8 }} id="pdRows" onClick={e => { const r = e.target.closest('[data-day]'); if (r) daySheet(detail, r.dataset.day); }} dangerouslySetInnerHTML={{ __html: D.rows }}></div>
      </div>
    </div>
  );
}
function StatsView() {
  useVer();
  const [curStat, setCurStat] = useState(null);
  if (view !== 'stats') return <div className="view" id="v-stats"></div>;
  const live = S.schedules.filter(sc => !sc.tombstone);
  const sel = curStat && sch(curStat) && !sch(curStat).tombstone ? curStat : (live[0] && live[0].id);
  let body = '';
  if (!sel) body = '<div class="card" style="margin-top:12px;text-align:center;padding:30px"><div class="mut">No data yet.</div></div>';
  else {
    const sc = sch(sel), tk = task(sc.taskId), end = sc.end || TODAY();
    let streak = 0, d = TODAY();
    if (!(sc.days[d] && sc.days[d].st === 'done')) d = addD(d, -1);
    while (sc.days[d] && sc.days[d].st === 'done') { streak++; d = addD(d, -1); }
    let past = 0, hits = 0; for (let x = sc.start; x <= end && x <= TODAY(); x = addD(x, 1)) { const dy = sc.days[x]; if (!dy || dy.st === 'skip') continue; past++; if (dy.st === 'done') hits++; }
    const pct = past ? Math.round(hits / past * 100) : 0;
    let best = 0, bd = '—'; for (let x = sc.start; x <= end; x = addD(x, 1)) { const a = achieved(sc, x); if (a > best) { best = a; bd = fD(x); } }
    let heat = ''; for (let i = 34; i >= 0; i--) { const x = addD(TODAY(), -i); const dy = sc.days[x]; let cls = ''; if (dy) { if (dy.st === 'miss') cls = 'm'; else { const tg = targetFor(sc, x), a = achieved(sc, x), r = tg ? a / tg : 0; cls = r >= 1 ? 'l4' : r >= .7 ? 'l3' : r >= .4 ? 'l2' : r > 0 ? 'l1' : ''; } } heat += '<i class="hc ' + cls + '" title="' + fD(x) + '"></i>'; }
    let bars = ''; for (let i = 6; i >= 0; i--) { const x = addD(TODAY(), -i), a = achieved(sc, x), tg = targetFor(sc, x); bars += '<div><i style="height:' + Math.max(6, Math.min(a / Math.max(tg, 1) * 100, 100)) + '%"></i><span>' + DW[fromISO(x).getDay()][0] + '</span></div>'; }
    body =
      moneyHTML() + pulseHTML() +
      '<div class="card" style="margin-top:10px"><div class="lbl">marks · last 5 weeks</div><div class="heat">' + heat + '</div>' +
      '<div class="mut" style="margin-top:10px;display:flex;justify-content:space-between"><span>missed · partial · done</span><span>' + pct + '% on-target</span></div></div>' +
      '<div class="card" style="margin-top:10px"><div class="lbl">' + tk.name + ' · last 7 days vs target</div><div class="bars">' + bars + '</div></div>' +
      '<div style="display:flex;gap:10px;margin-top:10px">' +
      '<div class="card" style="flex:1;padding:13px;text-align:center"><div class="big" style="font-size:19px;display:flex;gap:6px;justify-content:center;align-items:center"><svg class="ic sm" style="color:var(--warn)"><use href="#i-flame"/></svg>' + streak + '</div><div class="mut">day streak</div></div>' +
      '<div class="card" style="flex:1;padding:13px;text-align:center"><div class="big" style="font-size:19px">' + val(tk, best) + '</div><div class="mut">best day · ' + bd + '</div></div>' +
      '<div class="card" style="flex:1;padding:13px;text-align:center"><div class="big" style="font-size:19px">' + val(tk, collected(sc)) + '</div><div class="mut">total achieved</div></div></div>';
  }
  return (
    <div className="view on" id="v-stats">
      <div className="big">Pulse</div>
      <div className="chips" id="statPick" style={{ margin: '10px 0 2px' }} onClick={e => { const b = e.target.closest('[data-sp]'); if (b) setCurStat(b.dataset.sp); }}>
        {live.map(sc => <button key={sc.id} className={'chip' + (sc.id === sel ? ' verb' : '')} data-sp={sc.id}>{task(sc.taskId).name}</button>)}
      </div>
      <div id="statBody" onClick={e => { if (e.target.closest('[data-stx="inv"]')) setSheetState({ type: 'invoice' }); }} dangerouslySetInnerHTML={{ __html: body }}></div>
    </div>
  );
}
function MoreView() {
  useVer();
  useEffect(() => {
    if (meCache) api('/api/auth/2fa-status').then(j => { if (j.ok) { $('#m2faS').textContent = j.enabled ? 'ON · logins need a code' : 'off · optional (recommended)'; } }).catch(() => { });
  }, [meCache]);
  if (view !== 'more') return <div className="view" id="v-more"></div>;
  return (
    <div className="view on" id="v-more">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
        <span className="vicon" style={{ width: 46, height: 46, borderRadius: 16, background: 'var(--grad)', color: '#fff', flex: '0 0 46px' }}>{meCache ? ((meCache.email || 'T')[0]).toUpperCase() : <Ic n="i-user" />}</span>
        <div style={{ minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>{meCache ? meCache.email.split('@')[0] : 'Profile & settings'}</div>
        <div className="mut" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{meCache ? meCache.email : 'Local workspace \u00b7 sign in to sync'}</div></div>
      </div>
      <div className="hrow" id="mAcct" onClick={() => { nav('auth'); }}>
        <span className="vicon"><Ic n="i-user" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }} id="mAcctT">{meCache ? 'Signed in · ' + meCache.email : 'Sign in / create account'}</div>
                  </div>
      </div>

      <div className="hrow" id="m2fa" onClick={() => tfaSheet()}>
        <span className="vicon"><Ic n="i-check" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Two-factor auth (2FA)</div>
          <div className="mut" id="m2faS">{meCache ? 'checking…' : 'sign in first · optional TOTP'}</div>
        </div>
      </div>
      <div className="hrow" id="mTypes" onClick={() => taskSheet()}>
        <span className="vicon"><Ic n="i-spark" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Task types & prerequisites</div>
                  </div>
      </div>
      <div className="hrow" id="mReset" onClick={() => {
        if (dirtyNow() && !isFreshWs()) {
          consentSheet('Unsynced tallies', 'This workspace has counts not in its cloud backup. Resetting discards them for this code only.', [
            { label: '↑ Upload, then reset', verb: 1, fn: async () => { if (await cloudSync('up')) doReset(); } },
            { label: 'Discard & reset', fn: doReset },
            { label: 'Cancel', fn: () => { } }
          ]);
        } else doReset();
      }}>
        <span className="vicon" style={{ background: 'var(--bad)' }}><Ic n="i-trash" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Clear workspace</div>
                  </div>
      </div>
      <div className="hrow" onClick={() => nav('habits')}>
        <span className="vicon"><Ic n="i-repeat" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Habits & check-ins</div></div>
      </div>
      <div className="hrow" onClick={() => nav('search')}>
        <span className="vicon"><Ic n="i-search" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Search</div></div>
      </div>
      <div className="hrow" onClick={() => setSheetState({ type: 'week' })}>
        <span className="vicon"><Ic n="i-chart" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Weekly report</div></div>
      </div>
      <div className="hrow" onClick={() => setSheetState({ type: 'rem' })}>
        <span className="vicon"><Ic n="i-cal" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Reminders</div></div>
      </div>
      <div className="hrow" onClick={() => setSheetState({ type: 'data' })}>
        <span className="vicon"><Ic n="i-list" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Export / import</div></div>
      </div>
      <div className="hrow" onClick={() => setSheetState({ type: 'pal' })}>
        <span className="vicon"><Ic n="i-sun" /></span>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>Palette</div></div>
      </div>
      <div className="hrow" id="mFull" onClick={() => toggleFs()}>
        <span className="vicon"><Ic n="i-sun" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Fullscreen</div>
        </div>
      </div>
      <div className="mut" style={{ textAlign: 'center', margin: '22px 0 6px', fontSize: 10.5, fontWeight: 800, letterSpacing: '.16em', textTransform: 'uppercase' }}>Telly X · a product of AS&amp;VTR TECHNOLOGY’S PVT LIMITED</div>
      <div className="hrow" id="mInstall" style={{ display: 'none' }} onClick={async () => {
        if (!window.__deferredPrompt) { toast('Use browser menu → Add to Home Screen'); return; }
        window.__deferredPrompt.prompt();
        const r = await window.__deferredPrompt.userChoice;
        toast(r.outcome === 'accepted' ? 'Installed ✓' : 'Maybe later');
        window.__deferredPrompt = null; $('#mInstall').style.display = 'none';
      }}>
        <span className="vicon"><Ic n="i-spark" /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Install Telly X</div>
                  </div>
      </div>
    </div>
  );
}
/* ============ auth view ============ */
let authMode = 'in', pending2fa = null;
function openAuth() { if (!meCache) { authMode = 'in'; pending2fa = null; } nav('auth'); }
async function authSubmit() {
  const err = m => { const el = $('#aErr'); if (el) el.textContent = m; };
  if (pending2fa) {
    const code = ($('#aCode') ? $('#aCode').value : '').trim();
    if (!/^\d{6}$/.test(code)) return err('Enter the 6-digit code');
    const j = await api('/api/auth/2fa-verify', { pending: pending2fa, code });
    if (!j.ok) return err(j.error || 'Wrong code');
    pending2fa = null; localStorage.setItem(SESSKEY, j.token); meCache = j.user;
    toast('Verified ✓ welcome back'); finishAuth(); return;
  }
  const email = ($('#aEmail').value || '').trim().toLowerCase(), pwd = $('#aPass').value || '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('Enter a valid email');
  if (pwd.length < 6) return err('Password: min 6 characters');
  let j; try { j = await api(authMode === 'in' ? '/api/auth/login' : '/api/auth/signup', { email, password: pwd }); } catch (e) { return err('Network error'); }
  if (!j.ok) return err(j.error || 'Failed');
  if (j.need2fa) { pending2fa = j.pending; emit(); const c = $('#aCode'); if (c) c.focus(); return; }
  localStorage.setItem(SESSKEY, j.token); meCache = j.user;
  toast(authMode === 'in' ? 'Welcome back ✓' : 'Account created — fresh app ready ✓');
  finishAuth();
}
async function finishAuth() { localStorage.setItem('tellx-seen', '1'); await enterAccountWs(meCache.id); nav('home'); }
function AuthView() {
  useVer();
  if (view !== 'auth') return <div className="view" id="v-auth"></div>;
  const onClick = e => {
    const ao = e.target.closest('[data-ao]');
    if (ao) {
      const a = ao.dataset.ao;
      if (a === 'home') nav('home');
      if (a === 'tfa') tfaSheet();
      if (a === 'out') doSignOut().then(() => { authMode = 'in'; pending2fa = null; emit(); });
      return;
    }
  };
  return (
    <div className="view on" id="v-auth" onClick={onClick}>
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        <div aria-hidden="true" style={{ width: 58, height: 58, margin: '0 auto', borderRadius: 20, background: 'linear-gradient(135deg,#ff5f3d 0%,#7c5cff 50%,#2fe3c2 100%)', boxShadow: '0 16px 34px rgba(124,92,255,.35),0 0 0 1px rgba(255,255,255,.08) inset', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
        <div className="big" style={{ marginTop: 12 }} id="authTitle">{meCache ? 'Your account' : authMode === 'in' ? 'Sign in to Telly X' : 'Create your Telly X'}</div>
        <div className="mut" id="authSub">{meCache ? 'signed in · private workspace' : authMode === 'in' ? 'welcome back · your workspace awaits' : 'every account starts with a fresh, private app'}</div>
      </div>
      <div id="authBox" style={{ marginTop: 16 }}>
        {meCache ? (
          <div>
            <div className="card">
              <div style={{ display: 'flex', gap: 11, alignItems: 'center' }}>
                <span className="vicon"><Ic n="i-user" /></span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, wordBreak: 'break-all' }}>{meCache.email}</div>
                  <div className="mut">{'workspace ' + currentCode().slice(0, 12) + '…'}</div>
                </div>
              </div>
              <button className="chip" style={{ width: '100%', marginTop: 10, padding: '13px 0', fontSize: 14.5 }} data-ao="tfa">🔐 Manage 2FA</button>
              <button className="chip" style={{ width: '100%', marginTop: 10, padding: '13px 0', fontSize: 14.5, color: 'var(--bad)' }} data-ao="out"><Ic n="i-out" cls="sm" /> Log out</button>
            </div>
            <div className="chips" style={{ justifyContent: 'center', marginTop: 12 }}><button className="chip ghost" data-ao="home">← Back to app</button></div>
          </div>
        ) : (
          <div className="card">
            <label className="fl">email</label>
            <input className="inp" id="aEmail" type="email" placeholder="you@example.com" autoComplete="username" />
            <label className="fl" style={{ marginTop: 12 }}>password</label>
            <input className="inp" id="aPass" type="password" placeholder="min 6 characters" autoComplete="current-password" />
            <div id="a2faBox" style={{ display: pending2fa ? '' : 'none' }}>
              <label className="fl" style={{ marginTop: 12 }}>6-digit 2FA code</label>
              <input className="inp" id="aCode" inputMode="numeric" maxLength={6} placeholder="••••••" onInput={e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); if (e.target.value.length === 6) { const b = $('#aSubmit'); if (b) b.click(); } }} />
            </div>
            <div className="mut" id="aErr" style={{ marginTop: 9, color: 'var(--bad)', minHeight: 16 }}></div>
            <button className="chip verb" id="aSubmit" style={{ width: '100%', padding: '14px 0', fontSize: 15, marginTop: 4 }} onClick={authSubmit}>{pending2fa ? 'Verify & sign in' : authMode === 'in' ? 'Sign in' : 'Create account → fresh app'}</button>
            <div className="chips" style={{ justifyContent: 'center', marginTop: 12 }}>
              <button className="chip" id="aToggle" onClick={() => { authMode = authMode === 'in' ? 'up' : 'in'; pending2fa = null; emit(); }}>{authMode === 'in' ? 'Create account instead' : 'I have an account'}</button>
              <button className="chip ghost" id="aSkip" onClick={() => { localStorage.setItem('tellx-seen', '1'); nav('home'); }}>Continue without account</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============ sheets ============ */
function PlanSheet({ editId }) {
  const sc = editId ? sch(editId) : null;
  const t = TODAY();
  const defId = sc ? sc.taskId : ((S.tasks.find(x => x.id === 'money') || S.tasks[0] || {}).id || '__new');
  const [tkId, setTkId] = useState(defId);
  const [custom, setCustom] = useState(defId === '__new');
  const [reb, setReb] = useState(!sc || sc.rebalance);
  const [math, setMath] = useState('');
  const [catSel, setCatSel] = useState(sc ? catOf(task(sc.taskId)).id : catOf(task(defId)).id);
  const applySmart = () => {
    const p = parseSmart($('#pSmart') ? $('#pSmart').value : '');
    if (!p.title) { setSmartOut('type something like “run 5k tomorrow at 7am for 30 min”'); return; }
    setCustom(true); setTkId('__new'); setCatSel(p.cat);
    window.__smart = p;
    setTimeout(() => {
      const n = $('#cName'), u = $('#cUnit'), per = $('#pPer'), st = $('#pStart');
      if (n) n.value = p.title.charAt(0).toUpperCase() + p.title.slice(1);
      if (u) u.value = p.cat === 'money' ? '\u20b9' : (p.dur ? 'min' : 'units');
      if (per && p.dur) per.value = p.dur;
      if (st && p.date) st.value = p.date;
      calc();
    }, 0);
    setSmartOut((CATS.find(c => c.id === p.cat) || {}).n + (p.date ? ' \u00b7 ' + fD(p.date) : '') + (p.time ? ' \u00b7 ' + p.time : '') + (p.dur ? ' \u00b7 ' + p.dur + ' min' : ''));
  };
  const [smartOut, setSmartOut] = useState('');
  const step = () => { const tk = task(tkId); return tk ? tk.steps[0] : 5; };
  const calc = () => {
    const s = $('#pStart').value, e = $('#pEnd').value, per = +$('#pPer').value || 0;
    if (!s) { setMath('pick a start date'); return; }
    const end = e && e >= s ? e : null; const n = end ? daysIncl(s, end) : '∞';
    const tot = end ? n * per : per;
    setMath(end ? '<b>' + n + ' days</b> × <b>' + per + '</b> = <b>' + tot.toLocaleString('en-IN') + '</b>' : 'ongoing · <b>' + per + '</b>/day from ' + fD(s));
  };
  useEffect(() => { calc(); }, []);
  const bump = d => { const el = $('#pPer'); el.value = Math.max(1, (+el.value || 0) + d); calc(); };
  return (
    <div>
      <div className="grab"></div>
      <div className="shead">
        <button className="sback" onClick={() => closeSheet()} aria-label="Close"><svg className="ic sm"><use href="#i-back" /></svg></button>
        <div className="stitle">{sc ? 'Edit Task' : 'Add Task'}</div>
      </div>
      <div className="tinput"><span className="tic">T</span><input id="pSmart" placeholder="Task title" /></div>
      <div className="cap">e.g. Study, Workout, Read Book — or type it naturally (“run 5k tomorrow at 7am”)</div>
      <div className="frow">
        <div className="frowh"><span className="fico"><Ic n="i-cal" /></span><label className="fl">Date</label></div>
        <div className="ctl">
          <div><label className="fl">from</label><input className="inp" id="pStart" type="date" defaultValue={sc ? sc.start : t} onInput={calc} /></div>
          <div><label className="fl">to</label><input className="inp" id="pEnd" type="date" defaultValue={sc && sc.end ? sc.end : ''} onInput={calc} /></div>
        </div>
      <span className="chevd"><svg className="ic sm"><use href="#i-chev" /></svg></span>
      </div>      <div className="frow">
        <div className="frowh"><span className="fico"><Ic n="i-target" /></span><label className="fl">Per day</label></div>
        <div className="ctl">
          <button className="stepb" id="pMinus" style={{ width: 40, height: 40 }} onClick={() => { const el = $('#pPer'); el.value = Math.max(step(), (+el.value || 0) - step()); calc(); }}>−</button>
          <input className="inp" id="pPer" type="number" inputMode="numeric" defaultValue={sc ? sc.perDay : 157} style={{ textAlign: 'center', fontSize: 18 }} onInput={calc} />
          <button className="stepb" id="pPlus" style={{ width: 40, height: 40 }} onClick={() => bump(step())}>+</button>
        </div>
      </div>
      <div className="frow">
        <div className="frowh"><span className="fico"><Ic n="i-drop" /></span><label className="fl">Category</label></div>
        <div className="chips" id="pCats">
          {CATS.map(c => <button key={c.id} className={'chip' + (catSel === c.id ? ' on' : '')} style={catSel === c.id ? { borderColor: c.c, color: c.c } : {}} onClick={() => setCatSel(c.id)}>{c.n}</button>)}
        </div>
      </div>
      <div className="frow">
        <div className="frowh"><span className="fico"><Ic n="i-list" /></span><label className="fl">Task type</label></div>
        <div className="seg" id="pTask" onClick={e => {
          const b = e.target.closest('[data-tk]'); if (!b) return;
          if (b.dataset.tk === '__new') { setCustom(true); setTkId('__new'); return; }
          setTkId(b.dataset.tk); setCustom(false); calc();
        }}>
          {S.tasks.map(tk => <button key={tk.id} className={'chip' + (tk.id === tkId && !custom ? ' on' : '')} data-tk={tk.id}><Ic n={tk.icon} cls="sm" /> {tk.name}</button>)}
          <button className={'chip' + (custom ? ' verb' : ' ghost')} data-tk="__new">+ custom</button>
        </div>
        <input className="inp wide" id="pTags" placeholder="tags: #work #home (space separated)" defaultValue={sc ? ((task(sc.taskId).tags || []).join(' ')) : ''} style={{ marginTop: 10 }} />
        <input className="inp wide" id="pClient" placeholder={catSel === 'money' ? 'client / source (freelance, gig…)' : 'client / source (optional)'} defaultValue={sc ? (task(sc.taskId).client || '') : ''} style={{ marginTop: 8 }} />
        <div id="customBox" style={{ display: custom ? '' : 'none', marginTop: 10 }}>
          <input className="inp wide" id="cName" placeholder="Task name (e.g. Savings)" />
          <input className="inp wide" id="cUnit" placeholder="Unit (e.g. ₹, pages, km)" style={{ marginTop: 8 }} />
        </div>
      </div>
      <div className="chips" style={{ marginTop: 6, justifyContent: 'flex-start' }}>
        <button className="chip verb sm" onClick={applySmart}>Parse → fill</button>
        <span className="mut" style={{ fontSize: 11.5, alignSelf: 'center' }}>{smartOut}</span>
      </div>





      <div className="card" style={{ marginTop: 14, background: 'var(--card2)', boxShadow: 'none' }}>
        <div className="eq" id="pMath" dangerouslySetInnerHTML={{ __html: math }}></div>
        <div style={{ marginTop: 10, display: 'flex', gap: 9, alignItems: 'center' }}>
          <span className="vicon" style={{ width: 30, height: 30, borderRadius: 10 }}><Ic n="i-repeat" cls="sm" /></span>
          <span className="mut" style={{ flex: 1, fontSize: 12 }}>auto-rebalance missed days</span>
          <span className={'sw' + (reb ? ' on' : '')} id="pReb" onClick={() => setReb(!reb)}><i></i></span>
        </div>
      </div>
      {sc && <button className="chip ghost" style={{ width: '100%', marginTop: 12, color: 'var(--bad)' }} id="pDel" onClick={() => { sc.tombstone = true; sc.deletedAt = new Date().toISOString(); sc.rev = (sc.rev || 0) + 1; save(); closeSheet(); curPlan = null; setCurPlanState && setCurPlanState(null); toast('Plan deleted · tombstoned (sync-safe)'); }}>Delete plan</button>}
      <button className="chip verb" style={{ width: '100%', marginTop: 12, padding: '14px 0', fontSize: 15 }} id="pSave" onClick={() => {
        const s = $('#pStart').value, e = $('#pEnd').value, per = +$('#pPer').value || 0;
        if (!s || per <= 0) { toast('Need start date & per-day amount'); return; }
        let tid = tkId;
        if (tid === '__new' || !task(tid)) {
          const nm = ($('#cName').value || 'Custom').trim(), un = ($('#cUnit').value || 'units').trim();
          tid = uid(); S.tasks.push({ id: tid, name: nm, unit: un, icon: 'i-spark', steps: un === '₹' ? [10, 20, 50] : [1, 2, 5], cat: catSel, tags: parseTags($('#pTags') ? $('#pTags').value : ''), client: ($('#pClient') ? $('#pClient').value : '').trim() });
        }
        const end = e && e >= s ? e : null;
        const tt = task(tid); if (tt) { tt.cat = catSel; tt.tags = parseTags($('#pTags') ? $('#pTags').value : ''); tt.client = ($('#pClient') ? $('#pClient').value : '').trim() || tt.client; }
        const wh = window.__smart && (window.__smart.time || window.__smart.dur) ? { time: window.__smart.time, dur: window.__smart.dur } : (sc && sc.when) || null;
        if (sc) {
          sc.taskId = tid; sc.start = s; sc.end = end; sc.perDay = per; sc.rebalance = reb; sc.when = wh; sc.rev = (sc.rev || 0) + 1;
          Object.keys(sc.days).forEach(d => { if (d < s || (end && d > end)) delete sc.days[d]; });
          toast('Plan updated');
        } else {
          S.schedules.push({ id: uid(), taskId: tid, start: s, end: end, perDay: per, rebalance: reb, rev: 1, overrides: {}, days: {}, when: wh, fr: { bank: 0, used: {} } });
          toast(end ? 'Plan created · ' + daysIncl(s, end) + ' rows' : 'Ongoing plan created');
        }
        save(); closeSheet(); curPlan = null; setCurPlanState && setCurPlanState(null); nav('plans');
      }}>{sc ? 'Save changes' : 'Create plan'}</button>
    </div>
  );
}
function DaySheet({ scId, date }) {
  const sc = sch(scId), tk = task(sc.taskId), dy = getDay(sc, date), tg = targetFor(sc, date);
  const st = tk.steps[0];
  const [seg, setSeg] = useState(dy.st);
  const [why, setWhy] = useState(dy.why || 'rest day');
  const [draft, setDraft] = useState(countOf(dy));
  const setD = v => setDraft(Math.max(0, Math.min(999999, Math.round(v) || 0)));
  const [tVal, setTVal] = useState(val(tk, targetFor(sc, addD(date, 1))));
  return (
    <div>
      <div className="grab"></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="vicon"><Ic n={tk.icon} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{tk.name + ' · ' + fDw(date) + ' ' + fD(date)}</div>
          <div className="mut">{'target ' + val(tk, tg)}</div>
        </div>
        <button className="gbtn" data-x="close" onClick={() => closeSheet()}><Ic n="i-trash" cls="sm" /></button>
      </div>
      <div className="field">
        <label className="fl">status</label>
        <div className="seg" id="dSeg">
          {['pend', 'done', 'part', 'miss', 'skip'].map(s => <button key={s} className={'chip' + (seg === s ? ' on' : '')} data-st={s} onClick={() => setSeg(s)}>{({ pend: 'Pending', done: 'Done', part: 'Partial', miss: 'Missed', skip: 'Skip' })[s]}</button>)}
        </div>
        {seg === 'skip' && (
          <div className="chips" style={{ marginTop: 8 }}>
            {['rest day', 'sick', 'travel', 'busy'].map(w => <button key={w} className={'chip' + (why === w ? ' on' : '')} onClick={() => setWhy(w)}>{w === 'rest day' ? '🌴 rest day (keeps streak)' : w}</button>)}
          </div>
        )}
      </div>
      <div className="field">
        <label className="fl">achieved</label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="stepb" data-x="-" style={{ width: 40, height: 40 }} onClick={() => setD(draft - st)}>−</button>
          <input className="inp" id="dAmt" type="number" inputMode="numeric" value={draft} onChange={e => setD(+e.target.value)} style={{ textAlign: 'center', fontSize: 18 }} />
          <button className="stepb" data-x="+" style={{ width: 40, height: 40 }} onClick={() => setD(draft + st)}>+</button>
        </div>
        <div className="chips">
          {tk.steps.map(s => <button key={s} className="chip" data-x="add" onClick={() => setD(draft + s)}>{('+' + val(tk, s)).replace(' ', '')}</button>)}
          <button className="chip verb" data-x="full" onClick={() => setD(tg)}>full</button>
        </div>
      </div>
      <div className="field">
        <label className="fl">note</label>
        <input className="inp" id="dNote" placeholder="e.g. market day, saved ₹37…" defaultValue={(dy.note || '').replace(/"/g, '&quot;')} />
      </div>
      {date === TODAY() && (
        <div className="field">
          <label className="fl">tomorrow</label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="stepb" data-x="t-" style={{ width: 40, height: 40 }} onClick={() => { const tmr = addD(date, 1), cur = targetFor(sc, tmr); sc.overrides[tmr] = Math.max(st, cur - st); setTVal(val(tk, sc.overrides[tmr])); }}>−</button>
            <b id="tVal" style={{ flex: 1, textAlign: 'center', fontSize: 17 }}>{tVal}</b>
            <button className="stepb" data-x="t+" style={{ width: 40, height: 40 }} onClick={() => { const tmr = addD(date, 1), cur = targetFor(sc, tmr); sc.overrides[tmr] = Math.max(st, cur + st); setTVal(val(tk, sc.overrides[tmr])); }}>+</button>
          </div>
        </div>
      )}
      <button className="chip verb" style={{ width: '100%', marginTop: 18, padding: '14px 0', fontSize: 15 }} data-x="save" onClick={() => {
        dy.note = ($('#dNote') ? $('#dNote').value : '').trim(); dy.ts = new Date().toISOString();
        if (seg === 'miss' || seg === 'skip') { dy.st = seg; dy.doneAt = null; if (seg === 'skip') dy.why = why; }
        else {
          const domAmt = $('#dAmt') ? +$('#dAmt').value : NaN;
          let c = Math.max(0, Math.min(999999, Number.isFinite(domAmt) && $('#dAmt').value !== '' ? domAmt : (draft || 0)));
          if (seg === 'done') c = Math.max(c, tg);
          const was = dy.st;
          const r = Engines.setCount(sc, date, c);
          if (r.status === 'INVARIANT_REJECTED') toast('Count can never go negative');
          else if (dy.st === 'done' && was !== 'done') freezeEarn(sc, date);
        }
        save(); closeSheet(); toast('Saved ' + fD(date) + ' · ' + val(tk, achieved(sc, date)));
      }}>Save day</button>
    </div>
  );
}
function InvoiceSheet() {
  const ms = moneySchs();
  const [scId, setScId] = useState(ms[0] && ms[0].id);
  const [mon, setMon] = useState(TODAY().slice(0, 7));
  const sc = sch(scId) && !sch(scId).tombstone ? sch(scId) : null;
  const tk = sc ? task(sc.taskId) : null;
  const lines = sc ? Object.keys(sc.days).sort().filter(d => d.slice(0, 7) === mon && sc.days[d].st === 'done').map(d => ({ d, amt: achieved(sc, d) })) : [];
  const tot = lines.reduce((a, l) => a + l.amt, 0);
  const txt = () => 'INVOICE \u2014 ' + (tk ? tk.name : '') + ' \u00b7 ' + mon + '\nclient: ' + (tk && tk.client || '\u2014') + '\n' + lines.map(l => l.d + '  \u20b9' + l.amt).join('\n') + '\nTOTAL \u20b9' + tot.toLocaleString('en-IN');
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Invoice</div>
      <div className="chips" style={{ marginTop: 10 }}>
        {ms.map(x => <button key={x.id} className={'chip' + (x.id === scId ? ' verb' : '')} onClick={() => setScId(x.id)}>{task(x.taskId).name}</button>)}
      </div>
      <input className="inp" type="month" value={mon} onInput={e => setMon(e.target.value)} style={{ marginTop: 10 }} />
      <div className="card" style={{ marginTop: 10, background: 'var(--card2)', boxShadow: 'none', maxHeight: 220, overflow: 'auto' }}>
        {lines.map(l => <div key={l.d} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13 }}><span className="mut">{fD(l.d)}</span><b>\u20b9{l.amt}</b></div>)}
        {!lines.length && <div className="mut" style={{ padding: 10, textAlign: 'center' }}>no completed days in this month</div>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontWeight: 900, fontSize: 18 }}>Total<span>\u20b9{tot.toLocaleString('en-IN')}</span></div>
      <div className="chips" style={{ marginTop: 12 }}>
        <button className="chip verb" onClick={() => { const t = txt(); if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Invoice copied')).catch(() => toast('Copy blocked')); else toast('Copy blocked'); }}>Copy</button>
        <button className="chip" onClick={() => dl('invoice-' + mon + '.csv', 'date,amount\n' + lines.map(l => l.d + ',' + l.amt).join('\n') + '\ntotal,' + tot, 'text/csv')}>CSV</button>
        <button className="chip ghost" onClick={() => closeSheet()}>Close</button>
      </div>
    </div>);
}
function WeekSheet() {
  const a = weekStats(0), b = weekStats(1);
  const dlt = (x, y) => y ? Math.round((x - y) / y * 100) : (x ? 100 : 0);
  const t = TODAY();
  const ending = S.schedules.filter(sc => !sc.tombstone && sc.end && sc.end >= t && sc.end <= addD(t, 7));
  const atRisk = S.schedules.filter(sc => !sc.tombstone && streakOf(sc) > 0 && !(sc.days[t] && sc.days[t].st === 'done'));
  const Row = (l, v, d) => <div className="catrow"><span className="mut" style={{ flex: 1 }}>{l}</span><b style={{ fontSize: 13 }}>{v}</b><span className="mut" style={{ width: 52, textAlign: 'right', color: d > 0 ? 'var(--ok)' : d < 0 ? 'var(--bad)' : 'var(--mut)' }}>{d > 0 ? '\u2191' : d < 0 ? '\u2193' : '='}{Math.abs(d)}%</span></div>;
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Week in review</div>
      <div className="mut" style={{ marginTop: 2 }}>{fD(addD(t, -6))} \u2192 {fD(t)} vs prior week</div>
      <div className="card" style={{ marginTop: 12, background: 'var(--card2)', boxShadow: 'none' }}>
        {Row('tasks completed', a.done, dlt(a.done, b.done))}
        {Row('focus hours', (a.foc / 60).toFixed(1), dlt(a.foc, b.foc))}
        {Row('earned \u20b9', a.earn.toLocaleString('en-IN'), dlt(a.earn, b.earn))}
      </div>
      <div className="lbl" style={{ margin: '14px 0 6px' }}>next 7 days</div>
      {ending.map(sc => <div className="catrow" key={sc.id}><span className="catdot" style={{ '--cat': 'var(--warn)' }}></span><span className="mut" style={{ flex: 1 }}>{task(sc.taskId).name} ends</span><b style={{ fontSize: 12 }}>{fD(sc.end)}</b></div>)}
      {atRisk.map(sc => <div className="catrow" key={'r' + sc.id}><span className="catdot" style={{ '--cat': 'var(--bad)' }}></span><span className="mut" style={{ flex: 1 }}>{task(sc.taskId).name} streak at risk</span><b style={{ fontSize: 12 }}>\ud83d\udd25{streakOf(sc)}</b></div>)}
      {!ending.length && !atRisk.length && <div className="mut">clear horizon \u2014 nothing ending or at risk.</div>}
      <button className="chip ghost" style={{ width: '100%', marginTop: 14 }} onClick={() => closeSheet()}>Close</button>
    </div>);
}
function RemSheet() {
  const [on, setOn] = useState(!!(S.rem && S.rem.on));
  const [tm, setTm] = useState((S.rem && S.rem.time) || '20:00');
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Reminders</div>
      <div className="mut" style={{ marginTop: 2 }}>one gentle daily nudge while app is open</div>
      <div className="card" style={{ marginTop: 12, background: 'var(--card2)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1, fontWeight: 650, fontSize: 14 }}>Daily reminder</span>
        <span className={'sw' + (on ? ' on' : '')} onClick={async () => {
          const nx = !on;
          if (nx && typeof Notification !== 'undefined' && Notification.permission === 'default') { const p = await Notification.requestPermission(); if (p !== 'granted') toast('Notifications blocked \u2014 will toast in-app'); }
          S.rem = { on: nx, time: tm }; save(); setOn(nx); scheduleRem(); toast(nx ? 'Reminder on \u00b7 ' + tm : 'Reminder off');
        }}><i></i></span>
      </div>
      <input className="inp" type="time" value={tm} onInput={e => { setTm(e.target.value); if (S.rem) { S.rem.time = e.target.value; save(); scheduleRem(); } }} style={{ marginTop: 10 }} />
      <div className="chips" style={{ marginTop: 12 }}><button className="chip" onClick={() => fireRem()}>Test now</button><button className="chip ghost" onClick={() => closeSheet()}>Close</button></div>
    </div>);
}
function DataSheet() {
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Your data</div>
      <div className="chips" style={{ marginTop: 12 }}>
        <button className="chip verb" onClick={() => exportCSV()}>Export CSV</button>
        <button className="chip" onClick={() => dl('tellx-backup.json', JSON.stringify(Object.assign({}, S, { _v: undefined })), 'application/json')}>Export JSON</button>
      </div>
      <label className="fl" style={{ marginTop: 14 }}>import CSV \u00b7 name,unit,perDay,start[,end]</label>
      <textarea className="inp" id="impCsv" rows={3} placeholder={'read 20 pages,pages,20,2026-09-01\nsavings,\u20b9,157,2026-09-01,2026-12-31'} style={{ resize: 'vertical' }}></textarea>
      <button className="chip" style={{ marginTop: 8 }} onClick={() => { const v = ($('#impCsv') ? $('#impCsv').value : '').trim(); if (v) importCSV(v); }}>Import CSV</button>
      <label className="fl" style={{ marginTop: 14 }}>import JSON backup</label>
      <textarea className="inp" id="impJson" rows={3} placeholder="{&quot;tasks&quot;:[...],&quot;schedules&quot;:[...]}" style={{ resize: 'vertical' }}></textarea>
      <button className="chip" style={{ marginTop: 8, color: 'var(--bad)' }} onClick={() => {
        const v = ($('#impJson') ? $('#impJson').value : '').trim(); if (!v) return;
        let p; try { p = JSON.parse(v); } catch (e) { return toast('Invalid JSON'); }
        consentSheet('Replace workspace', 'Importing overwrites every plan and count on this device.', [
          { label: 'Replace', verb: 1, fn: () => { Object.keys(S).forEach(k => { if (k !== '_v') delete S[k]; }); Object.assign(S, p); S.goals = S.goals || []; S.rem = S.rem || { on: false, time: '20:00' }; save(); closeSheet(); toast('Workspace replaced'); } },
          { label: 'Cancel', fn: () => { } }]);
      }}>Import JSON</button>
      <button className="chip ghost" style={{ width: '100%', marginTop: 14 }} onClick={() => closeSheet()}>Close</button>
    </div>);
}
function PalSheet() {
  const [cur, setCur] = useState(palGet());
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Palette</div>
      <div className="mut" style={{ marginTop: 2 }}>dark-mode flavours \u00b7 light stays classic</div>
      <div className="chips" style={{ marginTop: 12 }}>
        {PALS.map(p => <button key={p[0]} className={'chip' + (cur === p[0] ? ' verb' : '')} onClick={() => { localStorage.setItem('tellx-pal', p[0]); applyPal(); setCur(p[0]); emit(); }}>{p[1]}</button>)}
      </div>
      <button className="chip ghost" style={{ width: '100%', marginTop: 14 }} onClick={() => closeSheet()}>Close</button>
    </div>);
}
function PickSheet() {
  const t = TODAY();
  const act = S.schedules.filter(sc => !sc.tombstone && inRange(sc, t));
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-.02em' }}>Today’s focus</div>
            <div style={{ marginTop: 12 }}>
        {act.map(sc => {
          const tk = task(sc.taskId);
          return (
            <button key={sc.id} className="hrow" style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }} onClick={() => { S.pick = { date: t, scId: sc.id, carried: 0 }; save(); closeSheet(); toast('⭐ Focus locked: ' + tk.name); }}>
              <span className="vicon"><svg className="ic"><use href={'#' + tk.icon} /></svg></span>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14.5 }}>{tk.name}</div><div className="mut">{val(tk, targetFor(sc, t)) + ' today · ' + catOf(tk).n}</div></div>
              {S.pick && S.pick.scId === sc.id ? <span className="pill done">picked</span> : null}
            </button>
          );
        })}
        {act.length === 0 && <div className="card" style={{ textAlign: 'center', padding: 24 }}><div className="mut">Nothing active today — create a plan first.</div></div>}
      </div>
    </div>
  );
}
function FocusSheet({ scId }) {
  const sc = sch(scId), tk = sc ? task(sc.taskId) : null;
  const [intv, setIntv] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [run, setRun] = useState(false);
  useEffect(() => { setLeft(intv * 60); setRun(false); }, [intv]);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setLeft(x => {
      if (x <= 1) {
        clearInterval(id); setRun(false);
        S.focus = S.focus || []; S.focus.push({ t: Date.now(), min: intv, scId: scId || null });
        save(); toast('🎯 Focus session logged · +' + (intv >= 25 ? 15 : 10) + ' XP');
        closeSheet(); return 0;
      }
      return x - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [run, intv]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="grab"></div>
      <div className="lbl">focus mode · task-locked</div>
      <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-.02em', marginTop: 6 }}>{tk ? tk.name : 'Deep work'}</div>
      <div className="focust">{mm + ':' + ss}</div>
      <div className="chips" style={{ justifyContent: 'center', marginTop: 6 }}>
        {[15, 25, 50].map(m => <button key={m} className={'chip' + (intv === m ? ' on' : '')} onClick={() => setIntv(m)}>{m} min</button>)}
      </div>
      <div className="chips" style={{ justifyContent: 'center', marginTop: 12 }}>
        <button className="chip verb" style={{ padding: '13px 30px', fontSize: 15 }} onClick={() => setRun(!run)}>{run ? 'Pause' : (left === intv * 60 ? 'Start focus' : 'Resume')}</button>
        <button className="chip ghost" onClick={() => closeSheet()}>End</button>
        <button className="chip" onClick={() => toggleFs()}>⛶ fullscreen</button>
      </div>
          </div>
  );
}
function AccountSheet() {
  const [err, setErr] = useState('');
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>{meCache ? 'Your account' : 'Sign in · Telly X'}</div>
      {meCache ? (
        <div>
          <div style={{ display: 'flex', gap: 11, alignItems: 'center' }}>
            <span className="vicon"><Ic n="i-user" /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, wordBreak: 'break-all' }}>{meCache.email}</div>
              <div className="mut">private workspace · fresh per user</div>
            </div>
          </div>
          <button className="chip" style={{ width: '100%', marginTop: 10, padding: '13px 0', fontSize: 14.5, color: 'var(--bad)' }} data-ax="out" onClick={() => doSignOut()}><Ic n="i-out" cls="sm" /> Log out</button>
        </div>
      ) : (
        <div>
          <label className="fl">email</label>
          <input className="inp" id="aEmail" type="email" placeholder="you@example.com" autoComplete="username" />
          <label className="fl" style={{ marginTop: 12 }}>password</label>
          <input className="inp" id="aPass" type="password" placeholder="min 6 characters" autoComplete="current-password" />
          <div className="mut" id="aErr" style={{ marginTop: 9, color: 'var(--bad)', minHeight: 16 }}>{err}</div>
          <button className="chip verb" style={{ width: '100%', marginTop: 6, padding: '13px 0', fontSize: 14.5 }} data-ax="in" onClick={async () => {
            const email = ($('#aEmail').value || '').trim().toLowerCase(), pwd = $('#aPass').value || '';
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setErr('Enter a valid email');
            if (pwd.length < 6) return setErr('Password: min 6 characters');
            let j; try { j = await api('/api/auth/login', { email, password: pwd }); } catch (e) { return setErr('Network error'); }
            if (!j.ok) return setErr(j.error || 'Failed');
            localStorage.setItem(SESSKEY, j.token); meCache = j.user;
            closeSheet(); toast('Welcome back ✓'); await enterAccountWs(j.user.id);
          }}>Sign in</button>
          <button className="chip" style={{ width: '100%', marginTop: 10, padding: '13px 0', fontSize: 14.5 }} data-ax="up" onClick={async () => {
            const email = ($('#aEmail').value || '').trim().toLowerCase(), pwd = $('#aPass').value || '';
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setErr('Enter a valid email');
            if (pwd.length < 6) return setErr('Password: min 6 characters');
            let j; try { j = await api('/api/auth/signup', { email, password: pwd }); } catch (e) { return setErr('Network error'); }
            if (!j.ok) return setErr(j.error || 'Failed');
            localStorage.setItem(SESSKEY, j.token); meCache = j.user;
            closeSheet(); toast('Account created — fresh app ready ✓'); await enterAccountWs(j.user.id);
          }}>Create account → fresh app</button>
          <div className="mut" style={{ marginTop: 11, lineHeight: 1.5 }}>Every account gets its own private, empty Telly X. Passwords are PBKDF2-hashed server-side; sessions live in Turso; logging out leaves a fresh device workspace.</div>
        </div>
      )}
    </div>
  );
}
function TfaSheet() {
  const [st, setSt] = useState(null);
  const [extra, setExtra] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { (async () => {
    if (!meCache) { closeSheet(); openAuth(); return; }
    let s; try { s = await api('/api/auth/2fa-status'); } catch (e) { toast('Network error'); closeSheet(); return; }
    if (!s.ok) { toast(s.error || 'Not signed in'); closeSheet(); return; }
    setSt(s);
  })(); }, []);
  if (!st) return <div className="grab"></div>;
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>Two-factor auth</div>
      <div className="mut" style={{ marginTop: 6, lineHeight: 1.5 }}>{st.enabled ? '2FA is ON — logins ask for a 6-digit authenticator code.' : '2FA is OFF (optional). Works with Google Authenticator, Authy, 1Password…'}</div>
      {extra}
      {st.enabled ? (
        <div>
          <label className="fl" style={{ marginTop: 12 }}>current 6-digit code</label>
          <input className="inp" id="tCode" inputMode="numeric" maxLength={6} placeholder="••••••" />
          <button className="chip" style={{ width: '100%', marginTop: 12, padding: '13px 0', fontSize: 14.5, color: 'var(--bad)' }} data-tx="off" onClick={async () => {
            const code = ($('#tCode') ? $('#tCode').value : '').trim();
            if (!/^\d{6}$/.test(code)) return setErr('Enter the 6-digit code');
            const j = await api('/api/auth/2fa-disable', { code });
            if (!j.ok) return setErr(j.error || 'Wrong code');
            closeSheet(); toast('2FA disabled');
          }}>Turn 2FA off</button>
        </div>
      ) : (
        <button className="chip verb" style={{ width: '100%', marginTop: 12, padding: '13px 0', fontSize: 14.5 }} data-tx="setup" onClick={async () => {
          const j = await api('/api/auth/2fa-setup', {});
          if (!j.ok) return setErr(j.error || 'setup failed');
          setExtra(
            <div>
              <div className="card" style={{ marginTop: 12, background: 'var(--card2)', boxShadow: 'none' }}>
                <div className="lbl">secret — type into your authenticator</div>
                <div style={{ fontFamily: 'ui-monospace,Menlo,monospace', fontSize: 13, letterSpacing: '.09em', marginTop: 7, wordBreak: 'break-all' }}>{j.secret}</div>
                <div className="mut" style={{ marginTop: 9, wordBreak: 'break-all' }}>{j.uri}</div>
              </div>
              <label className="fl" style={{ marginTop: 12 }}>confirm with a 6-digit code</label>
              <input className="inp" id="tCode" inputMode="numeric" maxLength={6} placeholder="••••••" onInput={e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); if (e.target.value.length === 6) { const b = document.querySelector('[data-tx="on"]'); if (b) b.click(); } }} />
              <button className="chip verb" style={{ width: '100%', marginTop: 12, padding: '13px 0', fontSize: 14.5 }} data-tx="on" onClick={async () => {
                const code = ($('#tCode') ? $('#tCode').value : '').trim();
                if (!/^\d{6}$/.test(code)) return setErr('Enter the 6-digit code');
                const j2 = await api('/api/auth/2fa-enable', { code });
                if (!j2.ok) return setErr(j2.error || 'Wrong code');
                closeSheet(); toast('2FA enabled ✓');
              }}>Enable 2FA</button>
            </div>
          );
        }}>Set up 2FA</button>
      )}
      <div className="mut" id="tErr" style={{ marginTop: 9, color: 'var(--bad)', minHeight: 16 }}>{err}</div>
    </div>
  );
}
function TasksSheet() {
  useVer();
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>Task types & prerequisites</div>
      <div className="mut" style={{ marginTop: 2 }}>“requires” links are DAG-validated — circles are rejected by Kahn’s algorithm</div>
      {S.tasks.map(tk => (
        <div className="card" key={tk.id} style={{ marginTop: 10, padding: 12 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="vicon" style={{ width: 34, height: 34, borderRadius: 11 }}><Ic n={tk.icon} cls="sm" /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{tk.name}</div>
              <div className="mut">{'unit: ' + tk.unit}</div>
            </div>
          </div>
          <div className="chips" style={{ marginTop: 9 }}>
            {S.tasks.filter(o => o.id !== tk.id).map(o => (
              <button key={o.id} className={'chip' + ((tk.dependsOn || []).includes(o.id) ? ' verb' : '')} onClick={() => {
                tk.dependsOn = tk.dependsOn || [];
                const adding = !tk.dependsOn.includes(o.id);
                if (adding) tk.dependsOn.push(o.id); else tk.dependsOn = tk.dependsOn.filter(x => x !== o.id);
                const graph = {}; S.tasks.forEach(t2 => graph[t2.id] = t2.dependsOn || []);
                try { Engines.validateAndSort(graph); } catch (e) { tk.dependsOn = tk.dependsOn.filter(x => x !== o.id); toast('⛔ ' + e.message); return; }
                save();
              }}>{'requires ' + o.name}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="chip verb" style={{ width: '100%', marginTop: 14, padding: '13px 0', fontSize: 15 }} onClick={() => closeSheet()}>Done</button>
    </div>
  );
}
function ConsentSheet({ title, msg, actions }) {
  return (
    <div>
      <div className="grab"></div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>{title}</div>
      <div className="mut" style={{ marginTop: 7, lineHeight: 1.55 }}>{msg}</div>
      {actions.map((a, i) => (
        <button key={i} className={'chip' + (a.verb ? ' verb' : '')} style={{ width: '100%', marginTop: 10, padding: '13px 0', fontSize: 14.5 }} data-ca={i}
          onClick={() => { closeSheet(); (a.fn || function () { })(); }}>{a.label}</button>
      ))}
    </div>
  );
}

/* ============ boot consent ============ */
function bootConsent() {
  if (localStorage.getItem(consentKey()) === 'v1') return;
  setTimeout(() => consentSheet('Welcome to Telly X',
    'Your tasks & counts live on this device. Cloud sync happens only when you choose — under your account or a sync code. No ads, no tracking. Dismissing keeps everything working.',
    [{ label: 'Continue', verb: 1, fn: () => { localStorage.setItem(consentKey(), 'v1'); toast('Welcome ✓'); } }]), 500);
}

/* ============ APP ============ */
export default function App() {
  useVer();
  const [v, setV] = useState('home');
  const [sheet, setSheet] = useState(null);
  useVer();
  const [cp, setCp] = useState(null);
  const [booted, setBooted] = useState(false);
  useEffect(() => {
    setViewState = setV; setSheetState = setSheet; setCurPlanState = setCp;
    if (themeMode() === 'system') localStorage.setItem(THEMEKEY, isDark() ? 'dark' : 'light');
    load(); applyTheme(); reconcileFreezes(); pickReconcile(); S.goals = S.goals || []; S.rem = S.rem || { on: false, time: '20:00' }; scheduleRem();
    const firstRun = !localStorage.getItem('tellx-seen') && !getToken();
    /* local-first app: drop users straight into home; account is optional */
    if (firstRun) { localStorage.setItem('tellx-seen', '1'); }
    refreshMe().then(m => {
      if (m && currentCode() !== 'u_' + m.id) { enterAccountWs(m.id); return; }
      // For signed-in users already in their account workspace, push once on boot to reconcile cloud.
      if (m && isAcctWs()) scheduleCloudPush();
    });
    if (typeof BroadcastChannel !== 'undefined') {
      tabCoord = new BroadcastChannel('tellx-tab');
      tabCoord.onmessage = e => { const m = e.data; if (m && m.key === wsKey() && m.v !== (S._v || 0)) { load(); emit(); } };
    }
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => { });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__deferredPrompt = e; const el = $('#mInstall'); if (el) el.style.display = ''; });
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) { const el = $('#mInstall'); if (el) el.style.display = 'none'; }
    if (!firstRun) bootConsent();
    setBooted(true);
    Object.defineProperty(window, 'S', { get: () => S, configurable: true });
    try { window.go = nav; } catch (e) { }
    window.tellxGo = nav; window.getToken = getToken; window.task = task; window.loadDemo = loadDemo;
  }, []);
  /* v7.1 fx (post-boot shell): FAB morph + home stagger + float particles */
  useEffect(() => {
    if (!booted) return;
    const sheetEl = document.getElementById('sheet'), homeEl = document.getElementById('v-home');
    if (sheetEl) new MutationObserver(() => { const f = document.getElementById('fabAdd'); if (f) f.classList.toggle('open', sheetEl.classList.contains('on')); }).observe(sheetEl, { attributes: true, attributeFilter: ['class'] });
    if (homeEl) new MutationObserver(() => { const t = document.getElementById('todayCards'); if (t && homeEl.classList.contains('on')) { t.classList.remove('anim'); void t.offsetWidth; t.classList.add('anim'); } }).observe(homeEl, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-act="add"],[data-x="add"]');
      if (!b || b.hasAttribute('disabled')) return;
      const r = b.getBoundingClientRect(), sp = document.createElement('span');
      sp.className = 'float'; sp.textContent = (b.textContent || '').trim();
      sp.style.left = (r.left + r.width / 2) + 'px'; sp.style.top = (r.top - 4) + 'px';
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 900);
    }, true);
  }, [booted]);
  useEffect(() => { view = v; }, [v]);
  useEffect(() => { document.body.dataset.focus = (sheet && sheet.type === 'focus') ? '1' : ''; }, [sheet]);
  useEffect(() => { curPlan = cp; }, [cp]);
  if (!booted) return <div dangerouslySetInnerHTML={{ __html: DEFS }} />;
  const dark = isDark();
  return (
    <div>
      <div dangerouslySetInnerHTML={{ __html: DEFS }} />
      <div className="app">
        <div className="top">
          <div className="tdate" id="topDate">{fDw(TODAY()) + ' · ' + fD(TODAY())}</div>
          <div className="spacer"></div>
          <button className="syncchip" id="syncChip" data-s={syncSt} onClick={() => { if (syncSt === 'fail') scheduleCloudPush(); }} aria-label="Cloud status"><i></i>{({ off: 'Local only', local: 'Saving\u2026', syncing: 'Saving to cloud\u2026', synced: 'Saved to cloud', fail: 'Cloud save failed · retry' })[syncSt]}</button>
          <button className="gbtn" id="acctBtn" title="Profile & settings" onClick={() => nav('more')}>
            {meCache ? <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--grad)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800 }}>{((meCache.email || 'T')[0]).toUpperCase()}</span> : <Ic n="i-user" cls="sm" />}
          </button>
          <button className="gbtn" id="themeBtn" title="Switch Soft Glass / Onyx Glass" onClick={toggleTheme}>
            <Ic n={dark ? 'i-sun' : 'i-moon'} cls="sm" />
          </button>
        </div>
        <HomeView />
        <PlansView />
        <HabitsView />
        <SearchView />
        <StatsView />
        <MoreView />
        <AuthView />
      </div>
      {v !== 'auth' && (<>
      <div className="dockwrap">
        <div className="dockpill">
          <button className={'tab' + (v === 'home' ? ' on' : '')} data-v="home" aria-label="Home" onClick={() => { curPlan = null; setCp(null); nav('home'); }}><Ic n={v === 'home' ? 'i-home-f' : 'i-home'} /><span>Home</span></button>
          <button className={'tab' + (v === 'stats' ? ' on' : '')} data-v="stats" aria-label="Stats" onClick={() => { curPlan = null; setCp(null); nav('stats'); }}><Ic n={v === 'stats' ? 'i-chart-f' : 'i-chart'} /><span>Stats</span></button>
          <button className={'tab' + (v === 'plans' ? ' on' : '')} data-v="plans" aria-label="Plans" onClick={() => { curPlan = null; setCp(null); nav('plans'); }}><Ic n={v === 'plans' ? 'i-list-f' : 'i-list'} /><span>Plans</span></button>
          <button className={'tab' + (v === 'more' ? ' on' : '')} data-v="more" aria-label="Settings" onClick={() => { curPlan = null; setCp(null); nav('more'); }}><Ic n={v === 'more' ? 'i-gear-f' : 'i-gear'} /><span>Settings</span></button>
        </div>
        <button className="fab" id="fabAdd" aria-label="New plan" onClick={() => planSheet(null)}><Ic n="i-plus" cls="lg" /></button>
      </div>
      </>)}
      <div className={'overlay' + (sheet ? ' on' : '')} id="ov" onClick={() => closeSheet()}></div>
      <div className={'sheet' + (sheet ? ' on' : '')} id="sheet">
        {sheet && sheet.type === 'detail' && <DetailSheet scId={sheet.scId} />}
        {sheet && sheet.type === 'plan' && <PlanSheet editId={sheet.editId} />}
        {sheet && sheet.type === 'day' && <DaySheet scId={sheet.scId} date={sheet.date} />}
        {sheet && sheet.type === 'pick' && <PickSheet />}
        {sheet && sheet.type === 'invoice' && <InvoiceSheet />}
        {sheet && sheet.type === 'week' && <WeekSheet />}
        {sheet && sheet.type === 'rem' && <RemSheet />}
        {sheet && sheet.type === 'data' && <DataSheet />}
        {sheet && sheet.type === 'pal' && <PalSheet />}
        {sheet && sheet.type === 'focus' && <FocusSheet scId={sheet.scId} />}
        {sheet && sheet.type === 'account' && <AccountSheet />}
        {sheet && sheet.type === 'tfa' && <TfaSheet />}
        {sheet && sheet.type === 'tasks' && <TasksSheet />}
        {sheet && sheet.type === 'consent' && <ConsentSheet title={sheet.title} msg={sheet.msg} actions={sheet.actions} />}
      </div>
      <div className="toast" id="toast"></div>
    </div>
  );
}
