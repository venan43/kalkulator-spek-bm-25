# Kalkulator Spek BM 2025 v1 – Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web statis offline (GitHub Pages) berisi 6 kalkulator kuantitas + 6 pemeriksaan mutu menurut Spesifikasi Umum 2025 Bina Marga, tiap hasil menunjuk seksi/pasal/tabel/halaman.

**Architecture:** Satu `index.html` + router `#hash`. Tiga lapis terpisah: `src/aturan/*.js` (angka spek + sumber), `src/hitung/*.js` (fungsi murni, dites `node --test`), `src/ui/*.js` (DOM). Service worker cache-first. Tanpa build, tanpa dependensi.

**Tech Stack:** HTML, CSS, JavaScript ES modules; Node ≥ 20 hanya untuk `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-19-kalkulator-v1-design.md` (desain disetujui) + `CLAUDE.md` (aturan proyek). Teks spek: `referensi/seksi-*.md`.

## Global Constraints

- Setiap angka batas/rumus/toleransi berasal dari `referensi/` dan membawa `sumber: { seksi, pasal?, tabel?, hal }`; `hal` = penanda `<!-- hal N -->` terakhir sebelum teksnya.
- Teks ambigu/rusak → `perluCek: true` + `catatan`; jangan menebak. Hasil yang memakai item `perluCek` berstatus `'perluCek'` (⚠), tak pernah `'memenuhi'`/`'tidak'`.
- Tidak ada dependensi npm/CDN. `package.json` hanya `{ "type": "module", "scripts": { "test": "node --test" } }`.
- Tes di `tests/**/*.test.js`, `node:test` + `node:assert/strict`. Tiap fungsi hitung: ≥1 contoh angka yang bisa dicek manual + tes batas (tepat, sedikit di bawah, sedikit di atas). Tiap batas aturan: tes yang menyebut tabel & hal di nama tesnya.
- Perbandingan di batas memakai `EPS = 1e-9` (diekspor dari `src/hitung/hasil.js`), mis. `x >= batas - EPS`, agar 4,0 − 0,3 tidak gagal karena floating point.
- Di kode titik desimal; di tampilan `Intl.NumberFormat('id-ID')`. Satuan selalu tampil.
- Setiap hasil di UI: nilai, status (✔ memenuhi / ✘ tidak / ⚠ perlu cek), dasar (seksi, pasal/tabel, hal), langkah hitung.
- Penafian di kaki halaman: "Alat bantu hitung. Yang mengikat adalah dokumen Kontrak (SSKK/spesifikasi khusus) dan keputusan Pengawas Pekerjaan/PPK."
- Tak ada data proyek, logo instansi, atau nama pegawai di repo. Isian pemakai hanya di `localStorage`.
- Lebar target 360 px dulu. Cabang `fitur-v1`; PR ke `main`; jangan push ke `main`, jangan merge.
- Kalkulator yang terhambat ambiguitas > 2 percobaan → catat di `PERLU-CEK.md`, lanjut.
- Komit diakhiri `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Komit dengan path eksplisit; `PROMPT-LAPTOP.md` tidak pernah di-commit.

## Review Focus

1. **Angka gaya Indonesia di input** ("1.234,5", "12,5", "0+025") – `parseAngka`/`parseSta` harus menerima, dan menolak dengan pesan bila ambigu ("1.234" tanpa koma → dianggap ribuan bila tepat 3 digit setelah titik). Tes di Task 2.
2. **Baris tempel Excel yang rusak / sel kosong / STA tidak urut** – tidak dibuang diam-diam; dilaporkan per nomor baris; STA tidak naik → galat. Tes di Task 2 dan Task 4.
3. **Nilai tepat di tepi rentang tabel** (IRI 2,0 vs 2,05 vs 2,1; % lolos tepat di batas amplop) – termasuk/tidaknya batas persis seperti tanda ≤ / > di tabel. Tes di Task 9, 10.
4. **Input kosong atau nol** (luas 0 di satu STA, kepadatan acuan 0, satu core saja, nol core memenuhi toleransi) – tidak NaN/Infinity; status ⚠ dengan pesan. Tes di Task 4, 7, 8.
5. **Offline dan muat ulang** – setelah sekali dibuka, semua route jalan tanpa jaringan dan isian kembali dari `localStorage`. Diperiksa manual di Task 13 (DevTools offline) – tercatat di langkah verifikasi.

---

## Struktur berkas

```
index.html                 kerangka, nav, footer penafian, <main id="isi">
gaya.css                   mobile-first + @media print
sw.js                      service worker cache-first, CACHE = 'spek-bm-v1'
manifest.webmanifest       opsional (nama, start_url "./")
package.json
src/
  aturan/sumber.js         fungsi pembentuk item aturan
  aturan/seksi-3.js  seksi-5-1.js  seksi-6-1.js  seksi-6-3.js  seksi-7-1.js
  hitung/hasil.js          bentuk Hasil + gabung status
  hitung/angka.js          parseAngka, parseSta, formatAngka, formatSta
  hitung/tempel.js         parseTempel
  hitung/penampang.js      K1, K2
  hitung/lfa.js            K3
  hitung/lapis-resap.js    K4
  hitung/aspal.js          K5 + M3 + tebal 6.3
  hitung/beton.js          K6 + M6
  hitung/kepadatan.js      M1
  hitung/gradasi.js        M2
  hitung/iri.js            M5
  hitung/tebal.js          M4
  ui/app.js                router, daftar kalkulator
  ui/komponen.js           tabel-isian, kotak-tempel, kartu-hasil, kepala-cetak, simpan lokal
  ui/kalk/*.js             satu modul per kalkulator (12)
tests/                     cermin src/: tests/hitung/*.test.js, tests/aturan/*.test.js
PERLU-CEK.md
```

## Bentuk data bersama (dipakai semua task)

```js
// src/aturan/sumber.js
/** @returns {{nilai:any, satuan?:string, sumber:{seksi:string,pasal?:string,tabel?:string,hal:number}, perluCek:boolean, catatan?:string}} */
export function aturan(nilai, sumber, { satuan, perluCek = false, catatan } = {})

// src/hitung/hasil.js
/** status: 'memenuhi' | 'tidak' | 'perluCek' | 'info' (kuantitas tanpa penilaian) */
export function buatHasil({ judul, nilai, satuan, status, dasar = [], langkah = [], peringatan = [], rincian })
// dasar: array item aturan (atau {sumber}) yang dipakai; langkah: string[] teks hitung yang bisa dicek manual
export function gabungStatus(...status)   // 'perluCek' > 'tidak' > 'memenuhi' > 'info'
export function statusDariAturan(statusHitung, ...itemAturan) // jika ada item.perluCek → 'perluCek'
export function rupiah({ kuantitas, hargaSatuan, faktor }) // null bila hargaSatuan kosong; else { nilaiPenuh, nilaiDibayar, selisih }
```

---

### Task 1: Kerangka proyek, komit bahan awal, tes jalan

**Files:** Create `package.json`, `src/aturan/sumber.js`, `src/hitung/hasil.js`, `tests/hitung/hasil.test.js`, `PERLU-CEK.md`, `.gitignore` (berisi `PROMPT-LAPTOP.md`). Commit juga `CLAUDE.md`, `referensi/`, `README.md` yang sudah ada.

**Interfaces:** Produces `aturan`, `buatHasil`, `gabungStatus`, `statusDariAturan`, `rupiah` (lihat Bentuk data bersama).

**Prasyarat:** `git config user.name/user.email` sudah diatur Venan. Bila belum, berhenti dan laporkan.

- [ ] **Step 1: Tes gagal** – `tests/hitung/hasil.test.js`:
  - `gabungStatus('memenuhi','tidak') === 'tidak'`; `gabungStatus('tidak','perluCek') === 'perluCek'`; `gabungStatus('info') === 'info'`.
  - `statusDariAturan('memenuhi', aturan(1,{seksi:'6.3',hal:1}), aturan(2,{seksi:'6.3',hal:1},{perluCek:true,catatan:'x'})) === 'perluCek'`.
  - `rupiah({kuantitas:100, hargaSatuan:null, faktor:0.97}) === null`; `rupiah({kuantitas:100, hargaSatuan:1000, faktor:0.97})` → `{nilaiPenuh:100000, nilaiDibayar:97000, selisih:-3000}`.
  - `aturan()` tanpa `sumber.hal` angka → melempar `TypeError`.
- [ ] **Step 2:** `npm test` → FAIL (modul tidak ada).
- [ ] **Step 3:** Implementasi `sumber.js`, `hasil.js`; buat `package.json`, `.gitignore`, `PERLU-CEK.md` (judul + tabel kosong: `| # | Seksi | Tabel/Pasal | Hal | Masalah | Dampak di alat |`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Komit `chore: kerangka proyek, referensi spek, aturan proyek` dengan path eksplisit (tanpa `PROMPT-LAPTOP.md`).

### Task 2: Angka Indonesia dan tempel dari Excel

**Files:** `src/hitung/angka.js`, `src/hitung/tempel.js`, `tests/hitung/angka.test.js`, `tests/hitung/tempel.test.js`

**Interfaces:**
- `parseAngka(teks: string) → number | null` (null = kosong; melempar `RangeError` bila tak terbaca)
- `parseSta(teks: string|number) → number` (meter)
- `formatAngka(n: number, desimal = 2) → string` (id-ID), `formatSta(m: number) → '0+025'`
- `parseTempel(teks: string) → { kepala: string[]|null, baris: string[][], galat: {baris:number, teks:string, pesan:string}[] }`

- [ ] **Step 1: Tes gagal**
  - `parseAngka('12,5')===12.5`; `parseAngka('1.234,5')===1234.5`; `parseAngka('1234.5')===1234.5`; `parseAngka(' ')===null`; `parseAngka('1.234')===1234`; `parseAngka('0.075')===0.075`; `parseAngka('1,2,3')` melempar.
  - `parseSta('0+025')===25`; `parseSta('1+250,5')===1250.5`; `parseSta('25')===25`; `formatSta(1250)==='1+250'`.
  - `formatAngka(1234.5,2)==='1.234,50'`.
  - `parseTempel('STA\tLuas\n0+000\t12,5\n0+025\t14')` → kepala `['STA','Luas']`, 2 baris. Pemisah `;` dan ≥2 spasi juga dikenali. Baris pertama dianggap kepala bila sel pertamanya tidak bisa di-`parseSta`.
  - Baris dengan jumlah sel berbeda dari mayoritas → masuk `galat` dengan nomor baris (1-based, termasuk kepala), tidak dibuang diam-diam.
- [ ] **Step 2:** `node --test tests/hitung/angka.test.js tests/hitung/tempel.test.js` → FAIL.
- [ ] **Step 3:** Implementasi. Aturan titik: tanpa koma, bagian depan bukan `0`, dan setiap titik diikuti tepat 3 digit → pemisah ribuan; selain itu titik desimal.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Komit `feat: parser angka id-ID dan tempel tabel`.

### Task 3: Kerangka UI, router, komponen bersama, cetak

**Files:** `index.html`, `gaya.css`, `src/ui/app.js`, `src/ui/komponen.js`, `tools/serve.js` (kalkulator pertama baru muncul di Task 4)

**Interfaces:**
- `daftarKalkulator: {id, grup:'Kuantitas'|'Mutu', judul, muat: () => Promise<{render(el)}>}[]` di `app.js`; route `#/<id>`; `#/` = beranda.
- `komponen.js`: `tabelIsian(el, {kolom:[{kunci,label,satuan}], kunciSimpan})` (tambah/hapus baris, simpan ke `localStorage['spek-bm:'+kunciSimpan]`), `kotakTempel(el, {kolomTujuan, onHasil})` (pakai `parseTempel`, pemetaan kolom via `<select>` per kolom tujuan), `kartuHasil(el, hasil)` (nilai+satuan, ikon status ✔/✘/⚠ + teks, daftar dasar "Seksi X, Tabel Y, hal Z", `<ol>` langkah, peringatan, baris "⚠ perlu dicek ke dokumen asli: <catatan>" untuk tiap dasar perluCek), `kepalaCetak(el)` (nama paket, lokasi/STA, tanggal, pemeriksa – opsional, localStorage), tombol Cetak `window.print()`, tombol Bersihkan.

- [ ] **Step 1:** Buat kerangka; footer penafian (teks di Global Constraints) tampil di semua route dan saat cetak.
- [ ] **Step 2:** `@media print`: sembunyikan nav/tombol/kotak tempel; tampilkan kepala cetak, isian sebagai tabel, kartu hasil, footer.
- [ ] **Step 3: Verifikasi** – `tools/serve.js`: server statis ±30 baris dengan `node:http` + `node:fs` (tanpa dependensi; Python tidak terpasang di mesin ini), `node tools/serve.js` di port 8080; buka `http://localhost:8080/#/`, lebar 360 px: beranda menampilkan dua grup tanpa gulir horizontal.
- [ ] **Step 4:** Komit `feat: kerangka UI, router, komponen bersama, cetak`.

> Task 4–12: pola sama – aturan+tes aturan, fungsi hitung+tes, modul UI `src/ui/kalk/<id>.js` terdaftar di `daftarKalkulator`. Tes aturan memakai nama berbentuk `'Tabel 6.3.8.1 hal 586: ...'`.

### Task 4: K1 Galian & K2 Timbunan (luas ujung rata-rata)

**Files:** `src/aturan/seksi-3.js`, `src/hitung/penampang.js`, `tests/aturan/seksi-3.test.js`, `tests/hitung/penampang.test.js`, `src/ui/kalk/galian.js`, `src/ui/kalk/timbunan.js`

**Aturan (dari referensi):**
- `JARAK_PENAMPANG_MAKS` = 25 m umum, 50 m medan datar – Galian: 3.1.3 "Pengukuran Galian untuk Pembayaran" a), hal 240; Timbunan: 3.2.5.1).a), hal 263–264.
- Metode = luas ujung rata-rata (kedua pasal yang sama).

**Interfaces:** `volumeLuasUjung(stasiun: {sta:number, luas:number}[], { medanDatar=false, jenis:'galian'|'timbunan' }) → Hasil` dengan `rincian: {sta1, sta2, jarak, luasRata, volume}[]`.

- [ ] **Step 1: Tes gagal**
  - Contoh: `[{sta:0,luas:10},{sta:25,luas:14},{sta:50,luas:8}]` → volume 25·(10+14)/2 + 25·(14+8)/2 = 300 + 275 = **575 m³**, status `'info'`, 2 langkah.
  - Batas jarak: jarak 25 → tanpa peringatan; 25,01 → peringatan "jarak 25,01 m > 25 m"; dengan `medanDatar:true` 50 → tanpa, 50,01 → ada.
  - STA tidak naik (`[{sta:25..},{sta:0..}]`) → melempar `RangeError` dengan nomor baris. < 2 stasiun → status `'perluCek'` + pesan "minimal 2 penampang". Luas 0 diterima.
  - Aturan: `'3.1.3 hal 240: jarak penampang maks 25 m / 50 m datar'`, `'3.2.5.1.a hal 263: ...'`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementasi. **Step 4:** PASS.
- [ ] **Step 5:** UI galian & timbunan: `tabelIsian` (STA, Luas m²) + `kotakTempel` (kolom tujuan STA, Luas galian, Luas timbunan; satu tempelan bisa mengisi keduanya – simpan ke kunci masing-masing) + sakelar "medan datar" + harga satuan opsional → `rupiah` (faktor 1).
- [ ] **Step 6:** Komit `feat: K1 galian dan K2 timbunan`.

### Task 5: K3 Lapis Fondasi Agregat (volume)

**Files:** `src/aturan/seksi-5-1.js`, `src/hitung/lfa.js`, tes, `src/ui/kalk/lfa.js`

**Aturan:** Cara ukur 5.1.4.1).a), hal 438: m³ padat = penampang melintang Gambar (tebal merata) / penampang disetujui Pengawas × panjang mendatar sepanjang sumbu. Perbaikan dibayar sebesar kuantitas semula (5.1.4.2), hal 438).

**Interfaces:** `volumeLfa({ segmen: {panjang:number, luasPenampang?:number, lebar?:number, tebalRancangan?:number}[] }) → Hasil`. Luas penampang dipakai bila diisi; jika tidak, `lebar × tebalRancangan` (keduanya dari Gambar). Tebal terukur tidak diterima sebagai input di sini.

- [ ] **Step 1: Tes gagal** – `[{panjang:100, lebar:6, tebalRancangan:0.15}]` → **90 m³**; `[{panjang:50, luasPenampang:1.2}]` → **60 m³**; segmen tanpa luas & tanpa lebar/tebal → `RangeError`. Langkah menyebut "penampang Gambar".
- [ ] **Step 2–4:** FAIL → implementasi → PASS.
- [ ] **Step 5:** UI (tabel isian + tempel, harga opsional). Catatan tetap di UI: "Tebal terukur diperiksa di Pemeriksaan Tebal (M4)".
- [ ] **Step 6:** Komit `feat: K3 volume LFA`.

### Task 6: K4 Lapis resap pengikat / perekat (liter residu)

**Files:** `src/aturan/seksi-6-1.js`, `src/hitung/lapis-resap.js`, tes, `src/ui/kalk/lapis-resap.js`

**Aturan:** 6.1.7.1).a), hal 526: dibayar = **min**(liter residu menurut takaran diperintahkan, liter residu aktual terhampar & diterima). Takaran acuan lapis perekat: Tabel 6.1.4.1, hal 522 – tampilkan sebagai info (baca tabel; bila kolom ragu → `perluCek`).

**Interfaces:** `literResiduDibayar({ luas:number /*m²*/, takaranResidu:number /*l/m²*/, literBahanAktual:number, kadarResidu:number /*0–1*/ }) → Hasil` dengan `rincian:{menurutTakaran, aktual, dibayar, penentu:'takaran'|'aktual'}`. Kadar residu adalah input pemakai (bukan angka spek) dan langkah menyebutnya "input".

- [ ] **Step 1: Tes gagal** – luas 1000, takaran 0,3 → 300 l; aktual 500 l bahan × 0,6 = 300 l → dibayar 300 (sama; `penentu:'takaran'` bila seri). Aktual 480×0,6=288 → **288**, penentu aktual. Aktual 520×0,6=312 → **300**, penentu takaran. `kadarResidu` > 1 atau ≤ 0 → `RangeError`.
- [ ] **Step 2–4.** **Step 5:** UI + harga opsional. **Step 6:** Komit `feat: K4 lapis resap/perekat`.

### Task 7: Aturan 6.3 + K5 tonase bersih campuran beraspal

**Files:** `src/aturan/seksi-6-3.js`, `src/hitung/aspal.js`, `tests/aturan/seksi-6-3.test.js`, `tests/hitung/aspal-tonase.test.js`, `src/ui/kalk/aspal-tonase.js`

**Aturan (hal):**
- `TOLERANSI_TEBAL_MM` 6.3.1.4).f), hal 545: SMA-Tipis −2,0; SMA-Halus −3,0; SMA-Kasar −3,0; HRS-WC −3,0; HRS-Base −3,0; AC-WC −3,0; AC-BC −4,0; AC-Base −5,0.
- `TEBAL_NOMINAL_MIN_CM` Tabel 6.3.1.1, hal 545: SMA-Tipis 3,0; SMA-Halus 4,0; SMA-Kasar 5,0; HRS-WC 3,0; HRS-Base 3,5; AC-WC 4,0; AC-BC 6,0; AC-Base 7,5.
- Tebal aktual segmen = rata-rata core yang memenuhi toleransi (6.3.1.4).b), hal 544–545); segmen = 1 produksi AMP/hari/hamparan (6.3.1.4).c)).
- Tebal dibayar ≤ tebal rancangan (6.3.8.1).a).d), hal 585) kecuali opsi lapis perata/koreksi bentuk (6.3.8.1).a).c)).
- Tonase bersih = berat campuran − berat aspal − berat anti-stripping; berat aspal = berat aspal ekstraksi ÷ kelarutan (6.3.8.1).a).i),iii), hal 584–585).
- Selisih timbangan > 5% vs berat dari tebal core → peringatan investigasi (6.3.1.4).g), hal 546).

**Interfaces:**
```
tonaseBersih({
  jenis: 'SMA-Tipis'|'SMA-Halus'|'SMA-Kasar'|'HRS-WC'|'HRS-Base'|'AC-WC'|'AC-BC'|'AC-Base',
  koreksiBentuk = false,
  kadarAspalEkstraksi, kelarutan,          // % ; default untuk semua segmen
  antiStrippingPersenAspal = 0,            // % terhadap berat aspal
  segmen: { panjang, lebarRata, tebalRancanganCm, coreCm:number[], kepadatanCore /*t/m³*/,
            luasTidakDiterima = 0 /*m²*/, kadarAspalEkstraksi?, kelarutan?, beratTimbangan? /*t*/ }[]
}) → Hasil   // rincian per segmen: {coreDipakai, coreDitolak, tebalAktual, tebalDibayar, luasBayar, beratCampuran, beratAspal, beratAS, tonaseBersih, peringatan[]}
```
Rumus berat campuran = luasBayar × tebalDibayar(m) × kepadatan. Berat aspal = beratCampuran × (kadarAspalEkstraksi/100) ÷ (kelarutan/100). Berat AS = beratAspal × antiStrippingPersenAspal/100.

- [ ] **Step 1: Tes aturan gagal** – tiap toleransi & tebal minimum di atas, nama tes `'6.3.1.4.f hal 545: AC-WC −3,0 mm'`, `'Tabel 6.3.1.1 hal 545: AC-BC 6,0 cm'`, dst.
- [ ] **Step 2: Tes hitung gagal** – contoh AC-WC: panjang 100, lebar 7, rancangan 4,0 cm, core [4,1; 3,9; 3,6] cm, kepadatan 2,3, ekstraksi 5,5 %, kelarutan 99 %, AS 0,3 %:
  - batas tolak = 4,0 − 0,3 = 3,7 cm → core 3,6 ditolak; rata-rata (4,1+3,9)/2 = 4,0 cm; tebal dibayar 4,0.
  - berat campuran = 700 × 0,04 × 2,3 = **64,4 t**; aspal = 64,4×0,055/0,99 = **3,5778 t**; AS = 3,5778×0,003 = **0,01073 t**; tonase bersih = **60,8115 t** (toleransi 1e-4).
  - batas core: 3,70 cm → dipakai; 3,69 → ditolak; 3,71 → dipakai.
  - core rata-rata 4,3 > rancangan 4,0 → dibayar 4,0; dengan `koreksiBentuk:true` → 4,3.
  - semua core ditolak → segmen tonase 0, status `'perluCek'`, pesan "tidak ada core memenuhi toleransi".
  - `luasTidakDiterima:100` → luas bayar 600.
  - `beratTimbangan` 68,0 vs 64,4 (selisih 5,59 %) → peringatan; 67,6 (4,97 %) → tanpa.
- [ ] **Step 3–4:** implementasi → PASS.
- [ ] **Step 5:** UI: pilihan jenis, default kadar/kelarutan/AS, tabel segmen (core sebagai teks "4,1; 3,9; 3,6") + tempel; kolom IRI dan harga satuan opsional (IRI disambung di Task 9 lewat `faktorIri`).
- [ ] **Step 6:** Komit `feat: K5 tonase bersih campuran beraspal`.

### Task 8: K6 Volume beton + potongan mutu; M6 kuat tekan

**Files:** `src/aturan/seksi-7-1.js`, `src/hitung/beton.js`, tes, `src/ui/kalk/beton-volume.js`, `src/ui/kalk/beton-kuat-tekan.js`

**Aturan:**
- Volume: m³ terpasang sesuai Gambar; tidak dikurangi pipa dengan luas penampang total setara Ø < 200 mm, water stop, tulangan, conduit, weephole (7.1.8.1).a).i), hal 668).
- Potongan: tiap 1 % kekurangan dari fc' → harga −1,5 %; tidak ada mutu < 85 % fc' (7.1.8.1).a).iv), hal 668).
- Penerimaan 7.1.7.2).a), hal 667: rata-rata 3 set berturut-turut ≥ fc'; "fc rata-rata − konstanta × SD ≥ fc'" → **konstanta tidak didefinisikan → `perluCek`**. 7.1.7.2).b) kalimat terpotong → `perluCek`.

**Interfaces:**
- `volumeBeton({ elemen: {nama, volumeGambar, pengurang: {nama, volume, diameterSetaraMm}[]}[] }) → Hasil` – pengurang dengan Ø < 200 mm diabaikan dan disebut di langkah; ≥ 200 mm dikurangkan.
- `potonganMutu({ fcAktual, fcSyarat }) → Hasil` dengan `rincian:{persenKurang, persenPotong, faktor, ditolak}`.
- `penerimaanKuatTekan({ fcSyarat, hasil: number[] /*MPa per set, urut*/ }) → Hasil` – cek setiap rata-rata 3 berturut-turut ≥ fc' (✔/✘ untuk bagian ini) dan tambahkan item aturan perluCek untuk kriteria konstanta×SD → status gabungan `'perluCek'`.

- [ ] **Step 1: Tes gagal**
  - Volume: elemen 10 m³ dengan pipa Ø150 0,05 m³ → 10; dengan Ø200 0,05 → 9,95 (batas: 199,9 diabaikan; 200 dikurangkan).
  - Potongan fc' 30: aktual 30 → faktor 1,00; 29,4 (2 %) → potong 3 %, faktor 0,97; 25,5 (85 %) → potong 22,5 %, faktor 0,775, tidak ditolak; 25,49 → `ditolak:true`, status `'tidak'`. Aktual > fc' → faktor 1.
  - Penerimaan: fc' 25, hasil [26,24,27,25] → rata-rata [25,667; 25,333] semua ≥ 25 → baris rata-rata ✔, status keseluruhan `'perluCek'` (kriteria konstanta×SD belum bisa dinilai); [24,24,26] → 24,667 < 25 → status `'tidak'` (kegagalan kriteria pasti tidak bergantung pada item ambigu, jadi ✘; catatan perluCek tetap tampil). Batas: rata-rata tepat 25,000 ✔. Kurang dari 3 hasil → `'perluCek'` "minimal 3 set".
  - Aturan: `'7.1.8.1.a.iv hal 668: potong 1,5 % per 1 %, batas 85 % fc\''`.
- [ ] **Step 2–4.** **Step 5:** UI dua kalkulator (harga opsional → `rupiah` dengan faktor potongan). Tambah 2 baris ke `PERLU-CEK.md` (konstanta 7.1.7.2.a; kalimat terpotong 7.1.7.2.b, hal 667).
- [ ] **Step 6:** Komit `feat: K6 volume beton, potongan mutu, M6 kuat tekan`.

### Task 9: M5 IRI awal rata-rata → faktor pembayaran

**Files:** tambah ke `src/aturan/seksi-6-3.js`; `src/hitung/iri.js`, `tests/hitung/iri.test.js`, `src/ui/kalk/iri.js`; sambung ke K5.

**Aturan:**
- Tabel 6.3.7.2, hal 580: Bebas Hambatan – Pembangunan ≤ 2,0; Preservasi ≤ 3,0. Non Bebas Hambatan – Pembangunan ≤ 3,0; Preservasi ≤ 3,0 (hanya bila disebut SSKK – catatan 1).
- Tabel 6.3.8.1, hal 586: faktor 1,00 sampai 0,90 per langkah 0,1 m/km di atas batas (rentang `> a – ≤ b`), lalu "Harus diperbaiki". BH Pembangunan: ≤2,0→1,00 … >2,9–≤3,0→0,90, >3,0 diperbaiki. BH Preservasi: ≤3,0 … >3,9–≤4,0→0,90, >4,0 diperbaiki. Non-BH (keduanya): ≤3,0 … >3,9–≤4,0→0,90, >4,0 diperbaiki. Catatan: segmen 10 m > 3,30 (BH pembangunan) / > 4,40 m/km harus diperbaiki.
- Simpan tabel sebagai baris eksplisit `{atasLebihDari, sampaiDengan, faktor}` (bukan rumus) agar cocok 1:1 dengan cetakan.

**Interfaces:** `faktorIri({ iri:number, jalan:'BH'|'NonBH', pekerjaan:'pembangunan'|'preservasi', nonBhDiSskk:boolean }) → Hasil` (`nilai` = faktor atau `null` bila harus diperbaiki). Non-BH dengan `nonBhDiSskk:false` → `'info'`, faktor 1, pesan "ketentuan IRI non bebas hambatan tidak berlaku (tidak disebut SSKK)".

- [ ] **Step 1: Tes gagal** – BH pembangunan: 2,0→1,00; 2,01→0,99; 2,1→0,99; 2,11→0,98; 3,0→0,90; 3,01→diperbaiki (status `'tidak'`). BH preservasi 3,0→1,00, 4,0→0,90, 4,01→diperbaiki. Non-BH SSKK 3,05→0,99. Tes aturan: tiap baris tabel dengan nama `'Tabel 6.3.8.1 hal 586: ...'`.
- [ ] **Step 2–4.** **Step 5:** UI + harga lapis aus opsional; di K5 kolom IRI per segmen memanggil `faktorIri` dan `rupiah` per baris lapis aus.
- [ ] **Step 6:** Komit `feat: M5 IRI dan faktor pembayaran`.

### Task 10: M2 Gradasi (LFA dan campuran beraspal)

**Files:** tambah `GRADASI_LFA` ke `seksi-5-1.js`, `AMPLOP_GRADASI` ke `seksi-6-3.js`; `src/hitung/gradasi.js`, tes, `src/ui/kalk/gradasi.js`

**Aturan:**
- Tabel 5.1.2.1, hal 434 (kelas A/B/S; C ikut bila terbaca). Contoh terbaca jelas: Kelas A 25 mm 79–85; 9,5 mm 44–58; 4,75 mm 29–44; 2,0 mm 17–30; 0,425 mm 7–17; 0,075 mm 0–5. Kelas B 0,075 mm 5–15. **Baris 50 mm dan 37,5 mm ("100 | - | 100") posisinya ragu → `perluCek`** dan catat di `PERLU-CEK.md`.
- Tabel 6.3.2.3, hal 554: amplop per kolom SMA (Tipis/Halus/Kasar), HRS (WC/Base), AC (WC/BC/Base). Sel kosong menggeser kolom pada ekstraksi; susun per kolom dengan mencocokkan urutan ayakan; tiap kolom yang tidak bisa dipastikan sel-per-sel → `perluCek` untuk kolom itu.

**Interfaces:** `cekGradasi({ amplop: {ayakanMm:number, min:number|null, maks:number|null, perluCek?:boolean}[], lolos: {ayakanMm, persen}[] }) → Hasil` – rincian per ayakan `{min, maks, persen, status}`; ayakan tanpa input → `'perluCek'` "belum diisi"; batas inklusif (min ≤ x ≤ maks).

- [ ] **Step 1: Tes gagal** – LFA A ayakan 0,075: 0 ✔, 5 ✔, 5,01 ✘; 9,5 mm: 44 ✔, 43,99 ✘, 58 ✔, 58,01 ✘. Contoh lengkap Kelas A semua di tengah rentang → `'memenuhi'`. Tes aturan per batas yang dipakai di atas.
- [ ] **Step 2–4.** **Step 5:** UI pilih tabel/jenis → kolom ayakan otomatis; tempel dari Excel (ayakan, % lolos).
- [ ] **Step 6:** Komit `feat: M2 gradasi`.

### Task 11: M3 Sifat campuran (VIM, VMA, VFB) + toleransi komposisi

**Files:** tambah ke `seksi-6-3.js` (Tabel 6.3.3.1a–d hal 561–562, Tabel 6.3.3.2 hal 565); `src/hitung/aspal.js` (fungsi baru), `tests/hitung/aspal-volumetrik.test.js`, `src/ui/kalk/volumetrik.js`

**Rumus (pastikan rumus ada di referensi 6.3; bila spek hanya merujuk SNI/AASHTO tanpa rumus, tulis rumus standar di langkah dan tandai sumber rumus `perluCek` dengan catatan "rumus dari standar acuan, bukan teks spek"):**
VIM = 100 × (Gmm − Gmb)/Gmm; VMA = 100 − Gmb × (100 − Pb)/Gsb (Pb % terhadap campuran); VFB = 100 × (VMA − VIM)/VMA.

**Interfaces:** `volumetrik({ Gmb, Gmm, Gsb, Pb }) → {VIM, VMA, VFB}`; `cekSifatCampuran({ jenis, VIM, VMA, VFB, ... }) → Hasil` memakai batas tabel jenis itu; `cekToleransiKomposisi({ jmf: {ayakan..., kadarAspal}, uji }) → Hasil` per Tabel 6.3.3.2.

- [ ] **Step 1: Tes gagal** – Gmb 2,300, Gmm 2,400, Gsb 2,600, Pb 5,5 → VIM **4,1667**, VMA **16,4038**, VFB **74,60** (toleransi 1e-3). Batas VIM untuk AC dari Tabel 6.3.3.1c (baca: min/maks) diuji tepat/di bawah/di atas. Tes aturan per batas yang dipakai.
- [ ] **Step 2–4.** **Step 5:** UI. **Step 6:** Komit `feat: M3 volumetrik dan toleransi komposisi`.

### Task 12: M1 Kepadatan lapangan + M4 Tebal & toleransi

**Files:** `src/hitung/kepadatan.js`, `src/hitung/tebal.js`, tes, `src/ui/kalk/kepadatan.js`, `src/ui/kalk/tebal.js`; aturan ke `seksi-3.js`, `seksi-5-1.js`, `seksi-6-3.js`.

**Aturan:**
- Timbunan 3.2.4.3).a)–b), hal 260: > 30 cm di bawah tanah dasar ≥ 95 % MDD (SNI 1742:2008); ≤ 30 cm ≥ 100 %.
- LFA 5.1.3.3).a), hal 436: ≥ 100 % MDD modifikasi (SNI 1743:2008 metode D).
- Campuran beraspal 6.3.7.2).b), hal 581: ≥ 97 % Kepadatan Standar Kerja untuk HRS; ≥ 98 % lainnya.
- Kriteria rata-rata vs per titik: pakai yang tertulis; timbunan "bila hasil **setiap** pengujian kurang → perbaiki" (3.2.4.3).d)) → per titik. Bila seksi lain tidak tegas → `perluCek`.
- Tebal LFA 5.1.1.3).c)–d), hal 430: tebal total dan Kelas A tidak kurang 1 cm dari Gambar. Elevasi Tabel 5.1.1.1, hal 430: Kelas B (fondasi bawah) +0/−2 cm; Kelas A +0/−1 cm; bahu Kelas C/S ±1,5 cm.
- Tebal aspal: toleransi 6.3.1.4).f) + tebal minimum Tabel 6.3.1.1 (dari Task 7); total lapis ≥ jumlah rancangan − 5 mm (6.3.1.4).e)).

**Interfaces:** `cekKepadatan({ jenis:'timbunan'|'lfa'|'aspal', lapis?:'dalam'|'atas' /*timbunan*/, jenisCampuran? , acuan:number, titik:number[] }) → Hasil` (rincian per titik %); `cekTebalLfa({ kelas, tebalRancanganCm, tebalUkurCm:number[] })`, `cekElevasiLfa({ kelas, selisihCm:number[] })`, `cekTebalAspal({ jenis, tebalRancanganCm, coreCm:number[] })` (pakai fungsi core dari Task 7).

- [ ] **Step 1: Tes gagal** – timbunan atas acuan 1,80: titik 1,80 → 100 % ✔; 1,799 ✘. Dalam: 1,71 (95 %) ✔; 1,709 ✘. Aspal AC acuan 2,30: 2,254 (98,0 %) ✔; 2,2539 ✘; HRS 2,231 (97 %) ✔. Acuan 0 → `RangeError`. LFA tebal rancangan 15: 14,0 ✔, 13,99 ✘. Elevasi Kelas A: 0 ✔, +0,01 ✘, −1,0 ✔, −1,01 ✘.
- [ ] **Step 2–4.** **Step 5:** UI dua kalkulator. **Step 6:** Komit `feat: M1 kepadatan, M4 tebal`.

### Task 13: Offline, README Pages, PERLU-CEK, PR

**Files:** `sw.js`, `manifest.webmanifest`, `index.html` (daftar SW), `README.md`, `PERLU-CEK.md`

- [ ] **Step 1:** `sw.js`: precache daftar statis semua berkas `index.html`, `gaya.css`, `src/**/*.js` (daftar eksplisit), cache-first, hapus cache lama saat `activate`. Path relatif (`./`) agar jalan di `https://<user>.github.io/kalkulator-spek-bm-25/`.
- [ ] **Step 2: Verifikasi manual** – server lokal, buka sekali, DevTools → Offline, muat ulang `#/iri` dan `#/galian`: tampil dan isian kembali. Lebar 360 px: tidak ada gulir horizontal di 12 kalkulator. Cetak pratinjau satu kalkulator: kepala, isian, hasil, dasar, penafian tampil; tombol tidak.
- [ ] **Step 3:** README: cara pakai singkat + aktivasi Pages: *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch `main` / `(root)` → Save*; alamat `https://venan43.github.io/kalkulator-spek-bm-25/`.
- [ ] **Step 4:** `PERLU-CEK.md` lengkap (semua item `perluCek: true` di `src/aturan/` tercantum; tambahkan tes `tests/aturan/perlu-cek.test.js` yang memastikan setiap item `perluCek` punya `catatan` non-kosong).
- [ ] **Step 5:** `npm test` → semua PASS; catat ringkasan (`# tests N`, `# pass N`).
- [ ] **Step 6:** Komit, `git push -u origin fitur-v1`, buka PR ke `main` dengan deskripsi: daftar 12 kalkulator, isi `PERLU-CEK.md`, cara aktivasi Pages, ringkasan tes, dan baris `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Jangan merge.
