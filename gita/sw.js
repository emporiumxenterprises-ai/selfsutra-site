// Offline: keep the app, its data and fonts on the device after the first visit.
const C = 'gita-v1';
const FILES = ['/gita/', '/gita/index.html', '/gita/astro.js', '/gita/gita.json', '/gita/narada.json', '/gita/manifest.webmanifest', '/fonts.css',
  '/fonts/unbounded_regular.woff2', '/fonts/eb_garamond_regular.woff2', '/fonts/eb_garamond_italic.woff2', '/fonts/yatra_one.woff2', '/fonts/tinos_regular.woff2', '/fonts/righteous.woff2',
  '/icon-32.png', '/icon-180.png', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('/gita/'))));
});
