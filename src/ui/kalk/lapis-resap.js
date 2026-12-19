import { literResiduDibayar } from '../../hitung/lapis-resap.js';
import { buatHasil, tambahRupiah } from '../../hitung/hasil.js';
import { formatAngka as f } from '../../hitung/angka.js';
import { TAKARAN_RESIDU_PEREKAT, LABEL_PERMUKAAN } from '../../aturan/seksi-6-1.js';

export default {
  id: 'lapis-resap',
  judul: 'Lapis Resap Pengikat / Lapis Perekat (Seksi 6.1)',
  pengantar: 'Kuantitas dibayar dalam liter residu: nilai terkecil antara takaran yang diperintahkan dan residu aktual terhampar.',
  medan: [
    { kunci: 'jenis', label: 'Jenis lapis', jenis: 'pilihan', opsi: [{ nilai: 'perekat', label: 'Lapis perekat' }, { nilai: 'resap', label: 'Lapis resap pengikat' }] },
    { kunci: 'permukaan', label: 'Jenis permukaan (acuan Tabel 6.1.4.1)', jenis: 'pilihan',
      opsi: Object.entries(LABEL_PERMUKAAN).map(([nilai, label]) => ({ nilai, label })), tampilJika: (m) => m.jenis === 'perekat' },
    { kunci: 'luas', label: 'Luas yang disemprot & diterima', satuan: 'm²', jenis: 'angka' },
    { kunci: 'takaranResidu', label: 'Takaran residu diperintahkan', satuan: 'l/m²', jenis: 'angka' },
    { kunci: 'literBahanAktual', label: 'Bahan aspal aktual terhampar', satuan: 'liter', jenis: 'angka',
      catatan: 'Diukur setelah tiap lintasan penyemprotan, pada temperatur merata.' },
    { kunci: 'kadarResidu', label: 'Kadar residu bahan', satuan: 'fraksi, mis. 0,6', jenis: 'angka',
      catatan: 'Input dari data bahan (bukan angka spek).' },
    { kunci: 'harga', label: 'Harga satuan', satuan: 'Rp/liter', jenis: 'angka', opsional: true },
  ],
  hitung({ medan }) {
    const hasil = [tambahRupiah(literResiduDibayar(medan), medan.harga)];
    if (medan.jenis === 'perekat') {
      const a = TAKARAN_RESIDU_PEREKAT[medan.permukaan];
      const { min, maks } = a.nilai;
      const dalam = medan.takaranResidu >= min - 1e-9 && medan.takaranResidu <= maks + 1e-9;
      hasil.push(buatHasil({
        judul: 'Takaran residu terhadap acuan Tabel 6.1.4.1', nilai: medan.takaranResidu, satuan: 'l/m²', desimal: 2,
        status: dalam ? 'memenuhi' : 'tidak', dasar: [a],
        langkah: [`Acuan ${LABEL_PERMUKAAN[medan.permukaan]}: ${min === maks ? f(min) : `${f(min)} – ${f(maks)}`} l/m² residu`],
        peringatan: dalam ? [] : ['Takaran di luar acuan tabel; pastikan sesuai perintah Pengawas Pekerjaan.'],
      }));
    }
    return hasil;
  },
};
