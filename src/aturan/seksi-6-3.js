// Seksi 6.3 Campuran Beraspal Panas – dari referensi/seksi-6.3-campuran-beraspal-panas.md
import { aturan } from './sumber.js';

export const JENIS_CAMPURAN = {
  'SMA-Tipis': 'Stone Matrix Asphalt Tipis',
  'SMA-Halus': 'Stone Matrix Asphalt Halus',
  'SMA-Kasar': 'Stone Matrix Asphalt Kasar',
  'HRS-WC': 'Lataston Lapis Aus (HRS-WC)',
  'HRS-Base': 'Lataston Lapis Fondasi (HRS-Base)',
  'AC-WC': 'Laston Lapis Aus (AC-WC)',
  'AC-BC': 'Laston Lapis Antara (AC-BC)',
  'AC-Base': 'Laston Lapis Fondasi (AC-Base)',
};

const map = (obj, f) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, f(v, k)]));

// 6.3.1.4).f) hal 545 – toleransi tebal tiap lapisan (mm, negatif = kurang dari rancangan)
const TOL = { seksi: '6.3', pasal: '6.3.1.4).f)', hal: 545 };
export const TOLERANSI_TEBAL_MM = map({
  'SMA-Tipis': -2.0, 'SMA-Halus': -3.0, 'SMA-Kasar': -3.0, 'HRS-WC': -3.0,
  'HRS-Base': -3.0, 'AC-WC': -3.0, 'AC-BC': -4.0, 'AC-Base': -5.0,
}, (v) => aturan(v, TOL, { satuan: 'mm' }));

// Tabel 6.3.1.1) hal 545 – tebal nominal minimum (cm)
const TMIN = { seksi: '6.3', tabel: '6.3.1.1)', hal: 545 };
export const TEBAL_NOMINAL_MIN_CM = map({
  'SMA-Tipis': 3.0, 'SMA-Halus': 4.0, 'SMA-Kasar': 5.0, 'HRS-WC': 3.0,
  'HRS-Base': 3.5, 'AC-WC': 4.0, 'AC-BC': 6.0, 'AC-Base': 7.5,
}, (v) => aturan(v, TMIN, { satuan: 'cm' }));

/** Tebal aktual segmen = rata-rata core yang memenuhi toleransi 6.3.1.4).f); segmen = 1 produksi AMP/hari/hamparan. */
export const TEBAL_AKTUAL_SEGMEN = aturan('rata-rata core memenuhi toleransi', { seksi: '6.3', pasal: '6.3.1.4).b)–c)', hal: 544 });
/** Tebal total ≥ jumlah tebal rancangan − 5 mm. */
export const TEBAL_TOTAL_KURANG_MAKS_MM = aturan(5, { seksi: '6.3', pasal: '6.3.1.4).e)', hal: 545 }, { satuan: 'mm' });
/** Selisih berat timbangan vs berat dari tebal core > 5% → Pengawas menyelidiki. */
export const SELISIH_TIMBANGAN_PERSEN = aturan(5, { seksi: '6.3', pasal: '6.3.1.4).g)', hal: 546 }, { satuan: '%' });

// 6.3.8.1) Pengukuran – hal 584–585
export const TONASE_BERSIH = aturan('luas × tebal × kepadatan core − berat aspal − berat anti pengelupasan',
  { seksi: '6.3', pasal: '6.3.8.1).a).i)', hal: 584 });
export const BERAT_ASPAL = aturan('berat aspal ekstraksi ÷ kelarutan', { seksi: '6.3', pasal: '6.3.8.1).a).iii)', hal: 585 });
export const TEBAL_DIBAYAR_MAKS_RANCANGAN = aturan('tebal dibayar ≤ tebal rancangan', { seksi: '6.3', pasal: '6.3.8.1).d)', hal: 585 });
export const KOREKSI_BENTUK = aturan('tebal rata-rata diterima (koreksi bentuk)', { seksi: '6.3', pasal: '6.3.8.1).c)', hal: 585 });
export const LOKASI_TIDAK_DIBAYAR = aturan('tebal < minimum / terkelupas / retak / kadar aspal di luar toleransi tidak dibayar',
  { seksi: '6.3', pasal: '6.3.8.1).b)', hal: 585 });

// Tabel 6.3.7.2) hal 580 – Ketentuan IRI Awal Rata-rata (m/km)
const IRI_B = { seksi: '6.3', tabel: '6.3.7.2)', hal: 580 };
export const BATAS_IRI = {
  BH: { pembangunan: aturan(2.0, IRI_B, { satuan: 'm/km' }), preservasi: aturan(3.0, IRI_B, { satuan: 'm/km' }) },
  NonBH: { pembangunan: aturan(3.0, IRI_B, { satuan: 'm/km' }), preservasi: aturan(3.0, IRI_B, { satuan: 'm/km' }) },
};
/** Catatan 1) Tabel 6.3.7.2: ketentuan Non Bebas Hambatan hanya berlaku pada ruas yang disebut SSKK. */
export const IRI_NON_BH_SSKK = aturan('hanya bila disebut SSKK', IRI_B);

// Tabel 6.3.8.1) hal 586 – Faktor Pembayaran Harga Satuan IRI Awal Rata-rata. Baris ditulis persis seperti tabel:
// rentang "> atasLebihDari – ≤ sampaiDengan"; baris pertama "≤ sampaiDengan" (atasLebihDari = -Infinity).
const BARIS_DARI_2 = [
  { atasLebihDari: -Infinity, sampaiDengan: 2.0, faktor: 1.00 },
  { atasLebihDari: 2.0, sampaiDengan: 2.1, faktor: 0.99 },
  { atasLebihDari: 2.1, sampaiDengan: 2.2, faktor: 0.98 },
  { atasLebihDari: 2.2, sampaiDengan: 2.3, faktor: 0.97 },
  { atasLebihDari: 2.3, sampaiDengan: 2.4, faktor: 0.96 },
  { atasLebihDari: 2.4, sampaiDengan: 2.5, faktor: 0.95 },
  { atasLebihDari: 2.5, sampaiDengan: 2.6, faktor: 0.94 },
  { atasLebihDari: 2.6, sampaiDengan: 2.7, faktor: 0.93 },
  { atasLebihDari: 2.7, sampaiDengan: 2.8, faktor: 0.92 },
  { atasLebihDari: 2.8, sampaiDengan: 2.9, faktor: 0.91 },
  { atasLebihDari: 2.9, sampaiDengan: 3.0, faktor: 0.90 },
];
const BARIS_DARI_3 = [
  { atasLebihDari: -Infinity, sampaiDengan: 3.0, faktor: 1.00 },
  { atasLebihDari: 3.0, sampaiDengan: 3.1, faktor: 0.99 },
  { atasLebihDari: 3.1, sampaiDengan: 3.2, faktor: 0.98 },
  { atasLebihDari: 3.2, sampaiDengan: 3.3, faktor: 0.97 },
  { atasLebihDari: 3.3, sampaiDengan: 3.4, faktor: 0.96 },
  { atasLebihDari: 3.4, sampaiDengan: 3.5, faktor: 0.95 },
  { atasLebihDari: 3.5, sampaiDengan: 3.6, faktor: 0.94 },
  { atasLebihDari: 3.6, sampaiDengan: 3.7, faktor: 0.93 },
  { atasLebihDari: 3.7, sampaiDengan: 3.8, faktor: 0.92 },
  { atasLebihDari: 3.8, sampaiDengan: 3.9, faktor: 0.91 },
  { atasLebihDari: 3.9, sampaiDengan: 4.0, faktor: 0.90 },
];
const IRI_F = { seksi: '6.3', tabel: '6.3.8.1)', hal: 586 };
export const FAKTOR_IRI = {
  BH: { pembangunan: aturan(BARIS_DARI_2, IRI_F), preservasi: aturan(BARIS_DARI_3, IRI_F) },
  NonBH: { pembangunan: aturan(BARIS_DARI_3, IRI_F), preservasi: aturan(BARIS_DARI_3, IRI_F) },
};
/** Catatan Tabel 6.3.8.1: perbaikan per segmen 10 m bila IRI > 3,30 (catatan 1, BH pembangunan) / > 4,40 m/km (catatan 2). */
export const IRI_SEGMEN_10M = {
  BH: { pembangunan: aturan(3.30, IRI_F, { satuan: 'm/km' }), preservasi: aturan(4.40, IRI_F, { satuan: 'm/km' }) },
  NonBH: { pembangunan: aturan(4.40, IRI_F, { satuan: 'm/km' }), preservasi: aturan(4.40, IRI_F, { satuan: 'm/km' }) },
};
/** Faktor diterapkan pada harga satuan campuran lapis permukaan (wearing course). */
export const PENYESUAIAN_IRI = aturan('harga satuan lapis aus × faktor', { seksi: '6.3', pasal: '6.3.8.1).g)', hal: 586 });

// Tabel 6.3.2.3) hal 554 – Amplop Gradasi Agregat Gabungan (% berat lolos). Transkripsi baris persis tabel;
// setiap baris hasil ekstraksi berisi tepat 8 sel (termasuk sel kosong) sehingga posisi kolom pasti.
// Kolom: SMA Tipis, SMA Halus, SMA Kasar, HRS-WC, HRS-Base, AC-WC, AC-BC, AC-Base. Sel kosong = tidak ada ketentuan.
import { kolomAmplop } from './rentang.js';
const BARIS_6_3_2_3 = [
  [37.5, '', '', '', '', '', '', '', '100'],
  [25, '', '', '100', '', '', '', '100', '90-100'],
  [19, '', '100', '90-100', '100', '100', '100', '90-100', '81-92'],
  [12.5, '100', '90-100', '50-88', '90-100', '90-100', '90-100', '75-90', '67-82'],
  [9.5, '70-95', '50-80', '25-60', '75-85', '65-90', '77-90', '66-82', '59-75'],
  [4.75, '30-50', '20-35', '20-28', '', '', '53-69', '46-64', '41-59'],
  [2.36, '20-30', '16-24', '16-24', '50-72', '35-55', '33-53', '30-49', '28-45'],
  [1.18, '14-21', '', '', '', '', '21-40', '18-38', '18-34'],
  [0.6, '12-18', '', '', '35-60', '15-35', '14-30', '12-28', '11-25'],
  [0.3, '10-15', '', '', '', '', '9-22', '7-20', '6-18'],
  [0.15, '', '', '', '', '', '6-15', '5-13', '4-12'],
  [0.075, '8-12', '8-11', '8-11', '6-10', '2-9', '4-9', '4-8', '3-7'],
];
const T_6_3_2_3 = { seksi: '6.3', tabel: '6.3.2.3)', hal: 554 };
export const AMPLOP_GRADASI = Object.fromEntries(
  ['SMA-Tipis', 'SMA-Halus', 'SMA-Kasar', 'HRS-WC', 'HRS-Base', 'AC-WC', 'AC-BC', 'AC-Base']
    .map((j, i) => [j, aturan(kolomAmplop(BARIS_6_3_2_3, i + 1), T_6_3_2_3, { satuan: '% lolos' })]),
);

// Tabel 6.3.3.1a–d) hal 561–562 – Ketentuan sifat campuran (VIM, VMA, VFB). Nilai {min, maks}; null = tidak ada.
const SA = { seksi: '6.3', tabel: '6.3.3.1a)', hal: 561 };
const SB = { seksi: '6.3', tabel: '6.3.3.1b)', hal: 561 };
const SC = { seksi: '6.3', tabel: '6.3.3.1c)', hal: 562 };
const SD = { seksi: '6.3', tabel: '6.3.3.1d)', hal: 562 };
const r = (min, maks = null) => ({ min, maks });
const VFB_AC_CATATAN = 'Baris "Rongga Terisi Aspal" Tabel 6.3.3.1c berisi 4 nilai (Min 65/65/65/65, Maks 78/75/75/75) untuk 3 kolom judul (Lapis Aus, Antara, Fondasi); kolom mana yang 78 tidak pasti. Min 65 berlaku semua; batas maks tidak dinilai.';
export const SIFAT_CAMPURAN = {
  SMA: { VIM: aturan(r(3.0, 5.0), SA, { satuan: '%' }), VMA: aturan(r(17), SA, { satuan: '%' }) },
  'HRS-WC': { VIM: aturan(r(3.0, 5.0), SB, { satuan: '%' }), VMA: aturan(r(17), SB, { satuan: '%' }), VFB: aturan(r(68), SB, { satuan: '%' }) },
  'HRS-Base': { VIM: aturan(r(3.0, 5.0), SB, { satuan: '%' }), VMA: aturan(r(17), SB, { satuan: '%' }), VFB: aturan(r(68), SB, { satuan: '%' }) },
  'AC-WC': { VIM: aturan(r(3.0, 5.0), SC, { satuan: '%' }), VMA: aturan(r(15), SC, { satuan: '%' }),
    VFB: aturan(r(65), SC, { satuan: '%', perluCek: true, catatan: VFB_AC_CATATAN }) },
  'AC-BC': { VIM: aturan(r(3.0, 5.0), SC, { satuan: '%' }), VMA: aturan(r(14), SC, { satuan: '%' }),
    VFB: aturan(r(65), SC, { satuan: '%', perluCek: true, catatan: VFB_AC_CATATAN }) },
  'AC-Base': { VIM: aturan(r(3.0, 5.0), SC, { satuan: '%' }), VMA: aturan(r(13), SC, { satuan: '%' }),
    VFB: aturan(r(65), SC, { satuan: '%', perluCek: true, catatan: VFB_AC_CATATAN }) },
  'AC-WC-Mod': { VIM: aturan(r(3.0, 5.0), SD, { satuan: '%' }), VMA: aturan(r(15), SD, { satuan: '%' }), VFB: aturan(r(65), SD, { satuan: '%' }) },
  'AC-BC-Mod': { VIM: aturan(r(3.0, 5.0), SD, { satuan: '%' }), VMA: aturan(r(14), SD, { satuan: '%' }), VFB: aturan(r(65), SD, { satuan: '%' }) },
};
export const LABEL_SIFAT = {
  SMA: 'SMA / SMA Mod (Tipis, Halus, Kasar)', 'HRS-WC': 'Lataston Lapis Aus', 'HRS-Base': 'Lataston Lapis Fondasi',
  'AC-WC': 'Laston Lapis Aus', 'AC-BC': 'Laston Lapis Antara', 'AC-Base': 'Laston Lapis Fondasi',
  'AC-WC-Mod': 'Laston Modifikasi Lapis Aus', 'AC-BC-Mod': 'Laston Modifikasi Lapis Antara',
};
/** VIM/VMA/VFB: spek merujuk SNI (Gmm SNI 03-6893-2002, hal 562) tanpa menuliskan rumusnya. */
export const RUMUS_VOLUMETRIK = aturan('VIM = 100(Gmm−Gmb)/Gmm; VMA = 100 − Gmb(100−Pb)/Gsb; VFB = 100(VMA−VIM)/VMA',
  { seksi: '6.3', tabel: '6.3.3.1)', hal: 562 },
  { perluCek: true, catatan: 'Rumus VIM, VMA, VFB tidak tertulis di teks Seksi 6.3 (hanya rujukan SNI); dipakai rumus standar volumetrik dengan Pb % terhadap berat campuran.' });

// Tabel 6.3.3.2) hal 565 – Toleransi Komposisi Campuran
const TK = { seksi: '6.3', tabel: '6.3.3.2)', hal: 565 };
export const TOLERANSI_KOMPOSISI = {
  /** dariMm ≤ ayakan (inklusif) … sampaiMm; % lolos ± toleransi (% berat total agregat). */
  agregat: aturan([
    { dariMm: 2.36, sampaiMm: Infinity, toleransi: 5, label: 'Sama atau lebih besar dari 2,36 mm' },
    { dariMm: 0.3, sampaiMm: 2.36, toleransi: 3, label: 'Lolos ayakan 2,36 mm sampai No.50' },
    { dariMm: 0.15, sampaiMm: 0.3, toleransi: 2, label: 'Lolos ayakan No.100 dan tertahan No.200' },
    { dariMm: 0.075, sampaiMm: 0.15, toleransi: 1, label: 'Lolos ayakan No.200' },
  ], TK, { satuan: '%' }),
  kadarAspal: aturan(0.3, TK, { satuan: '% berat total campuran', perluCek: true,
    catatan: 'Catatan Tabel 6.3.3.2 menyebut toleransi kadar aspal bukan standar penerimaan produk, sedangkan 6.3.8.1.b memakainya untuk menolak pembayaran – lolos ditandai ⚠, gagal tetap ✘.' }),
};
/** Ayakan 2,36 mm tercantum di dua pita (±5 dan ±3): selisih ≤ 3 lolos keduanya, > 5 gagal keduanya, di antaranya ⚠. */
export const PITA_2_36_AMBIGU = aturan({ ayakanMm: 2.36, ketat: 3, longgar: 5 }, TK, { satuan: '%', perluCek: true,
  catatan: 'Ayakan 2,36 mm masuk pita "≥ 2,36 mm" (±5) dan "lolos 2,36 mm s.d. No.50" (±3) – teks ekstraksi tidak menentukan pita mana.' });

/** Kepadatan ≥ 97% Kepadatan Standar Kerja (JSD) untuk HRS, ≥ 98% untuk campuran lainnya. */
const KA = { seksi: '6.3', pasal: '6.3.7.2).b)', hal: 581 };
export const KEPADATAN_ASPAL = { HRS: aturan(97, KA, { satuan: '% JSD' }), lain: aturan(98, KA, { satuan: '% JSD' }) };
