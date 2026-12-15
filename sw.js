const CACHE_NAME = 'gh-remake-v2.0';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons.pack?v=2.0',
  './assets/portraits.pack?v=2.0',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const cl = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, cl)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  e.respondWith(
    fetch(new Request(req, { cache: 'no-store' }))
      .then((res) => {
        if (res && res.ok) {
          const cl = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, cl)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
