// Avlakların haritadaki gösterimi. Harita motorundan bağımsızdır, test edilir.
// Kural: yalnız alanı bilinen avlak ucu olan iğneyle gösterilmez; durumu bilinmeyen kayıt "aday" sayılır.

// Hassasiyet sınıflarının yarıçapı (km)
export const HASSAS_KM = { nokta: 0.025, yakin: 0.25 };

export const kesin = (a) => a.durum === "kaynakli" || a.durum === "sahada";
export const yaricap = (a) => (kesin(a) && HASSAS_KM[a.hassas]) || a.km;

// Haritadaki işaretin biçimi: ucu olan iğne yalnız yeri yaklaşık 250 m içinde bilinen kaynaklı avlaklarda kullanılır
export const bicim = (a) => (!kesin(a) ? "aday" : HASSAS_KM[a.hassas] ? "igne" : "yuvarlak");

export function daire(lon, lat, km, n = 64) {
  const dy = km / 110.95, dx = km / (111.32 * Math.cos((lat * Math.PI) / 180)), P = [];
  for (let i = 0; i <= n; i++) {
    const t = ((i % n) / n) * 2 * Math.PI;
    P.push([lon + dx * Math.cos(t), lat + dy * Math.sin(t)]);
  }
  return P;
}

const oz = (a) => ({ id: a.id, ad: a.ad, simge: `${a.tip}-${bicim(a)}`, kesin: kesin(a) && a.hassas === "nokta" ? 1 : 0, kaynakli: kesin(a) ? 1 : 0, uc: bicim(a) === "igne" ? 1 : 0 });
const gorunur = (L) => L.filter((a) => a.durum !== "ret");
const F = (geometry, properties) => ({ type: "Feature", geometry, properties });

export const alanlar = (L) => ({
  type: "FeatureCollection",
  features: gorunur(L).filter((a) => !oz(a).kesin)
    .map((a) => F({ type: "Polygon", coordinates: [daire(a.lon, a.lat, yaricap(a))] }, oz(a))),
});
export const merkezler = (L) => ({
  type: "FeatureCollection",
  features: gorunur(L).map((a) => F({ type: "Point", coordinates: [a.lon, a.lat] }, oz(a))),
});
// Kullanıcının telefonuna kaydettiği avlaklar: yeri kendisi koyduğu için her zaman nokta olarak çizilir
export const kayitliAvlaklar = (L) => ({
  type: "FeatureCollection",
  features: L.map((a) => F({ type: "Point", coordinates: [a.lon, a.lat] }, { id: a.id, ad: a.ad })),
});
export const kapaliAlanlar = (K) => ({
  type: "FeatureCollection",
  features: K.map((k) => F({ type: "Polygon", coordinates: [[...k.sinir, k.sinir[0]]] }, { id: k.id, ad: k.ad })),
});
