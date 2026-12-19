// K1 Galian & K2 Timbunan: volume dengan metode luas ujung rata-rata.
import { JARAK_PENAMPANG } from '../aturan/seksi-3.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f, formatSta } from './angka.js';

/**
 * @param {{sta:number, luas:number}[]} stasiun urut naik
 * @param {{jenis:'galian'|'timbunan', medanDatar?:boolean}} opsi
 */
export function volumeLuasUjung(stasiun, { jenis, medanDatar = false }) {
  const a = JARAK_PENAMPANG[jenis];
  if (!a) throw new RangeError(`jenis tidak dikenal: ${jenis}`);
  const batas = medanDatar ? a.datar : a.umum;
  const judul = jenis === 'galian' ? 'Volume galian' : 'Volume timbunan terpadatkan';
  stasiun.forEach((s, i) => {
    if (s.luas < 0) throw new RangeError(`Luas negatif di baris ${i + 1}`);
    if (i > 0 && !(s.sta > stasiun[i - 1].sta)) throw new RangeError(`STA tidak naik di baris ${i + 1}`);
  });
  if (stasiun.length < 2) {
    return buatHasil({ judul, nilai: null, satuan: 'm³', status: 'perluCek',
      peringatan: ['Perlu minimal 2 penampang melintang.'], dasar: [a.metode] });
  }
  const rincian = [];
  const langkah = [];
  const peringatan = [];
  let total = 0;
  for (let i = 1; i < stasiun.length; i++) {
    const p = stasiun[i - 1]; const q = stasiun[i];
    const jarak = q.sta - p.sta;
    const luasRata = (p.luas + q.luas) / 2;
    const volume = jarak * luasRata;
    total += volume;
    rincian.push({ sta1: formatSta(p.sta), sta2: formatSta(q.sta), jarak, luasRata, volume });
    langkah.push(`${formatSta(p.sta)}–${formatSta(q.sta)}: ${f(jarak)} m × (${f(p.luas)} + ${f(q.luas)})/2 m² = ${f(volume, 3)} m³`);
    if (jarak > batas.nilai + EPS) {
      peringatan.push(`Jarak ${formatSta(p.sta)}–${formatSta(q.sta)} = ${f(jarak)} m > ${batas.nilai} m (batas ${medanDatar ? 'medan datar' : 'umum'}).`);
    }
  }
  langkah.push(`Jumlah = ${f(total, 3)} m³`);
  return buatHasil({
    judul, nilai: total, satuan: 'm³', status: 'info', desimal: 3,
    dasar: [a.metode, batas], langkah, peringatan, rincian,
    tabel: { kolom: [
      { kunci: 'sta1', label: 'Dari STA' }, { kunci: 'sta2', label: 'Ke STA' },
      { kunci: 'jarak', label: 'Jarak', satuan: 'm', desimal: 2 },
      { kunci: 'luasRata', label: 'Luas rata-rata', satuan: 'm²', desimal: 3 },
      { kunci: 'volume', label: 'Volume', satuan: 'm³', desimal: 3 },
    ], baris: rincian },
  });
}
