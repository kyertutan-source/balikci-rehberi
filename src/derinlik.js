// Dokunulan yerin yaklaşık derinliği, uygulamanın içindeki EMODnet derinlik dosyasından okunur.
// Kural: kesin rakam verilmez, aralık verilir; kıyıya çok yakın yerde ve verisi olmayan yerde "bilinmiyor" denir.
import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";

export const ANTALYA = [29.25, 35.95, 32.65, 37.0];
const KIYI_KM = 0.25; // veri karesi yaklaşık 115 m; iki kareden yakın kıyıda okunan değer karayla karışmış olabilir

export const karo = (lon, lat, z) => { const n = 2 ** z; return [((lon + 180) / 360) * n, ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n]; };
// Çift-tek kuralı: iç halkalar (delikler) kendiliğinden dışarıda kalır
export function icinde(halkalar, x, y) {
  let ic = false;
  for (const h of halkalar) for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const a = h[i], b = h[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) ic = !ic;
  }
  return ic;
}
const nokta = (lon, lat, km, t) => [lon + (km * Math.cos(t)) / (111.32 * Math.cos((lat * Math.PI) / 180)), lat + (km * Math.sin(t)) / 110.95];

/** genel, antalya: PMTiles benzeri ({ getZxy }) kaynaklar */
export function derinlikOku(genel, antalya) {
  const bellek = new Map();
  async function parca(ad, p, z, x, y) {
    const k = `${ad}/${z}/${x}/${y}`;
    if (!bellek.has(k)) {
      const r = await p.getZxy(z, x, y), t = r ? new VectorTile(new PbfReader(new Uint8Array(r.data))) : null, al = (l) => {
        const L = t && t.layers[l], S = [];
        for (let i = 0; L && i < L.length; i++) { const f = L.feature(i); S.push({ o: f.properties, h: f.loadGeometry(), e: f.extent }); }
        return S;
      };
      if (bellek.size > 40) bellek.clear();
      bellek.set(k, { bant: al("bant"), olcum: al("olcum") });
    }
    return bellek.get(k);
  }
  async function bir(lon, lat) {
    const an = lon > ANTALYA[0] && lon < ANTALYA[2] && lat > ANTALYA[1] && lat < ANTALYA[3], z = an ? 11 : 9, [x, y] = karo(lon, lat, z), i = Math.floor(x), j = Math.floor(y);
    const p = await parca(an ? "a" : "g", an ? antalya : genel, z, i, j), ic = (f) => icinde(f.h, (x - i) * f.e, (y - j) * f.e);
    const b = p.bant.find(ic);
    return b ? { a: b.o.a, b: b.o.b, olcum: p.olcum.some(ic) } : null;
  }
  return {
    // null: veri yok (kara, göl, akarsu). { kiyi: true }: kıyıya çok yakın.
    async at(lat, lon) {
      const m = await bir(lon, lat); if (!m) return null;
      for (let t = 0; t < 8; t++) if (!(await bir(...nokta(lon, lat, KIYI_KM, (t * Math.PI) / 4)))) return { kiyi: true };
      return m;
    },
    async alan(lat, lon, km) {
      let a = Infinity, b = 0, olcum = true;
      for (const r of [0, 0.35, 0.7, 1]) for (let t = 0; t < (r ? 12 : 1); t++) {
        const d = await bir(...nokta(lon, lat, km * r, (t * Math.PI) / 6));
        if (d) { a = Math.min(a, d.a); b = Math.max(b, d.b); olcum = olcum && d.olcum; }
      }
      return b ? { a, b, olcum } : null;
    },
  };
}
export function derinlikSoz(d) {
  if (!d) return { deger: "Bilinmiyor", ek: "" };
  if (d.kiyi) return { deger: "Bilinmiyor", ek: "Kıyıya çok yakın; buradaki veri bu kadar ince değil." };
  const deger = d.a === 0 ? `Yaklaşık ${d.b} m'den sığ` : d.b >= 6000 ? `${d.a} m'den derin` : `Yaklaşık ${d.a}–${d.b} m`;
  return { deger, ek: d.olcum ? "Bu çevrede deniz ölçümü var. Yine de 115 m'lik karelerin ortalaması." : "Kaba tahmin. Burada ölçüm yok, gerçek derinlik çok farklı olabilir." };
}
