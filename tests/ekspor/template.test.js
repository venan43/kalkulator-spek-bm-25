import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judulKolom, isiTemplate, tujuanTempel } from '../../src/ekspor/template.js';
import { tebakPeta } from '../../src/hitung/formulir.js';
import { parseTempel } from '../../src/hitung/tempel.js';
import aspal from '../../src/ui/kalk/aspal-tonase.js';
import galian from '../../src/ui/kalk/galian.js';

test('judulKolom: label + satuan + opsional', () => {
  assert.equal(judulKolom({ label: 'Panjang', satuan: 'm' }), 'Panjang (m)');
  assert.equal(judulKolom({ label: 'IRI awal rata-rata', satuan: 'm/km', opsional: true }), 'IRI awal rata-rata (m/km) – opsional');
  assert.equal(judulKolom({ label: 'STA' }), 'STA');
});

test('isiTemplate: lembar Isian berjudul kolom tabel (+ tempelJuga), lembar Petunjuk', () => {
  const [isian, petunjuk] = isiTemplate(galian);
  assert.equal(isian.nama, 'Isian');
  assert.deepEqual(isian.baris[0], ['STA', 'Luas galian (m²)', 'Luas timbunan (isi kalkulator Timbunan) – opsional']);
  assert.deepEqual(isian.kolomTeks, [0]);
  assert.equal(petunjuk.nama, 'Petunjuk');
  const teks = petunjuk.baris.flat().join(' ');
  assert.match(teks, /Volume Galian/);
  assert.match(teks, /Tempel dari Excel/);
  assert.match(teks, /Baca kolom/);
});

test('alur balik: judul template ditempel → tiap kolom terpetakan ke kuncinya sendiri', () => {
  for (const def of [aspal, galian]) {
    const kepala = isiTemplate(def)[0].baris[0];
    const contoh = kepala.map((_, i) => String(i + 1)).join('\t');
    const p = parseTempel(`${kepala.join('\t')}\n${contoh}`);
    assert.deepEqual(p.kepala, kepala);
    const peta = tebakPeta(p.kepala, tujuanTempel(def));
    tujuanTempel(def).forEach((t, i) => assert.equal(peta[t.kunci], i, `${def.id}: ${t.kunci}`));
  }
});

test('tebakPeta: tanpa judul template tetap memakai tebakan lama (kata pertama / urutan)', () => {
  const peta = tebakPeta(['Kolom 1', 'Kolom 2'], [{ kunci: 'sta', label: 'STA' }, { kunci: 'luas', label: 'Luas galian' }]);
  assert.deepEqual(peta, { sta: 0, luas: 1 });
  assert.deepEqual(tebakPeta(['luas', 'sta'], [{ kunci: 'sta', label: 'STA' }, { kunci: 'luas', label: 'Luas galian' }]), { sta: 1, luas: 0 });
});
