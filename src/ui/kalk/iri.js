import { faktorIri } from '../../hitung/iri.js';
import { rupiah, ringkasanRupiah } from '../../hitung/hasil.js';

export const MEDAN_JALAN = [
  { kunci: 'jalan', label: 'Kelas jalan', jenis: 'pilihan', opsi: [{ nilai: 'BH', label: 'Jalan Bebas Hambatan' }, { nilai: 'NonBH', label: 'Jalan Non Bebas Hambatan' }] },
  { kunci: 'nonBhDiSskk', label: 'Ruas ini disebut dalam SSKK untuk ketentuan IRI (catatan 1 Tabel 6.3.7.2)', jenis: 'centang', tampilJika: (m) => m.jalan === 'NonBH' },
  { kunci: 'pekerjaan', label: 'Jenis pekerjaan', jenis: 'pilihan', opsi: [{ nilai: 'pembangunan', label: 'Pembangunan' }, { nilai: 'preservasi', label: 'Preservasi' }] },
];

export default {
  id: 'iri',
  judul: 'IRI Awal Rata-rata → Faktor Pembayaran (Seksi 6.3)',
  pengantar: 'Memeriksa IRI awal rata-rata terhadap Tabel 6.3.7.2 dan menentukan faktor pembayaran harga satuan lapis aus menurut Tabel 6.3.8.1.',
  medan: [
    ...MEDAN_JALAN,
    { kunci: 'iri', label: 'IRI awal rata-rata', satuan: 'm/km', jenis: 'angka' },
    { kunci: 'kuantitas', label: 'Kuantitas lapis aus', satuan: 't', jenis: 'angka', opsional: true },
    { kunci: 'harga', label: 'Harga satuan lapis aus', satuan: 'Rp/t', jenis: 'angka', opsional: true },
  ],
  hitung({ medan }) {
    const h = faktorIri(medan);
    if (medan.kuantitas != null && h.nilai != null) {
      h.ringkasan.push(...ringkasanRupiah(rupiah({ kuantitas: medan.kuantitas, hargaSatuan: medan.harga, faktor: h.nilai })));
    }
    return h;
  },
};
