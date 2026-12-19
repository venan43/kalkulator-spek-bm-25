import { volumeLfa } from '../../hitung/lfa.js';
import { tambahRupiah } from '../../hitung/hasil.js';

export default {
  id: 'lfa',
  judul: 'Volume Lapis Fondasi Agregat (Seksi 5.1)',
  pengantar: 'm³ padat dari penampang melintang Gambar × panjang mendatar sepanjang sumbu jalan. Isi luas penampang, atau lebar dan tebal rancangan dari Gambar.',
  medan: [{ kunci: 'harga', label: 'Harga satuan', satuan: 'Rp/m³', jenis: 'angka', opsional: true }],
  tabel: {
    judul: 'Segmen', barisAwal: 2,
    catatan: 'Tebal terukur tidak dipakai di sini; periksa di Pemeriksaan Tebal LFA.',
    kolom: [
      { kunci: 'panjang', label: 'Panjang sumbu', satuan: 'm', jenis: 'angka' },
      { kunci: 'luasPenampang', label: 'Luas penampang Gambar', satuan: 'm²', jenis: 'angka', opsional: true },
      { kunci: 'lebar', label: 'Lebar Gambar', satuan: 'm', jenis: 'angka', opsional: true },
      { kunci: 'tebalRancangan', label: 'Tebal rancangan', satuan: 'm', jenis: 'angka', opsional: true },
    ],
  },
  hitung: ({ medan, baris }) => tambahRupiah(volumeLfa({ segmen: baris }), medan.harga),
};
