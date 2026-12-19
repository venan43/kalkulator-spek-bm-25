import { test } from 'node:test';
import assert from 'node:assert/strict';
import { volumeLfa } from '../../src/hitung/lfa.js';
import { CARA_UKUR_LFA } from '../../src/aturan/seksi-5-1.js';

const dekat = (a, b) => Math.abs(a - b) < 1e-9;

test('5.1.4.1.a hal 438: cara ukur LFA – penampang Gambar × panjang sumbu', () => {
  assert.deepEqual(CARA_UKUR_LFA.sumber, { seksi: '5.1', pasal: '5.1.4.1).a)', hal: 438 });
});

test('contoh: lebar 6 m × tebal rancangan 0,15 m × 100 m = 90 m³', () => {
  const h = volumeLfa({ segmen: [{ panjang: 100, lebar: 6, tebalRancangan: 0.15 }] });
  assert.ok(dekat(h.nilai, 90));
  assert.equal(h.status, 'info');
  assert.match(h.langkah.join(' '), /penampang Gambar/);
});

test('luas penampang diisi langsung: 1,2 m² × 50 m = 60 m³; dijumlah antar segmen', () => {
  assert.ok(dekat(volumeLfa({ segmen: [{ panjang: 50, luasPenampang: 1.2 }] }).nilai, 60));
  assert.ok(dekat(volumeLfa({ segmen: [{ panjang: 50, luasPenampang: 1.2 }, { panjang: 100, lebar: 6, tebalRancangan: 0.15 }] }).nilai, 150));
});

test('segmen tanpa luas maupun lebar/tebal → RangeError', () => {
  assert.throws(() => volumeLfa({ segmen: [{ panjang: 10 }] }), RangeError);
  assert.throws(() => volumeLfa({ segmen: [{ panjang: -1, luasPenampang: 1 }] }), RangeError);
});
