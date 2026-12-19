import { tonaseBersih } from '../../hitung/aspal.js';
import { faktorIri } from '../../hitung/iri.js';
import { buatHasil, rupiah, ringkasanRupiah } from '../../hitung/hasil.js';
import { formatAngka as f } from '../../hitung/angka.js';
import { JENIS_CAMPURAN } from '../../aturan/seksi-6-3.js';
import { MEDAN_JALAN } from './iri.js';

const LAPIS_AUS = ['SMA-Tipis', 'SMA-Halus', 'SMA-Kasar', 'HRS-WC', 'AC-WC'];

export default {
  id: 'aspal-tonase',
  judul: 'Tonase Campuran Beraspal Panas (Seksi 6.3)',
  pengantar: 'Tonase bersih per segmen (1 produksi AMP/hari/hamparan): luas × tebal core yang memenuhi toleransi (≤ tebal rancangan) × kepadatan core, dikurangi berat aspal dan bahan anti pengelupasan.',
  medan: [
    { kunci: 'jenis', label: 'Jenis campuran', jenis: 'pilihan', opsi: Object.entries(JENIS_CAMPURAN).map(([nilai, label]) => ({ nilai, label })) },
    { kunci: 'koreksiBentuk', label: 'Lapis perata / koreksi bentuk di atas perkerasan lama (6.3.8.1.c): tebal tidak dibatasi rancangan', jenis: 'centang' },
    { kunci: 'kadarAspalEkstraksi', label: 'Kadar aspal hasil ekstraksi', satuan: '% thd campuran', jenis: 'angka' },
    { kunci: 'kelarutan', label: 'Kelarutan aspal', satuan: '%', jenis: 'angka' },
    { kunci: 'antiStrippingPersenAspal', label: 'Anti pengelupasan', satuan: '% thd berat aspal', jenis: 'angka', opsional: true },
    { kunci: 'harga', label: 'Harga satuan campuran', satuan: 'Rp/t', jenis: 'angka', opsional: true },
    ...MEDAN_JALAN.map((m) => ({ ...m, tampilJika: (x) => LAPIS_AUS.includes(x.jenis) && (!m.tampilJika || m.tampilJika(x)) })),
  ],
  tabel: {
    judul: 'Segmen', barisAwal: 2,
    catatan: 'Tebal core dipisah titik koma, mis. 4,1; 3,9; 3,6. Kadar aspal/kelarutan per segmen opsional (menimpa nilai umum). IRI hanya untuk lapis aus.',
    kolom: [
      { kunci: 'panjang', label: 'Panjang', satuan: 'm', jenis: 'angka' },
      { kunci: 'lebarRata', label: 'Lebar rata-rata', satuan: 'm', jenis: 'angka' },
      { kunci: 'tebalRancanganCm', label: 'Tebal rancangan', satuan: 'cm', jenis: 'angka' },
      { kunci: 'coreCm', label: 'Tebal core', satuan: 'cm', jenis: 'daftar', contoh: '4,1; 3,9' },
      { kunci: 'kepadatanCore', label: 'Kepadatan core', satuan: 't/m³', jenis: 'angka' },
      { kunci: 'luasTidakDiterima', label: 'Luas tidak diterima (Pengawas)', satuan: 'm²', jenis: 'angka', opsional: true },
      { kunci: 'kadarAspalEkstraksi', label: 'Kadar aspal seg.', satuan: '%', jenis: 'angka', opsional: true },
      { kunci: 'kelarutan', label: 'Kelarutan seg.', satuan: '%', jenis: 'angka', opsional: true },
      { kunci: 'beratTimbangan', label: 'Berat timbangan', satuan: 't', jenis: 'angka', opsional: true },
      { kunci: 'iri', label: 'IRI awal rata-rata', satuan: 'm/km', jenis: 'angka', opsional: true },
    ],
  },
  hitung({ medan, baris }) {
    const segmen = baris.map((b) => ({ ...b, luasTidakDiterima: b.luasTidakDiterima ?? 0 }));
    const h = tonaseBersih({ ...medan, antiStrippingPersenAspal: medan.antiStrippingPersenAspal ?? 0, segmen });
    const pakaiIri = LAPIS_AUS.includes(medan.jenis) && segmen.some((s) => s.iri != null);
    if (!pakaiIri) {
      h.ringkasan.push(...ringkasanRupiah(rupiah({ kuantitas: h.nilai, hargaSatuan: medan.harga, faktor: 1 })));
      return h;
    }
    // Faktor IRI per segmen lapis aus (6.3.8.1.g / Tabel 6.3.8.1)
    let penuh = 0; let dibayar = 0; let status = 'memenuhi';
    const langkah = []; const dasar = []; const peringatan = new Set();
    const barisIri = h.rincian.map((r, i) => {
      const iri = segmen[i].iri;
      if (iri == null) {
        langkah.push(`Segmen ${r.no}: IRI tidak diisi → faktor 1,00`);
        penuh += r.tonaseBersih; dibayar += r.tonaseBersih;
        return { no: r.no, iri: null, faktor: 1, ton: r.tonaseBersih };
      }
      const fi = faktorIri({ iri, jalan: medan.jalan, pekerjaan: medan.pekerjaan, nonBhDiSskk: medan.nonBhDiSskk });
      dasar.push(...fi.dasar);
      fi.peringatan.filter((p) => /Segmen 10 m|tidak berlaku/.test(p)).forEach((p) => peringatan.add(p));
      const faktor = fi.nilai ?? 0;
      if (fi.status === 'tidak') status = 'tidak';
      langkah.push(`Segmen ${r.no}: IRI ${f(iri)} m/km → ${fi.nilai == null ? 'harus diperbaiki (tidak dibayar sampai diperbaiki)' : `faktor ${f(faktor)}`}`);
      penuh += r.tonaseBersih; dibayar += r.tonaseBersih * faktor;
      return { no: r.no, iri, faktor: fi.nilai, ton: r.tonaseBersih };
    });
    const ringkasan = [{ label: 'Tonase setara dibayar (tonase × faktor)', nilai: dibayar, satuan: 't', desimal: 3 }];
    if (medan.harga != null) {
      ringkasan.push(
        { label: 'Nilai penuh', nilai: penuh * medan.harga, satuan: 'Rp', desimal: 0 },
        { label: 'Nilai dibayar', nilai: dibayar * medan.harga, satuan: 'Rp', desimal: 0 },
        { label: 'Selisih', nilai: (dibayar - penuh) * medan.harga, satuan: 'Rp', desimal: 0 });
    }
    const hIri = buatHasil({
      judul: 'Penyesuaian pembayaran IRI per segmen (lapis aus)', status, dasar: [...new Set(dasar)], langkah, ringkasan, peringatan: [...peringatan],
      tabel: { kolom: [{ kunci: 'no', label: 'Seg.' }, { kunci: 'iri', label: 'IRI', satuan: 'm/km', desimal: 2 },
        { kunci: 'faktor', label: 'Faktor', desimal: 2 }, { kunci: 'ton', label: 'Tonase bersih', satuan: 't', desimal: 3 }], baris: barisIri },
    });
    return [h, hIri];
  },
};
