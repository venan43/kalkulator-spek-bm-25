# Kalkulator Spesifikasi Umum 2025 Bina Marga

Web statis (GitHub Pages) untuk menghitung **kuantitas** (volume/tonase/liter yang diukur untuk pembayaran) dan memeriksa **mutu**
(diterima/ditolak, toleransi, faktor pembayaran) menurut **Spesifikasi Umum 2025 Bina Marga** (SE Dirjen BM 07/SE/Db/2025).
Pemakai: pengawas lapangan, PPK, konsultan supervisi – sering di HP, sinyal lemah.

## Sumber kebenaran
- `referensi/seksi-*.md` = potongan teks resmi spek (penanda `<!-- hal N -->` = halaman PDF). **Setiap angka batas, rumus, toleransi,
  dan tabel di kode WAJIB berasal dari file ini** dan dicatat asalnya (`{seksi, pasal/tabel, hal}`) di data aturan.
- Bila teks hasil ekstraksi PDF rusak/ambigu (tabel terpotong, kolom bergeser): JANGAN menebak. Tandai `perluCek: true` +
  catatan, tampilkan "⚠ perlu dicek ke dokumen asli" di UI, dan laporkan ke Venan.
- Tidak ada data proyek/kontrak BPJN NTT, logo instansi, atau nama pegawai di repo ini (repo publik).

## Arsitektur
- HTML + CSS + JavaScript murni (ES modules), **tanpa build step dan tanpa backend**; harus jalan dari `index.html` di GitHub Pages
  dan tetap berfungsi offline setelah dibuka sekali (service worker sederhana).
- Pisahkan **data aturan** (`src/aturan/*.js`: angka & tabel + sumber) dari **fungsi hitung** (`src/hitung/*.js`: fungsi murni) dan **UI**.
- Tes: `node --test` (bawaan Node, tanpa dependensi). Setiap fungsi hitung punya tes dengan contoh angka; setiap batas di data aturan
  punya tes yang mencantumkan tabel & halaman sumbernya.
- Bahasa UI: Indonesia. Angka: koma desimal pada tampilan (format id-ID), titik di dalam kode. Satuan selalu tampil.
- Setiap hasil menampilkan: nilai, status (✔ memenuhi / ✘ tidak / ⚠ perlu cek), dasar (Seksi, pasal/tabel, hal), dan langkah hitung.
- Tombol "Cetak" (CSS print) agar hasil bisa jadi lampiran berita acara.
- Penafian tetap di kaki halaman: alat bantu; yang mengikat adalah Kontrak (SSKK/spesifikasi khusus) dan keputusan Pengawas/PPK.

## Aturan kerja
- Kerja di cabang, PR ke `main`, Venan yang merge. Jangan push langsung ke `main`.
- Jangan menambah dependensi npm/CDN tanpa bertanya.
- Tes harus lulus sebelum PR.
