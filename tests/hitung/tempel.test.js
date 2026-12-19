import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTempel } from '../../src/hitung/tempel.js';

test('parseTempel: tab dengan baris judul', () => {
  const r = parseTempel('STA\tLuas\n0+000\t12,5\n0+025\t14');
  assert.deepEqual(r.kepala, ['STA', 'Luas']);
  assert.deepEqual(r.baris, [['0+000', '12,5'], ['0+025', '14']]);
  assert.deepEqual(r.galat, []);
});

test('parseTempel: titik koma dan spasi ganda, tanpa judul', () => {
  assert.deepEqual(parseTempel('0;10\n25;14').baris, [['0', '10'], ['25', '14']]);
  const s = parseTempel('0+000   10,5\n0+025   14\r\n');
  assert.equal(s.kepala, null);
  assert.deepEqual(s.baris, [['0+000', '10,5'], ['0+025', '14']]);
});

test('parseTempel: baris dengan jumlah sel berbeda dilaporkan, tidak dibuang diam-diam', () => {
  const r = parseTempel('STA\tLuas\n0\t10\n25\n50\t8');
  assert.deepEqual(r.baris, [['0', '10'], ['50', '8']]);
  assert.equal(r.galat.length, 1);
  assert.equal(r.galat[0].baris, 3);
  assert.equal(r.galat[0].teks, '25');
});

test('parseTempel: teks kosong', () => {
  assert.deepEqual(parseTempel('  \n'), { kepala: null, baris: [], galat: [] });
});

test('review #5: baris pertama berisi angka tidak dianggap judul', () => {
  const r = parseTempel('Pilar 1\t12,5\nPilar 2\t8');
  assert.equal(r.kepala, null);
  assert.equal(r.baris.length, 2);
  const g = parseTempel('No.4\t4,75\t55\nNo.8\t2,36\t40');
  assert.equal(g.kepala, null);
  assert.equal(parseTempel('Elemen\tVolume\nPilar 1\t12,5').kepala[0], 'Elemen');
});
