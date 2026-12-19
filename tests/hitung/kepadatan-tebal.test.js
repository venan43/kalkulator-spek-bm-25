import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cekKepadatan } from '../../src/hitung/kepadatan.js';
import { cekTebalLfa, cekElevasiLfa, cekTebalAspal } from '../../src/hitung/tebal.js';
import { KEPADATAN_TIMBUNAN } from '../../src/aturan/seksi-3.js';
import { KEPADATAN_LFA, TOLERANSI_ELEVASI_LFA, TEBAL_LFA_KURANG_MAKS_CM } from '../../src/aturan/seksi-5-1.js';
import { KEPADATAN_ASPAL } from '../../src/aturan/seksi-6-3.js';

test('3.2.4.3.a–b hal 260: timbunan ≥ 95% (dalam) / 100% (≤ 30 cm)', () => {
  assert.equal(KEPADATAN_TIMBUNAN.dalam.nilai, 95);
  assert.equal(KEPADATAN_TIMBUNAN.atas.nilai, 100);
  assert.equal(KEPADATAN_TIMBUNAN.atas.sumber.hal, 260);
});
test('5.1.3.3.a hal 436: LFA ≥ 100% MDD modifikasi', () => {
  assert.equal(KEPADATAN_LFA.nilai, 100);
  assert.equal(KEPADATAN_LFA.sumber.hal, 436);
});
test('6.3.7.2.b hal 581: aspal ≥ 97% HRS, ≥ 98% lainnya', () => {
  assert.equal(KEPADATAN_ASPAL.HRS.nilai, 97);
  assert.equal(KEPADATAN_ASPAL.lain.nilai, 98);
});
test('Tabel 5.1.1.1 hal 430 dan 5.1.1.3.c–d: elevasi & tebal LFA', () => {
  assert.deepEqual(TOLERANSI_ELEVASI_LFA.A.nilai, { atas: 0, bawah: -1 });
  assert.deepEqual(TOLERANSI_ELEVASI_LFA.B.nilai, { atas: 0, bawah: -2 });
  assert.deepEqual(TOLERANSI_ELEVASI_LFA.bahu.nilai, { atas: 1.5, bawah: -1.5 });
  assert.equal(TEBAL_LFA_KURANG_MAKS_CM.nilai, 1);
});

const st = (o, titik) => cekKepadatan({ ...o, titik }).status;
test('kepadatan timbunan atas: acuan 1,80 → 1,80 ✔, 1,799 ✘', () => {
  assert.equal(st({ jenis: 'timbunan', lapis: 'atas', acuan: 1.8 }, [1.8]), 'memenuhi');
  assert.equal(st({ jenis: 'timbunan', lapis: 'atas', acuan: 1.8 }, [1.8, 1.799]), 'tidak');
});
test('kepadatan timbunan dalam: 1,71 (95%) ✔, 1,709 ✘', () => {
  assert.equal(st({ jenis: 'timbunan', lapis: 'dalam', acuan: 1.8 }, [1.71]), 'memenuhi');
  assert.equal(st({ jenis: 'timbunan', lapis: 'dalam', acuan: 1.8 }, [1.709]), 'tidak');
});
test('kepadatan aspal: AC 2,254 (98%) ✔, 2,2539 ✘; HRS 2,231 (97%) ✔', () => {
  assert.equal(st({ jenis: 'aspal', jenisCampuran: 'AC-WC', acuan: 2.3 }, [2.254]), 'memenuhi');
  assert.equal(st({ jenis: 'aspal', jenisCampuran: 'AC-WC', acuan: 2.3 }, [2.2539]), 'tidak');
  assert.equal(st({ jenis: 'aspal', jenisCampuran: 'HRS-WC', acuan: 2.3 }, [2.231]), 'memenuhi');
});
test('kepadatan: acuan 0 → RangeError; rincian per titik dalam %', () => {
  assert.throws(() => cekKepadatan({ jenis: 'lfa', acuan: 0, titik: [1] }), RangeError);
  const h = cekKepadatan({ jenis: 'lfa', acuan: 2.2, titik: [2.2, 2.25] });
  assert.equal(h.rincian.length, 2);
  assert.ok(Math.abs(h.rincian[1].persen - 102.2727) < 1e-3);
});

test('tebal LFA rancangan 15: 14,0 ✔, 13,99 ✘', () => {
  assert.equal(cekTebalLfa({ kelas: 'A', tebalRancanganCm: 15, tebalUkurCm: [14.0] }).status, 'memenuhi');
  assert.equal(cekTebalLfa({ kelas: 'A', tebalRancanganCm: 15, tebalUkurCm: [14.0, 13.99] }).status, 'tidak');
});
test('elevasi LFA Kelas A: 0 ✔, +0,01 ✘, −1,0 ✔, −1,01 ✘', () => {
  const e = (x) => cekElevasiLfa({ kelas: 'A', selisihCm: [x] }).status;
  assert.equal(e(0), 'memenuhi');
  assert.equal(e(0.01), 'tidak');
  assert.equal(e(-1.0), 'memenuhi');
  assert.equal(e(-1.01), 'tidak');
});
test('tebal aspal AC-WC rancangan 4: core 3,7 ✔, 3,69 ✘; di bawah tebal nominal minimum diberi peringatan', () => {
  assert.equal(cekTebalAspal({ jenis: 'AC-WC', tebalRancanganCm: 4, coreCm: [3.7, 4.2] }).status, 'memenuhi');
  assert.equal(cekTebalAspal({ jenis: 'AC-WC', tebalRancanganCm: 4, coreCm: [3.69] }).status, 'tidak');
  const h = cekTebalAspal({ jenis: 'AC-WC', tebalRancanganCm: 3.5, coreCm: [3.5] });
  assert.match(h.peringatan.join(' '), /tebal nominal minimum 4,00 cm/);
});
