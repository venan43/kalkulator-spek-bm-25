// Definisi bersama K1 galian & K2 timbunan.
import { volumeLuasUjung } from '../../hitung/penampang.js';
import { tambahRupiah } from '../../hitung/hasil.js';

export function definisiPenampang(jenis) {
  const lain = jenis === 'galian' ? 'timbunan' : 'galian';
  const Nama = jenis === 'galian' ? 'Galian' : 'Timbunan';
  const NamaLain = lain === 'galian' ? 'Galian' : 'Timbunan';
  return {
    id: jenis,
    judul: jenis === 'galian' ? 'Volume Galian (Seksi 3.1)' : 'Volume Timbunan (Seksi 3.2)',
    pengantar: jenis === 'galian'
      ? 'Volume m³ bahan yang dipindahkan dari penampang melintang, metode luas ujung rata-rata.'
      : 'Volume m³ bahan terpadatkan dari penampang melintang, metode luas bidang ujung.',
    medan: [
      { kunci: 'medanDatar', label: 'Medan datar (jarak penampang boleh sampai 50 m)', jenis: 'centang' },
      { kunci: 'harga', label: 'Harga satuan', satuan: 'Rp/m³', jenis: 'angka', opsional: true },
    ],
    tabel: {
      judul: 'Penampang melintang', barisAwal: 3,
      catatan: 'STA boleh ditulis 0+025 atau 25. Luas penampang dari gambar penampang yang disetujui.',
      kolom: [
        { kunci: 'sta', label: 'STA', jenis: 'sta', contoh: '0+000' },
        { kunci: 'luas', label: `Luas ${Nama.toLowerCase()}`, satuan: 'm²', jenis: 'angka' },
      ],
    },
    tempelJuga: { id: lain, judul: NamaLain, kolom: [{ kunci: 'luas', label: `Luas ${NamaLain.toLowerCase()} (isi kalkulator ${NamaLain})` }],
      kolomTujuan: { luas: 'luas' }, bawa: ['sta'] },
    hitung({ medan, baris }) {
      const h = volumeLuasUjung(baris, { jenis, medanDatar: medan.medanDatar });
      return tambahRupiah(h, medan.harga);
    },
  };
}
