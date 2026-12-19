// Seksi 6.1 Lapis Resap Pengikat dan Lapis Perekat – dari referensi/seksi-6.1-lapis-resap-pengikat-dan-perekat.md
import { aturan } from './sumber.js';

/** Dibayar = nilai terkecil: liter residu menurut takaran yang diperintahkan, atau liter residu aktual terhampar & diterima. */
export const CARA_UKUR_6_1 = aturan('min(takaran, aktual) liter residu', { seksi: '6.1', pasal: '6.1.7.1).a)', hal: 526 });

const T = { seksi: '6.1', tabel: '6.1.4.1)', hal: 522 };
/** Tabel 6.1.4.1 baris "Kadar Residu (liter per meter persegi)" – semua jenis aspal. */
export const TAKARAN_RESIDU_PEREKAT = {
  baru: aturan({ min: 0.12, maks: 0.12 }, T, { satuan: 'l/m²' }),   // permukaan baru atau aspal/beton lama yang licin
  porous: aturan({ min: 0.12, maks: 0.21 }, T, { satuan: 'l/m²' }), // permukaan porous dan terekspos cuaca
  semen: aturan({ min: 0.12, maks: 0.60 }, T, { satuan: 'l/m²' }),  // permukaan berbahan pengikat semen
};
export const LABEL_PERMUKAAN = {
  baru: 'Permukaan baru / aspal atau beton lama yang licin',
  porous: 'Permukaan porous dan terekspos cuaca',
  semen: 'Permukaan berbahan pengikat semen',
};
