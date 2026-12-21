// Komponen UI bersama. Semua isian hanya disimpan di localStorage perangkat ini.
import { formatAngka } from '../hitung/angka.js';
import { parseTempel } from '../hitung/tempel.js';
import { bacaNilai, petakanTempel, tebakPeta } from '../hitung/formulir.js';
import { tujuanTempel, unduhTemplate } from '../ekspor/template.js';
import { teksSumber } from '../aturan/sumber.js';

const AWALAN = 'spek-bm:';

export function h(tag, atr = {}, ...anak) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atr)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const a of anak.flat(Infinity)) if (a != null && a !== false) el.append(a.nodeType ? a : String(a));
  return el;
}

/** Ganti isi el; abaikan null/false dan ratakan array bersarang. */
export function ganti(el, ...anak) {
  el.replaceChildren(...anak.flat(Infinity).filter((a) => a != null && a !== false));
}

export const simpan = {
  ambil(kunci, bawaan) {
    try { return JSON.parse(localStorage.getItem(AWALAN + kunci)) ?? bawaan; } catch { return bawaan; }
  },
  taruh(kunci, nilai) { try { localStorage.setItem(AWALAN + kunci, JSON.stringify(nilai)); } catch { /* penuh/privat */ } },
  hapus(kunci) { try { localStorage.removeItem(AWALAN + kunci); } catch { /* abaikan */ } },
};

const IKON = { memenuhi: '✔ Memenuhi', tidak: '✘ Tidak memenuhi', perluCek: '⚠ Perlu dicek', info: 'Hasil hitung' };

function tampilNilai(v, desimal = 2) {
  if (v == null) return '–';
  if (typeof v === 'number') return formatAngka(v, desimal);
  return String(v);
}

export function kartuHasil(hasil) {
  const dasar = hasil.dasar.filter(Boolean);
  const perluCek = dasar.filter((d) => d.perluCek);
  const unik = [...new Map(dasar.map((d) => [teksSumber(d.sumber), d])).keys()];
  return h('section', { class: `kartu ${hasil.status}`, 'aria-live': 'polite' },
    h('h2', {}, hasil.judul),
    h('div', { class: `status ${hasil.status}` }, IKON[hasil.status]),
    hasil.nilai !== undefined && h('div', { class: 'nilai' }, tampilNilai(hasil.nilai, hasil.desimal), hasil.satuan ? ` ${hasil.satuan}` : ''),
    hasil.ringkasan.length > 0 && h('table', {}, h('tbody', {}, hasil.ringkasan.map((r) =>
      h('tr', {}, h('th', {}, r.label), h('td', { class: 'angka' },
        r.satuan === 'Rp' ? `Rp ${tampilNilai(r.nilai, r.desimal ?? 0)}` : `${tampilNilai(r.nilai, r.desimal ?? 2)}${r.satuan ? ' ' + r.satuan : ''}`))))),
    hasil.peringatan.map((p) => h('p', { class: 'peringatan' }, `⚠ ${p}`)),
    perluCek.map((d) => h('p', { class: 'perlu-cek' }, `⚠ Perlu dicek ke dokumen asli (${teksSumber(d.sumber)}): ${d.catatan}`)),
    hasil.tabel && tabelRincian(hasil.tabel),
    unik.length > 0 && h('div', { class: 'dasar' }, h('strong', {}, 'Dasar: '), unik.join('; ')),
    hasil.langkah.length > 0 && h('details', { class: 'langkah', open: true },
      h('summary', {}, 'Langkah hitung'), h('ol', {}, hasil.langkah.map((l) => h('li', {}, l)))),
  );
}

function tabelRincian({ kolom, baris }) {
  return h('div', { class: 'tabel-gulir' }, h('table', {},
    h('thead', {}, h('tr', {}, kolom.map((k) => h('th', { class: k.desimal != null ? 'angka' : '' }, k.label, k.satuan ? ` (${k.satuan})` : '')))),
    h('tbody', {}, baris.map((b) => h('tr', {}, kolom.map((k) => {
      const v = b[k.kunci];
      const teks = typeof v === 'number' ? formatAngka(v, k.desimal ?? 0) : (v ?? '–');
      return h('td', { class: k.desimal != null ? 'angka' : '' }, teks);
    })))),
  ));
}

function medanInput(m, nilai, ubah) {
  const id = `m-${m.kunci}`;
  if (m.jenis === 'centang') {
    return h('div', { class: 'centang' },
      h('input', { type: 'checkbox', id, checked: Boolean(nilai), onchange: (e) => ubah(e.target.checked) }),
      h('label', { for: id }, m.label, m.catatan && h('div', { class: 'catatan' }, m.catatan)));
  }
  const kontrol = m.jenis === 'pilihan'
    ? h('select', { id, onchange: (e) => ubah(e.target.value) },
      m.opsi.map((o) => h('option', { value: o.nilai, selected: o.nilai === nilai }, o.label ?? o.nilai)))
    : h('input', { type: 'text', id, inputmode: m.jenis === 'angka' ? 'decimal' : 'text', value: nilai ?? '',
      placeholder: m.contoh ?? '', oninput: (e) => ubah(e.target.value) });
  return h('div', { class: 'medan' },
    h('label', { for: id }, m.label, m.satuan && h('span', { class: 'satuan' }, ` (${m.satuan})`), m.opsional && h('span', { class: 'satuan' }, ' – opsional')),
    kontrol, m.catatan && h('div', { class: 'catatan' }, m.catatan));
}

function bawaanMedan(def) {
  const o = {};
  for (const m of def.medan ?? []) o[m.kunci] = m.bawaan ?? (m.jenis === 'pilihan' ? m.opsi[0].nilai : m.jenis === 'centang' ? false : '');
  return o;
}
function barisKosong(def, n) {
  return Array.from({ length: n }, () => Object.fromEntries(def.tabel.kolom.map((k) => [k.kunci, ''])));
}

/** Merender satu kalkulator dari definisinya ke dalam el. */
export function renderKalkulator(el, def) {
  const awal = { medan: bawaanMedan(def), baris: def.tabel ? barisKosong(def, def.tabel.barisAwal ?? 3) : [] };
  const keadaan = simpan.ambil(def.id, awal);
  keadaan.medan = { ...awal.medan, ...keadaan.medan };
  const tulis = () => simpan.taruh(def.id, keadaan);
  const kotakHasil = h('div', { id: 'hasil' });
  const kotakGalat = h('div', { class: 'galat', role: 'alert' });

  const isiMedan = (def.medan ?? []).filter((m) => !m.tampilJika || m.tampilJika(keadaan.medan));
  const bagianMedan = def.medan?.length
    ? h('fieldset', {}, h('legend', {}, 'Data'), h('div', { class: 'baris-medan' },
      isiMedan.map((m) => medanInput(m, keadaan.medan[m.kunci], (v) => {
        keadaan.medan[m.kunci] = v; tulis();
        if (def.medan.some((x) => x.tampilJika)) render();
      }))))
    : null;

  let bagianTabel = null;
  if (def.tabel) {
    const tbody = h('tbody');
    const gambarBaris = () => {
      tbody.replaceChildren(...keadaan.baris.map((b, i) => h('tr', {},
        h('td', {}, String(i + 1)),
        def.tabel.kolom.map((k) => h('td', {}, h('input', {
          type: 'text', value: b[k.kunci] ?? '', 'aria-label': `${k.label} baris ${i + 1}`,
          inputmode: k.jenis === 'angka' ? 'decimal' : 'text', placeholder: k.contoh ?? '',
          oninput: (e) => { b[k.kunci] = e.target.value; tulis(); },
        }))),
        h('td', {}, h('button', { type: 'button', class: 'hapus-baris', 'aria-label': `Hapus baris ${i + 1}`,
          onclick: () => { keadaan.baris.splice(i, 1); tulis(); gambarBaris(); } }, '×')))));
    };
    gambarBaris();
    bagianTabel = h('fieldset', {}, h('legend', {}, def.tabel.judul ?? 'Tabel'),
      def.tabel.catatan && h('p', { class: 'catatan' }, def.tabel.catatan),
      h('div', { class: 'tabel-gulir' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, '#'),
          def.tabel.kolom.map((k) => h('th', {}, k.label, k.satuan ? ` (${k.satuan})` : '')), h('th', {}, ''))),
        tbody)),
      h('div', { class: 'aksi' },
        h('button', { type: 'button', onclick: () => { keadaan.baris.push(...barisKosong(def, 1)); tulis(); gambarBaris(); } }, '+ Baris')),
      kotakTempel(def, (barisBaru, ganti) => {
        keadaan.baris = ganti ? barisBaru : keadaan.baris.concat(barisBaru);
        tulis(); gambarBaris();
      }));
  }

  function hitung() {
    const { nilai, galat } = bacaNilai(def, keadaan);
    kotakGalat.replaceChildren(...galat.map((g) => h('div', {}, g)));
    kotakHasil.replaceChildren();
    if (galat.length) return;
    try {
      const hasil = def.hitung(nilai);
      kotakHasil.replaceChildren(...[].concat(hasil).map(kartuHasil));
    } catch (e) {
      kotakGalat.replaceChildren(h('div', {}, e.message));
    }
  }

  const render = () => renderKalkulator(el, def);

  ganti(el,
    h('a', { href: '#/', class: 'kembali' }, '← Daftar kalkulator'),
    h('h1', {}, def.judul),
    def.pengantar && h('p', { class: 'catatan' }, def.pengantar),
    bagianMedan, bagianTabel,
    h('div', { class: 'aksi' },
      h('button', { type: 'button', class: 'utama', onclick: hitung }, 'Hitung'),
      h('button', { type: 'button', onclick: () => { hitung(); window.print(); } }, 'Cetak'),
      h('button', { type: 'button', onclick: () => {
        if (!confirm('Bersihkan semua isian kalkulator ini?')) return;
        simpan.hapus(def.id); render();
      } }, 'Bersihkan')),
    kotakGalat, kotakHasil,
  );
}

/** Kotak "Tempel dari Excel": parse, petakan kolom, tambahkan ke tabel (dan ke kalkulator lain bila ada tempelJuga). */
function kotakTempel(def, terapkan) {
  const ta = h('textarea', { 'aria-label': 'Teks tempelan', placeholder: 'Salin sel dari Excel lalu tempel di sini' });
  const peta = h('div', { class: 'peta-kolom' });
  const info = h('div', { class: 'galat' });
  let hasilParse = null;
  const tujuan = tujuanTempel(def);
  let pilihan = {};

  const baca = () => {
    hasilParse = parseTempel(ta.value);
    const n = hasilParse.kepala?.length ?? hasilParse.baris[0]?.length ?? 0;
    const nama = Array.from({ length: n }, (_, i) => hasilParse.kepala?.[i] || `Kolom ${i + 1}`);
    pilihan = tebakPeta(nama, tujuan, { adaJudul: !!hasilParse.kepala });
    peta.replaceChildren(...tujuan.map((t) => {
      return h('div', { class: 'medan' }, h('label', {}, t.label),
        h('select', { onchange: (e) => { pilihan[t.kunci] = Number(e.target.value); } },
          h('option', { value: -1 }, '(tidak ada)'),
          nama.map((x, i) => h('option', { value: i, selected: i === pilihan[t.kunci] }, x))));
    }));
    info.replaceChildren(...hasilParse.galat.map((g) => h('div', {}, `Baris ${g.baris} dilewati (${g.pesan}): ${g.teks}`)));
  };

  const pakai = (ganti) => {
    if (!hasilParse) baca();
    const sendiri = {}; const lain = {};
    for (const [k, i] of Object.entries(pilihan)) (k.startsWith('juga:') ? (lain[k.slice(5)] = i) : (sendiri[k] = i));
    terapkan(petakanTempel(hasilParse.baris, sendiri), ganti);
    if (def.tempelJuga && Object.values(lain).some((i) => i >= 0)) {
      const { id, kolomTujuan } = def.tempelJuga;
      const st = simpan.ambil(id, { medan: {}, baris: [] });
      const peta2 = Object.fromEntries(Object.entries(lain).map(([k, i]) => [kolomTujuan[k], i]));
      for (const k of def.tempelJuga.bawa ?? []) peta2[k] = sendiri[k];
      const barisLain = petakanTempel(hasilParse.baris, peta2);
      st.baris = ganti ? barisLain : (st.baris ?? []).concat(barisLain);
      simpan.taruh(id, st);
      info.append(h('div', { class: 'catatan' }, `Juga diisikan ke kalkulator ${def.tempelJuga.judul}.`));
    }
  };

  return h('details', { class: 'tempel' }, h('summary', {}, 'Tempel dari Excel / Civil 3D'),
    h('p', { class: 'catatan' }, 'Belum punya tabelnya? Unduh template Excel, isi, lalu salin semua sel termasuk judul dan tempel di sini.'),
    h('div', { class: 'aksi' }, h('button', { type: 'button', onclick: () => unduhTemplate(def) }, 'Unduh template Excel')),
    ta,
    h('div', { class: 'aksi' }, h('button', { type: 'button', onclick: baca }, 'Baca kolom')),
    peta,
    h('div', { class: 'aksi' },
      h('button', { type: 'button', onclick: () => pakai(true) }, 'Ganti isi tabel'),
      h('button', { type: 'button', onclick: () => pakai(false) }, 'Tambahkan ke tabel')),
    info);
}

/** Kepala cetakan (opsional): nama paket, lokasi, tanggal, pemeriksa – hanya disimpan di perangkat. */
export function kepalaCetak(el) {
  const medan = [['paket', 'Nama paket'], ['lokasi', 'Lokasi / STA'], ['tanggal', 'Tanggal'], ['pemeriksa', 'Pemeriksa']];
  const st = simpan.ambil('kepala-cetak', {});
  const gambar = () => el.replaceChildren(h('table', {}, h('tbody', {},
    medan.filter(([k]) => st[k]).map(([k, l]) => h('tr', {}, h('td', {}, l), h('td', {}, `: ${st[k]}`))))));
  gambar();
  return h('details', { class: 'kepala-cetak-isian' }, h('summary', {}, 'Kepala cetakan (opsional)'),
    medan.map(([k, l]) => medanInput({ kunci: `kc-${k}`, label: l, jenis: 'teks', opsional: true }, st[k],
      (v) => { st[k] = v; simpan.taruh('kepala-cetak', st); gambar(); })));
}
