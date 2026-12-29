// Có mạng: lấy bản mới rồi cất. Mất mạng: dùng bản đã cất. Sửa game thì tăng số của CACHE.
const CACHE = 'sanquai-v2';
const FILES = ['./', './index.html', './app.css', './app.js', './de.js', './quai.js', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
for (const id of 'so bang an hinh gap nc do bt lv boss mix sai'.split(' ')) {
  for (const mood of ['ok', 'ouch', 'love']) FILES.push('./img/' + id + '-' + mood + '.webp');
}
for (const id of ['title', 'bg-map', 'bg-tran', 'vuong-mien']) FILES.push('./img/' + id + '.webp');
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sanquai-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })
    .catch(() => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }))));
});
