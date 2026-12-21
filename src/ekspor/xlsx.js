// Penulis .xlsx minimal tanpa dependensi: XML SpreadsheetML + zip "stored" (tanpa kompresi).
// Cukup untuk template isian: teks, angka, judul tebal, baris judul dibekukan, kolom berformat teks.

const enc = new TextEncoder();

/** 0 → A, 25 → Z, 26 → AA */
export function hurufKolom(i) {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Gaya: 0 biasa, 1 judul (tebal + latar abu), 2 teks (@), 3 tebal
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE7ECF3"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="4">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/>
<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function sel(ref, v, gaya) {
  const s = gaya ? ` s="${gaya}"` : '';
  if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"${s}><v>${v}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
}

function xmlLembar({ baris, judulTebal = false, beku = false, kolomTeks = [], lebarKolom = [], barisTebal = [] }, aktif) {
  const nKolom = Math.max(lebarKolom.length, ...baris.map((b) => b.length), 1);
  const cols = Array.from({ length: nKolom }, (_, i) => {
    const teks = kolomTeks.includes(i);
    if (!lebarKolom[i] && !teks) return '';
    return `<col min="${i + 1}" max="${i + 1}" width="${lebarKolom[i] ?? 14}" customWidth="1"${teks ? ' style="2"' : ''}/>`;
  }).join('');
  const pane = beku ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : '';
  const isi = baris.map((b, r) => {
    const sels = b.map((v, c) => {
      if (v == null || v === '') return '';
      const gaya = r === 0 && judulTebal ? 1 : barisTebal.includes(r) ? 3 : kolomTeks.includes(c) && typeof v !== 'number' ? 2 : 0;
      return sel(`${hurufKolom(c)}${r + 1}`, v, gaya);
    }).join('');
    return `<row r="${r + 1}">${sels}</row>`;
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + `<sheetViews><sheetView workbookViewId="0"${aktif ? ' tabSelected="1"' : ''}>${pane}</sheetView></sheetViews>`
    + '<sheetFormatPr defaultRowHeight="15"/>'
    + (cols ? `<cols>${cols}</cols>` : '')
    + `<sheetData>${isi}</sheetData></worksheet>`;
}

// --- zip "stored" ---
const TABEL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = TABEL_CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(berkas) {
  const WAKTU = 0; // 00:00:00
  const TANGGAL = ((2026 - 1980) << 9) | (1 << 5) | 1; // 1 Jan 2026 (tetap, agar keluaran deterministik)
  const bagian = []; const pusat = []; let offset = 0;
  for (const { nama, data } of berkas) {
    const n = enc.encode(nama);
    const crc = crc32(data);
    const lokal = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, WAKTU, 2], [12, TANGGAL, 2],
      [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, n.length, 2], [28, 0, 2]]
      .forEach(([o, v, b]) => (b === 4 ? lokal.setUint32(o, v, true) : lokal.setUint16(o, v, true)));
    const cd = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, WAKTU, 2], [14, TANGGAL, 2],
      [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, n.length, 2], [30, 0, 2], [32, 0, 2],
      [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, offset, 4]]
      .forEach(([o, v, b]) => (b === 4 ? cd.setUint32(o, v, true) : cd.setUint16(o, v, true)));
    bagian.push(new Uint8Array(lokal.buffer), n, data);
    pusat.push(new Uint8Array(cd.buffer), n);
    offset += 30 + n.length + data.length;
  }
  const ukuranPusat = pusat.reduce((s, b) => s + b.length, 0);
  const akhir = new DataView(new ArrayBuffer(22));
  akhir.setUint32(0, 0x06054b50, true);
  akhir.setUint16(8, berkas.length, true);
  akhir.setUint16(10, berkas.length, true);
  akhir.setUint32(12, ukuranPusat, true);
  akhir.setUint32(16, offset, true);
  const semua = [...bagian, ...pusat, new Uint8Array(akhir.buffer)];
  const keluar = new Uint8Array(semua.reduce((s, b) => s + b.length, 0));
  let p = 0;
  for (const b of semua) { keluar.set(b, p); p += b.length; }
  return keluar;
}

/**
 * @param {{nama:string, baris:(string|number|null)[][], judulTebal?:boolean, beku?:boolean,
 *   kolomTeks?:number[], lebarKolom?:number[], barisTebal?:number[]}[]} lembar
 * @returns {Uint8Array} isi berkas .xlsx
 */
export function buatXlsx(lembar) {
  if (!lembar.length) throw new RangeError('Minimal satu lembar');
  const nama = lembar.map((l) => l.nama);
  if (nama.some((n) => !n || n.length > 31) || new Set(nama).size !== nama.length) {
    throw new RangeError('Nama lembar wajib, unik, dan maksimal 31 karakter');
  }
  const x = (s) => enc.encode(s);
  const hdr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const berkas = [
    { nama: '[Content_Types].xml', data: x(`${hdr}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
      + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      + lembar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
      + '</Types>') },
    { nama: '_rels/.rels', data: x(`${hdr}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
      + '</Relationships>') },
    { nama: 'xl/workbook.xml', data: x(`${hdr}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + '<bookViews><workbookView activeTab="0"/></bookViews><sheets>'
      + lembar.map((l, i) => `<sheet name="${esc(l.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')
      + '</sheets></workbook>') },
    { nama: 'xl/_rels/workbook.xml.rels', data: x(`${hdr}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + lembar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
      + `<Relationship Id="rId${lembar.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
      + '</Relationships>') },
    { nama: 'xl/styles.xml', data: x(STYLES) },
    ...lembar.map((l, i) => ({ nama: `xl/worksheets/sheet${i + 1}.xml`, data: x(xmlLembar(l, i === 0)) })),
  ];
  return zip(berkas);
}
