// Seksi 6.3: K5 tonase bersih campuran beraspal (+ fungsi core yang dipakai pemeriksaan tebal).
import {
  JENIS_CAMPURAN, TOLERANSI_TEBAL_MM, TEBAL_AKTUAL_SEGMEN, SELISIH_TIMBANGAN_PERSEN, TONASE_BERSIH,
  BERAT_ASPAL, TEBAL_DIBAYAR_MAKS_RANCANGAN, KOREKSI_BENTUK, LOKASI_TIDAK_DIBAYAR,
} from '../aturan/seksi-6-3.js';
import { buatHasil, EPS } from './hasil.js';
import { formatAngka as f } from './angka.js';

function cekJenis(jenis) {
  if (!(jenis in JENIS_CAMPURAN)) throw new RangeError(`Jenis campuran tidak dikenal: ${jenis}`);
}

/** Batas tolak core (cm) = rancangan + toleransi (negatif). */
export function batasCoreCm(jenis, tebalRancanganCm) {
  cekJenis(jenis);
  return tebalRancanganCm + TOLERANSI_TEBAL_MM[jenis].nilai / 10;
}

/** Core memenuhi toleransi 6.3.1.4).f) bila ≥ rancangan + toleransi. */
export function coreMemenuhi(jenis, tebalRancanganCm, coreCm) {
  return coreCm >= batasCoreCm(jenis, tebalRancanganCm) - EPS;
}

/**
 * @param {{jenis:string, koreksiBentuk?:boolean, kadarAspalEkstraksi:number, kelarutan:number,
 *   antiStrippingPersenAspal?:number, segmen:{panjang:number, lebarRata:number, tebalRancanganCm:number, coreCm:number[],
 *   kepadatanCore:number, luasTidakDiterima?:number, kadarAspalEkstraksi?:number|null, kelarutan?:number|null,
 *   beratTimbangan?:number|null}[]}} p
 */
export function tonaseBersih({ jenis, koreksiBentuk = false, kadarAspalEkstraksi, kelarutan, antiStrippingPersenAspal = 0, segmen }) {
  cekJenis(jenis);
  const langkah = [];
  const peringatan = [];
  let total = 0;
  let adaPerluCek = false;
  const rincian = segmen.map((s, i) => {
    const no = i + 1;
    if (!s.coreCm || s.coreCm.length === 0) throw new RangeError(`Segmen ${no}: isi tebal core`);
    const ka = s.kadarAspalEkstraksi ?? kadarAspalEkstraksi;
    const kl = s.kelarutan ?? kelarutan;
    if (!(kl > 0 && kl <= 100)) throw new RangeError(`Segmen ${no}: kelarutan harus 0–100 %`);
    const batas = batasCoreCm(jenis, s.tebalRancanganCm);
    const coreDipakai = s.coreCm.filter((c) => coreMemenuhi(jenis, s.tebalRancanganCm, c));
    const coreDitolak = s.coreCm.filter((c) => !coreMemenuhi(jenis, s.tebalRancanganCm, c));
    const pw = [];
    const luasBayar = Math.max(0, s.panjang * s.lebarRata - (s.luasTidakDiterima ?? 0));
    if (coreDipakai.length === 0) {
      adaPerluCek = true;
      pw.push(`Segmen ${no}: tidak ada core memenuhi toleransi (batas ${f(batas)} cm) – tetapkan perbaikan/luas tidak diterima.`);
      peringatan.push(...pw);
      langkah.push(`Segmen ${no}: semua core < ${f(batas)} cm → tonase 0`);
      return { no, coreDipakai, coreDitolak, tebalAktual: null, tebalDibayar: 0, luasBayar, beratCampuran: 0, beratAspal: 0, beratAS: 0, tonaseBersih: 0, peringatan: pw };
    }
    const tebalAktual = coreDipakai.reduce((a, b) => a + b, 0) / coreDipakai.length;
    const tebalDibayar = koreksiBentuk ? tebalAktual : Math.min(tebalAktual, s.tebalRancanganCm);
    if (coreDitolak.length && !(s.luasTidakDiterima > 0)) {
      // 6.3.8.1.b: lokasi dengan tebal kurang tidak dibayar – luasnya ditetapkan Pengawas
      adaPerluCek = true;
      pw.push(`Segmen ${no}: ${coreDitolak.length} core di bawah toleransi tetapi luas tidak diterima belum diisi – tetapkan luas lokasi yang tidak dibayar (6.3.8.1.b).`);
    }
    let beratCampuran = luasBayar * (tebalDibayar / 100) * s.kepadatanCore;
    if (koreksiBentuk) {
      // 6.3.8.1.c: dengan koreksi bentuk, berat diterima tidak boleh melampaui hasil penimbangan
      if (s.beratTimbangan == null) {
        adaPerluCek = true;
        pw.push(`Segmen ${no}: koreksi bentuk dipakai tanpa berat timbangan – berat yang diterima tidak boleh melampaui hasil penimbangan (6.3.8.1.c).`);
      } else if (beratCampuran > s.beratTimbangan + EPS) {
        langkah.push(`Segmen ${no}: berat menurut core ${f(beratCampuran, 4)} t > timbangan ${f(s.beratTimbangan, 4)} t → dibatasi ${f(s.beratTimbangan, 4)} t (6.3.8.1.c)`);
        beratCampuran = s.beratTimbangan;
      }
    }
    const beratAspal = beratCampuran * (ka / 100) / (kl / 100);
    const beratAS = beratAspal * antiStrippingPersenAspal / 100;
    const tonase = beratCampuran - beratAspal - beratAS;
    total += tonase;
    if (s.beratTimbangan != null && beratCampuran > 0) {
      const selisih = Math.abs(s.beratTimbangan - beratCampuran) / beratCampuran * 100;
      if (selisih > SELISIH_TIMBANGAN_PERSEN.nilai + EPS) {
        pw.push(`Segmen ${no}: berat timbangan ${f(s.beratTimbangan)} t berselisih ${f(selisih)}% (> 5%) dari berat menurut core – Pengawas harus menyelidiki sebelum menyetujui pembayaran.`);
      }
    }
    peringatan.push(...pw);
    langkah.push(
      `Segmen ${no}: batas core ${f(s.tebalRancanganCm)} ${f(TOLERANSI_TEBAL_MM[jenis].nilai / 10)} = ${f(batas)} cm; core dipakai [${coreDipakai.map((c) => f(c)).join('; ')}]`
        + (coreDitolak.length ? `, ditolak [${coreDitolak.map((c) => f(c)).join('; ')}]` : ''),
      `Segmen ${no}: tebal aktual ${f(tebalAktual, 3)} cm → dibayar ${f(tebalDibayar, 3)} cm${koreksiBentuk ? ' (koreksi bentuk)' : ' (≤ rancangan)'}`,
      `Segmen ${no}: luas ${f(s.panjang)} × ${f(s.lebarRata)}${s.luasTidakDiterima ? ` − ${f(s.luasTidakDiterima)}` : ''} = ${f(luasBayar)} m²; berat campuran ${f(luasBayar)} × ${f(tebalDibayar / 100, 4)} × ${f(s.kepadatanCore, 3)} = ${f(beratCampuran, 4)} t`,
      `Segmen ${no}: aspal ${f(beratCampuran, 4)} × ${f(ka)}% ÷ ${f(kl)}% = ${f(beratAspal, 4)} t; anti-stripping ${f(antiStrippingPersenAspal)}% × aspal = ${f(beratAS, 5)} t; tonase bersih = ${f(tonase, 4)} t`,
    );
    return { no, coreDipakai, coreDitolak, tebalAktual, tebalDibayar, luasBayar, beratCampuran, beratAspal, beratAS, tonaseBersih: tonase, peringatan: pw };
  });
  langkah.push(`Jumlah tonase bersih = ${f(total, 4)} t`);
  return buatHasil({
    judul: `Tonase bersih ${JENIS_CAMPURAN[jenis]}`, nilai: total, satuan: 't', desimal: 3,
    status: adaPerluCek ? 'perluCek' : 'info',
    dasar: [TONASE_BERSIH, BERAT_ASPAL, TEBAL_AKTUAL_SEGMEN, TOLERANSI_TEBAL_MM[jenis],
      koreksiBentuk ? KOREKSI_BENTUK : TEBAL_DIBAYAR_MAKS_RANCANGAN, LOKASI_TIDAK_DIBAYAR, SELISIH_TIMBANGAN_PERSEN],
    langkah, peringatan, rincian,
    tabel: { kolom: [
      { kunci: 'no', label: 'Seg.' },
      { kunci: 'tebalAktual', label: 'Tebal aktual', satuan: 'cm', desimal: 2 },
      { kunci: 'tebalDibayar', label: 'Tebal bayar', satuan: 'cm', desimal: 2 },
      { kunci: 'luasBayar', label: 'Luas', satuan: 'm²', desimal: 2 },
      { kunci: 'beratCampuran', label: 'Campuran', satuan: 't', desimal: 3 },
      { kunci: 'beratAspal', label: 'Aspal', satuan: 't', desimal: 3 },
      { kunci: 'tonaseBersih', label: 'Bersih', satuan: 't', desimal: 3 },
    ], baris: rincian },
  });
}
