/* =========================================================
 * PRIME ADVENTURE — Service Worker
 * Menyimpan file aplikasi agar bisa dibuka OFFLINE setelah dipasang.
 * Naikkan VERSION setiap kali file aplikasi diubah.
 * ========================================================= */
const VERSION = 'pa-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png',
  './js/core/math.js', './js/core/storage.js', './js/core/audio.js', './js/core/game.js',
  './js/ui/dom.js', './js/ui/primo.js', './js/ui/effects.js',
  './js/tasks/basic.js', './js/tasks/sieve.js', './js/tasks/factor.js', './js/tasks/primality.js',
  './js/content/world1.js', './js/content/world2.js', './js/content/world3.js', './js/content/world4.js', './js/content/world5.js',
  './js/content/evaluation.js',
  './js/pages/runner.js', './js/pages/auth.js', './js/pages/home.js', './js/pages/map.js',
  './js/pages/mission.js', './js/pages/evaluation.js', './js/pages/profile.js',
  './js/app.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Jaringan dulu (agar selalu versi terbaru), cadangan dari cache saat offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))),
  );
});
