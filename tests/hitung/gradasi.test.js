import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cekGradasi } from '../../src/hitung/gradasi.js';
import { GRADASI_LFA } from '../../src/aturan/seksi-5-1.js';
import { AMPLOP_GRADASI } from '../../src/aturan/seksi-6-3.js';

const cari = (amplop, mm) => amplop.nilai.find((r) => r.ayakanMm === mm);

test('Tabel 5.1.2.1 hal 434: gradasi LFA Kelas A', () => {
  const A = GRADASI_LFA.A;
  assert.deepEqual(A.sumber, { seksi: '5.1', tabel: '5.1.2.1)', hal: 434 });
  assert.deepEqual(cari(A, 37.5), { ayakanMm: 37.5, min: 100, maks: 100 });
  assert.deepEqual(cari(A, 25), { ayakanMm: 25, min: 79, maks: 85 });
  assert.deepEqual(cari(A, 9.5), { ayakanMm: 9.5, min: 44, maks: 58 });
  assert.deepEqual(cari(A, 4.75), { ayakanMm: 4.75, min: 29, maks: 44 });
  assert.deepEqual(cari(A, 2.0), { ayakanMm: 2.0, min: 17, maks: 30 });
  assert.deepEqual(cari(A, 0.425), { ayakanMm: 0.425, min: 7, maks: 17 });
  assert.deepEqual(cari(A, 0.075), { ayakanMm: 0.075, min: 0, maks: 5 });
});

test('Tabel 5.1.2.1 hal 434: Kelas B 50 mm 100, 0,075 mm 5–15; Kelas S 25 mm 77–89', () => {
  assert.deepEqual(cari(GRADASI_LFA.B, 50), { ayakanMm: 50, min: 100, maks: 100 });
  assert.deepEqual(cari(GRADASI_LFA.B, 0.075), { ayakanMm: 0.075, min: 5, maks: 15 });
  assert.deepEqual(cari(GRADASI_LFA.S, 25), { ayakanMm: 25, min: 77, maks: 89 });
});

test('Tabel 6.3.2.3 hal 554: amplop AC-WC dan HRS-WC', () => {
  const ac = AMPLOP_GRADASI['AC-WC'];
  assert.equal(ac.sumber.hal, 554);
  assert.deepEqual(cari(ac, 19), { ayakanMm: 19, min: 100, maks: 100 });
  assert.deepEqual(cari(ac, 12.5), { ayakanMm: 12.5, min: 90, maks: 100 });
  assert.deepEqual(cari(ac, 4.75), { ayakanMm: 4.75, min: 53, maks: 69 });
  assert.deepEqual(cari(ac, 0.075), { ayakanMm: 0.075, min: 4, maks: 9 });
  assert.deepEqual(cari(AMPLOP_GRADASI['AC-Base'], 37.5), { ayakanMm: 37.5, min: 100, maks: 100 });
  assert.deepEqual(cari(AMPLOP_GRADASI['HRS-WC'], 2.36), { ayakanMm: 2.36, min: 50, maks: 72 });
  assert.equal(cari(AMPLOP_GRADASI['HRS-WC'], 4.75), undefined);
  assert.deepEqual(cari(AMPLOP_GRADASI['SMA-Tipis'], 0.075), { ayakanMm: 0.075, min: 8, maks: 12 });
});

const amplopA = GRADASI_LFA.A.nilai;
const tengah = amplopA.map((r) => ({ ayakanMm: r.ayakanMm, persen: (r.min + r.maks) / 2 }));

test('contoh Kelas A di tengah rentang → memenuhi', () => {
  const h = cekGradasi({ amplop: amplopA, lolos: tengah });
  assert.equal(h.status, 'memenuhi');
  assert.equal(h.rincian.length, amplopA.length);
});

test('batas ayakan 0,075 mm (0–5) dan 9,5 mm (44–58)', () => {
  const st = (mm, p) => cekGradasi({ amplop: amplopA, lolos: tengah.map((r) => (r.ayakanMm === mm ? { ...r, persen: p } : r)) }).status;
  assert.equal(st(0.075, 0), 'memenuhi');
  assert.equal(st(0.075, 5), 'memenuhi');
  assert.equal(st(0.075, 5.01), 'tidak');
  assert.equal(st(9.5, 44), 'memenuhi');
  assert.equal(st(9.5, 43.99), 'tidak');
  assert.equal(st(9.5, 58), 'memenuhi');
  assert.equal(st(9.5, 58.01), 'tidak');
});

test('ayakan belum diisi → perluCek', () => {
  const h = cekGradasi({ amplop: amplopA, lolos: tengah.slice(1) });
  assert.equal(h.status, 'perluCek');
  assert.match(h.peringatan.join(' '), /belum diisi/);
});
