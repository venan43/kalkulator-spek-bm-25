// Seksi 7.1: K6 volume beton, potongan harga mutu; M6 penerimaan kuat tekan.
import {
  CARA_UKUR_BETON, PENGURANG_DIABAIKAN_MM, POTONGAN_MUTU, KRITERIA_RATA_3, KRITERIA_KONSTANTA_SD, KRITERIA_BETON_INTI, KRITERIA_INTI,
} from '../aturan/seksi-7-1.js';
import { buatHasil, gabungStatus, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

/** @param {{elemen:{nama:string, volumeGambar:number, pengurang?:{nama:string, volume:number, diameterSetaraMm:number}[]}[]}} p */
export function volumeBeton({ elemen }) {
  const langkah = [];
  let total = 0;
  const rincian = elemen.map((e, i) => {
    if (!(e.volumeGambar >= 0)) throw new RangeError(`Volume Gambar tidak sah di baris ${i + 1}`);
    let v = e.volumeGambar;
    for (const p of e.pengurang ?? []) {
      if (p.diameterSetaraMm < PENGURANG_DIABAIKAN_MM.nilai - EPS) {
        langkah.push(`${e.nama}: ${p.nama} Ø${f(p.diameterSetaraMm, 0)} mm < 200 mm → tidak dikurangkan`);
      } else {
        v -= p.volume;
        langkah.push(`${e.nama}: ${p.nama} Ø${f(p.diameterSetaraMm, 0)} mm ≥ 200 mm → dikurangi ${f(p.volume, 3)} m³`);
      }
    }
    total += v;
    langkah.push(`${e.nama}: ${f(e.volumeGambar, 3)} m³ Gambar → ${f(v, 3)} m³`);
    return { nama: e.nama, volumeGambar: e.volumeGambar, volume: v };
  });
  langkah.push(`Jumlah = ${f(total, 3)} m³`);
  return buatHasil({ judul: 'Volume beton', nilai: total, satuan: 'm³', status: 'info', desimal: 3,
    dasar: [CARA_UKUR_BETON, PENGURANG_DIABAIKAN_MM], langkah, rincian,
    tabel: { kolom: [{ kunci: 'nama', label: 'Elemen' }, { kunci: 'volumeGambar', label: 'Gambar', satuan: 'm³', desimal: 3 },
      { kunci: 'volume', label: 'Diukur', satuan: 'm³', desimal: 3 }], baris: rincian } });
}

/** @param {{fcAktual:number, fcSyarat:number}} p MPa */
export function potonganMutu({ fcAktual, fcSyarat }) {
  if (!(fcSyarat > 0)) throw new RangeError("fc' disyaratkan harus > 0");
  const { potongPerPersen, batasPersenFc } = POTONGAN_MUTU.nilai;
  const persenFc = fcAktual / fcSyarat * 100;
  const persenKurang = Math.max(0, 100 - persenFc);
  const ditolak = persenFc < batasPersenFc - EPS;
  const persenPotong = ditolak ? null : persenKurang * potongPerPersen;
  const faktor = ditolak ? null : 1 - persenPotong / 100;
  const langkah = [`fc aktual ${f(fcAktual)} MPa = ${f(persenFc)}% fc' (${f(fcSyarat)} MPa); kekurangan ${f(persenKurang)}%`];
  if (ditolak) langkah.push(`${f(persenFc)}% < ${batasPersenFc}% fc' → tidak ada mutu beton yang diterima di bawah 85% fc'`);
  else langkah.push(`Potongan harga = ${f(persenKurang)}% × ${f(potongPerPersen, 1)} = ${f(persenPotong)}% → faktor ${f(faktor, 3)}`);
  return buatHasil({
    judul: 'Mutu beton untuk pembayaran', nilai: faktor, desimal: 3,
    status: ditolak ? 'tidak' : persenKurang > EPS ? 'tidak' : 'memenuhi',
    dasar: [POTONGAN_MUTU], langkah,
    rincian: { persenFc, persenKurang, persenPotong, faktor, ditolak },
    peringatan: ditolak ? ['Di bawah 85% fc\': tidak diterima untuk pembayaran; elemen harus dievaluasi.'] : [],
    ringkasan: [{ label: 'Potongan harga satuan', nilai: persenPotong, satuan: '%', desimal: 2 }],
  });
}

/** @param {{fcSyarat:number, hasil:number[]}} p hasil uji per set (MPa), urut waktu */
export function penerimaanKuatTekan({ fcSyarat, hasil }) {
  const dasar = [KRITERIA_RATA_3, KRITERIA_KONSTANTA_SD, KRITERIA_BETON_INTI];
  const judul = 'Penerimaan kuat tekan beton';
  if (hasil.length < 3) {
    return buatHasil({ judul, status: 'perluCek', dasar, peringatan: ['Perlu minimal 3 set hasil uji berturut-turut.'] });
  }
  const rincian = [];
  for (let i = 2; i < hasil.length; i++) {
    const rata = (hasil[i - 2] + hasil[i - 1] + hasil[i]) / 3;
    rincian.push({ set: `${i - 1}–${i + 1}`, rata, memenuhi: rata >= fcSyarat - EPS });
  }
  const semua = rincian.every((r) => r.memenuhi);
  const langkah = rincian.map((r) => `Set ${r.set}: rata-rata ${f(r.rata, 2)} MPa ${r.memenuhi ? '≥' : '<'} fc' ${f(fcSyarat)} MPa`);
  langkah.push('Kriteria "fc rata-rata − konstanta × SD ≥ fc\'" belum dinilai (konstanta tidak tertulis di spek).');
  // Kegagalan kriteria pasti tidak bergantung pada item ambigu → ✘; bila lolos, keseluruhan tetap ⚠.
  const status = semua ? gabungStatus('memenuhi', 'perluCek') : 'tidak';
  return buatHasil({
    judul, status, dasar, langkah, rincian,
    nilai: Math.min(...rincian.map((r) => r.rata)), satuan: 'MPa (rata-rata 3 set terendah)',
    peringatan: semua ? [] : ['Ada rata-rata 3 set berturut-turut di bawah fc\' – elemen harus dievaluasi (7.1.7.2.d).'],
    tabel: { kolom: [{ kunci: 'set', label: 'Set' }, { kunci: 'rata', label: 'Rata-rata', satuan: 'MPa', desimal: 2 },
      { kunci: 'status', label: 'Status' }], baris: rincian.map((r) => ({ ...r, status: r.memenuhi ? '✔' : '✘' })) },
  });
}

/** 7.1.6.4).i): setiap beton inti ≥ 0,75 fc' dan rata-rata ≥ 0,85 fc' (minimal 3 benda uji inti). */
export function cekBetonInti({ fcSyarat, inti }) {
  const k = KRITERIA_INTI.nilai;
  const judul = 'Benda uji inti (core) beton';
  const dasar = [KRITERIA_INTI, KRITERIA_BETON_INTI];
  if (inti.length < k.jumlahMin) {
    return buatHasil({ judul, status: 'perluCek', dasar, peringatan: [`Perlu minimal ${k.jumlahMin} benda uji inti (7.1.6.4.i).`] });
  }
  const bTiap = k.tiapMin * fcSyarat;
  const bRata = k.rataMin * fcSyarat;
  const rata = inti.reduce((x, y) => x + y, 0) / inti.length;
  const rincian = inti.map((v, i) => ({ core: i + 1, fc: v, status: v >= bTiap - EPS ? '✔' : '✘' }));
  const okTiap = rincian.every((r) => r.status === '✔');
  const okRata = rata >= bRata - EPS;
  return buatHasil({
    judul, nilai: rata, satuan: 'MPa (rata-rata)', status: okTiap && okRata ? 'memenuhi' : 'tidak', dasar, rincian,
    langkah: [`Batas tiap core: 0,75 × ${f(fcSyarat)} = ${f(bTiap)} MPa`, ...rincian.map((r) => `Core ${r.core}: ${f(r.fc)} MPa ${r.status}`),
      `Rata-rata ${f(rata)} MPa ${okRata ? '≥' : '<'} 0,85 × ${f(fcSyarat)} = ${f(bRata)} MPa`],
    peringatan: okTiap && okRata ? [] : ['Beton inti tidak memenuhi 7.1.6.4.i – bagian struktur belum dapat dianggap memenuhi syarat.'],
    tabel: { kolom: [{ kunci: 'core', label: 'Core' }, { kunci: 'fc', label: 'Kuat tekan', satuan: 'MPa', desimal: 2 }, { kunci: 'status', label: 'Status' }], baris: rincian },
  });
}
