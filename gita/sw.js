// Offline cache for the Gita web app. Bump the version when files change.
// ribhu.json (5 MB) is not in the list: it is kept the first time someone opens the Ribhu Gita. Recordings in /voice/ always come from the network.
const V = 'gita-v12';
const FILES = ['./', 'index.html', 'data.js', 'kt.js', 'astro.js', 'sky.js', 'app.js', 'screens-main.js', 'screens-explore.js', 'screens-practice.js', 'screens-ai.js', 'kapila.json', 'screens-akash.js', 'kaal.js', 'screens-more.js', 'screens-new.js', 'screens-discuss.js', 'avadhuta.json', 'jivanmukta.json',
  'gita.json', 'ui_strings.json', 'guidance.json', 'bhaktas.json', 'narada.json', 'words.json', 'purports.json', 'live_shlokas.json', 'voice_times.json', 'life_qa.json', 'dilemmas.json', 'calendar.json', 'manifest.webmanifest',
  '/fonts.css', '/fonts/unbounded_light.woff2', '/fonts/unbounded_regular.woff2', '/fonts/yatra_one.woff2', '/fonts/tinos_regular.woff2', '/fonts/righteous.woff2',
  '/fonts/eb_garamond_regular.woff2', '/fonts/eb_garamond_medium.woff2', '/fonts/eb_garamond_italic.woff2', '/icon-32.png', '/icon-180.png', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gita-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // sandhya music: cache the first time it's played
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok && url.origin === location.origin && (url.pathname.includes('/audio/') || url.pathname.startsWith('/gita/'))) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match('index.html'))));
});
