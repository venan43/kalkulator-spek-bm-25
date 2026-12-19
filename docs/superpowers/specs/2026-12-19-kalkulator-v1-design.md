# Desain: Kalkulator Spesifikasi Umum 2025 Bina Marga – v1

Tanggal: 2026-12-19 · Cabang: `fitur-v1` · Aturan proyek: `CLAUDE.md` (mengikat) · Permintaan asal: `PROMPT-LAPTOP.md`

## 1. Maksud

Alat bantu web statis untuk pengawas lapangan, PPK, dan konsultan supervisi untuk:
- menghitung **kuantitas yang diukur untuk pembayaran** persis menurut pasal "Pengukuran dan Pembayaran" tiap seksi, dan
- memeriksa **mutu** hasil uji (memenuhi/tidak, toleransi, faktor pembayaran),

dengan setiap hasil bisa ditelusuri ke seksi/pasal/tabel/halaman Spesifikasi Umum 2025 (SE 07/SE/Db/2025), lalu dicetak
sebagai lampiran berita acara. Dipakai di HP, sering bersinyal lemah → harus jalan offline setelah sekali dibuka.

Tujuan pemakai (bacaan saya, belum dibantah): mempercepat pemeriksaan MC/opname di lapangan dan menghasilkan lampiran yang
dapat dipertanggungjawabkan karena setiap angka menunjuk ke spek.

## 2. Tujuan, bukan tujuan, anti-tujuan

**Tujuan v1** – 6 kalkulator kuantitas + 6 pemeriksaan mutu (daftar di §5), di UI, dengan tes `node --test` lulus.

**Bukan tujuan v1** – divisi lain; penyimpanan di server/akun; ekspor Excel; data proyek nyata; bahasa selain Indonesia.

**Anti-tujuan (gagal walaupun "jalan")**
- Ada angka batas/rumus yang tidak berasal dari `referensi/` atau tidak mencatat sumbernya.
- Alat memberi status ✔/✘ padahal teks spek ambigu – harus ⚠ "perlu dicek ke dokumen asli".
- Hasil tidak bisa dicek manual (langkah hitung tidak ditampilkan).
- Data kontrak/proyek/pegawai masuk ke repo publik.
- Tidak bisa dipakai di HP 360 px atau tidak jalan offline.

## 3. Batasan (dari `CLAUDE.md` / `PROMPT-LAPTOP.md`)

- HTML + CSS + JS murni (ES modules), tanpa build step, tanpa backend, tanpa dependensi npm/CDN (tanya dulu bila perlu).
- Pemisahan: `src/aturan/*.js` (data + sumber), `src/hitung/*.js` (fungsi murni), UI terpisah.
- Tes `node --test`; tiap fungsi hitung punya tes contoh angka + tes batas (tepat di batas, sedikit di bawah, sedikit di atas);
  tiap batas di data aturan punya tes yang menyebut tabel & halaman sumber.
- Tampilan angka id-ID (koma desimal), satuan selalu tampil.
- Tiap hasil: nilai, status (✔ / ✘ / ⚠), dasar (seksi, pasal/tabel, hal), langkah hitung.
- Tombol Cetak (CSS print); penafian tetap di kaki halaman.
- Kerja di `fitur-v1`, PR ke `main`, tidak merge sendiri. Tanya dulu sebelum menghapus file atau mengubah `CLAUDE.md`.
- Satu kalkulator terhambat ambiguitas > 2 percobaan → catat di `PERLU-CEK.md`, lanjut ke berikutnya.

## 4. Pendekatan (dipilih: 1)

1. **Satu `index.html` + navigasi `#hash`** (`#/galian`, `#/iri`, …). Beranda = daftar 12 kalkulator dalam dua grup.
   Cache offline kecil, tiap kalkulator bisa di-bookmark. **Dipilih Venan.**
2. Satu file HTML per kalkulator – header/penafian/cetak berulang 12×, daftar cache lebih panjang.
3. Satu halaman panjang berisi semuanya – berat digulir di HP, cetak satu hasil repot.

## 5. Isi v1

### Kuantitas
| # | Kalkulator | Inti (dari spek) |
|---|---|---|
| K1 | 3.1 Galian (m³) | Metode luas ujung rata-rata dari penampang melintang (3.1, Pengukuran Galian untuk Pembayaran, hal 240). Jarak antar penampang ≤ 25 m, atau ≤ 50 m untuk medan datar → peringatan bila dilampaui (pemakai memilih "medan datar"). |
| K2 | 3.2 Timbunan (m³ terpadatkan) | Penampang melintang, sesuai pasal Pengukuran Timbunan 3.2. |
| K3 | 5.1 LFA (m³) | Menurut 5.1.4.1).a) (hal 438): m³ padat dari **penampang melintang Gambar** (tebal merata) atau penampang yang disetujui Pengawas (tebal tak merata) × panjang mendatar sepanjang sumbu jalan. Tebal terukur **tidak** dipakai sebagai pengali; pemeriksaan tebal/toleransi (5.1.1.3, Tabel 5.1.1.1) ada di M4 sebagai diterima/ditolak. Pekerjaan perbaikan dibayar sebesar kuantitas semula (5.1.4.2). |
| K4 | 6.1 Lapis resap pengikat/perekat (liter **residu**) | Dibayar = **terkecil** dari (liter residu menurut takaran yang diperintahkan) dan (liter residu aktual terhampar & diterima) (6.1, Pengukuran untuk Pembayaran). Konversi liter bahan → liter residu hanya bila spek menyediakan dasarnya; jika tidak, pemakai memasukkan kadar residu dan itu dicatat sebagai input, bukan angka spek. |
| K5 | 6.3 Campuran beraspal (ton **bersih**) | Per segmen (pilihan Venan): panjang, lebar rata-rata, tebal core, kepadatan core. Tebal dibayar ≤ tebal rancangan (kecuali lapis perata/koreksi bentuk, 6.3.8.1.c – opsi); segmen dengan tebal < minimum yang dapat diterima → tidak dibayar; tonase bersih = berat campuran − berat aspal − berat anti-stripping (hal 585). Ditambah faktor IRI (Tabel 6.3.8.1) untuk lapis aus. |
| K6 | 7.1 Beton (m³) | Volume terpasang sesuai Gambar; pengurangan pipa/benda tertanam hanya sesuai 7.1.8.1.a.i (hal 668). Ditambah potongan harga mutu (7.1.8.1.a.iv): tiap kekurangan 1% dari fc' → harga −1,5%; < 85% fc' tidak diterima. |

### Mutu
| # | Pemeriksaan | Inti |
|---|---|---|
| M1 | Kepadatan lapangan (timbunan, LFA, campuran beraspal) | Terhadap kepadatan acuan, kriteria rata-rata/minimum per seksi masing-masing. |
| M2 | Gradasi | % lolos per ayakan → cek amplop Tabel 5.1.2.1 (LFA kelas A/B/S) dan Tabel 6.3.2.3 (per jenis campuran). |
| M3 | Sifat campuran beraspal | Hitung VIM, VMA, VFB dari Gmb, Gmm, Gsb, Pb → cek Tabel 6.3.3.1a–d (sesuai jenis) + toleransi komposisi Tabel 6.3.3.2. |
| M4 | Tebal & toleransi permukaan | Tabel 5.1.1.1, Tabel 6.3.1.1, ketentuan tebal 6.3. |
| M5 | IRI awal rata-rata | Tabel 6.3.7.2 → faktor Tabel 6.3.8.1. Pilihan: bebas hambatan / non bebas hambatan (yang kedua hanya bila disebut SSKK – sakelar dengan catatan), pembangunan / preservasi. Tampilkan juga catatan perbaikan segmen 10 m (> 3,30 / > 4,40 m/km). |
| M6 | Kuat tekan beton | Kriteria penerimaan 7.1.7 (hal 667–668). **Diketahui ambigu:** "konstanta" pada fc rata-rata − konstanta × SD ≥ fc' tidak didefinisikan, dan butir (b) beton inti kalimatnya terpotong → bagian itu ⚠ perlu cek. Yang pasti dihitung: rata-rata 3 set berturut-turut vs fc', dan potongan pembayaran 7.1.8.1.a.iv. |

## 6. Keputusan Venan
- Input penampang galian/timbunan: **dua cara** – form baris per STA (HP) dan kotak tempel tabel dari Excel/Civil 3D (laptop).
  Cara tempel yang sama dipakai untuk K5 (segmen).
- K5 dihitung **per segmen**, bukan global (boleh satu baris).
- K5 "lokasi tebal kurang dari minimum" (6.3.8.1.b): core di luar toleransi 6.3.1.4.f **hanya dikeluarkan dari rata-rata**;
  tidak ada luas yang dipotong otomatis. Per segmen ada kolom manual "luas tidak diterima (m²)" yang ditetapkan Pengawas,
  dikurangkan dari luas bayar dan tercatat di langkah hitung.
- Pembayaran: **faktor + rupiah** – kolom harga satuan opsional; bila diisi tampil nilai dibayar = kuantitas × harga × faktor
  dan selisihnya; bila kosong hanya faktor/persen.
- Susunan: pendekatan 1 (§4).

## 7. Keputusan saya (bisa dikoreksi)
- **Isian tersimpan otomatis** di perangkat (localStorage) per kalkulator; tombol "Bersihkan". Tidak ada yang dikirim ke mana pun.
- **Kepala cetakan** opsional: nama paket, lokasi/STA, tanggal, pemeriksa – diisi pemakai, tersimpan lokal saja.
- **GitHub Pages** dari cabang `main`, folder root (tanpa Actions). Langkah aktivasi ditulis di README dan deskripsi PR.
- **Tempel dari Excel**: menerima teks tab/semicolon/spasi, koma atau titik desimal; baris yang tak terbaca ditunjukkan, tidak dibuang diam-diam.
- **Pembulatan**: perhitungan penuh presisi; tampilan kuantitas 2–3 desimal, faktor sesuai digit tabel. Status dibandingkan
  dengan nilai tak dibulatkan kecuali spek menyatakan pembulatan.
- **Interpretasi rentang tabel** ("> 2,0 – ≤ 2,1") dikodekan persis termasuk/tidaknya batas; tes batas wajib.
- **K5 segmen** = satu kali produksi AMP dalam satu hari pada satu hamparan (6.3.1.4.c). Input per segmen: panjang, lebar
  rata-rata, tebal rancangan, **tebal tiap core**, kepadatan core. Tebal aktual = rata-rata core yang memenuhi toleransi 6.3.1.4.f
  (6.3.1.4.b); core di luar toleransi ditandai dan tidak ikut rata-rata. Lalu dipotong ke tebal rancangan (6.3.8.1.d).
- **K5 berat aspal** = (berat aspal hasil ekstraksi) ÷ kelarutan (6.3.8.1.a.iii): input kadar aspal ekstraksi (%) dan kelarutan (%),
  diisi sekali untuk semua segmen dengan opsi per segmen. Anti-stripping dimasukkan sebagai % terhadap berat aspal (sesuai cara
  spek menakar dosisnya; bila spek berkata lain, ikuti spek).
- **IRI di K5**: kolom IRI awal rata-rata opsional per segmen; faktor Tabel 6.3.8.1 diterapkan per baris lapis aus. Satu nilai
  untuk semua baris juga bisa (isi sekali).
- **Format tempel**: kolom dipetakan pemakai (pilih kolom mana STA, luas galian, luas timbunan); STA boleh "0+025" atau 25;
  baris judul dikenali otomatis; satu tempelan bisa mengisi K1 dan K2 sekaligus bila ada kolom galian dan timbunan.
- **`PROMPT-LAPTOP.md` tidak di-commit** (berisi instruksi kerja, bukan bagian produk) kecuali Venan minta. `CLAUDE.md`,
  `referensi/`, dan perubahan `README.md` ikut di-commit ke `fitur-v1`.

## 8. Bentuk data aturan (arah, detail ke pembangun)
Setiap angka di `src/aturan/*.js` membawa sumber, misalnya:
```js
// contoh bentuk saja; halaman diisi dari penanda <!-- hal N --> di referensi/
{ nilai: 3.0, satuan: 'm/km', sumber: { seksi: '6.3', tabel: '6.3.7.2', hal: N }, perluCek: false }
```
Item `perluCek: true` membawa `catatan` dan otomatis terdaftar di `PERLU-CEK.md` (ditulis tangan atau dibangkitkan oleh skrip
node kecil – pilihan pembangun). Hasil yang memakai item `perluCek` berstatus ⚠, tidak pernah ✔/✘.

## 9. Diserahkan ke pembangun
- Nama berkas, struktur modul UI, gaya CSS (sederhana, kontras tinggi, target 360 px dulu).
- Strategi service worker (cache-first untuk aset statis, versi cache dinaikkan tiap rilis).
- Urutan pengerjaan kalkulator (saran: yang tabelnya bersih dulu – IRI, galian, beton volume – lalu yang tabelnya rawan).
- Cara membaca tabel `referensi/` yang terekstrak satu sel per baris: cocokkan kolom dengan hati-hati; bila sel kosong
  membuat posisi kolom ragu → `perluCek`.

## 10. Selesai bila
- `node --test` lulus, ringkasan jumlah tes ditampilkan.
- 12 kalkulator ada di UI, tiap hasil menampilkan dasar seksi/tabel/halaman dan langkah hitung.
- `PERLU-CEK.md` berisi semua ambiguitas.
- PR `fitur-v1` → `main` terbuka dengan: daftar kalkulator, isi `PERLU-CEK.md`, cara mengaktifkan GitHub Pages.
