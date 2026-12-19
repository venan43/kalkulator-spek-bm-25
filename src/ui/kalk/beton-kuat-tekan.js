import { penerimaanKuatTekan, cekBetonInti } from '../../hitung/beton.js';

export default {
  id: 'beton-kuat-tekan',
  judul: 'Penerimaan Kuat Tekan Beton (Seksi 7.1)',
  pengantar: "Setiap rata-rata 3 set benda uji berturut-turut harus ≥ fc'. Kriteria dengan konstanta × deviasi standar belum bisa dinilai (teks spek tidak lengkap). Beton inti (opsional) dinilai menurut 7.1.6.4.i.",
  medan: [
    { kunci: 'fcSyarat', label: "fc' disyaratkan", satuan: 'MPa', jenis: 'angka' },
    { kunci: 'inti', label: 'Kuat tekan beton inti (pisahkan dengan ;)', satuan: 'MPa', jenis: 'daftar', opsional: true },
  ],
  tabel: {
    judul: 'Hasil uji per set (urut waktu)', barisAwal: 4,
    kolom: [
      { kunci: 'tanggal', label: 'Tanggal / kode', jenis: 'teks', opsional: true },
      { kunci: 'fc', label: 'Kuat tekan set', satuan: 'MPa', jenis: 'angka' },
    ],
  },
  hitung({ medan, baris }) {
    const hasil = [penerimaanKuatTekan({ fcSyarat: medan.fcSyarat, hasil: baris.map((b) => b.fc) })];
    if (medan.inti?.length) hasil.push(cekBetonInti({ fcSyarat: medan.fcSyarat, inti: medan.inti }));
    return hasil;
  },
};
