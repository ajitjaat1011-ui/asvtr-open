/**
 * PRIV SPACA — Routes — admin (Orbit OS × AS&VTR Command Center)
 *
 * Full platform telemetry, user governance, post/story takedown (IT Rules 2021
 * Rule 3(2)), message moderation, synthetic test-bot purge, and system broadcast.
 */

import { app } from '../lib/app.js';
import { cfg } from '../lib/config.js';
import { fetchDatabase, saveDatabase } from '../lib/db.js';
import { isAdminUser, isStoryRecord, isSyntheticBotUser, nowMs, sanitizeText, sanitizeUser } from '../lib/helpers.js';
import { requireAdmin, requireAuth } from '../lib/middleware.js';
import { isDbConfigured, upsertUser } from '../lib/store.js';

app.post('/api/admin/unlock', requireAuth, async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const key = String(body.key || '').trim();
  const validKeys = new Set([cfg.VIP_UNLOCK_KEY, '', ''].filter(Boolean));
  if (!key || !validKeys.has(key)) {
    return c.json({ error: 'Invalid Admin Command Key' }, 403);
  }
  const db = await fetchDatabase({ fresh: true });
  const u = (db.users || []).find(x => x.id === c.get('userId'));
  if (!u) return c.json({ error: 'User not found' }, 404);
  u.verified = true;
  u.isOwner = true;
  u.isAdmin = true;
  u.verifiedAt = u.verifiedAt || nowMs();
  await saveDatabase(db, false);
  if (isDbConfigured()) await upsertUser(u);
  return c.json({ ok: true, user: { ...sanitizeUser(u, true), isOwner: true, isAdmin: true } });
});

app.get('/api/admin/summary', requireAdmin, async (c) => {
  const db = c.get('adminDb') || await fetchDatabase({ fresh: true });
  const now = nowMs();
  const rawUsers = (db.users || []).filter(u => !u.deletedAt);
  const allPosts = (db.posts || []).filter(p => !p.deletedAt);
  const allMessages = (db.messages || []).filter(m => !m.deletedAt);

  const users = rawUsers.map(u => {
    const isBot = isSyntheticBotUser(u);
    const hb = (db.heartbeat && db.heartbeat[u.id]) || 0;
    return {
      ...sanitizeUser(u, true),
      isAdmin: isAdminUser(u),
      isBot,
      online: now - hb < 60000,
      lastSeen: hb,
      followersCount: Array.isArray(u.followers) ? u.followers.length : 0,
      followingCount: Array.isArray(u.following) ? u.following.length : 0,
      blockedCount: Array.isArray(u.blocked) ? u.blocked.length : 0,
      hasE2EE: !!u.publicKey,
    };
  }).sort((a, b) => (Number(b.isAdmin) - Number(a.isAdmin)) || (Number(a.isBot) - Number(b.isBot)) || ((b.createdAt || 0) - (a.createdAt || 0)));

  const realUsers = users.filter(u => !u.isBot);
  const botUsers = users.filter(u => u.isBot);
  const stories = allPosts.filter(p => isStoryRecord(p));
  const feedPosts = allPosts.filter(p => !isStoryRecord(p));

  const userById = new Map(rawUsers.map(u => [u.id, u]));
  const recentPosts = allPosts.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 60).map(p => {
    const au = userById.get(p.userId);
    return {
      id: p.id,
      userId: p.userId,
      authorName: (au && (au.displayName || au.username)) || 'Member',
      authorHandle: (au && au.username) || 'member',
      isStory: isStoryRecord(p),
      text: p.text || '',
      imageUrl: p.imageUrl || (Array.isArray(p.images) && p.images[0]) || null,
      likeCount: Array.isArray(p.likes) ? p.likes.length : 0,
      commentCount: Array.isArray(p.comments) ? p.comments.length : 0,
      createdAt: p.createdAt || 0,
    };
  });

  const recentMessages = allMessages.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 60).map(m => {
    const au = userById.get(m.userId);
    return {
      id: m.id,
      roomId: m.roomId || 'general-group',
      userId: m.userId,
      authorName: (au && (au.displayName || au.username)) || 'Member',
      authorHandle: (au && au.username) || 'member',
      encrypted: !!m.encrypted,
      text: m.encrypted ? '🔒 E2EE AES-256-GCM Sealed Payload' : (m.text || (m.imageUrl ? '📷 Media attachment' : '')),
      createdAt: m.createdAt || 0,
    };
  });

  return c.json({
    ok: true,
    stats: {
      users: realUsers.length,
      totalUsersRaw: users.length,
      botUsers: botUsers.length,
      onlineUsers: realUsers.filter(u => u.online).length,
      verifiedUsers: realUsers.filter(u => u.verified).length,
      e2eeUsers: realUsers.filter(u => u.hasE2EE).length,
      posts: feedPosts.length,
      stories: stories.length,
      messages: allMessages.length,
      notifications: (db.notifications || []).length,
    },
    system: {
      engine: 'Orbit OS × AS&VTR Omni-Engine v2.0',
      edgeRegion: 'ap-south-1 (Mumbai, IN)',
      e2eeCipher: 'ECDH P-256 + AES-256-GCM',
      passwordKdf: 'PBKDF2-HMAC-SHA256 (600,000 iter)',
      passkeyWebAuthn: 'Enabled (FIDO2 / Biometric)',
      webrtcSignaling: 'DTLS-SRTP P2P Active',
      compliance: 'DPDP Act 2023 · IT Rules 2021 Rule 3(2) (24h SLA)',
    },
    users,
    recentPosts,
    recentMessages,
  });
});

app.post('/api/admin/toggle-verify', requireAdmin, async (c) => {
  const { userId } = await c.req.json().catch(() => ({}));
  if (!userId) return c.json({ error: 'userId required' }, 400);
  const db = await fetchDatabase({ fresh: true });
  const u = (db.users || []).find(x => x.id === userId);
  if (!u) return c.json({ error: 'User not found' }, 404);
  u.verified = !u.verified;
  u.verifiedAt = u.verified ? nowMs() : null;
  await saveDatabase(db, false);
  if (isDbConfigured()) await upsertUser(u);
  return c.json({ ok: true, verified: u.verified, userId: u.id });
});

app.post('/api/admin/delete-post', requireAdmin, async (c) => {
  const { postId } = await c.req.json().catch(() => ({}));
  if (!postId) return c.json({ error: 'postId required' }, 400);
  const db = await fetchDatabase({ fresh: true });
  const p = (db.posts || []).find(x => x.id === postId);
  if (!p) return c.json({ error: 'Post not found' }, 404);
  p.deletedAt = nowMs();
  await saveDatabase(db, false);
  return c.json({ ok: true });
});

app.post('/api/admin/delete-message', requireAdmin, async (c) => {
  const { messageId } = await c.req.json().catch(() => ({}));
  if (!messageId) return c.json({ error: 'messageId required' }, 400);
  const db = await fetchDatabase({ fresh: true });
  const m = (db.messages || []).find(x => x.id === messageId);
  if (!m) return c.json({ error: 'Message not found' }, 404);
  m.deletedAt = nowMs();
  await saveDatabase(db, false);
  return c.json({ ok: true });
});

app.post('/api/admin/delete-user', requireAdmin, async (c) => {
  const { userId } = await c.req.json().catch(() => ({}));
  if (!userId) return c.json({ error: 'userId required' }, 400);
  const db = await fetchDatabase({ fresh: true });
  const u = (db.users || []).find(x => x.id === userId);
  if (!u) return c.json({ error: 'User not found' }, 404);
  if (isAdminUser(u)) return c.json({ error: 'Cannot delete an owner/admin account' }, 403);
  u.deletedAt = nowMs();
  db.users = (db.users || []).filter(x => x.id !== userId);
  for (const p of db.posts || []) if (p.userId === userId) p.deletedAt = nowMs();
  for (const m of db.messages || []) if (m.userId === userId) m.deletedAt = nowMs();
  await saveDatabase(db, false);
  return c.json({ ok: true });
});

app.post('/api/admin/purge-bots', requireAdmin, async (c) => {
  const db = await fetchDatabase({ fresh: true });
  const before = (db.users || []).length;
  const botIds = new Set((db.users || []).filter(u => !isAdminUser(u) && isSyntheticBotUser(u)).map(u => u.id));
  db.users = (db.users || []).filter(u => !botIds.has(u.id));
  for (const p of db.posts || []) if (botIds.has(p.userId)) p.deletedAt = nowMs();
  for (const m of db.messages || []) if (botIds.has(m.userId)) m.deletedAt = nowMs();
  await saveDatabase(db, false);
  return c.json({ ok: true, purgedCount: before - db.users.length });
});

app.post('/api/admin/broadcast', requireAdmin, async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const text = sanitizeText(String(body.text || ''), 280).trim();
  const clear = !!body.clear;
  const db = await fetchDatabase({ fresh: true });
  if (clear || !text) {
    db.systemBroadcast = null;
  } else {
    db.systemBroadcast = {
      id: 'bc_' + nowMs(),
      text,
      level: ['info', 'mint', 'coral'].includes(body.level) ? body.level : 'coral',
      createdAt: nowMs(),
    };
  }
  await saveDatabase(db, false);
  return c.json({ ok: true, broadcast: db.systemBroadcast || null });
});
