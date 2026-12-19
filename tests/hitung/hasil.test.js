import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aturan } from '../../src/aturan/sumber.js';
import { buatHasil, gabungStatus, statusDariAturan, rupiah, EPS } from '../../src/hitung/hasil.js';

test('gabungStatus: perluCek > tidak > memenuhi > info', () => {
  assert.equal(gabungStatus('memenuhi', 'tidak'), 'tidak');
  assert.equal(gabungStatus('tidak', 'perluCek'), 'perluCek');
  assert.equal(gabungStatus('info'), 'info');
  assert.equal(gabungStatus('info', 'memenuhi'), 'memenuhi');
});

test('statusDariAturan: item perluCek memaksa status perluCek', () => {
  const a = aturan(1, { seksi: '6.3', hal: 1 });
  const b = aturan(2, { seksi: '6.3', hal: 1 }, { perluCek: true, catatan: 'x' });
  assert.equal(statusDariAturan('memenuhi', a, b), 'perluCek');
  assert.equal(statusDariAturan('tidak', a), 'tidak');
});

test('rupiah: null tanpa harga; nilai bila ada harga', () => {
  assert.equal(rupiah({ kuantitas: 100, hargaSatuan: null, faktor: 0.97 }), null);
  const r = rupiah({ kuantitas: 100, hargaSatuan: 1000, faktor: 0.97 });
  assert.equal(r.nilaiPenuh, 100000);
  assert.ok(Math.abs(r.nilaiDibayar - 97000) < 1e-6);
  assert.ok(Math.abs(r.selisih - -3000) < 1e-6);
});

test('tambahRupiah: menambah baris ringkasan hanya bila harga diisi', async () => {
  const { tambahRupiah } = await import('../../src/hitung/hasil.js');
  const h = buatHasil({ judul: 'x', nilai: 10, status: 'info' });
  assert.equal(tambahRupiah(h, null).ringkasan.length, 0);
  const r = tambahRupiah(h, 2000, 0.9);
  assert.equal(r.ringkasan.length, 3);
  assert.equal(r.ringkasan[1].nilai, 18000);
  assert.equal(tambahRupiah(buatHasil({ judul: 'x', nilai: null, status: 'perluCek' }), 2000).ringkasan.length, 0);
});

test('aturan: sumber.hal wajib angka', () => {
  assert.throws(() => aturan(1, { seksi: '6.3' }), TypeError);
  assert.throws(() => aturan(1, { seksi: '6.3', hal: 1 }, { perluCek: true }), TypeError, 'perluCek tanpa catatan');
});

test('buatHasil: bentuk baku', () => {
  const h = buatHasil({ judul: 'x', nilai: 1, satuan: 'm³', status: 'info' });
  assert.deepEqual(h.dasar, []);
  assert.deepEqual(h.langkah, []);
  assert.deepEqual(h.peringatan, []);
  assert.deepEqual(h.ringkasan, []);
  assert.equal(h.tabel, null);
  assert.throws(() => buatHasil({ judul: 'x', nilai: 1, status: 'bagus' }), TypeError);
  assert.equal(EPS, 1e-9);
});
