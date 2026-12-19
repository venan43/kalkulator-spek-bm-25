import { cekTebalLfa, cekElevasiLfa, cekTebalAspal } from '../../hitung/tebal.js';
import { JENIS_CAMPURAN } from '../../aturan/seksi-6-3.js';
import { LABEL_ELEVASI_LFA } from '../../aturan/seksi-5-1.js';

export default {
  id: 'tebal',
  judul: 'Tebal & Toleransi Permukaan (Seksi 5.1 / 6.3)',
  pengantar: 'LFA: tebal tidak kurang 1 cm dari Gambar dan elevasi menurut Tabel 5.1.1.1. Campuran beraspal: core terhadap toleransi 6.3.1.4.f dan tebal nominal minimum Tabel 6.3.1.1.',
  medan: [
    { kunci: 'jenis', label: 'Pekerjaan', jenis: 'pilihan', opsi: [{ nilai: 'lfa', label: 'Lapis Fondasi Agregat (5.1)' }, { nilai: 'aspal', label: 'Campuran beraspal (6.3)' }] },
    { kunci: 'kelas', label: 'Lapisan LFA', jenis: 'pilihan', tampilJika: (m) => m.jenis === 'lfa',
      opsi: Object.entries(LABEL_ELEVASI_LFA).map(([nilai, label]) => ({ nilai, label })) },
    { kunci: 'jenisCampuran', label: 'Jenis campuran', jenis: 'pilihan', tampilJika: (m) => m.jenis === 'aspal',
      opsi: Object.entries(JENIS_CAMPURAN).map(([nilai, label]) => ({ nilai, label })) },
    { kunci: 'tebalRancanganCm', label: 'Tebal rancangan (Gambar)', satuan: 'cm', jenis: 'angka' },
  ],
  tabel: {
    judul: 'Titik ukur', barisAwal: 3,
    catatan: 'Selisih elevasi = elevasi terukur − elevasi rencana (cm), hanya untuk LFA.',
    kolom: [
      { kunci: 'tebal', label: 'Tebal terukur / core', satuan: 'cm', jenis: 'angka' },
      { kunci: 'selisihElevasi', label: 'Selisih elevasi', satuan: 'cm', jenis: 'angka', opsional: true },
    ],
  },
  hitung({ medan, baris }) {
    const tebal = baris.map((b) => b.tebal);
    if (medan.jenis === 'aspal') return cekTebalAspal({ jenis: medan.jenisCampuran, tebalRancanganCm: medan.tebalRancanganCm, coreCm: tebal });
    const kelas = medan.kelas === 'bahu' ? 'C/S' : medan.kelas;
    const hasil = [cekTebalLfa({ kelas, tebalRancanganCm: medan.tebalRancanganCm, tebalUkurCm: tebal })];
    const elev = baris.filter((b) => b.selisihElevasi != null).map((b) => b.selisihElevasi);
    if (elev.length) hasil.push(cekElevasiLfa({ kelas: medan.kelas, selisihCm: elev }));
    return hasil;
  },
};
