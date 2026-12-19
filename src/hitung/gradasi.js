// M2 Gradasi: % lolos per ayakan terhadap amplop tabel (batas inklusif).
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

/**
 * @param {{amplop:{ayakanMm:number,min:number,maks:number}[], lolos:{ayakanMm:number,persen:number}[], dasar?:object[], judul?:string}} p
 */
export function cekGradasi({ amplop, lolos, dasar = [], judul = 'Gradasi' }) {
  const peringatan = [];
  let adaTidak = false; let adaKosong = false;
  const rincian = amplop.map((a) => {
    const l = lolos.find((x) => Math.abs(x.ayakanMm - a.ayakanMm) < 1e-6);
    if (!l || l.persen == null) {
      adaKosong = true;
      return { ayakan: a.ayakanMm, min: a.min, maks: a.maks, persen: null, status: '⚠ belum diisi' };
    }
    const ok = l.persen >= a.min - EPS && l.persen <= a.maks + EPS;
    if (!ok) adaTidak = true;
    return { ayakan: a.ayakanMm, min: a.min, maks: a.maks, persen: l.persen, status: ok ? '✔' : '✘' };
  });
  if (adaKosong) peringatan.push('Ada ayakan yang belum diisi.');
  const diluar = lolos.filter((l) => !amplop.some((a) => Math.abs(a.ayakanMm - l.ayakanMm) < 1e-6));
  if (diluar.length) peringatan.push(`Ayakan tanpa ketentuan di tabel (tidak dinilai): ${diluar.map((d) => `${f(d.ayakanMm, 3)} mm`).join(', ')}.`);
  const status = adaTidak ? 'tidak' : adaKosong ? 'perluCek' : 'memenuhi';
  return buatHasil({
    judul, status, dasar, peringatan, rincian,
    langkah: rincian.map((r) => `${f(r.ayakan, 3)} mm: ${r.persen == null ? '–' : f(r.persen)}% terhadap ${f(r.min, 0)}–${f(r.maks, 0)}% ${r.status}`),
    tabel: { kolom: [
      { kunci: 'ayakan', label: 'Ayakan', satuan: 'mm', desimal: 3 }, { kunci: 'min', label: 'Min', satuan: '%', desimal: 0 },
      { kunci: 'maks', label: 'Maks', satuan: '%', desimal: 0 }, { kunci: 'persen', label: 'Lolos', satuan: '%', desimal: 2 },
      { kunci: 'status', label: 'Status' },
    ], baris: rincian },
  });
}
