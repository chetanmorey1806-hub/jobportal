// JobNexa24 service worker: makes the site installable and opens it even on a weak connection.
// - Pages: network first, the saved copy when offline.
// - /assets/*: file names change with every build, so the saved copy is always right.
// - Job API and Supabase (accounts) are never cached: students must see live data.
const CACHE = 'jobnexa24-v4';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/favicon.png', '/logo.png', '/splash.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    // Every route is the same index.html, so one saved copy serves them all.
    e.respondWith(fetch(req)
      .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/', copy)); } return res; })
      .catch(() => caches.match('/')));
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }

  // Icons and other small files: saved copy at once, refreshed in the background.
  e.respondWith(caches.match(req).then((hit) => {
    const fresh = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || fresh;
  }));
});

// Phone notifications sent by api/deliver.js: { title, body, url, tag }
self.addEventListener('push', (e) => {
  let n = {};
  try { n = e.data.json(); } catch { /* show the default text */ }
  e.waitUntil(self.registration.showNotification(n.title || 'JobNexa24', {
    body: n.body || 'You have a new update.',
    icon: '/icons/icon-192.png',
    badge: '/favicon-32.png',
    tag: n.tag,
    data: { url: n.url || '/notifications' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (tabs) => {
    const tab = tabs.find((t) => new URL(t.url).origin === url.origin);
    if (tab) {
      try { await tab.navigate(url.href); return await tab.focus(); } catch { /* open a new one */ }
    }
    return self.clients.openWindow(url.href);
  }));
});
