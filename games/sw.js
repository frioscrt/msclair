// Cho trang kho mở được cả khi mất mạng.
// Có mạng: lấy bản mới nhất rồi cất. Mất mạng: dùng bản đã cất.
const CACHE = 'games-v33';
const FILES = ['./', './index.html', './kho.js', './icon.svg', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './mystery-box/', './mystery-box/index.html', './mystery-box/icon.svg', './boat-race/', './boat-race/index.html', './boat-race/icon.svg', './bowling/', './bowling/index.html', './bowling/icon.svg', './land-explorers/', './land-explorers/index.html', './land-explorers/icon.svg', './whack-a-mole/', './whack-a-mole/index.html', './whack-a-mole/icon.svg', './whack-a-mole/img/bg.webp', './whack-a-mole/img/bomb.webp', './whack-a-mole/img/boom.webp', './whack-a-mole/img/giant.webp', './whack-a-mole/img/gold-hit.webp', './whack-a-mole/img/gold.webp', './whack-a-mole/img/hammer.webp', './whack-a-mole/img/hill-empty.webp', './whack-a-mole/img/hill-gone.webp', './whack-a-mole/img/hill.webp', './whack-a-mole/img/hole-front.webp', './whack-a-mole/img/hole.webp', './whack-a-mole/img/mole-cheer.webp', './whack-a-mole/img/mole-hit.webp', './whack-a-mole/img/mole.webp', './whack-a-mole/img/rad-hit.webp', './whack-a-mole/img/rad.webp', './whack-a-mole/img/title.webp', './star-collector/', './star-collector/index.html', './star-collector/icon.svg', './fort-battle/', './fort-battle/index.html', './fort-battle/icon.svg', './fort-battle/img/bg.webp', './fort-battle/img/fort-blue-0.webp', './fort-battle/img/fort-blue-1.webp', './fort-battle/img/fort-blue-2.webp', './fort-battle/img/fort-green-0.webp', './fort-battle/img/fort-green-1.webp', './fort-battle/img/fort-green-2.webp', './fort-battle/img/fort-orange-0.webp', './fort-battle/img/fort-orange-1.webp', './fort-battle/img/fort-orange-2.webp', './fort-battle/img/fort-pink-0.webp', './fort-battle/img/fort-pink-1.webp', './fort-battle/img/fort-pink-2.webp', './fort-battle/img/fx-ball.webp', './fort-battle/img/fx-boom.webp', './fort-battle/img/fx-dome.webp', './fort-battle/img/fx-flame.webp', './fort-battle/img/fx-heart-off.webp', './fort-battle/img/fx-heart.webp', './fort-battle/img/fx-smoke.webp', './fort-battle/img/item-bomb.webp', './fort-battle/img/item-cannon.webp', './fort-battle/img/item-lightning.webp', './fort-battle/img/item-oops.webp', './fort-battle/img/item-poison.webp', './fort-battle/img/item-potion.webp', './fort-battle/img/item-shield.webp', './fort-battle/img/ruin-blue.webp', './fort-battle/img/ruin-green.webp', './fort-battle/img/ruin-orange.webp', './fort-battle/img/ruin-pink.webp', './fort-battle/img/sol-blue-cheer.webp', './fort-battle/img/sol-blue-ouch.webp', './fort-battle/img/sol-blue-stand.webp', './fort-battle/img/sol-green-cheer.webp', './fort-battle/img/sol-green-ouch.webp', './fort-battle/img/sol-green-stand.webp', './fort-battle/img/sol-orange-cheer.webp', './fort-battle/img/sol-orange-ouch.webp', './fort-battle/img/sol-orange-stand.webp', './fort-battle/img/sol-pink-cheer.webp', './fort-battle/img/sol-pink-ouch.webp', './fort-battle/img/sol-pink-stand.webp', './fort-battle/img/title.webp', './basketball/', './basketball/index.html', './basketball/icon.svg', './basketball/img/ball-gold.webp', './basketball/img/ball.webp', './basketball/img/board.webp', './basketball/img/floor.webp', './basketball/img/fx-dust.webp', './basketball/img/fx-ring.webp', './basketball/img/fx-score.webp', './basketball/img/fx-wind.webp', './basketball/img/hand.webp', './basketball/img/hoop.webp', './basketball/img/title.webp', './basketball/img/wall.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('kho-') || k.startsWith('games-')) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // bộ câu hỏi có ?t=... để luôn lấy bản mới; cất theo đường dẫn không có ?t
  const key = url.origin + url.pathname;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(key).then((r) => r || caches.match(req)))
  );
});
