// 고칠 때마다 V 를 올리면 휴대폰의 앱이 스스로 새 판으로 바뀐다 (기록은 그대로)
const V = 'mw-e3-1.4.0';
const FILES = ['./', 'index.html', 'style.css', 'only.js', 'content.js', 'korean.js', 'hard.js', 'hangul.js', 'norepeat.js', 'library.js', 'library.css', 'wordbook.js', 'wordbook.css', 'fx.js', 'game.js', 'story.js', 'story.css', 'story-data.js', 'listen.js', 'listen.css', 'listen-data.js', 'num.js', 'num.css', 'num-data.js', 'arena/arena.css', 'arena/exam.js', 'arena/arena.js', 'arena/three.js', 'arena/models.js', 'arena/play.js', 'arena/cover.webp', 'drive/drive.js', 'drive/drive.css', 'manifest.webmanifest', 'img/icon-192.png', 'img/icon-512.png',
  'img/bg1.webp', 'img/bg2.webp', 'img/bg3.webp', 'img/hero_ready.webp', 'img/hero_cast.webp', 'img/hero_win.webp', 'img/hero_tired.webp',
  ...Array.from({ length: 12 }, (_, i) => `img/m${i + 1}.webp`), 'img/m13.webp', 'img/m13k.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mw-e3-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
