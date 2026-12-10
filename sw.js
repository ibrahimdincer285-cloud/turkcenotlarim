// Çevrimdışı önbellek. Dosya eklediğinde/değiştirdiğinde SURUM'u artır.
const SURUM = 'calisma-odasi-v5';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  './notlar/basliklar.js', './notlar/sinavlar.js', './notlar/turk-dili.js', './notlar/turk-dil-bilgisi.js', './notlar/inkilap.js',
  './notlar/yabanci-dil.js', './notlar/bilisim.js', './notlar/edebiyat.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Önce önbellek, arkada güncelle (sonradan eklenecek not dosyaları da otomatik önbelleğe girer)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => cached);
    return cached || net;
  }));
});
