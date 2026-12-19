// K3 Lapis Fondasi Agregat: volume m³ padat dari penampang Gambar × panjang sumbu.
import { CARA_UKUR_LFA, PERBAIKAN_LFA } from '../aturan/seksi-5-1.js';
import { buatHasil } from './hasil.js';
import { formatAngka as f } from './angka.js';

/**
 * @param {{segmen:{panjang:number, luasPenampang?:number|null, lebar?:number|null, tebalRancangan?:number|null}[]}} p
 *   lebar (m) dan tebalRancangan (m) dari Gambar; tebal terukur tidak dipakai di sini.
 */
export function volumeLfa({ segmen }) {
  let total = 0;
  const langkah = [];
  const rincian = segmen.map((s, i) => {
    if (!(s.panjang >= 0)) throw new RangeError(`Panjang tidak sah di baris ${i + 1}`);
    let luas = s.luasPenampang;
    let asal;
    if (luas != null) {
      asal = `luas penampang Gambar ${f(luas, 3)} m²`;
    } else if (s.lebar != null && s.tebalRancangan != null) {
      luas = s.lebar * s.tebalRancangan;
      asal = `penampang Gambar ${f(s.lebar)} m × ${f(s.tebalRancangan, 3)} m = ${f(luas, 3)} m²`;
    } else {
      throw new RangeError(`Baris ${i + 1}: isi luas penampang, atau lebar dan tebal rancangan dari Gambar`);
    }
    if (luas < 0) throw new RangeError(`Luas negatif di baris ${i + 1}`);
    const volume = luas * s.panjang;
    total += volume;
    langkah.push(`Baris ${i + 1}: ${asal} × panjang ${f(s.panjang)} m = ${f(volume, 3)} m³`);
    return { no: i + 1, luas, panjang: s.panjang, volume };
  });
  langkah.push(`Jumlah = ${f(total, 3)} m³`);
  return buatHasil({
    judul: 'Volume Lapis Fondasi Agregat', nilai: total, satuan: 'm³', status: 'info', desimal: 3,
    dasar: [CARA_UKUR_LFA, PERBAIKAN_LFA], langkah, rincian,
    peringatan: ['Tebal terukur tidak dipakai sebagai pengali. Periksa tebal dan elevasi di Pemeriksaan Tebal (M4).'],
  });
}
