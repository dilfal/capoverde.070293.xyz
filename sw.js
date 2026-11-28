const CACHE = 'cv-v2';
const PRECACHE = [
  '/', '/index.html', '/site.webmanifest',
  '/pwa/manifest-icon-192.maskable.png', '/pwa/manifest-icon-512.maskable.png',
  '/pwa/apple-icon-180.png', '/pwa/favicon-196.png',
  '/img/cova.jpg', '/img/fontainhas.jpg', '/img/gatas.jpg', '/img/laginha.jpg',
  '/img/mindelo.jpg', '/img/paul.jpg', '/img/pontadosol.jpg', '/img/tartaruga.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isPage = req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html';
  if (isPage) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req)
          .then((r) => r || caches.match('/index.html'))
          .then((r) => r || caches.match('/'))
          .then((r) => r || new Response('Offline', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}})))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
