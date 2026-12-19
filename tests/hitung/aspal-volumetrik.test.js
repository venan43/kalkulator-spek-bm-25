import { test } from 'node:test';
import assert from 'node:assert/strict';
import { volumetrik, cekSifatCampuran, cekToleransiKomposisi } from '../../src/hitung/volumetrik.js';
import { SIFAT_CAMPURAN, TOLERANSI_KOMPOSISI, RUMUS_VOLUMETRIK } from '../../src/aturan/seksi-6-3.js';

const dekat = (a, b, e = 1e-3) => Math.abs(a - b) < e;

test('contoh: Gmb 2,300 Gmm 2,400 Gsb 2,600 Pb 5,5 → VIM 4,1667 VMA 16,4038 VFB 74,60', () => {
  const v = volumetrik({ Gmb: 2.3, Gmm: 2.4, Gsb: 2.6, Pb: 5.5 });
  assert.ok(dekat(v.VIM, 4.1667));
  assert.ok(dekat(v.VMA, 16.4038));
  assert.ok(dekat(v.VFB, 74.60, 1e-2));
});

test('rumus volumetrik tidak tertulis di spek → perluCek', () => {
  assert.equal(RUMUS_VOLUMETRIK.perluCek, true);
});

test('Tabel 6.3.3.1c hal 562: AC-WC VIM 3–5, VMA min 15, VFB min 65', () => {
  const s = SIFAT_CAMPURAN['AC-WC'];
  assert.deepEqual(s.VIM.nilai, { min: 3.0, maks: 5.0 });
  assert.deepEqual(s.VMA.nilai, { min: 15, maks: null });
  assert.equal(s.VFB.nilai.min, 65);
  assert.equal(s.VFB.perluCek, true); // kolom maks VFB (78/75/75/75) tidak pasti
  assert.deepEqual(s.VIM.sumber, { seksi: '6.3', tabel: '6.3.3.1c)', hal: 562 });
  assert.equal(SIFAT_CAMPURAN['AC-BC'].VMA.nilai.min, 14);
  assert.equal(SIFAT_CAMPURAN['AC-Base'].VMA.nilai.min, 13);
});

test('Tabel 6.3.3.1a/b hal 561: SMA VMA min 17; HRS VFB min 68', () => {
  assert.equal(SIFAT_CAMPURAN.SMA.VMA.nilai.min, 17);
  assert.equal(SIFAT_CAMPURAN.SMA.VFB, undefined);
  assert.deepEqual(SIFAT_CAMPURAN['HRS-WC'].VFB.nilai, { min: 68, maks: null });
  assert.equal(SIFAT_CAMPURAN['HRS-Base'].VMA.nilai.min, 17);
  assert.equal(SIFAT_CAMPURAN['AC-WC-Mod'].VMA.nilai.min, 15);
});

test('batas VIM AC-WC: 3,0 ✔, 2,99 ✘, 5,0 ✔, 5,01 ✘ (baris rincian)', () => {
  const st = (VIM) => cekSifatCampuran({ jenis: 'AC-WC', VIM, VMA: 16, VFB: 70 }).rincian.find((r) => r.sifat === 'VIM').status;
  assert.equal(st(3.0), '✔');
  assert.equal(st(2.99), '✘');
  assert.equal(st(5.0), '✔');
  assert.equal(st(5.01), '✘');
});

test('status keseluruhan: lolos → perluCek (rumus); ada yang gagal → tidak', () => {
  assert.equal(cekSifatCampuran({ jenis: 'AC-WC', VIM: 4, VMA: 16, VFB: 70 }).status, 'perluCek');
  assert.equal(cekSifatCampuran({ jenis: 'AC-WC', VIM: 6, VMA: 16, VFB: 70 }).status, 'tidak');
});

test('Tabel 6.3.3.2 hal 565: toleransi komposisi', () => {
  assert.equal(TOLERANSI_KOMPOSISI.kadarAspal.nilai, 0.3);
  assert.equal(TOLERANSI_KOMPOSISI.agregat.nilai.find((b) => b.dariMm === 2.36).toleransi, 5);
  const r = cekToleransiKomposisi({
    jmf: [{ ayakanMm: 4.75, persen: 60 }, { ayakanMm: 0.6, persen: 20 }, { ayakanMm: 0.15, persen: 10 }, { ayakanMm: 0.075, persen: 6 }],
    uji: [{ ayakanMm: 4.75, persen: 65 }, { ayakanMm: 0.6, persen: 23.01 }, { ayakanMm: 0.15, persen: 8 }, { ayakanMm: 0.075, persen: 7 }],
    kadarAspalJmf: 5.5, kadarAspalUji: 5.2,
  });
  const st = Object.fromEntries(r.rincian.map((x) => [x.butir, x.status]));
  assert.equal(st['4,750 mm'], '✔');   // selisih 5 = batas ±5
  assert.equal(st['0,600 mm'], '✘');   // selisih 3,01 > 3
  assert.equal(st['0,150 mm'], '✔');   // selisih 2 = batas ±2
  assert.equal(st['0,075 mm'], '✔');   // selisih 1 = batas ±1
  assert.equal(st['Kadar aspal'], '⚠'); // selisih 0,3 – lolos tetapi ⚠ (catatan Tabel 6.3.3.2)
  assert.equal(r.status, 'tidak');
});

test('review #4: ayakan 2,36 mm dan kadar aspal tidak pernah ✔ pasti', () => {
  const p = (uji) => cekToleransiKomposisi({ jmf: [{ ayakanMm: 2.36, persen: 40 }], uji: [{ ayakanMm: 2.36, persen: uji }] });
  assert.equal(p(41).rincian[0].status, '✔'); // lolos ±3 maupun ±5
  assert.equal(p(44).rincian[0].status, '⚠'); // lolos ±5, gagal ±3
  assert.equal(p(44).status, 'perluCek');
  assert.equal(p(46).rincian[0].status, '✘'); // gagal keduanya
  const k = cekToleransiKomposisi({ jmf: [], uji: [], kadarAspalJmf: 5.5, kadarAspalUji: 5.6 });
  assert.equal(k.status, 'perluCek');
  assert.equal(TOLERANSI_KOMPOSISI.kadarAspal.perluCek, true);
});
