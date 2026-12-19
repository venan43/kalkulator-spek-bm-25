import { cekKepadatan } from '../../hitung/kepadatan.js';
import { JENIS_CAMPURAN } from '../../aturan/seksi-6-3.js';

export default {
  id: 'kepadatan',
  judul: 'Kepadatan Lapangan (Seksi 3.2 / 5.1 / 6.3)',
  pengantar: 'Setiap titik uji dibandingkan dengan kepadatan acuan. Timbunan: kepadatan kering maksimum; LFA: kepadatan kering maksimum modifikasi; campuran beraspal: Kepadatan Standar Kerja (JSD).',
  medan: [
    { kunci: 'jenis', label: 'Pekerjaan', jenis: 'pilihan', opsi: [
      { nilai: 'timbunan', label: 'Timbunan (3.2)' }, { nilai: 'lfa', label: 'Lapis Fondasi Agregat (5.1)' }, { nilai: 'aspal', label: 'Campuran beraspal (6.3)' }] },
    { kunci: 'lapis', label: 'Kedalaman lapis timbunan', jenis: 'pilihan', tampilJika: (m) => m.jenis === 'timbunan', opsi: [
      { nilai: 'atas', label: '≤ 30 cm dari elevasi tanah dasar (100%)' }, { nilai: 'dalam', label: '> 30 cm di bawah elevasi tanah dasar (95%)' }] },
    { kunci: 'jenisCampuran', label: 'Jenis campuran', jenis: 'pilihan', tampilJika: (m) => m.jenis === 'aspal',
      opsi: Object.entries(JENIS_CAMPURAN).map(([nilai, label]) => ({ nilai, label })) },
    { kunci: 'acuan', label: 'Kepadatan acuan', satuan: 'g/cm³', jenis: 'angka' },
  ],
  tabel: {
    judul: 'Titik uji', barisAwal: 3,
    kolom: [
      { kunci: 'lokasi', label: 'Lokasi / STA', jenis: 'teks', opsional: true },
      { kunci: 'kepadatan', label: 'Kepadatan lapangan', satuan: 'g/cm³', jenis: 'angka' },
    ],
  },
  hitung: ({ medan, baris }) => cekKepadatan({ ...medan, titik: baris.map((b) => b.kepadatan) }),
};
