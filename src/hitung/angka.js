// Angka gaya Indonesia: koma desimal, titik ribuan. STA "km+m".

/**
 * @param {string|number} teks
 * @returns {number|null} null bila kosong
 */
export function parseAngka(teks) {
  if (typeof teks === 'number') return Number.isFinite(teks) ? teks : null;
  if (teks == null) return null;
  let s = String(teks).trim().replace(/\s/g, '');
  if (s === '') return null;
  const gagal = () => { throw new RangeError(`Angka tidak terbaca: "${teks}"`); };
  if ((s.match(/,/g) || []).length > 1) gagal();
  if (s.includes(',')) {
    // koma = desimal, titik = ribuan; titik sesudah koma = format Inggris ("1,234.5") → tolak
    if (s.indexOf('.') > s.indexOf(',')) throw new RangeError(`Pemisah ambigu: "${teks}" – pakai koma untuk desimal, mis. 1234,5`);
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?[1-9]\d{0,2}\.\d{3}$/.test(s)) {
    // "2.315" bisa 2,315 (desimal gaya Inggris) atau 2315 (ribuan) → jangan menebak
    throw new RangeError(`Pemisah ambigu: "${teks}" – tulis ${s.replace('.', ',')} (desimal) atau ${s.replace('.', '')} (tanpa titik)`);
  } else if (/^-?[1-9]\d{0,2}(\.\d{3}){2,}$/.test(s)) {
    // "12.345.678": titik ribuan
    s = s.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) gagal();
  return Number(s);
}

/** STA "1+250,5" → 1250.5 m; "25" → 25. */
export function parseSta(teks) {
  if (typeof teks === 'number') return teks;
  const s = String(teks).trim();
  const m = s.match(/^(\d+)\s*\+\s*(.+)$/);
  try {
    if (m) return Number(m[1]) * 1000 + parseAngka(m[2]);
    const n = parseAngka(s);
    if (n == null) throw new RangeError('kosong');
    return n;
  } catch {
    throw new RangeError(`STA tidak terbaca: "${teks}"`);
  }
}

/** 1234.5 → "1.234,50" (id-ID). */
export function formatAngka(n, desimal = 2) {
  if (n == null || !Number.isFinite(n)) return '–';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: desimal, maximumFractionDigits: desimal,
  }).format(n);
}

/** 1250 → "1+250"; 1250.5 → "1+250,5". */
export function formatSta(m) {
  const km = Math.floor(m / 1000);
  const sisa = m - km * 1000;
  const bulat = Math.floor(sisa);
  const pecahan = Math.round((sisa - bulat) * 1000) / 1000;
  let t = String(bulat).padStart(3, '0');
  if (pecahan > 0) t += ',' + String(pecahan).split('.')[1];
  return `${km}+${t}`;
}
