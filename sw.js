// Service worker: cache-first untuk semua berkas statis. Naikkan VERSI setiap rilis.
const VERSI = 'spek-bm-v3';
const BERKAS = [
  './', './index.html', './gaya.css', './manifest.webmanifest',
  './src/aturan/rentang.js',
  './src/aturan/seksi-3.js',
  './src/aturan/seksi-5-1.js',
  './src/aturan/seksi-6-1.js',
  './src/aturan/seksi-6-3.js',
  './src/aturan/seksi-7-1.js',
  './src/aturan/sumber.js',
  './src/ekspor/template.js',
  './src/ekspor/xlsx.js',
  './src/hitung/angka.js',
  './src/hitung/aspal.js',
  './src/hitung/beton.js',
  './src/hitung/formulir.js',
  './src/hitung/gradasi.js',
  './src/hitung/hasil.js',
  './src/hitung/iri.js',
  './src/hitung/kepadatan.js',
  './src/hitung/lapis-resap.js',
  './src/hitung/lfa.js',
  './src/hitung/penampang.js',
  './src/hitung/tebal.js',
  './src/hitung/tempel.js',
  './src/hitung/volumetrik.js',
  './src/ui/app.js',
  './src/ui/kalk/aspal-tonase.js',
  './src/ui/kalk/beton-kuat-tekan.js',
  './src/ui/kalk/beton-volume.js',
  './src/ui/kalk/galian.js',
  './src/ui/kalk/gradasi.js',
  './src/ui/kalk/iri.js',
  './src/ui/kalk/kepadatan.js',
  './src/ui/kalk/lapis-resap.js',
  './src/ui/kalk/lfa.js',
  './src/ui/kalk/penampang-umum.js',
  './src/ui/kalk/tebal.js',
  './src/ui/kalk/timbunan.js',
  './src/ui/kalk/volumetrik.js',
  './src/ui/komponen.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(BERKAS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok) { const salin = res.clone(); caches.open(VERSI).then((c) => c.put(e.request, salin)); }
    return res;
  })));
});
