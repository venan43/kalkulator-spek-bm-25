import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JARAK_PENAMPANG } from '../../src/aturan/seksi-3.js';

test('3.1.3.2.a hal 240: galian – jarak penampang maks 25 m, 50 m medan datar', () => {
  const a = JARAK_PENAMPANG.galian;
  assert.equal(a.umum.nilai, 25);
  assert.equal(a.datar.nilai, 50);
  assert.deepEqual(a.umum.sumber, { seksi: '3.1', pasal: '3.1.3.2).a)', hal: 240 });
});

test('3.2.5.1.a hal 264: timbunan – jarak penampang maks 25 m, 50 m medan datar', () => {
  const a = JARAK_PENAMPANG.timbunan;
  assert.equal(a.umum.nilai, 25);
  assert.equal(a.datar.nilai, 50);
  assert.deepEqual(a.datar.sumber, { seksi: '3.2', pasal: '3.2.5.1).a)', hal: 264 });
});
