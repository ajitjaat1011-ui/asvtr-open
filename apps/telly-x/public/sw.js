/* TELLY X service worker v5 — offline shell only; NEVER caches /api (private data) */
const CACHE = 'tellyx-shell-v5';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png', '/icons/favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // API: network only, no cache — auth/sync responses must never be stored
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(req).catch(() => Response.json({ offline: true }, { status: 503 }))
    );
    return;
  }

  // version.json: network first (APK self-update compares it; stale = phantom prompts)
  if (url.pathname === '/version.json') {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req)));
    return;
  }

  // Navigations: network first, cache per path, fall back to that path then the shell
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(url.pathname, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(url.pathname).then(m => m || caches.match('/')))
    );
    return;
  }

  // Static assets: cache first, then network + cache
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }))
  );
});
