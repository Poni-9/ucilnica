// Najprej omrežje (da so posodobitve takoj vidne), brez povezave pa iz predpomnilnika.
const CACHE = 'ucilnica-v6';
const DATOTEKE = ['./', 'index.html', 'plan.js', 'sims.js', 'videofeed.js', 'lekcije.js', 'vaje.js', 'lekcije/lib.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATOTEKE))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('/video/') || e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => { const k = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
