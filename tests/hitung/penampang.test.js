import { test } from 'node:test';
import assert from 'node:assert/strict';
import { volumeLuasUjung } from '../../src/hitung/penampang.js';

const dekat = (a, b) => Math.abs(a - b) < 1e-9;

test('contoh: 3 penampang → 575 m³', () => {
  const h = volumeLuasUjung([{ sta: 0, luas: 10 }, { sta: 25, luas: 14 }, { sta: 50, luas: 8 }], { jenis: 'galian' });
  assert.ok(dekat(h.nilai, 575));
  assert.equal(h.status, 'info');
  assert.equal(h.satuan, 'm³');
  assert.equal(h.rincian.length, 2);
  assert.ok(dekat(h.rincian[0].volume, 300));
  assert.ok(dekat(h.rincian[1].volume, 275));
  assert.deepEqual(h.peringatan, []);
});

test('batas jarak umum: 25 tanpa peringatan, 25,01 ada', () => {
  assert.equal(volumeLuasUjung([{ sta: 0, luas: 1 }, { sta: 25, luas: 1 }], { jenis: 'galian' }).peringatan.length, 0);
  const h = volumeLuasUjung([{ sta: 0, luas: 1 }, { sta: 25.01, luas: 1 }], { jenis: 'galian' });
  assert.equal(h.peringatan.length, 1);
  assert.match(h.peringatan[0], /25,01 m > 25 m/);
});

test('batas jarak medan datar: 50 tanpa peringatan, 50,01 ada', () => {
  const o = { jenis: 'timbunan', medanDatar: true };
  assert.equal(volumeLuasUjung([{ sta: 0, luas: 1 }, { sta: 50, luas: 1 }], o).peringatan.length, 0);
  assert.equal(volumeLuasUjung([{ sta: 0, luas: 1 }, { sta: 50.01, luas: 1 }], o).peringatan.length, 1);
});

test('STA tidak naik → RangeError menyebut baris', () => {
  assert.throws(() => volumeLuasUjung([{ sta: 25, luas: 1 }, { sta: 0, luas: 1 }], { jenis: 'galian' }), /baris 2/);
});

test('kurang dari 2 penampang → perluCek; luas 0 diterima', () => {
  const h = volumeLuasUjung([{ sta: 0, luas: 5 }], { jenis: 'galian' });
  assert.equal(h.status, 'perluCek');
  assert.match(h.peringatan[0], /minimal 2 penampang/);
  assert.ok(dekat(volumeLuasUjung([{ sta: 0, luas: 0 }, { sta: 20, luas: 10 }], { jenis: 'galian' }).nilai, 100));
});

test('luas negatif ditolak', () => {
  assert.throws(() => volumeLuasUjung([{ sta: 0, luas: -1 }, { sta: 20, luas: 10 }], { jenis: 'galian' }), RangeError);
});
