import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faktorIri } from '../../src/hitung/iri.js';
import { FAKTOR_IRI, BATAS_IRI } from '../../src/aturan/seksi-6-3.js';

const bh = (iri, pekerjaan = 'pembangunan') => faktorIri({ iri, jalan: 'BH', pekerjaan, nonBhDiSskk: false });

test('Tabel 6.3.7.2 hal 580: batas IRI awal rata-rata', () => {
  assert.equal(BATAS_IRI.BH.pembangunan.nilai, 2.0);
  assert.equal(BATAS_IRI.BH.preservasi.nilai, 3.0);
  assert.equal(BATAS_IRI.NonBH.pembangunan.nilai, 3.0);
  assert.equal(BATAS_IRI.NonBH.preservasi.nilai, 3.0);
  assert.deepEqual(BATAS_IRI.BH.pembangunan.sumber, { seksi: '6.3', tabel: '6.3.7.2)', hal: 580 });
});

test('Tabel 6.3.8.1 hal 586: 11 baris faktor tiap kolom, 1,00 sampai 0,90', () => {
  for (const kol of ['BH.pembangunan', 'BH.preservasi', 'NonBH.pembangunan', 'NonBH.preservasi']) {
    const [j, p] = kol.split('.');
    const t = FAKTOR_IRI[j][p];
    assert.equal(t.sumber.hal, 586);
    assert.equal(t.nilai.length, 11);
    assert.equal(t.nilai[0].faktor, 1.0);
    assert.equal(t.nilai[10].faktor, 0.9);
  }
  assert.deepEqual(FAKTOR_IRI.BH.pembangunan.nilai[1], { atasLebihDari: 2.0, sampaiDengan: 2.1, faktor: 0.99 });
  assert.deepEqual(FAKTOR_IRI.BH.preservasi.nilai[10], { atasLebihDari: 3.9, sampaiDengan: 4.0, faktor: 0.90 });
});

test('BH pembangunan: batas tiap rentang', () => {
  assert.equal(bh(2.0).nilai, 1.0);
  assert.equal(bh(2.0).status, 'memenuhi');
  assert.equal(bh(2.01).nilai, 0.99);
  assert.equal(bh(2.1).nilai, 0.99);
  assert.equal(bh(2.11).nilai, 0.98);
  assert.equal(bh(3.0).nilai, 0.9);
  assert.equal(bh(3.0).status, 'tidak');
  const r = bh(3.01);
  assert.equal(r.nilai, null);
  assert.equal(r.status, 'tidak');
  assert.match(r.peringatan.join(' '), /Harus diperbaiki/);
});

test('BH preservasi dan Non-BH', () => {
  assert.equal(bh(3.0, 'preservasi').nilai, 1.0);
  assert.equal(bh(4.0, 'preservasi').nilai, 0.9);
  assert.equal(bh(4.01, 'preservasi').nilai, null);
  assert.equal(faktorIri({ iri: 3.05, jalan: 'NonBH', pekerjaan: 'pembangunan', nonBhDiSskk: true }).nilai, 0.99);
});

test('Non-BH tidak disebut SSKK → tidak berlaku, faktor 1, info', () => {
  const r = faktorIri({ iri: 3.8, jalan: 'NonBH', pekerjaan: 'pembangunan', nonBhDiSskk: false });
  assert.equal(r.nilai, 1);
  assert.equal(r.status, 'info');
  assert.match(r.peringatan.join(' '), /tidak berlaku/);
});

test('IRI negatif → RangeError', () => {
  assert.throws(() => bh(-1), RangeError);
});
