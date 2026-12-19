import { volumetrik, cekSifatCampuran, cekToleransiKomposisi } from '../../hitung/volumetrik.js';
import { LABEL_SIFAT } from '../../aturan/seksi-6-3.js';
import { formatAngka as f } from '../../hitung/angka.js';

export default {
  id: 'volumetrik',
  judul: 'Sifat Campuran Beraspal: VIM, VMA, VFB (Seksi 6.3)',
  pengantar: 'Menghitung VIM, VMA, VFB dari Gmb, Gmm, Gsb, Pb lalu memeriksa Tabel 6.3.3.1a–d. Isi tabel di bawah (opsional) untuk memeriksa toleransi komposisi Tabel 6.3.3.2.',
  medan: [
    { kunci: 'jenis', label: 'Jenis campuran', jenis: 'pilihan', opsi: Object.entries(LABEL_SIFAT).map(([nilai, label]) => ({ nilai, label })) },
    { kunci: 'Gmb', label: 'Gmb (berat jenis curah campuran padat)', jenis: 'angka' },
    { kunci: 'Gmm', label: 'Gmm (berat jenis maksimum campuran)', jenis: 'angka' },
    { kunci: 'Gsb', label: 'Gsb (berat jenis curah agregat gabungan)', jenis: 'angka' },
    { kunci: 'Pb', label: 'Pb (kadar aspal)', satuan: '% thd campuran', jenis: 'angka' },
    { kunci: 'kadarAspalJmf', label: 'Kadar aspal JMF', satuan: '%', jenis: 'angka', opsional: true },
  ],
  tabel: {
    judul: 'Toleransi komposisi (opsional): % lolos JMF vs hasil uji', barisAwal: 0, opsional: true,
    kolom: [
      { kunci: 'ayakanMm', label: 'Ayakan', satuan: 'mm', jenis: 'angka' },
      { kunci: 'jmf', label: 'JMF', satuan: '%', jenis: 'angka' },
      { kunci: 'uji', label: 'Uji', satuan: '%', jenis: 'angka' },
    ],
  },
  hitung({ medan, baris }) {
    const v = volumetrik(medan);
    const hasil = [cekSifatCampuran({ jenis: medan.jenis, ...v, langkahAwal: [
      `VIM = 100 × (${f(medan.Gmm, 3)} − ${f(medan.Gmb, 3)}) / ${f(medan.Gmm, 3)} = ${f(v.VIM, 2)}%`,
      `VMA = 100 − ${f(medan.Gmb, 3)} × (100 − ${f(medan.Pb)}) / ${f(medan.Gsb, 3)} = ${f(v.VMA, 2)}%`,
      `VFB = 100 × (${f(v.VMA, 2)} − ${f(v.VIM, 2)}) / ${f(v.VMA, 2)} = ${f(v.VFB, 2)}%`,
    ] })];
    if (baris.length || medan.kadarAspalJmf != null) {
      hasil.push(cekToleransiKomposisi({
        jmf: baris.map((b) => ({ ayakanMm: b.ayakanMm, persen: b.jmf })),
        uji: baris.map((b) => ({ ayakanMm: b.ayakanMm, persen: b.uji })),
        kadarAspalJmf: medan.kadarAspalJmf, kadarAspalUji: medan.Pb,
      }));
    }
    return hasil;
  },
};
