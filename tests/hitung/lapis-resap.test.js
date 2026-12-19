import { test } from 'node:test';
import assert from 'node:assert/strict';
import { literResiduDibayar } from '../../src/hitung/lapis-resap.js';
import { CARA_UKUR_6_1, TAKARAN_RESIDU_PEREKAT } from '../../src/aturan/seksi-6-1.js';

const dekat = (a, b) => Math.abs(a - b) < 1e-9;
const dasar = { luas: 1000, takaranResidu: 0.3, kadarResidu: 0.6 };

test('6.1.7.1.a hal 526: dibayar = terkecil (takaran vs aktual) liter residu', () => {
  assert.deepEqual(CARA_UKUR_6_1.sumber, { seksi: '6.1', pasal: '6.1.7.1).a)', hal: 526 });
});

test('Tabel 6.1.4.1 hal 522: kadar residu lapis perekat per jenis permukaan', () => {
  assert.deepEqual(TAKARAN_RESIDU_PEREKAT.baru.nilai, { min: 0.12, maks: 0.12 });
  assert.deepEqual(TAKARAN_RESIDU_PEREKAT.porous.nilai, { min: 0.12, maks: 0.21 });
  assert.deepEqual(TAKARAN_RESIDU_PEREKAT.semen.nilai, { min: 0.12, maks: 0.60 });
  assert.equal(TAKARAN_RESIDU_PEREKAT.baru.sumber.hal, 522);
});

test('seri: takaran 300 l = aktual 500×0,6 = 300 l → 300, penentu takaran', () => {
  const h = literResiduDibayar({ ...dasar, literBahanAktual: 500 });
  assert.ok(dekat(h.nilai, 300));
  assert.equal(h.rincian.penentu, 'takaran');
  assert.equal(h.satuan, 'liter residu');
});

test('aktual lebih kecil: 480×0,6 = 288 → 288, penentu aktual', () => {
  const h = literResiduDibayar({ ...dasar, literBahanAktual: 480 });
  assert.ok(dekat(h.nilai, 288));
  assert.equal(h.rincian.penentu, 'aktual');
});

test('aktual lebih besar: 520×0,6 = 312 → 300, penentu takaran', () => {
  const h = literResiduDibayar({ ...dasar, literBahanAktual: 520 });
  assert.ok(dekat(h.nilai, 300));
  assert.equal(h.rincian.penentu, 'takaran');
});

test('kadar residu di luar (0,1] → RangeError', () => {
  assert.throws(() => literResiduDibayar({ ...dasar, literBahanAktual: 1, kadarResidu: 1.2 }), RangeError);
  assert.throws(() => literResiduDibayar({ ...dasar, literBahanAktual: 1, kadarResidu: 0 }), RangeError);
  assert.doesNotThrow(() => literResiduDibayar({ ...dasar, literBahanAktual: 1, kadarResidu: 1 }));
});
