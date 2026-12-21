import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { buatXlsx, hurufKolom } from '../../src/ekspor/xlsx.js';

/** Pembaca zip "stored" sederhana untuk tes: kembalikan {nama: {teks, crcCocok}}. */
function bukaZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (dv.getUint32(e, true) !== 0x06054b50) e--;
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const isi = {};
  for (let i = 0; i < n; i++) {
    assert.equal(dv.getUint32(p, true), 0x02014b50);
    const crc = dv.getUint32(p + 16, true);
    const ukuran = dv.getUint32(p + 20, true);
    const pn = dv.getUint16(p + 28, true);
    const lokal = dv.getUint32(p + 42, true);
    const nama = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + pn));
    assert.equal(dv.getUint32(lokal, true), 0x04034b50, `header lokal ${nama}`);
    const mulai = lokal + 30 + dv.getUint16(lokal + 26, true) + dv.getUint16(lokal + 28, true);
    const data = u8.subarray(mulai, mulai + ukuran);
    isi[nama] = { teks: new TextDecoder().decode(data), crcCocok: crc32(data) === crc };
    p += 46 + pn + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return isi;
}

test('hurufKolom: A, Z, AA, AZ', () => {
  assert.deepEqual([0, 25, 26, 51].map(hurufKolom), ['A', 'Z', 'AA', 'AZ']);
});

test('buatXlsx: bagian OOXML lengkap, CRC benar, teks di-escape', () => {
  const u8 = buatXlsx([
    { nama: 'Isian', baris: [['STA', 'Luas & lebar <m²>']], judulTebal: true, beku: true, kolomTeks: [0], lebarKolom: [12, 20] },
    { nama: 'Petunjuk', baris: [['Baris 1'], [], ['x', 12.5]] },
  ]);
  const z = bukaZip(u8);
  for (const f of ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels',
    'xl/styles.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml']) {
    assert.ok(z[f], `${f} ada`);
    assert.ok(z[f].crcCocok, `${f} CRC`);
    assert.ok(z[f].teks.startsWith('<?xml'), `${f} XML`);
  }
  const s1 = z['xl/worksheets/sheet1.xml'].teks;
  assert.match(s1, /Luas &amp; lebar &lt;m²&gt;/);
  assert.match(s1, /<c r="A1"[^>]*t="inlineStr"/);
  assert.match(s1, /state="frozen"/);
  assert.match(s1, /<col min="1" max="1" width="12" customWidth="1" style="2"\/>/);
  assert.match(z['xl/worksheets/sheet2.xml'].teks, /<c r="B3"[^>]*><v>12.5<\/v>/);
  assert.match(z['xl/workbook.xml'].teks, /name="Isian".*name="Petunjuk"/s);
});

test('buatXlsx: nama lembar wajib dan unik', () => {
  assert.throws(() => buatXlsx([]), RangeError);
  assert.throws(() => buatXlsx([{ nama: 'A', baris: [] }, { nama: 'A', baris: [] }]), RangeError);
});
