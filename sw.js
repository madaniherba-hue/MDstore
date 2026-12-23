/* Service worker: hanya menyimpan "cangkang" halaman pembungkus (ikon, tampilan awal) agar aplikasi cepat terbuka.
   Isi aplikasi (Apps Script) selalu diambil langsung dari internet, tidak pernah disimpan di sini. */
const V = 'mdstore-shell-v3';
const ASSETS = ['./', 'index.html', 'config.js', 'manifest.webmanifest?v=2', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // jaringan dulu (perubahan tautan/ikon langsung berlaku), cadangan dari penyimpanan bila offline
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
