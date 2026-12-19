import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOLERANSI_TEBAL_MM, TEBAL_NOMINAL_MIN_CM, JENIS_CAMPURAN } from '../../src/aturan/seksi-6-3.js';

const tol = { 'SMA-Tipis': -2.0, 'SMA-Halus': -3.0, 'SMA-Kasar': -3.0, 'HRS-WC': -3.0, 'HRS-Base': -3.0, 'AC-WC': -3.0, 'AC-BC': -4.0, 'AC-Base': -5.0 };
for (const [j, v] of Object.entries(tol)) {
  test(`6.3.1.4.f hal 545: toleransi tebal ${j} ${v} mm`, () => {
    assert.equal(TOLERANSI_TEBAL_MM[j].nilai, v);
    assert.deepEqual(TOLERANSI_TEBAL_MM[j].sumber, { seksi: '6.3', pasal: '6.3.1.4).f)', hal: 545 });
  });
}

const min = { 'SMA-Tipis': 3.0, 'SMA-Halus': 4.0, 'SMA-Kasar': 5.0, 'HRS-WC': 3.0, 'HRS-Base': 3.5, 'AC-WC': 4.0, 'AC-BC': 6.0, 'AC-Base': 7.5 };
for (const [j, v] of Object.entries(min)) {
  test(`Tabel 6.3.1.1 hal 545: tebal nominal minimum ${j} ${v} cm`, () => {
    assert.equal(TEBAL_NOMINAL_MIN_CM[j].nilai, v);
    assert.equal(TEBAL_NOMINAL_MIN_CM[j].sumber.tabel, '6.3.1.1)');
  });
}

test('daftar jenis campuran lengkap 8', () => {
  assert.deepEqual(Object.keys(JENIS_CAMPURAN), Object.keys(tol));
});
