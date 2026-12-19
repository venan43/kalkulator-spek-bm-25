// Seksi 7.1 Beton – dari referensi/seksi-7.1-beton.md
import { aturan } from './sumber.js';

/** Beton diukur m³ terpasang & diterima sesuai Gambar. */
export const CARA_UKUR_BETON = aturan('m³ terpasang sesuai Gambar', { seksi: '7.1', pasal: '7.1.8.1).a).i)', hal: 668 });
/** Tidak dikurangi untuk pipa dengan luasan total melintang setara diameter < 200 mm, water stop, tulangan, conduit, weephole. */
export const PENGURANG_DIABAIKAN_MM = aturan(200, { seksi: '7.1', pasal: '7.1.8.1).a).i)', hal: 668 }, { satuan: 'mm' });

/** Mutu untuk pembayaran: tiap kekurangan 1% dari fc' → harga satuan −1,5%; tidak ada mutu < 85% fc'. */
export const POTONGAN_MUTU = aturan({ potongPerPersen: 1.5, batasPersenFc: 85 }, { seksi: '7.1', pasal: '7.1.8.1).a).iv)', hal: 668 });

const P = { seksi: '7.1', pasal: '7.1.7.2).a)', hal: 667 };
/** Setiap kuat tekan rata-rata dari 3 set benda uji berturut-turut ≥ fc'. */
export const KRITERIA_RATA_3 = aturan(3, P, { satuan: 'set' });
export const KRITERIA_KONSTANTA_SD = aturan('fc rata-rata − konstanta × SD ≥ fc\' karakteristik', P, {
  perluCek: true,
  catatan: 'Nilai "konstanta" pada kriteria fc rata-rata − konstanta × Standar Deviasi ≥ fc\' tidak didefinisikan dalam teks pasal ini.',
});
export const KRITERIA_BETON_INTI = aturan('rata-rata 3 beton inti', { seksi: '7.1', pasal: '7.1.7.2).b)', hal: 667 }, {
  perluCek: true,
  catatan: 'Kalimat kriteria beton inti di 7.1.7.2.b terpotong ("dinilai memadai bila kuat beton rata-rata dari 3 buah beton inti yang diambil secara acak"); alat memakai batas yang tertulis di 7.1.6.4.i (hal 666). Perlu konfirmasi bahwa keduanya sama.',
});

/** Benda uji inti: tidak satupun < 0,75 fc'; rata-rata ≥ 0,85 fc' → memenuhi; minimal 3 benda uji inti. */
export const KRITERIA_INTI = aturan({ tiapMin: 0.75, rataMin: 0.85, jumlahMin: 3 }, { seksi: '7.1', pasal: '7.1.6.4).i)', hal: 666 }, { satuan: "× fc'" });
