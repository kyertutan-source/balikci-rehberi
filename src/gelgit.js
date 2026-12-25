// Gelgit saati: Antalya kıyısında istasyon ölçümünden, Ege ve diğer Akdeniz kıyılarında EOT20 modelinden.
// Marmara ve Karadeniz'de yalnız yayımlanmış fark gösterilir.
// Türkiye'de gelgit küçüktür; av puanına katılmaz ve su seviyesini tek başına belirliyormuş gibi gösterilmez.
import { createTidePredictor } from "@neaps/tide-predictor";

const hesap = new Map();
const km = (a, b) => Math.hypot((a.lat - b.lat) * 110.95, (a.lon - b.lon) * 111.32 * Math.cos((a.lat * Math.PI) / 180));

function ongoru(ist) {
  if (!hesap.has(ist.ad)) hesap.set(ist.ad, createTidePredictor(ist.sabit.map(([name, amplitude, phase]) => ({ name, amplitude, phase }))));
  return hesap.get(ist.ad);
}

// Bir günün (YYYY-AA-GG, Türkiye saati) yüksek ve alçak suları, sonunda ertesi günün ilki; cm, istasyonun ortalama su seviyesine göre
export function gunluk(ist, gun) {
  const start = new Date(gun + "T00:00:00+03:00"), end = new Date(start.getTime() + 864e5);
  const L = ongoru(ist).getExtremesPrediction({ start, end: new Date(end.getTime() + 864e5) })
    .filter((x) => x.time >= start)
    .map((x) => ({ t: x.time, cm: x.level, yuksek: !!x.high, ertesi: x.time >= end }));
  return L.slice(0, L.findIndex((x) => x.ertesi) + 1);
}

// r: bölge (BR_REG). null: denizde değil. { tur: "saat", ist, uclar, fark, uzak } ya da { tur: "aralik", yer, uzak }
export function bilgi(r, gun, V = window.BR_GELGIT_VERI, M = window.BR_GELGIT_MODEL) {
  if (!r.su.includes("deniz")) return null;
  const olcum = V.istasyon.find((i) => i.il === r.il);
  const ist = olcum || (M[r.id] && { ad: r.id, model: true, kaynak: V.model, ...M[r.id] });
  if (ist) {
    const uclar = gunluk(ist, gun);
    // Art arda gelen yüksek ve alçak su arasındaki en büyük fark
    return { tur: "saat", ist, uclar, fark: Math.max(...uclar.slice(1).map((u, i) => Math.abs(u.cm - uclar[i].cm))), uzak: ist.model ? ist.km : km(r, ist) };
  }
  const [yer] = V.aralik.filter((a) => a.dz.some((d) => r.dz.includes(d))).sort((a, b) => km(r, a) - km(r, b));
  return yer ? { tur: "aralik", yer, uzak: km(r, yer) } : null;
}

// Hava basıncının su seviyesine kaba etkisi (cm): 1 hPa düşüş yaklaşık 1 cm yükseltir (ters barometre).
// Yalnız açık denize geniş bağlanan Ege ve Akdeniz'de; Marmara ve Karadeniz'de Boğazlar yüzünden bu kural tutmaz.
export function basinc(r, hPa) {
  return hPa && r.dz.some((d) => d === "Ege" || d === "Akdeniz") && !r.dz.includes("Marmara") ? Math.round(1013 - hPa) : null;
}
