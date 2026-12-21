// Membaca teks yang ditempel dari Excel / Civil 3D.
import { parseSta } from './angka.js';

function pecah(baris) {
  if (baris.includes('\t')) return baris.split('\t').map((s) => s.trim());
  if (baris.includes(';')) return baris.split(';').map((s) => s.trim());
  return baris.trim().split(/\s{2,}|\s+/).map((s) => s.trim());
}

/**
 * @param {string} teks
 * @returns {{kepala: string[]|null, baris: string[][], galat: {baris:number, teks:string, pesan:string}[]}}
 */
export function parseTempel(teks) {
  const mentah = String(teks ?? '').split(/\r?\n/)
    .map((t, i) => ({ no: i + 1, t }))
    .filter(({ t }) => t.trim() !== '');
  if (mentah.length === 0) return { kepala: null, baris: [], galat: [] };

  const sel = mentah.map(({ no, t }) => ({ no, t, s: pecah(t) }));
  let kepala = null;
  let isi = sel;
  // Baris pertama = judul hanya bila tidak ada satu sel pun yang berupa angka/STA.
  const angkaAtauSta = (t) => { try { parseSta(t); return true; } catch { return false; } };
  if (!sel[0].s.some(angkaAtauSta)) { kepala = sel[0].s; isi = sel.slice(1); }

  // jumlah kolom acuan: kepala bila ada, selain itu mayoritas
  let n = kepala?.length;
  if (!n) {
    const hitung = new Map();
    for (const r of isi) hitung.set(r.s.length, (hitung.get(r.s.length) || 0) + 1);
    n = [...hitung.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }

  const baris = [];
  const galat = [];
  for (const r of isi) {
    const s = [...r.s];
    while (s.length > n && s[s.length - 1] === '') s.pop(); // sel kosong berlebih di ujung
    if (s.length > n) {
      galat.push({ baris: r.no, teks: r.t.trim(), pesan: `jumlah kolom ${s.length}, seharusnya ${n}` });
      continue;
    }
    while (s.length < n) s.push(''); // kekurangan kolom di ujung = sel kosong
    baris.push(s);
  }
  return { kepala, baris, galat };
}
