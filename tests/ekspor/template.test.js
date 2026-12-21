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
  const peta = tebakPeta(['Kolom 1', 'Kolom 2'], [{ kunci: 'sta', label: 'STA' }, { kunci: 'luas', label: 'Luas galian' }], { adaJudul: false });
  assert.deepEqual(peta, { sta: 0, luas: 1 });
  assert.deepEqual(tebakPeta(['luas', 'sta'], [{ kunci: 'sta', label: 'STA' }, { kunci: 'luas', label: 'Luas galian' }]), { sta: 1, luas: 0 });
});

test('tebakPeta: kolom yang tidak ada di tempelan berjudul → tidak dipasang (bukan menurut urutan)', () => {
  // tempelan dari tabel lama: tanpa kolom luas tidak diterima, kadar aspal seg., kelarutan seg.
  const kepala = ['Panjang (m)', 'Lebar rata-rata (m)', 'Tebal rancangan (cm)', 'Tebal core (cm)', 'Kepadatan core (t/m³)',
    'Berat timbangan (t)', 'IRI awal rata-rata (m/km)', 'Keterangan', 'Catatan lain'];
  const peta = tebakPeta(kepala, tujuanTempel(aspal), { adaJudul: true });
  assert.equal(peta.kelarutan, -1);
  assert.equal(peta.kadarAspalEkstraksi, -1);
  assert.equal(peta.luasTidakDiterima, -1);
  assert.equal(peta.coreCm, 3);
  assert.equal(peta.beratTimbangan, 5);
  assert.equal(peta.iri, 6);
});

test('tebakPeta: tebakan kata pertama hanya bila satu-satunya kolom yang belum terpakai', () => {
  const t = [{ kunci: 'a', label: 'Tebal rancangan' }, { kunci: 'b', label: 'Tebal core' }];
  assert.deepEqual(tebakPeta(['tebal 1', 'tebal 2'], t, { adaJudul: true }), { a: -1, b: -1 });
  assert.deepEqual(tebakPeta(['TEBAL RENCANA', 'x'], [t[0]], { adaJudul: true }), { a: 0 });
});
