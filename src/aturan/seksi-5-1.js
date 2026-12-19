// Seksi 5.1 Lapis Fondasi Agregat – angka dari referensi/seksi-5.1-lapis-fondasi-agregat.md
import { aturan } from './sumber.js';

/** m³ padat dari penampang melintang Gambar (tebal merata) / disetujui Pengawas (tak merata) × panjang mendatar sepanjang sumbu. */
export const CARA_UKUR_LFA = aturan('penampang Gambar × panjang sumbu', { seksi: '5.1', pasal: '5.1.4.1).a)', hal: 438 });

/** Pekerjaan yang diperbaiki dibayar sebesar kuantitas seandainya pekerjaan semula diterima. */
export const PERBAIKAN_LFA = aturan('kuantitas semula', { seksi: '5.1', pasal: '5.1.4.2)', hal: 438 });

// Tabel 5.1.2.1) hal 434 – Gradasi Lapis Fondasi Agregat (% berat lolos). Transkripsi baris persis tabel;
// sel kosong / "-" = tidak ada ketentuan. Kolom: Kelas A, Kelas B, Kelas S, Kelas C.
import { kolomAmplop } from './rentang.js';
const BARIS_5_1_2_1 = [
  [50, '', '100', '', ''],
  [37.5, '100', '-', '100', ''],
  [25, '79 - 85', '75 - 95', '77 - 89', '100'],
  [19, '', '', '', ''],
  [12.5, '', '', '', '70 - 80'],
  [9.5, '44 - 58', '40 - 75', '41 - 66', ''],
  [4.75, '29 - 44', '30 - 60', '26 - 54', '40 - 50'],
  [2.36, '', '', '', ''],
  [2.0, '17 - 30', '20 - 45', '15 - 42', '25 - 40'],
  [0.425, '7 - 17', '15 - 30', '7 - 26', '15 - 25'],
  [0.075, '0 - 5', '5 - 15', '4 - 16', '8 - 14'],
];
const T_5_1_2_1 = { seksi: '5.1', tabel: '5.1.2.1)', hal: 434 };
export const GRADASI_LFA = {
  A: aturan(kolomAmplop(BARIS_5_1_2_1, 1), T_5_1_2_1, { satuan: '% lolos' }),
  B: aturan(kolomAmplop(BARIS_5_1_2_1, 2), T_5_1_2_1, { satuan: '% lolos' }),
  S: aturan(kolomAmplop(BARIS_5_1_2_1, 3), T_5_1_2_1, { satuan: '% lolos' }),
  C: aturan(kolomAmplop(BARIS_5_1_2_1, 4), T_5_1_2_1, { satuan: '% lolos' }),
};

/** Kepadatan paling sedikit 100% kepadatan kering maksimum modifikasi (SNI 1743:2008 metode D). */
export const KEPADATAN_LFA = aturan(100, { seksi: '5.1', pasal: '5.1.3.3).a)', hal: 436 }, { satuan: '% MDD modifikasi' });

// Tabel 5.1.1.1) hal 430 – toleransi elevasi permukaan relatif terhadap elevasi rencana (cm)
const T_5_1_1_1 = { seksi: '5.1', tabel: '5.1.1.1)', hal: 430 };
export const TOLERANSI_ELEVASI_LFA = {
  B: aturan({ atas: 0, bawah: -2 }, T_5_1_1_1, { satuan: 'cm' }),     // Kelas B sebagai lapis fondasi bawah (permukaan atas)
  A: aturan({ atas: 0, bawah: -1 }, T_5_1_1_1, { satuan: 'cm' }),     // permukaan LFA Kelas A
  bahu: aturan({ atas: 1.5, bawah: -1.5 }, T_5_1_1_1, { satuan: 'cm' }), // bahu tanpa penutup aspal, Kelas C atau S
};
export const LABEL_ELEVASI_LFA = {
  A: 'Permukaan LFA Kelas A', B: 'LFA Kelas B sebagai lapis fondasi bawah', bahu: 'Bahu tanpa penutup aspal (Kelas C/S)',
};
/** Tebal total LFA dan tebal Kelas A tidak boleh kurang 1 cm dari tebal Gambar. */
export const TEBAL_LFA_KURANG_MAKS_CM = aturan(1, { seksi: '5.1', pasal: '5.1.1.3).c)–d)', hal: 430 }, { satuan: 'cm' });
