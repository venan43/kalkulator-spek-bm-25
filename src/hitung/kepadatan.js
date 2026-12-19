// M1 Kepadatan lapangan terhadap kepadatan acuan (setiap titik uji harus memenuhi).
import { KEPADATAN_TIMBUNAN } from '../aturan/seksi-3.js';
import { KEPADATAN_LFA } from '../aturan/seksi-5-1.js';
import { KEPADATAN_ASPAL, JENIS_CAMPURAN } from '../aturan/seksi-6-3.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

function batasUntuk({ jenis, lapis, jenisCampuran }) {
  if (jenis === 'timbunan') {
    if (!(lapis in KEPADATAN_TIMBUNAN)) throw new RangeError('Pilih lapis timbunan: dalam / atas');
    return { a: KEPADATAN_TIMBUNAN[lapis], acuan: 'kepadatan kering maksimum (SNI 1742:2008)' };
  }
  if (jenis === 'lfa') return { a: KEPADATAN_LFA, acuan: 'kepadatan kering maksimum modifikasi (SNI 1743:2008 metode D)' };
  if (jenis === 'aspal') {
    if (!(jenisCampuran in JENIS_CAMPURAN)) throw new RangeError('Jenis campuran tidak dikenal');
    return { a: jenisCampuran.startsWith('HRS') ? KEPADATAN_ASPAL.HRS : KEPADATAN_ASPAL.lain, acuan: 'Kepadatan Standar Kerja (JSD)' };
  }
  throw new RangeError(`Jenis tidak dikenal: ${jenis}`);
}

/** @param {{jenis:'timbunan'|'lfa'|'aspal', lapis?:'dalam'|'atas', jenisCampuran?:string, acuan:number, titik:number[]}} p */
export function cekKepadatan(p) {
  if (!(p.acuan > 0)) throw new RangeError('Kepadatan acuan harus > 0');
  if (!p.titik.length) throw new RangeError('Isi minimal satu titik uji');
  const { a, acuan } = batasUntuk(p);
  const rincian = p.titik.map((t, i) => {
    const persen = t / p.acuan * 100;
    return { titik: i + 1, kepadatan: t, persen, status: persen >= a.nilai - EPS ? '✔' : '✘' };
  });
  const gagal = rincian.filter((r) => r.status === '✘');
  const rata = rincian.reduce((s, r) => s + r.persen, 0) / rincian.length;
  return buatHasil({
    judul: 'Kepadatan lapangan', nilai: Math.min(...rincian.map((r) => r.persen)), satuan: '% (terendah)', desimal: 2,
    status: gagal.length ? 'tidak' : 'memenuhi', dasar: [a], rincian,
    langkah: [`Syarat: setiap titik ≥ ${f(a.nilai, 0)}% ${acuan} = ${f(p.acuan, 3)}`,
      ...rincian.map((r) => `Titik ${r.titik}: ${f(r.kepadatan, 3)} / ${f(p.acuan, 3)} = ${f(r.persen)}% ${r.status}`),
      `Rata-rata (informasi): ${f(rata)}%`],
    peringatan: gagal.length ? [`${gagal.length} titik di bawah ${f(a.nilai, 0)}% – harus diperbaiki.`] : [],
    tabel: { kolom: [{ kunci: 'titik', label: 'Titik' }, { kunci: 'kepadatan', label: 'Kepadatan', desimal: 3 },
      { kunci: 'persen', label: 'Derajat', satuan: '%', desimal: 2 }, { kunci: 'status', label: 'Status' }], baris: rincian },
  });
}
