// Renkli derinlik ve uydu karolarının ana ekran tarafı: hangi dosyadan hangi karonun alınacağını bulur, işçiye verir.
// Ayrıca avlak kartındaki deniz tabanı kesitini okur.
import { metre, KIYI_M } from "./derinlik-renk.js";

const GEN = 260, TAB = 256, PAY = 2;
const lonlat = (z, x, y) => [(x / 2 ** z) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI];
/** Antalya dışındaki uydu dosyaları; scripts/harita/uydu_kiyilar.py içindeki bolge() ile aynı olmalı */
export function bolge(z, x, y) {
  const [lon, lat] = lonlat(z, x + 0.5, y + 0.5);
  if (lat >= 39.9) return lon < 31.2 ? "marmara" : "karadeniz";
  return lon < 30.5 ? "ege" : "dogu";
}
export const BOLGELER = ["ege", "marmara", "karadeniz", "dogu"];

/** pm(ad): dosyanın PMTiles nesnesi */
export function karoKur(pm, isciAdres) {
  const isci = new Worker(isciAdres), bekleyen = new Map(); let no = 0;
  isci.onmessage = ({ data }) => { const b = bekleyen.get(data.no); bekleyen.delete(data.no); if (data.hata) b[1](new Error(data.hata)); else b[0](data.o); };
  isci.onerror = (e) => { for (const b of bekleyen.values()) b[1](new Error("karo işçisi: " + e.message)); bekleyen.clear(); };
  const sor = (m) => new Promise((ok, no_) => { bekleyen.set(++no, [ok, no_]); isci.postMessage({ ...m, no }); });
  const al = async (dosya, z, x, y) => { const r = await pm(dosya).getZxy(z, x, y); return r && r.data.byteLength ? { ad: `${dosya}/${z}/${x}/${y}`, z, x, y, veri: r.data } : null; };
  // Karonun kendisi yoksa onu kapsayan en yakın kaba karo
  async function derinKaro(z, x, y) {
    for (let q = Math.min(z, 10); q >= 3; q--) { const p = await al("derinlik-renk", q, x >> (z - q), y >> (z - q)); if (p) return p; }
    return null;
  }
  async function uyduKaro(z, x, y) {
    const L = [];
    for (let q = z; q >= 3 && L.length < 2; q--) {
      const a = x >> (z - q), b = y >> (z - q), p = (await al("uydu", q, a, b)) || (q > 7 && q < 13 ? await al("uydu-" + bolge(q, a, b), q, a, b).catch(() => null) : null);
      if (p) L.push(p); if (q <= 7) break;
    }
    // En altta her zaman bütün Türkiye görüntüsü
    if (z > 7 && L.length && L[L.length - 1].z > 7) { const p = await al("uydu", 7, x >> (z - 7), y >> (z - 7)); if (p) L.push(p); }
    return L.reverse();
  }
  const bos = () => createImageBitmap(new ImageData(1, 1));
  const coz = (u) => u.split("://")[1].split("/").map(Number);
  const ham = new Map();
  /** [derinlik m, kıyıya uzaklık m]; veri yoksa null */
  async function oku(lon, lat) {
    const n = 2 ** 10, X = ((lon + 180) / 360) * n, Y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n, k = `${X | 0}/${Y | 0}`;
    if (!ham.has(k)) { if (ham.size > 12) ham.clear(); ham.set(k, derinKaro(10, X | 0, Y | 0).then(async (p) => p && { p, o: await sor({ is: "ham", p }) })); }
    const h = await ham.get(k).catch((e) => { ham.delete(k); throw e; }); if (!h) return null;
    const c = 2 ** (10 - h.p.z), a = (X / c - h.p.x) * TAB + PAY - 0.5, b = (Y / c - h.p.y) * TAB + PAY - 0.5, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j;
    return [0, 1].map((t) => { const s = (t * GEN + j) * GEN + i, v = (h.o[s] * (1 - p) + h.o[s + 1] * p) * (1 - q) + (h.o[s + GEN] * (1 - p) + h.o[s + GEN + 1] * p) * q; return t ? (v / 255) * KIYI_M : metre(v); });
  }
  return {
    protokol: {
      derinrenk: async ({ url }) => { const [z, x, y] = coz(url), p = await derinKaro(z, x, y); return { data: p ? await sor({ is: "derinlik", z, x, y, n: 512, p }) : await bos() }; },
      uydu: async ({ url }) => { const [z, x, y] = coz(url), L = await uyduKaro(z, x, y); return { data: L.length ? await sor({ is: "uydu", z, x, y, n: 512, L }) : await bos() }; },
    },
    kesit: (lat, lon) => kesit(oku, lat, lon),
  };
}

export const KESIT_KM = 3;
const ADIM = 0.1, YONLER = 24;
/**
 * Verilen yerden açığa doğru deniz tabanı. Karaya hiç girmeden kıyıdan en çok uzaklaşan yön seçilir.
 * Dönen: { yon (derece), N: [{ km, m }] }; m, kıyıya 250 m'den yakın yerde null'dır. Uygun yön yoksa null.
 */
export async function kesit(oku, lat, lon) {
  let en = null;
  for (let t = 0; t < YONLER; t++) {
    const a = (t * 2 * Math.PI) / YONLER, N = []; let denizde = false, puan = 0;
    for (let i = 0; i <= Math.round(KESIT_KM / ADIM); i++) {
      const km = i * ADIM, d = await oku(lon + (km * Math.sin(a)) / (111.32 * Math.cos((lat * Math.PI) / 180)), lat + (km * Math.cos(a)) / 110.95);
      const u = d ? d[1] : 0;
      if (u > 40) denizde = true; else if (denizde || km > 1) { N.length = 0; break; }
      N.push({ km: Math.round(km * 10) / 10, m: u >= 250 ? d[0] : null }); puan += Math.min(u, 790);
    }
    if (N.length && N.filter((q) => q.m != null).length >= 12 && (!en || puan + N[N.length - 1].m * 2 > en.puan)) en = { yon: (t * 360) / YONLER, N, puan: puan + N[N.length - 1].m * 2 };
  }
  return en && { yon: en.yon, N: en.N };
}
