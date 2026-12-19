import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const akar = new URL('../../', import.meta.url);

function kumpulkan(obj, jalur, keluar) {
  if (obj && typeof obj === 'object') {
    if ('perluCek' in obj && 'sumber' in obj) { if (obj.perluCek) keluar.push({ jalur, item: obj }); return; }
    for (const [k, v] of Object.entries(obj)) kumpulkan(v, `${jalur}.${k}`, keluar);
  }
}

test('setiap item perluCek di src/aturan punya catatan dan tercantum di PERLU-CEK.md', async () => {
  const daftar = readFileSync(new URL('PERLU-CEK.md', akar), 'utf8');
  const temuan = [];
  for (const f of readdirSync(new URL('src/aturan/', akar)).filter((x) => x.startsWith('seksi-'))) {
    const mod = await import(new URL(`src/aturan/${f}`, akar));
    for (const [nama, v] of Object.entries(mod)) kumpulkan(v, `${f}:${nama}`, temuan);
  }
  assert.ok(temuan.length >= 4, 'item perluCek yang diketahui harus terkumpul');
  for (const { jalur, item } of temuan) {
    assert.ok(item.catatan && item.catatan.length > 10, `${jalur} tanpa catatan`);
    const ref = item.sumber.tabel ?? item.sumber.pasal;
    assert.ok(daftar.includes(ref), `${jalur} (${ref}) belum tercantum di PERLU-CEK.md`);
  }
});

test('sw.js mem-precache semua modul di src/', () => {
  const sw = readFileSync(new URL('sw.js', akar), 'utf8');
  const semua = [];
  const jelajah = (dir) => {
    for (const e of readdirSync(new URL(dir, akar), { withFileTypes: true })) {
      if (e.isDirectory()) jelajah(`${dir}${e.name}/`);
      else if (e.name.endsWith('.js')) semua.push(`${dir}${e.name}`);
    }
  };
  jelajah('src/');
  for (const f of semua) assert.ok(sw.includes(`'./${f}'`), `${f} tidak ada di sw.js`);
});
