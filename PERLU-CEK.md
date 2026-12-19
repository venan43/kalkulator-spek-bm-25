# Perlu dicek ke dokumen asli

Daftar bagian teks spesifikasi (hasil ekstraksi PDF di `referensi/`) yang ambigu, rusak, atau tidak lengkap.
Di alat, semua butir ini ditandai **⚠ perlu dicek ke dokumen asli** dan tidak pernah diberi status ✔/✘.

| # | Seksi | Tabel/Pasal | Hal | Masalah | Dampak di alat |
|---|---|---|---|---|---|
| 1 | 7.1 | Pasal 7.1.7.2).a) | 667 | Kriteria "fc rata-rata − konstanta x Standar Deviasi ≥ fc' karakteristik": nilai konstanta tidak didefinisikan. | Kalkulator Kuat Tekan hanya menilai rata-rata 3 set berturut-turut; hasil lolos tetap berstatus ⚠. |
| 2 | 7.1 | Pasal 7.1.7.2).b) | 667 | Kalimat kriteria beton inti terpotong ("dinilai memadai bila kuat beton rata-rata dari 3 (tiga) buah beton inti yang diambil secara acak."). Batas yang lengkap tertulis di 7.1.6.4).i) hal 666: tidak satupun core < 0,75 fc' dan rata-rata ≥ 0,85 fc'. | Alat menilai beton inti dengan 7.1.6.4.i. Mohon konfirmasi bahwa 7.1.7.2.b memang bermaksud batas yang sama. |
| 3 | 6.3 | Tabel 6.3.3.1c) | 562 | Baris "Rongga Terisi Aspal" berisi 4 nilai (Min 65/65/65/65; Maks 78/75/75/75) dan "Jumlah tumbukan" 50/75/75/112 untuk 3 judul kolom (Lapis Aus, Antara, Fondasi) – kolom mana yang 78 tidak pasti. | VFB Laston hanya dinilai terhadap Min 65; batas maks tidak dinilai (⚠). |
| 4 | 6.3 | Tabel 6.3.3.1) / rumus volumetrik | 562 | Rumus VIM, VMA, VFB tidak tertulis di teks seksi (hanya rujukan SNI). Alat memakai rumus standar: VIM = 100(Gmm−Gmb)/Gmm; VMA = 100 − Gmb(100−Pb)/Gsb; VFB = 100(VMA−VIM)/VMA. | Hasil sifat campuran yang lolos tetap ⚠ sampai rumus dikonfirmasi. |
| 5 | 6.3 | Tabel 6.3.3.2) | 565 | Ayakan 2,36 mm muncul di dua pita ("≥ 2,36 mm" ±5 dan "lolos 2,36 mm sampai No.50" ±3). Catatan tabel: toleransi kadar aspal "bukan untuk standar penerimaan produk", sedangkan 6.3.8.1.b memakai toleransi ini untuk pembayaran. | 2,36 mm: selisih ≤ 3 ✔, > 5 ✘, di antaranya ⚠. Kadar aspal: lolos ⚠, gagal ✘ (dasar 6.3.8.1.b). |
