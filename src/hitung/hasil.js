// Bentuk baku hasil semua kalkulator + penggabung status.

export const EPS = 1e-9;

const PERINGKAT = { info: 0, memenuhi: 1, tidak: 2, perluCek: 3 };

/** Status terburuk: 'perluCek' > 'tidak' > 'memenuhi' > 'info'. */
export function gabungStatus(...status) {
  return status.reduce((a, b) => (PERINGKAT[b] > PERINGKAT[a] ? b : a), 'info');
}

/** Bila ada item aturan perluCek, status menjadi 'perluCek'. */
export function statusDariAturan(statusHitung, ...itemAturan) {
  return itemAturan.some((a) => a && a.perluCek) ? 'perluCek' : statusHitung;
}

/**
 * ringkasan: baris tambahan di kartu, [{label, nilai, satuan?, desimal?}] (mis. rupiah, faktor).
 * tabel: rincian untuk ditampilkan, {kolom:[{kunci,label,satuan?,desimal?}], baris:[{...}]} atau null.
 * desimal: jumlah desimal tampilan nilai utama.
 */
export function buatHasil({
  judul, nilai, satuan, status, dasar = [], langkah = [], peringatan = [], rincian,
  ringkasan = [], tabel = null, desimal = 2,
}) {
  if (!(status in PERINGKAT)) throw new TypeError(`buatHasil: status tidak dikenal: ${status}`);
  return { judul, nilai, satuan, status, dasar, langkah, peringatan, rincian, ringkasan, tabel, desimal };
}

/** Salinan hasil dengan baris rupiah (bila harga diisi dan nilai ada). */
export function tambahRupiah(hasil, hargaSatuan, faktor = 1) {
  if (hasil.nilai == null || typeof hasil.nilai !== 'number') return hasil;
  const r = rupiah({ kuantitas: hasil.nilai, hargaSatuan, faktor });
  return { ...hasil, ringkasan: [...hasil.ringkasan, ...ringkasanRupiah(r)] };
}

/** Baris ringkasan rupiah (kosong bila harga tidak diisi). */
export function ringkasanRupiah(r) {
  if (!r) return [];
  return [
    { label: 'Nilai penuh', nilai: r.nilaiPenuh, satuan: 'Rp', desimal: 0 },
    { label: 'Nilai dibayar', nilai: r.nilaiDibayar, satuan: 'Rp', desimal: 0 },
    { label: 'Selisih', nilai: r.selisih, satuan: 'Rp', desimal: 0 },
  ];
}

/** Nilai rupiah; null bila harga satuan tidak diisi. */
export function rupiah({ kuantitas, hargaSatuan, faktor = 1 }) {
  if (hargaSatuan == null || hargaSatuan === '' || !Number.isFinite(hargaSatuan)) return null;
  const nilaiPenuh = kuantitas * hargaSatuan;
  const nilaiDibayar = nilaiPenuh * faktor;
  return { nilaiPenuh, nilaiDibayar, selisih: nilaiDibayar - nilaiPenuh };
}
