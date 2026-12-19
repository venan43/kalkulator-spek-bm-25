// M3 Sifat campuran beraspal: VIM, VMA, VFB dan toleransi komposisi (Seksi 6.3).
import { SIFAT_CAMPURAN, LABEL_SIFAT, RUMUS_VOLUMETRIK, TOLERANSI_KOMPOSISI, PITA_2_36_AMBIGU, LOKASI_TIDAK_DIBAYAR } from '../aturan/seksi-6-3.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

/** Pb dalam % terhadap berat campuran. */
export function volumetrik({ Gmb, Gmm, Gsb, Pb }) {
  if (!(Gmb > 0 && Gmm > 0 && Gsb > 0)) throw new RangeError('Gmb, Gmm, Gsb harus > 0');
  if (!(Pb >= 0 && Pb < 100)) throw new RangeError('Pb harus 0–100 %');
  const VIM = 100 * (Gmm - Gmb) / Gmm;
  const VMA = 100 - Gmb * (100 - Pb) / Gsb;
  const VFB = 100 * (VMA - VIM) / VMA;
  return { VIM, VMA, VFB };
}

const dalam = ({ min, maks }, x) => (min == null || x >= min - EPS) && (maks == null || x <= maks + EPS);
const teksR = ({ min, maks }) => (maks == null ? `≥ ${f(min, 1)}` : min == null ? `≤ ${f(maks, 1)}` : `${f(min, 1)}–${f(maks, 1)}`);

/** @param {{jenis:string, VIM:number, VMA:number, VFB:number, langkahAwal?:string[]}} p */
export function cekSifatCampuran({ jenis, VIM, VMA, VFB, langkahAwal = [] }) {
  const s = SIFAT_CAMPURAN[jenis];
  if (!s) throw new RangeError(`Jenis tidak dikenal: ${jenis}`);
  const nilai = { VIM, VMA, VFB };
  const rincian = []; const dasar = [RUMUS_VOLUMETRIK]; let gagal = false;
  for (const sifat of ['VIM', 'VMA', 'VFB']) {
    const a = s[sifat];
    if (!a) continue;
    dasar.push(a);
    const ok = dalam(a.nilai, nilai[sifat]);
    if (!ok) gagal = true;
    rincian.push({ sifat, nilai: nilai[sifat], syarat: teksR(a.nilai) + ' %', status: ok ? '✔' : '✘' });
  }
  return buatHasil({
    judul: `Sifat campuran – ${LABEL_SIFAT[jenis]}`, status: gagal ? 'tidak' : 'perluCek', dasar, rincian,
    langkah: [...langkahAwal, ...rincian.map((r) => `${r.sifat} ${f(r.nilai)}% terhadap ${r.syarat} ${r.status}`)],
    tabel: { kolom: [{ kunci: 'sifat', label: 'Sifat' }, { kunci: 'nilai', label: 'Nilai', satuan: '%', desimal: 2 },
      { kunci: 'syarat', label: 'Syarat' }, { kunci: 'status', label: 'Status' }], baris: rincian },
  });
}

function pitaAgregat(mm) {
  return TOLERANSI_KOMPOSISI.agregat.nilai.find((b) => mm >= b.dariMm - 1e-9 && mm < b.sampaiMm - 1e-9)
    ?? (mm >= 2.36 ? TOLERANSI_KOMPOSISI.agregat.nilai[0] : null);
}

/**
 * @param {{jmf:{ayakanMm:number,persen:number}[], uji:{ayakanMm:number,persen:number}[], kadarAspalJmf?:number|null, kadarAspalUji?:number|null}} p
 */
export function cekToleransiKomposisi({ jmf, uji, kadarAspalJmf = null, kadarAspalUji = null }) {
  const rincian = []; let gagal = false; let ragu = false; const peringatan = []; const dasarTambah = [];
  for (const j of jmf) {
    const u = uji.find((x) => Math.abs(x.ayakanMm - j.ayakanMm) < 1e-6);
    const pita = pitaAgregat(j.ayakanMm);
    if (!u || !pita) { peringatan.push(`Ayakan ${f(j.ayakanMm, 3)} mm tidak dinilai (${!u ? 'hasil uji kosong' : 'di luar pita tabel'}).`); continue; }
    const selisih = u.persen - j.persen;
    const a = PITA_2_36_AMBIGU.nilai;
    if (Math.abs(j.ayakanMm - a.ayakanMm) < 1e-6) {
      const d = Math.abs(selisih);
      const st = d <= a.ketat + EPS ? '✔' : d > a.longgar + EPS ? '✘' : '⚠';
      if (st === '✘') gagal = true;
      if (st === '⚠') { ragu = true; peringatan.push(`Ayakan 2,36 mm: selisih ${f(d)} di antara ±3 dan ±5 – pita Tabel 6.3.3.2 ambigu, ⚠ perlu dicek ke dokumen asli.`); }
      dasarTambah.push(PITA_2_36_AMBIGU);
      rincian.push({ butir: '2,360 mm', jmf: j.persen, uji: u.persen, selisih, batas: '± 3 / ± 5 (?)', status: st });
      continue;
    }
    const ok = Math.abs(selisih) <= pita.toleransi + EPS;
    if (!ok) gagal = true;
    rincian.push({ butir: `${f(j.ayakanMm, 3)} mm`, jmf: j.persen, uji: u.persen, selisih, batas: `± ${f(pita.toleransi, 0)}`, status: ok ? '✔' : '✘' });
  }
  if (kadarAspalJmf != null && kadarAspalUji != null) {
    const t = TOLERANSI_KOMPOSISI.kadarAspal.nilai;
    const selisih = kadarAspalUji - kadarAspalJmf;
    const ok = Math.abs(selisih) <= t + EPS;
    if (!ok) { gagal = true; peringatan.push('Kadar aspal di luar toleransi Tabel 6.3.3.2: lokasi tidak diterima untuk pembayaran (6.3.8.1.b).'); }
    if (ok) ragu = true;
    rincian.push({ butir: 'Kadar aspal', jmf: kadarAspalJmf, uji: kadarAspalUji, selisih, batas: `± ${f(t, 1)}`, status: ok ? '⚠' : '✘' });
  }
  return buatHasil({
    judul: 'Toleransi komposisi campuran terhadap JMF', status: gagal ? 'tidak' : ragu || !rincian.length ? 'perluCek' : 'memenuhi',
    dasar: [TOLERANSI_KOMPOSISI.agregat, TOLERANSI_KOMPOSISI.kadarAspal, ...new Set(dasarTambah), LOKASI_TIDAK_DIBAYAR], rincian, peringatan,
    langkah: rincian.map((r) => `${r.butir}: uji ${f(r.uji)} − JMF ${f(r.jmf)} = ${f(r.selisih)} (batas ${r.batas}) ${r.status}`),
    tabel: { kolom: [{ kunci: 'butir', label: 'Butir' }, { kunci: 'jmf', label: 'JMF', satuan: '%', desimal: 2 },
      { kunci: 'uji', label: 'Uji', satuan: '%', desimal: 2 }, { kunci: 'selisih', label: 'Selisih', desimal: 2 },
      { kunci: 'batas', label: 'Batas' }, { kunci: 'status', label: 'Status' }], baris: rincian },
  });
}
