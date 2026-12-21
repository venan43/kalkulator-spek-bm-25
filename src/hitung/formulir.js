// Mengubah isian formulir (teks) menjadi nilai untuk fungsi hitung. Murni, tanpa DOM.
import { parseAngka, parseSta } from './angka.js';

function baca1(kolom, teks) {
  switch (kolom.jenis) {
    case 'angka': return parseAngka(teks);
    case 'sta': return teks == null || String(teks).trim() === '' ? null : parseSta(teks);
    case 'daftar': {
      const s = String(teks ?? '').trim();
      if (s === '') return null;
      return s.split(/[;\s]+/).filter(Boolean).map(parseAngka);
    }
    case 'centang': return Boolean(teks);
    default: return teks ?? '';
  }
}

const kosong = (v) => v == null || (typeof v === 'string' && v.trim() === '');

/**
 * @param {{medan?:object[], tabel?:{kolom:object[]}}} def
 * @param {{medan?:object, baris?:object[]}} mentah
 * @returns {{nilai:{medan:object, baris:object[]}, galat:string[]}}
 */
export function bacaNilai(def, mentah) {
  const galat = [];
  const medan = {};
  for (const m of def.medan ?? []) {
    if (m.tampilJika && !m.tampilJika(mentah.medan ?? {})) { medan[m.kunci] = null; continue; }
    const t = mentah.medan?.[m.kunci];
    try {
      medan[m.kunci] = baca1(m, t);
      if (!m.opsional && m.jenis !== 'centang' && (medan[m.kunci] == null || medan[m.kunci] === '')) {
        galat.push(`${m.label}: wajib diisi`);
      }
    } catch (e) {
      medan[m.kunci] = null;
      galat.push(`${m.label}: ${e.message}`);
    }
  }
  const baris = [];
  const kolom = def.tabel?.kolom ?? [];
  (mentah.baris ?? []).forEach((b, i) => {
    if (kolom.every((k) => kosong(b[k.kunci]))) return;
    const r = {};
    for (const k of kolom) {
      try {
        r[k.kunci] = baca1(k, b[k.kunci]);
        if (!k.opsional && r[k.kunci] == null) galat.push(`Baris ${i + 1}, ${k.label}: wajib diisi`);
      } catch (e) {
        r[k.kunci] = null;
        galat.push(`Baris ${i + 1}, ${k.label}: ${e.message}`);
      }
    }
    baris.push(r);
  });
  if (def.tabel && !def.tabel.opsional && baris.length === 0) {
    galat.push(`${def.tabel.judul ?? 'Tabel'}: isi minimal satu baris`);
  }
  return { nilai: { medan, baris }, galat };
}

/**
 * @param {string[][]} baris hasil parseTempel
 * @param {Record<string, number>} peta kunci kolom tabel → indeks kolom tempel
 */
export function petakanTempel(baris, peta) {
  return baris.map((sel) => {
    const r = {};
    for (const [kunci, i] of Object.entries(peta)) if (i != null && i >= 0) r[kunci] = sel[i] ?? '';
    return r;
  });
}

/**
 * Tebak pasangan kolom tempelan → kunci tujuan.
 * 1) Judul yang diawali label tujuan (seperti di template Excel) – label terpanjang menang.
 * 2) Tempelan berjudul: kata pertama label, hanya bila tepat satu kolom yang belum terpakai memuatnya;
 *    selain itu -1 (tidak dipasang) – kolom yang tidak ada di tempelan tidak boleh diisi kolom lain.
 * 3) Tempelan tanpa judul: urutan kolom tabel (kecuali tujuan "juga:").
 * @param {string[]} namaKepala @param {{kunci:string,label:string}[]} tujuan @param {{adaJudul?:boolean}} [opsi]
 * @returns {Record<string, number>}
 */
export function tebakPeta(namaKepala, tujuan, { adaJudul = true } = {}) {
  const norm = (s) => String(s).toLowerCase().trim();
  const peta = {};
  namaKepala.forEach((nama, i) => {
    const n = norm(nama);
    const cocok = tujuan
      .filter((t) => peta[t.kunci] === undefined)
      .filter((t) => { const l = norm(t.label); return n === l || (n.startsWith(l) && /[\s(–-]/.test(n[l.length])); })
      .sort((a, b) => b.label.length - a.label.length)[0];
    if (cocok) peta[cocok.kunci] = i;
  });
  const terpakai = () => new Set(Object.values(peta));
  tujuan.forEach((t, ti) => {
    if (peta[t.kunci] !== undefined) return;
    if (!adaJudul) {
      peta[t.kunci] = ti < namaKepala.length && !t.kunci.startsWith('juga:') && !terpakai().has(ti) ? ti : -1;
      return;
    }
    const kata = norm(t.label).split(' ')[0];
    const pakai = terpakai();
    const calon = namaKepala.map((x, i) => i).filter((i) => !pakai.has(i) && norm(namaKepala[i]).includes(kata));
    peta[t.kunci] = calon.length === 1 ? calon[0] : -1;
  });
  return peta;
}
