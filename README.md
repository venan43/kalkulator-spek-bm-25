# Kalkulator Spesifikasi Umum 2025 Bina Marga

Kalkulator kuantitas (pengukuran untuk pembayaran) dan pemeriksaan mutu menurut Spesifikasi Umum 2025
Pekerjaan Konstruksi Jalan dan Jembatan, Direktorat Jenderal Bina Marga (SE Dirjen BM 07/SE/Db/2025).

Lingkup v1: Divisi 3 (galian, timbunan), Divisi 5 (lapis fondasi agregat), Divisi 6 (lapis resap pengikat/perekat,
campuran beraspal panas), Divisi 7 (beton).

**Penafian:** alat bantu hitung. Yang mengikat adalah dokumen Kontrak (termasuk spesifikasi khusus) dan keputusan
Pengawas Pekerjaan/PPK. Selalu cocokkan dengan dokumen spesifikasi resmi.

## Isi

| Kuantitas | Pemeriksaan mutu |
|---|---|
| Galian – 3.1 (m³, luas ujung rata-rata) | Kepadatan lapangan – 3.2 / 5.1 / 6.3 |
| Timbunan – 3.2 (m³ terpadatkan) | Gradasi – Tabel 5.1.2.1 / 6.3.2.3 |
| Lapis Fondasi Agregat – 5.1 (m³) | Sifat campuran VIM/VMA/VFB + toleransi komposisi – 6.3 |
| Lapis resap / perekat – 6.1 (liter residu) | Tebal & toleransi – 5.1 / 6.3 |
| Campuran beraspal – 6.3 (ton bersih per segmen + faktor IRI) | IRI awal rata-rata → faktor pembayaran – 6.3 |
| Beton – 7.1 (m³ + potongan harga mutu) | Kuat tekan beton – 7.1 |

Setiap hasil menampilkan nilai, status (✔ memenuhi / ✘ tidak / ⚠ perlu cek), dasar (seksi, pasal/tabel, halaman PDF)
dan langkah hitung. Bagian spek yang teksnya ambigu dicatat di [PERLU-CEK.md](PERLU-CEK.md) dan selalu tampil ⚠.

## Cara pakai

- Buka situsnya sekali saat ada sinyal; setelah itu bisa dipakai tanpa jaringan.
- Isian tersimpan otomatis **hanya di perangkat** (localStorage); tombol *Bersihkan* menghapusnya.
- Tabel bisa diisi per baris di HP atau dengan **Tempel dari Excel / Civil 3D** (salin sel, tempel, pilih kolom).
  Angka boleh memakai koma desimal (12,5) dan STA boleh ditulis 0+025.
- Belum punya tabelnya? Di kotak *Tempel dari Excel* ada tombol **Unduh template Excel** (dibuat di perangkat, jalan juga
  saat offline). Isi lembar "Isian", salin semua sel termasuk judul, lalu tempel – kolom terpasang otomatis.
- *Cetak* menghasilkan lampiran berita acara (kepala cetakan opsional: paket, lokasi, tanggal, pemeriksa).

## Mengaktifkan GitHub Pages

Setelah PR digabung ke `main`:

1. Buka repo di GitHub → **Settings** → **Pages**.
2. *Build and deployment* → **Source: Deploy from a branch**.
3. **Branch: `main`**, folder **`/ (root)`** → **Save**.
4. Tunggu 1–2 menit; situs tersedia di `https://venan43.github.io/kalkulator-spek-bm-25/`.

Tidak ada langkah build. Setiap rilis yang mengubah berkas: naikkan `VERSI` di `sw.js` agar HP pemakai mengambil versi baru.

## Pengembangan

- Tanpa dependensi. Tes: `npm test` (= `node --test`, Node 20+).
- Pratinjau lokal: `node tools/serve.js` lalu buka `http://127.0.0.1:8080/`.
- Struktur: `src/aturan/` (angka spek + sumber), `src/hitung/` (fungsi murni, dites), `src/ui/` (tampilan).
  Teks sumber spek ada di `referensi/` (penanda `<!-- hal N -->` = halaman PDF).
- Menambah berkas di `src/` → tambahkan juga ke daftar `BERKAS` di `sw.js` (dijaga oleh tes).
