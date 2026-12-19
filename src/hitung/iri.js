// M5 IRI awal rata-rata → faktor pembayaran (Tabel 6.3.7.2 dan 6.3.8.1).
import { BATAS_IRI, FAKTOR_IRI, IRI_NON_BH_SSKK, IRI_SEGMEN_10M, PENYESUAIAN_IRI } from '../aturan/seksi-6-3.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

const NAMA = { BH: 'Jalan Bebas Hambatan', NonBH: 'Jalan Non Bebas Hambatan' };

/**
 * @param {{iri:number, jalan:'BH'|'NonBH', pekerjaan:'pembangunan'|'preservasi', nonBhDiSskk:boolean}} p
 * @returns Hasil, nilai = faktor pembayaran, atau null bila harus diperbaiki
 */
export function faktorIri({ iri, jalan, pekerjaan, nonBhDiSskk }) {
  if (!(iri >= 0)) throw new RangeError('IRI harus angka ≥ 0');
  const batas = BATAS_IRI[jalan]?.[pekerjaan];
  if (!batas) throw new RangeError(`Kombinasi tidak dikenal: ${jalan}/${pekerjaan}`);
  const judul = `Faktor pembayaran IRI – ${NAMA[jalan]}, ${pekerjaan}`;
  if (jalan === 'NonBH' && !nonBhDiSskk) {
    return buatHasil({ judul, nilai: 1, status: 'info', dasar: [IRI_NON_BH_SSKK],
      peringatan: ['Ketentuan IRI Jalan Non Bebas Hambatan tidak berlaku (ruas tidak disebut dalam SSKK).'],
      langkah: [`IRI ${f(iri)} m/km tidak dinilai; faktor 1,00.`] });
  }
  const tabel = FAKTOR_IRI[jalan][pekerjaan];
  const baris = tabel.nilai.find((b) => iri > b.atasLebihDari + EPS && iri <= b.sampaiDengan + EPS);
  const seg10 = IRI_SEGMEN_10M[jalan][pekerjaan];
  const langkah = [`Batas IRI awal rata-rata (Tabel 6.3.7.2): ≤ ${f(batas.nilai, 1)} m/km; IRI terukur ${f(iri)} m/km.`];
  const peringatan = [`Segmen 10 m dengan IRI > ${f(seg10.nilai)} m/km harus diperbaiki (catatan Tabel 6.3.8.1).`];
  const dasar = [batas, tabel, PENYESUAIAN_IRI, seg10];
  if (!baris) {
    const akhir = tabel.nilai[tabel.nilai.length - 1].sampaiDengan;
    langkah.push(`IRI > ${f(akhir, 1)} m/km → Harus diperbaiki (Tabel 6.3.8.1).`);
    return buatHasil({ judul, nilai: null, status: 'tidak', dasar, langkah,
      peringatan: ['Harus diperbaiki – tidak ada faktor pembayaran.', ...peringatan] });
  }
  const rentang = baris.atasLebihDari === -Infinity ? `≤ ${f(baris.sampaiDengan, 1)}` : `> ${f(baris.atasLebihDari, 1)} – ≤ ${f(baris.sampaiDengan, 1)}`;
  langkah.push(`Rentang ${rentang} m/km → faktor ${f(baris.faktor)} (Tabel 6.3.8.1), dikalikan ke harga satuan lapis aus.`);
  return buatHasil({ judul, nilai: baris.faktor, status: baris.faktor === 1 ? 'memenuhi' : 'tidak', dasar, langkah,
    peringatan: baris.faktor === 1 ? peringatan : [`IRI melampaui Tabel 6.3.7.2; harga satuan lapis aus dibayar × ${f(baris.faktor)}.`, ...peringatan],
    ringkasan: [{ label: 'Faktor pembayaran', nilai: baris.faktor, desimal: 2 }] });
}
