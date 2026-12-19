// Seksi 3.1 Galian dan 3.2 Timbunan – angka dari referensi/seksi-3.1-galian.md dan seksi-3.2-timbunan.md
import { aturan } from './sumber.js';

const G = { seksi: '3.1', pasal: '3.1.3.2).a)', hal: 240 };
const T = { seksi: '3.2', pasal: '3.2.5.1).a)', hal: 264 };

/** Metode luas ujung rata-rata; jarak antar penampang ≤ 25 m, atau ≤ 50 m untuk medan datar. */
export const JARAK_PENAMPANG = {
  galian: {
    umum: aturan(25, G, { satuan: 'm' }),
    datar: aturan(50, G, { satuan: 'm' }),
    metode: aturan('luas ujung rata-rata', G),
  },
  timbunan: {
    umum: aturan(25, T, { satuan: 'm' }),
    datar: aturan(50, T, { satuan: 'm' }),
    metode: aturan('luas bidang ujung', T),
  },
};

/** Kepadatan timbunan terhadap kepadatan kering maksimum (SNI 1742:2008); berlaku setiap pengujian (3.2.4.3).d)). */
const K = { seksi: '3.2', pasal: '3.2.4.3).a)–b)', hal: 260 };
export const KEPADATAN_TIMBUNAN = {
  dalam: aturan(95, K, { satuan: '% MDD' }), // lebih dalam dari 30 cm di bawah elevasi tanah dasar
  atas: aturan(100, K, { satuan: '% MDD' }), // 30 cm atau kurang dari elevasi tanah dasar
};
