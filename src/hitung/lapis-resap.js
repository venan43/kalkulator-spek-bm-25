// K4 Lapis resap pengikat / perekat: liter residu yang dibayar.
import { CARA_UKUR_6_1 } from '../aturan/seksi-6-1.js';
import { buatHasil } from './hasil.js';
import { formatAngka as f } from './angka.js';

/**
 * @param {{luas:number, takaranResidu:number, literBahanAktual:number, kadarResidu:number}} p
 *   takaranResidu l/m² residu yang diperintahkan; kadarResidu = fraksi residu bahan (input pemakai, bukan angka spek).
 */
export function literResiduDibayar({ luas, takaranResidu, literBahanAktual, kadarResidu }) {
  if (!(kadarResidu > 0 && kadarResidu <= 1)) throw new RangeError('Kadar residu harus di antara 0 dan 1 (mis. 0,6 untuk 60%)');
  if (luas < 0 || takaranResidu < 0 || literBahanAktual < 0) throw new RangeError('Nilai tidak boleh negatif');
  const menurutTakaran = luas * takaranResidu;
  const aktual = literBahanAktual * kadarResidu;
  const penentu = aktual < menurutTakaran ? 'aktual' : 'takaran';
  const dibayar = Math.min(menurutTakaran, aktual);
  return buatHasil({
    judul: 'Kuantitas aspal dibayar', nilai: dibayar, satuan: 'liter residu', status: 'info', desimal: 1,
    dasar: [CARA_UKUR_6_1],
    rincian: { menurutTakaran, aktual, dibayar, penentu },
    langkah: [
      `Menurut takaran: ${f(luas)} m² × ${f(takaranResidu, 3)} l/m² = ${f(menurutTakaran, 1)} liter residu`,
      `Aktual: ${f(literBahanAktual, 1)} liter bahan × kadar residu ${f(kadarResidu, 3)} (input) = ${f(aktual, 1)} liter residu`,
      `Dibayar = nilai terkecil = ${f(dibayar, 1)} liter residu (${penentu === 'aktual' ? 'aktual' : 'menurut takaran'})`,
    ],
  });
}
