import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tonaseBersih, coreMemenuhi } from '../../src/hitung/aspal.js';

const dekat = (a, b, e = 1e-4) => Math.abs(a - b) < e;
const seg = (x = {}) => ({ panjang: 100, lebarRata: 7, tebalRancanganCm: 4.0, coreCm: [4.1, 3.9, 3.6], kepadatanCore: 2.3, ...x });
const umum = (segmen, x = {}) => ({ jenis: 'AC-WC', kadarAspalEkstraksi: 5.5, kelarutan: 99, antiStrippingPersenAspal: 0.3, segmen, ...x });

test('contoh AC-WC: core 3,6 ditolak, tebal 4,0, tonase bersih 60,8115 t', () => {
  const h = tonaseBersih(umum([seg()]));
  const r = h.rincian[0];
  assert.deepEqual(r.coreDipakai, [4.1, 3.9]);
  assert.deepEqual(r.coreDitolak, [3.6]);
  assert.ok(dekat(r.tebalAktual, 4.0));
  assert.ok(dekat(r.tebalDibayar, 4.0));
  assert.ok(dekat(r.beratCampuran, 64.4));
  assert.ok(dekat(r.beratAspal, 3.5778));
  assert.ok(dekat(r.beratAS, 0.010733));
  assert.ok(dekat(h.nilai, 60.8115));
  assert.equal(h.satuan, 't');
});

test('batas core AC-WC (rancangan 4,0; toleransi −3 mm → 3,70 cm)', () => {
  assert.equal(coreMemenuhi('AC-WC', 4.0, 3.70), true);
  assert.equal(coreMemenuhi('AC-WC', 4.0, 3.69), false);
  assert.equal(coreMemenuhi('AC-WC', 4.0, 3.71), true);
  assert.equal(coreMemenuhi('AC-BC', 6.0, 5.60), true);
  assert.equal(coreMemenuhi('AC-BC', 6.0, 5.59), false);
});

test('tebal dibatasi tebal rancangan; koreksi bentuk tidak dibatasi', () => {
  const s = seg({ coreCm: [4.3, 4.3] });
  assert.ok(dekat(tonaseBersih(umum([s])).rincian[0].tebalDibayar, 4.0));
  assert.ok(dekat(tonaseBersih(umum([s], { koreksiBentuk: true })).rincian[0].tebalDibayar, 4.3));
});

test('semua core ditolak → tonase segmen 0 dan status perluCek', () => {
  const h = tonaseBersih(umum([seg({ coreCm: [3.0, 3.5] })]));
  assert.equal(h.rincian[0].tonaseBersih, 0);
  assert.equal(h.status, 'perluCek');
  assert.match(h.peringatan.join(' '), /tidak ada core memenuhi toleransi/);
});

test('luas tidak diterima dikurangkan: 700 − 100 = 600 m²', () => {
  assert.ok(dekat(tonaseBersih(umum([seg({ luasTidakDiterima: 100 })])).rincian[0].luasBayar, 600));
});

test('selisih timbangan > 5% → peringatan; 4,97% tidak', () => {
  const timbang = (b) => tonaseBersih(umum([seg({ beratTimbangan: b })])).rincian[0].peringatan.filter((w) => /timbangan/.test(w)).length;
  assert.equal(timbang(68.0), 1);
  assert.equal(timbang(67.6), 0);
});

test('kadar aspal per segmen menimpa nilai umum', () => {
  const r = tonaseBersih(umum([seg({ kadarAspalEkstraksi: 6.0, kelarutan: 100 })])).rincian[0];
  assert.ok(dekat(r.beratAspal, 64.4 * 0.06));
});

test('jenis tak dikenal dan tanpa core → galat', () => {
  assert.throws(() => tonaseBersih(umum([seg()], { jenis: 'XX' })), RangeError);
  assert.throws(() => tonaseBersih(umum([seg({ coreCm: [] })])), RangeError);
});

test('review #2: ada core ditolak tanpa luas tidak diterima → ⚠ dan peringatan', () => {
  const h = tonaseBersih(umum([seg({ coreCm: [4.2, 3.5, 4.1] })]));
  assert.equal(h.status, 'perluCek');
  assert.match(h.peringatan.join(' '), /luas tidak diterima/);
  assert.equal(tonaseBersih(umum([seg({ coreCm: [4.2, 3.5, 4.1], luasTidakDiterima: 20 })])).status, 'info');
});

test('review #3: koreksi bentuk dibatasi berat timbangan; tanpa timbangan → ⚠', () => {
  const s = seg({ coreCm: [4.5, 4.5] }); // 700 × 0,045 × 2,3 = 72,45 t
  const tanpa = tonaseBersih(umum([s], { koreksiBentuk: true }));
  assert.equal(tanpa.status, 'perluCek');
  assert.match(tanpa.peringatan.join(' '), /timbang/);
  const dgn = tonaseBersih(umum([{ ...s, beratTimbangan: 70 }], { koreksiBentuk: true })).rincian[0];
  assert.ok(dekat(dgn.beratCampuran, 70));
});
