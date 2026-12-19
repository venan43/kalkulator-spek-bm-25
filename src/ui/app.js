// Router #hash dan daftar kalkulator.
import { h, ganti, renderKalkulator, kepalaCetak } from './komponen.js';

/** Daftar kalkulator; tiap modul mengekspor default sebuah definisi (lihat komponen.renderKalkulator). */
export const daftarKalkulator = [
  { id: 'galian', grup: 'Kuantitas', judul: 'Galian – 3.1', ringkas: 'm³, luas ujung rata-rata dari penampang', muat: () => import('./kalk/galian.js') },
  { id: 'timbunan', grup: 'Kuantitas', judul: 'Timbunan – 3.2', ringkas: 'm³ terpadatkan dari penampang', muat: () => import('./kalk/timbunan.js') },
  { id: 'lfa', grup: 'Kuantitas', judul: 'Lapis Fondasi Agregat – 5.1', ringkas: 'm³ dari penampang Gambar × panjang', muat: () => import('./kalk/lfa.js') },
  { id: 'lapis-resap', grup: 'Kuantitas', judul: 'Lapis Resap / Perekat – 6.1', ringkas: 'liter residu dibayar', muat: () => import('./kalk/lapis-resap.js') },
  { id: 'aspal-tonase', grup: 'Kuantitas', judul: 'Campuran Beraspal Panas – 6.3', ringkas: 'ton bersih per segmen + faktor IRI', muat: () => import('./kalk/aspal-tonase.js') },
  { id: 'beton-volume', grup: 'Kuantitas', judul: 'Beton – 7.1', ringkas: 'm³ terpasang + potongan harga mutu', muat: () => import('./kalk/beton-volume.js') },
  { id: 'beton-kuat-tekan', grup: 'Mutu', judul: 'Kuat Tekan Beton – 7.1', ringkas: 'rata-rata 3 set berturut-turut', muat: () => import('./kalk/beton-kuat-tekan.js') },
  { id: 'kepadatan', grup: 'Mutu', judul: 'Kepadatan Lapangan – 3.2 / 5.1 / 6.3', ringkas: 'tiap titik terhadap kepadatan acuan', muat: () => import('./kalk/kepadatan.js') },
  { id: 'tebal', grup: 'Mutu', judul: 'Tebal & Toleransi – 5.1 / 6.3', ringkas: 'tebal, elevasi LFA, core aspal', muat: () => import('./kalk/tebal.js') },
  { id: 'gradasi', grup: 'Mutu', judul: 'Gradasi Agregat – 5.1 / 6.3', ringkas: '% lolos terhadap amplop tabel', muat: () => import('./kalk/gradasi.js') },
  { id: 'volumetrik', grup: 'Mutu', judul: 'Sifat Campuran Beraspal – 6.3', ringkas: 'VIM, VMA, VFB + toleransi komposisi', muat: () => import('./kalk/volumetrik.js') },
  { id: 'iri', grup: 'Mutu', judul: 'IRI Awal Rata-rata – 6.3', ringkas: 'Tabel 6.3.7.2 → faktor Tabel 6.3.8.1', muat: () => import('./kalk/iri.js') },
];

const isi = document.getElementById('isi');

function beranda() {
  const grup = ['Kuantitas', 'Mutu'];
  document.title = 'Kalkulator Spesifikasi Umum 2025 Bina Marga';
  ganti(isi,
    h('h1', {}, 'Kalkulator Spesifikasi Umum 2025'),
    h('p', { class: 'catatan' }, 'Kuantitas untuk pembayaran dan pemeriksaan mutu menurut Spesifikasi Umum 2025 Bina Marga. ',
      'Setiap hasil menunjukkan dasar seksi, tabel, dan halaman. Isian hanya tersimpan di perangkat ini.'),
    kepalaCetak(document.getElementById('kepala-cetak')),
    grup.map((g) => [
      h('h2', {}, g === 'Kuantitas' ? 'Kuantitas (pengukuran untuk pembayaran)' : 'Pemeriksaan mutu'),
      h('ul', { class: 'grup-menu' }, daftarKalkulator.filter((k) => k.grup === g).map((k) =>
        h('li', {}, h('a', { href: `#/${k.id}` }, k.judul, h('small', {}, k.ringkas))))),
    ]),
  );
}

async function rute() {
  const id = location.hash.replace(/^#\/?/, '');
  const k = daftarKalkulator.find((x) => x.id === id);
  if (!k) return beranda();
  const def = (await k.muat()).default;
  document.title = `${def.judul} – Kalkulator Spek BM 2025`;
  renderKalkulator(isi, def);
  isi.querySelector('h1').after(kepalaCetak(document.getElementById('kepala-cetak')));
  isi.focus();
}

window.addEventListener('hashchange', rute);
rute();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* offline tidak tersedia */ });
}
