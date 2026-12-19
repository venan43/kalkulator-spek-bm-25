// Mengubah sel tabel ("79 - 85", "90-100", "100", "", "-") menjadi {min, maks} atau null (tidak ada ketentuan).
export function selRentang(sel) {
  const s = String(sel).trim();
  if (s === '' || s === '-') return null;
  const m = s.match(/^(\d+(?:,\d+)?)\s*[-–]\s*(\d+(?:,\d+)?)$/);
  const n = (t) => Number(t.replace(',', '.'));
  if (m) return { min: n(m[1]), maks: n(m[2]) };
  if (/^\d+(?:,\d+)?$/.test(s)) return { min: n(s), maks: n(s) };
  throw new RangeError(`Sel tabel tidak terbaca: "${sel}"`);
}

/** Ambil kolom ke-i (1-based setelah kolom ayakan) dari baris transkripsi [mm, sel1, sel2, ...]. */
export function kolomAmplop(baris, i) {
  return baris.map((b) => ({ ayakanMm: b[0], r: selRentang(b[i]) }))
    .filter((x) => x.r)
    .map((x) => ({ ayakanMm: x.ayakanMm, min: x.r.min, maks: x.r.maks }));
}
