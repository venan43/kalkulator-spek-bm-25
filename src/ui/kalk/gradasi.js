import { cekGradasi } from '../../hitung/gradasi.js';
import { GRADASI_LFA } from '../../aturan/seksi-5-1.js';
import { AMPLOP_GRADASI, JENIS_CAMPURAN } from '../../aturan/seksi-6-3.js';
import { formatAngka as f } from '../../hitung/angka.js';

const PILIHAN = [
  ...['A', 'B', 'S', 'C'].map((k) => ({ nilai: `LFA-${k}`, label: `LFA Kelas ${k} (Tabel 5.1.2.1)`, aturan: GRADASI_LFA[k] })),
  ...Object.keys(AMPLOP_GRADASI).map((j) => ({ nilai: j, label: `${JENIS_CAMPURAN[j]} (Tabel 6.3.2.3)`, aturan: AMPLOP_GRADASI[j] })),
];

export default {
  id: 'gradasi',
  judul: 'Gradasi Agregat (Tabel 5.1.2.1 / 6.3.2.3)',
  pengantar: 'Isi % lolos per ukuran ayakan (mm). Batas amplop inklusif. Ayakan yang tidak punya ketentuan di tabel tidak dinilai.',
  medan: [{ kunci: 'tabel', label: 'Amplop', jenis: 'pilihan', opsi: PILIHAN.map(({ nilai, label }) => ({ nilai, label })) }],
  tabel: {
    judul: '% lolos', barisAwal: 8,
    catatan: 'Ayakan mm: 50; 37,5; 25; 19; 12,5; 9,5; 4,75; 2,36; 2,0; 1,18; 0,600; 0,425; 0,300; 0,150; 0,075 (sesuai tabel yang dipilih).',
    kolom: [
      { kunci: 'ayakanMm', label: 'Ayakan', satuan: 'mm', jenis: 'angka', contoh: '0,075' },
      { kunci: 'persen', label: 'Lolos', satuan: '%', jenis: 'angka' },
    ],
  },
  hitung({ medan, baris }) {
    const p = PILIHAN.find((x) => x.nilai === medan.tabel);
    const amplop = p.aturan.nilai;
    const h = cekGradasi({ amplop, lolos: baris, dasar: [p.aturan], judul: `Gradasi – ${p.label}` });
    h.langkah.unshift(`Ayakan yang dinilai: ${amplop.map((a) => f(a.ayakanMm, 3)).join('; ')} mm`);
    return h;
  },
};
