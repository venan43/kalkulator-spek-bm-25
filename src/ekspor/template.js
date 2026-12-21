// Template Excel untuk tabel isian kalkulator: lembar "Isian" (judul kolom) + lembar "Petunjuk".
import { buatXlsx } from './xlsx.js';

const ALAMAT = 'https://venan43.github.io/kalkulator-spek-bm-25/';

/** Judul kolom di template; label ditulis persis agar "Tempel dari Excel" bisa memetakan otomatis. */
export function judulKolom(k) {
  return `${k.label}${k.satuan ? ` (${k.satuan})` : ''}${k.opsional ? ' – opsional' : ''}`;
}

/** Kolom tujuan tempelan: kolom tabel sendiri + kolom tempelJuga (diberi awalan "juga:"). */
export function tujuanTempel(def) {
  return def.tabel.kolom.map((k) => ({ kunci: k.kunci, label: k.label, kolom: k }))
    .concat((def.tempelJuga?.kolom ?? []).map((k) => ({ kunci: `juga:${k.kunci}`, label: k.label, kolom: { ...k, opsional: true } })));
}

const JENIS = { angka: 'angka', sta: 'STA (km+m)', teks: 'teks', daftar: 'beberapa angka, pisahkan dengan ;' };

/** @returns {Parameters<typeof buatXlsx>[0]} */
export function isiTemplate(def) {
  const tujuan = tujuanTempel(def);
  const kepala = tujuan.map((t) => judulKolom(t.kolom));
  const kolomTeks = tujuan.map((t, i) => (['sta', 'teks', 'daftar'].includes(t.kolom.jenis) ? i : -1)).filter((i) => i >= 0);
  const isian = {
    nama: 'Isian', baris: [kepala], judulTebal: true, beku: true, kolomTeks,
    lebarKolom: kepala.map((k) => Math.min(40, Math.max(12, k.length + 2))),
  };
  const satuBaris = (def.tabel.judul ?? 'baris').toLowerCase();
  const petunjuk = [
    [`Template isian – ${def.judul}`],
    [`Kalkulator Spesifikasi Umum 2025 Bina Marga – ${ALAMAT}`],
    [],
    ['Cara pakai'],
    [`1. Isi lembar "Isian" mulai baris 2; satu baris = satu ${satuBaris}. Jangan ubah baris judul.`],
    ['2. Angka boleh memakai koma desimal (12,5). Biarkan format sel Umum/General – jangan pakai pemisah ribuan.'],
    ['3. Blok semua sel yang terisi TERMASUK baris judul, lalu Salin (Ctrl+C).'],
    ['4. Di kalkulator, buka "Tempel dari Excel / Civil 3D", tempel (Ctrl+V), tekan "Baca kolom",'],
    ['   periksa pasangan kolom, lalu "Ganti isi tabel" atau "Tambahkan ke tabel".'],
    [],
  ];
  if (def.tabel.catatan) petunjuk.push(['Catatan'], [def.tabel.catatan], []);
  const barisJudulKolom = petunjuk.length;
  petunjuk.push(['Kolom', 'Isi', 'Wajib?', 'Contoh']);
  for (const t of tujuan) {
    petunjuk.push([judulKolom(t.kolom), JENIS[t.kolom.jenis] ?? 'angka', t.kolom.opsional ? 'opsional' : 'wajib', t.kolom.contoh ?? '']);
  }
  petunjuk.push([], ['Alat bantu hitung. Yang mengikat adalah dokumen Kontrak (SSKK/spesifikasi khusus) dan keputusan Pengawas Pekerjaan/PPK.']);
  return [isian, {
    nama: 'Petunjuk', baris: petunjuk, barisTebal: [0, 3, barisJudulKolom, ...(def.tabel.catatan ? [10] : [])],
    lebarKolom: [48, 30, 10, 14],
  }];
}

/** Unduh template .xlsx di peramban (dibuat di perangkat, jalan juga saat offline). */
export function unduhTemplate(def) {
  const data = buatXlsx(isiTemplate(def));
  const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `template-${def.id}.xlsx`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
