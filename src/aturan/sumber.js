// Pembentuk item aturan: setiap angka spek membawa sumbernya.
// sumber: { seksi, pasal?, tabel?, hal } — hal = penanda <!-- hal N --> di referensi/.

/**
 * @param {any} nilai
 * @param {{seksi:string, pasal?:string, tabel?:string, hal:number}} sumber
 * @param {{satuan?:string, perluCek?:boolean, catatan?:string}} [opsi]
 */
export function aturan(nilai, sumber, { satuan, perluCek = false, catatan } = {}) {
  if (!sumber || typeof sumber.seksi !== 'string' || !Number.isFinite(sumber.hal)) {
    throw new TypeError('aturan: sumber.seksi (string) dan sumber.hal (angka) wajib');
  }
  if (perluCek && !catatan) throw new TypeError('aturan: item perluCek wajib punya catatan');
  const item = { nilai, sumber: { ...sumber }, perluCek };
  if (satuan) item.satuan = satuan;
  if (catatan) item.catatan = catatan;
  return Object.freeze(item);
}

/** Teks dasar untuk ditampilkan: "Seksi 6.3, Tabel 6.3.8.1, hal 586" */
export function teksSumber({ seksi, pasal, tabel, hal }) {
  return [`Seksi ${seksi}`, pasal && `Pasal ${pasal}`, tabel && `Tabel ${tabel}`, `hal ${hal}`]
    .filter(Boolean).join(', ');
}
