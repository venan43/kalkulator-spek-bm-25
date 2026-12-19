import { volumeBeton, potonganMutu } from '../../hitung/beton.js';
import { rupiah, ringkasanRupiah } from '../../hitung/hasil.js';

export default {
  id: 'beton-volume',
  judul: 'Volume Beton & Mutu untuk Pembayaran (Seksi 7.1)',
  pengantar: 'm³ beton terpasang sesuai Gambar. Pengurang (pipa, rongga) hanya dikurangkan bila diameter setara ≥ 200 mm. Isi fc aktual untuk menghitung potongan harga mutu.',
  medan: [
    { kunci: 'fcSyarat', label: "fc' disyaratkan", satuan: 'MPa', jenis: 'angka', opsional: true },
    { kunci: 'fcAktual', label: 'fc yang dihasilkan', satuan: 'MPa', jenis: 'angka', opsional: true },
    { kunci: 'harga', label: 'Harga satuan', satuan: 'Rp/m³', jenis: 'angka', opsional: true },
  ],
  tabel: {
    judul: 'Elemen', barisAwal: 2,
    catatan: 'Satu pengurang per baris; ulangi nama elemen bila ada beberapa pengurang (volume Gambar diisi 0 pada baris tambahan).',
    kolom: [
      { kunci: 'nama', label: 'Elemen', jenis: 'teks' },
      { kunci: 'volumeGambar', label: 'Volume Gambar', satuan: 'm³', jenis: 'angka' },
      { kunci: 'pengurangVolume', label: 'Pengurang', satuan: 'm³', jenis: 'angka', opsional: true },
      { kunci: 'pengurangDiameter', label: 'Ø setara pengurang', satuan: 'mm', jenis: 'angka', opsional: true },
    ],
  },
  hitung({ medan, baris }) {
    const elemen = baris.map((b, i) => ({
      nama: b.nama || `Elemen ${i + 1}`, volumeGambar: b.volumeGambar,
      pengurang: b.pengurangVolume != null
        ? [{ nama: 'pengurang', volume: b.pengurangVolume, diameterSetaraMm: b.pengurangDiameter ?? 0 }] : [],
    }));
    const v = volumeBeton({ elemen });
    const hasil = [v];
    let faktor = 1;
    if (medan.fcSyarat != null && medan.fcAktual != null) {
      const p = potonganMutu(medan);
      faktor = p.nilai ?? 0;
      hasil.push(p);
    }
    v.ringkasan.push(...ringkasanRupiah(rupiah({ kuantitas: v.nilai, hargaSatuan: medan.harga, faktor })));
    return hasil;
  },
};
