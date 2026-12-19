import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAngka, parseSta, formatAngka, formatSta } from '../../src/hitung/angka.js';

test('parseAngka: koma desimal, titik ribuan, kosong', () => {
  assert.equal(parseAngka('12,5'), 12.5);
  assert.equal(parseAngka('1.234,5'), 1234.5);
  assert.equal(parseAngka('1234.5'), 1234.5);
  assert.equal(parseAngka(' '), null);
  assert.equal(parseAngka(''), null);
  assert.equal(parseAngka('0.075'), 0.075);
  assert.equal(parseAngka('-2,5'), -2.5);
  assert.equal(parseAngka(7), 7);
});

test('parseAngka: tak terbaca melempar RangeError', () => {
  assert.throws(() => parseAngka('1,2,3'), RangeError);
  assert.throws(() => parseAngka('abc'), RangeError);
});

test('parseSta: format km+m dan angka biasa', () => {
  assert.equal(parseSta('0+025'), 25);
  assert.equal(parseSta('1+250,5'), 1250.5);
  assert.equal(parseSta('25'), 25);
  assert.equal(parseSta(40), 40);
  assert.throws(() => parseSta('a+b'), RangeError);
});

test('formatAngka dan formatSta', () => {
  assert.equal(formatAngka(1234.5, 2), '1.234,50');
  assert.equal(formatAngka(0.97, 2), '0,97');
  assert.equal(formatSta(1250), '1+250');
  assert.equal(formatSta(25), '0+025');
  assert.equal(formatSta(1250.5), '1+250,5');
});

test('review #1: format Inggris / pemisah ambigu ditolak, bukan disalahbaca', () => {
  assert.throws(() => parseAngka('1,234.5'), /ambigu|tidak terbaca/);
  assert.throws(() => parseAngka('2.315'), /ambigu/);
  assert.throws(() => parseAngka('1.234'), /ambigu/);
  assert.equal(parseAngka('12.345.678'), 12345678);
  assert.equal(parseAngka('2,315'), 2.315);
  assert.equal(parseAngka('2.31'), 2.31);
  assert.equal(parseAngka('1.234,5'), 1234.5);
});

test('pesan pemisah ambigu memakai angka yang diketik', () => {
  assert.throws(() => parseAngka('2.310'), /2,310.*2310/);
});
