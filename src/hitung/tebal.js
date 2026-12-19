// M4 Tebal & toleransi: LFA (5.1.1.3, Tabel 5.1.1.1) dan campuran beraspal (6.3.1.4, Tabel 6.3.1.1).
import { TOLERANSI_ELEVASI_LFA, LABEL_ELEVASI_LFA, TEBAL_LFA_KURANG_MAKS_CM } from '../aturan/seksi-5-1.js';
import { TOLERANSI_TEBAL_MM, TEBAL_NOMINAL_MIN_CM, JENIS_CAMPURAN } from '../aturan/seksi-6-3.js';
import { batasCoreCm, coreMemenuhi } from './aspal.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

const kolomTitik = (label, satuan) => ({ kolom: [{ kunci: 'titik', label: 'Titik' }, { kunci: 'nilai', label, satuan, desimal: 2 }, { kunci: 'status', label: 'Status' }] });

/** @param {{kelas:string, tebalRancanganCm:number, tebalUkurCm:number[]}} p */
export function cekTebalLfa({ kelas, tebalRancanganCm, tebalUkurCm }) {
  const batas = tebalRancanganCm - TEBAL_LFA_KURANG_MAKS_CM.nilai;
  const rincian = tebalUkurCm.map((t, i) => ({ titik: i + 1, nilai: t, status: t >= batas - EPS ? '✔' : '✘' }));
  const gagal = rincian.some((r) => r.status === '✘');
  return buatHasil({
    judul: `Tebal LFA Kelas ${kelas}`, status: gagal ? 'tidak' : 'memenuhi', dasar: [TEBAL_LFA_KURANG_MAKS_CM], rincian,
    langkah: [`Batas: ${f(tebalRancanganCm)} − ${f(TEBAL_LFA_KURANG_MAKS_CM.nilai)} = ${f(batas)} cm`, ...rincian.map((r) => `Titik ${r.titik}: ${f(r.nilai)} cm ${r.status}`)],
    tabel: { ...kolomTitik('Tebal', 'cm'), baris: rincian },
  });
}

/** @param {{kelas:'A'|'B'|'bahu', selisihCm:number[]}} p selisih = elevasi terukur − elevasi rencana (cm) */
export function cekElevasiLfa({ kelas, selisihCm }) {
  const a = TOLERANSI_ELEVASI_LFA[kelas];
  if (!a) throw new RangeError(`Kelas tidak dikenal: ${kelas}`);
  const { atas, bawah } = a.nilai;
  const rincian = selisihCm.map((s, i) => ({ titik: i + 1, nilai: s, status: s <= atas + EPS && s >= bawah - EPS ? '✔' : '✘' }));
  const gagal = rincian.some((r) => r.status === '✘');
  return buatHasil({
    judul: `Elevasi – ${LABEL_ELEVASI_LFA[kelas]}`, status: gagal ? 'tidak' : 'memenuhi', dasar: [a], rincian,
    langkah: [`Toleransi +${f(atas, 1)} / ${f(bawah, 1)} cm`, ...rincian.map((r) => `Titik ${r.titik}: ${f(r.nilai)} cm ${r.status}`)],
    tabel: { ...kolomTitik('Selisih elevasi', 'cm'), baris: rincian },
  });
}

/** @param {{jenis:string, tebalRancanganCm:number, coreCm:number[]}} p */
export function cekTebalAspal({ jenis, tebalRancanganCm, coreCm }) {
  if (!(jenis in JENIS_CAMPURAN)) throw new RangeError(`Jenis tidak dikenal: ${jenis}`);
  const batas = batasCoreCm(jenis, tebalRancanganCm);
  const rincian = coreCm.map((c, i) => ({ titik: i + 1, nilai: c, status: coreMemenuhi(jenis, tebalRancanganCm, c) ? '✔' : '✘' }));
  const gagal = rincian.some((r) => r.status === '✘');
  const tmin = TEBAL_NOMINAL_MIN_CM[jenis];
  const peringatan = [];
  if (tebalRancanganCm < tmin.nilai - EPS) peringatan.push(`Tebal rancangan ${f(tebalRancanganCm)} cm di bawah tebal nominal minimum ${f(tmin.nilai)} cm (Tabel 6.3.1.1).`);
  if (gagal) peringatan.push('Core di luar toleransi tidak ikut rata-rata tebal aktual segmen (6.3.1.4.b).');
  return buatHasil({
    judul: `Tebal ${JENIS_CAMPURAN[jenis]}`, status: gagal ? 'tidak' : 'memenuhi', dasar: [TOLERANSI_TEBAL_MM[jenis], tmin], rincian, peringatan,
    langkah: [`Batas core: ${f(tebalRancanganCm)} cm ${f(TOLERANSI_TEBAL_MM[jenis].nilai, 1)} mm = ${f(batas)} cm`, ...rincian.map((r) => `Core ${r.titik}: ${f(r.nilai)} cm ${r.status}`)],
    tabel: { ...kolomTitik('Tebal core', 'cm'), baris: rincian },
  });
}
