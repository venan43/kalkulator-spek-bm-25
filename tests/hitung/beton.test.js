import { test } from 'node:test';
import assert from 'node:assert/strict';
import { volumeBeton, potonganMutu, penerimaanKuatTekan } from '../../src/hitung/beton.js';
import { POTONGAN_MUTU, PENGURANG_DIABAIKAN_MM, KRITERIA_KONSTANTA_SD, KRITERIA_BETON_INTI } from '../../src/aturan/seksi-7-1.js';

const dekat = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test("7.1.8.1.a.iv hal 668: potong 1,5 % per 1 % kekurangan, batas 85 % fc'", () => {
  assert.equal(POTONGAN_MUTU.nilai.potongPerPersen, 1.5);
  assert.equal(POTONGAN_MUTU.nilai.batasPersenFc, 85);
  assert.deepEqual(POTONGAN_MUTU.sumber, { seksi: '7.1', pasal: '7.1.8.1).a).iv)', hal: 668 });
});

test('7.1.8.1.a.i hal 668: pipa Ø < 200 mm tidak dikurangkan', () => {
  assert.equal(PENGURANG_DIABAIKAN_MM.nilai, 200);
});

test('7.1.7.2 hal 667: konstanta × SD dan beton inti ditandai perlu cek', () => {
  assert.equal(KRITERIA_KONSTANTA_SD.perluCek, true);
  assert.equal(KRITERIA_BETON_INTI.perluCek, true);
  assert.ok(KRITERIA_KONSTANTA_SD.catatan.length > 10);
});

test('volume: pipa Ø150 diabaikan, Ø200 dikurangkan; batas 199,9', () => {
  const v = (d) => volumeBeton({ elemen: [{ nama: 'Pilar', volumeGambar: 10, pengurang: [{ nama: 'pipa', volume: 0.05, diameterSetaraMm: d }] }] }).nilai;
  assert.ok(dekat(v(150), 10));
  assert.ok(dekat(v(199.9), 10));
  assert.ok(dekat(v(200), 9.95));
});

test("potongan mutu fc' 30", () => {
  const p = (fc) => potonganMutu({ fcAktual: fc, fcSyarat: 30 }).rincian;
  assert.ok(dekat(p(30).faktor, 1));
  assert.ok(dekat(p(31).faktor, 1));
  assert.ok(dekat(p(29.4).persenPotong, 3));
  assert.ok(dekat(p(29.4).faktor, 0.97));
  assert.ok(dekat(p(25.5).persenPotong, 22.5));
  assert.ok(dekat(p(25.5).faktor, 0.775));
  assert.equal(p(25.5).ditolak, false);
  const t = potonganMutu({ fcAktual: 25.49, fcSyarat: 30 });
  assert.equal(t.rincian.ditolak, true);
  assert.equal(t.status, 'tidak');
});

test("penerimaan fc' 25: rata-rata 3 berturut-turut", () => {
  const ok = penerimaanKuatTekan({ fcSyarat: 25, hasil: [26, 24, 27, 25] });
  assert.equal(ok.rincian.length, 2);
  assert.ok(dekat(ok.rincian[0].rata, 77 / 3));
  assert.equal(ok.status, 'perluCek');
  const gagal = penerimaanKuatTekan({ fcSyarat: 25, hasil: [24, 24, 26] });
  assert.equal(gagal.status, 'tidak');
  assert.equal(penerimaanKuatTekan({ fcSyarat: 25, hasil: [25, 25, 25] }).rincian[0].memenuhi, true);
  const kurang = penerimaanKuatTekan({ fcSyarat: 25, hasil: [30, 30] });
  assert.equal(kurang.status, 'perluCek');
  assert.match(kurang.peringatan.join(' '), /minimal 3 set/);
});

test("review #11 – 7.1.6.4.i hal 666: tiap core ≥ 0,75 fc', rata-rata ≥ 0,85 fc', minimal 3 core", async () => {
  const { cekBetonInti } = await import('../../src/hitung/beton.js');
  const { KRITERIA_INTI } = await import('../../src/aturan/seksi-7-1.js');
  assert.deepEqual(KRITERIA_INTI.nilai, { tiapMin: 0.75, rataMin: 0.85, jumlahMin: 3 });
  assert.deepEqual(KRITERIA_INTI.sumber, { seksi: '7.1', pasal: '7.1.6.4).i)', hal: 666 });
  const c = (inti) => cekBetonInti({ fcSyarat: 30, inti }).status;
  assert.equal(c([25.5, 25.5, 25.5]), 'memenuhi');      // rata 25,5 = 0,85 × 30
  assert.equal(c([25.4, 25.5, 25.5]), 'tidak');          // rata < 25,5
  assert.equal(c([22.5, 27, 27]), 'memenuhi');           // 22,5 = 0,75 × 30
  assert.equal(c([22.4, 28, 28]), 'tidak');              // satu core < 0,75 fc'
  assert.equal(c([30, 30]), 'perluCek');                 // kurang dari 3 core
});
