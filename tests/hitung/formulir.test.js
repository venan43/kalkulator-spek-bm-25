import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bacaNilai, petakanTempel } from '../../src/hitung/formulir.js';

const def = {
  medan: [
    { kunci: 'harga', label: 'Harga satuan', jenis: 'angka', opsional: true },
    { kunci: 'datar', label: 'Medan datar', jenis: 'centang' },
    { kunci: 'jenis', label: 'Jenis', jenis: 'pilihan', opsi: [{ nilai: 'a' }, { nilai: 'b' }] },
  ],
  tabel: { kolom: [
    { kunci: 'sta', label: 'STA', jenis: 'sta' },
    { kunci: 'luas', label: 'Luas', jenis: 'angka' },
    { kunci: 'core', label: 'Core', jenis: 'daftar', opsional: true },
  ] },
};

test('bacaNilai: mengubah teks jadi angka, baris kosong dilewati', () => {
  const r = bacaNilai(def, {
    medan: { harga: '1.500,5', datar: true, jenis: 'b' },
    baris: [{ sta: '0+025', luas: '12,5', core: '4,1; 3,9' }, { sta: '', luas: '', core: '' }],
  });
  assert.deepEqual(r.galat, []);
  assert.deepEqual(r.nilai.medan, { harga: 1500.5, datar: true, jenis: 'b' });
  assert.deepEqual(r.nilai.baris, [{ sta: 25, luas: 12.5, core: [4.1, 3.9] }]);
});

test('bacaNilai: medan wajib kosong dan angka rusak jadi galat dengan nomor baris', () => {
  const r = bacaNilai(def, { medan: { harga: '' , jenis: 'a' }, baris: [{ sta: '0', luas: 'x' }, { sta: '25', luas: '' }] });
  assert.deepEqual(r.nilai.medan.harga, null);
  assert.equal(r.galat.length, 2);
  assert.match(r.galat[0], /Baris 1.*Luas/);
  assert.match(r.galat[1], /Baris 2.*Luas.*wajib/);
});

test('bacaNilai: tabel kosong → galat, kecuali tabel opsional', () => {
  const r = bacaNilai(def, { medan: { jenis: 'a' }, baris: [{ sta: '', luas: '' }] });
  assert.ok(r.galat.some((g) => /minimal satu baris/.test(g)));
  const opsional = { ...def, tabel: { ...def.tabel, opsional: true } };
  assert.ok(!bacaNilai(opsional, { medan: { jenis: 'a' }, baris: [] }).galat.some((g) => /minimal/.test(g)));
});

test('petakanTempel: kolom tempel dipetakan ke kunci tabel', () => {
  const baris = petakanTempel([['0+000', 'x', '10'], ['0+025', 'y', '12']], { sta: 0, luas: 2 });
  assert.deepEqual(baris, [{ sta: '0+000', luas: '10' }, { sta: '0+025', luas: '12' }]);
});

test('bacaNilai: medan tersembunyi (tampilJika false) tidak diwajibkan', () => {
  const d = { medan: [{ kunci: 'jenis', label: 'Jenis', jenis: 'teks' },
    { kunci: 'lapis', label: 'Lapis', jenis: 'angka', tampilJika: (m) => m.jenis === 'x' }] };
  assert.deepEqual(bacaNilai(d, { medan: { jenis: 'y', lapis: '' } }).galat, []);
  assert.equal(bacaNilai(d, { medan: { jenis: 'x', lapis: '' } }).galat.length, 1);
});
