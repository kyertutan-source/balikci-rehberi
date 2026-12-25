// Avlak haritası: MapLibre GL JS ile, uygulamanın içindeki PMTiles dosyalarından çizilir. İnternet gerekmez.
import { Map as MLMap, Marker, Popup, AttributionControl, NavigationControl, addProtocol, setWorkerUrl } from "maplibre-gl";
import { PMTiles, Protocol } from "pmtiles";
import { ruzgarKur } from "./ruzgar.js";
import { derinlikOku, derinlikSoz } from "./derinlik.js";
import { karoKur, BOLGELER } from "./karo.js";
import { hex } from "./derinlik-renk.js";
import { SIMGE, pinCiz, pinVeri, kumeVeri } from "./simge.js";
import { alanlar, merkezler, kapaliAlanlar, kayitliAvlaklar, daire, yaricap, bicim } from "./harita-veri.js";

const R = {
  deniz: "#CBE4EC", kara: "#FBFAF4", kiyi: "#06263F", su: "#CBE4EC", akarsu: "#7DBBD0", kumsal: "#F0DFB4", falez: "#7A6A55",
  yapi: "#2C4E64", yolAna: "#B9B29F", yol: "#DAD5C6", metin: "#06263F", metin2: "#3B586B", metinSu: "#0E5E8C", hale: "#FFFFFF",
  aday: "#B25A00", kesin: "#0B4672", yasak: "#C4302B", ben: "#0E6FB0", kayitli: "#C2401C",
};
// Uydu fotoğrafının üstünde yazı ve işaretler açık renge döner
const F = { metin: "#FFFFFF", hale: "#05213D", aday: "#FFB454", kesin: "#8FDCFF", kayitli: "#FF9466", yasak: "#FF7A75" };
export { hex, yer, gecis } from "./derinlik-renk.js";
export { svg } from "./simge.js";
// Haritada çizgisi ve ölçekte yazısı olan derinlikler; scripts/harita/derinlik.py ile aynıdır
export const ESIK = [0, 20, 50, 100, 200, 500, 1000, 2000];
const VERISIZ = "#2B4C85"; // renkli derinlik açıkken verinin dışında kalan deniz: düz mavi
const SIG = hex(4); // renkli derinlikte kıyının dibinde kalan ton
const DENIZ_FOTO = "#081230", KARA_FOTO = "#6E6A52"; // uydu görüntüsünün olmadığı yerde görünen düz renkler
const YAZI = ["Archivo", "Roboto", "sans-serif"];
const TR = [[25.6, 35.75], [44.85, 42.2]];
const ANTALYA = [[29.25, 35.95], [32.65, 37.0]];
const AYRINTI_Z = 11;
const KAYNAK_RENK = ["case", ["==", ["get", "kaynakli"], 1], R.kesin, R.aday]; // kaynaklı alan mavi, aday alan turuncu
const HALKA_BITIS = 8; // buradan sonra halka simgesi yerine gerçek ölçekli alan çizilir
const bosFC = { type: "FeatureCollection", features: [] };

// Capacitor'ın yerel sunucusu aralıklı (Range) istekte istenen parçayı değil dosyanın devamını döndürür.
// Dosyalar küçük olduğu için tamamı belleğe alınır ve parçalar oradan kesilir.
class BellekKaynak {
  constructor(ad, veri) { this.ad = ad; this.veri = veri; }
  getKey() { return this.ad; }
  async getBytes(bas, uzunluk) { return { data: this.veri.slice(bas, bas + uzunluk) }; }
}
async function indir(ad) {
  const r = await fetch(`harita/${ad}.pmtiles`);
  if (!r.ok) throw new Error(`${ad}: ${r.status}`);
  return r.arrayBuffer();
}
const dosya = async (ad) => new PMTiles(new BellekKaynak(ad, await indir(ad)));
// Uydu ve derinlik dosyaları ancak o görünüm ilk kez açılınca belleğe alınır
class TembelKaynak {
  constructor(ad) { this.ad = ad; }
  getKey() { return this.ad; }
  async getBytes(bas, uzunluk) {
    this.veri ||= indir(this.ad).catch((e) => { this.veri = null; throw e; });
    return { data: (await this.veri).slice(bas, bas + uzunluk) };
  }
}

function resim(n, ciz) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"); ciz(x, n);
  return x.getImageData(0, 0, n, n);
}
const tarama = () => resim(32, (x, n) => {
  x.strokeStyle = R.yasak; x.lineWidth = 5; x.beginPath();
  for (const k of [-n, 0, n]) { x.moveTo(k - 4, n + 4); x.lineTo(k + n + 4, -4); }
  x.stroke();
});

const yazi = (id, source, katman, filter, minzoom, boy, renk, ek = {}, boya = {}) => ({
  id, type: "symbol", source, ...(katman ? { "source-layer": katman } : {}), ...(filter ? { filter } : {}), minzoom,
  layout: { "text-field": ["get", "ad"], "text-font": YAZI, "text-size": boy, "text-max-width": 8, "text-padding": 4, ...ek },
  paint: { "text-color": renk, "text-halo-color": R.hale, "text-halo-width": 1.4, ...boya },
});
const tur = (...t) => ["in", ["get", "tur"], ["literal", t]];
const zum = (...d) => ["interpolate", ["exponential", 1.5], ["zoom"], ...d];

const AN_KUTU = [29.25, 35.95, 32.65, 37.0];
const DER_ATIF = "EMODnet 2024, CC BY 4.0";

const PIN_SUZ = ["!", ["has", "point_count"]];
const RENK_BOYA = { "raster-opacity": 0, "raster-opacity-transition": { duration: 900 }, "raster-fade-duration": 250 };

function stil() {
  const es = (id, source, filter, ek) => ({ id, type: "line", source, "source-layer": "es", ...(filter ? { filter } : {}), ...ek, layout: { visibility: "none", "line-join": "round" }, paint: { "line-color": "#0E5E8C", "line-opacity": 0.55, "line-width": 1 } });
  const esAd = (id, source, filter, ek) => ({ ...yazi(id, source, "es", filter, 8, 12, R.metinSu, { visibility: "none", "symbol-placement": "line", "text-field": ["concat", ["get", "m"], " m"], "symbol-spacing": 220 }), ...ek });
  const an = { source: "antalya", minzoom: AYRINTI_Z - 1 };
  const cizgi = (id, src, katman, renk, en, ek = {}) => ({ id, type: "line", source: src, "source-layer": katman, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": renk, "line-width": en }, ...ek });
  return {
    version: 8,
    sources: {
      turkiye: { type: "vector", url: "pmtiles://turkiye" },
      antalya: { type: "vector", url: "pmtiles://antalya" },
      derinlik: { type: "vector", tiles: ["pmtiles://derinlik/{z}/{x}/{y}"], minzoom: 3, maxzoom: 9, bounds: [23.3, 33.8, 42.95, 43.1], attribution: DER_ATIF },
      "derinlik-antalya": { type: "vector", tiles: ["pmtiles://derinlik-antalya/{z}/{x}/{y}"], minzoom: 9, maxzoom: 11, bounds: AN_KUTU, attribution: DER_ATIF },
      // İkisini de src/karo-isci.js hazırlar: eksik ayrıntı kabasından büyütülür
      uydu: { type: "raster", tiles: ["uydu://{z}/{x}/{y}"], tileSize: 512, minzoom: 3, maxzoom: 13, bounds: [25.6, 35.75, 44.85, 42.2], attribution: "Contains modified Copernicus Sentinel data 2026" },
      derinrenk: { type: "raster", tiles: ["derinrenk://{z}/{x}/{y}"], tileSize: 512, minzoom: 3, maxzoom: 12, bounds: [23.3, 33.8, 42.95, 43.1], attribution: DER_ATIF },
      kapali: { type: "geojson", data: bosFC }, alan: { type: "geojson", data: bosFC },
      merkez: { type: "geojson", data: bosFC, cluster: true, clusterRadius: 38, clusterMaxZoom: 8, clusterProperties: { kay: ["+", ["get", "kaynakli"]] } },
      ilce: { type: "geojson", data: bosFC }, ben: { type: "geojson", data: bosFC },
      kayitli: { type: "geojson", data: bosFC },
    },
    layers: [
      { id: "zemin", type: "background", paint: { "background-color": R.deniz } },
      { id: "d-renk", type: "raster", source: "derinrenk", paint: RENK_BOYA },
      { id: "tr-kara", type: "fill", source: "turkiye", "source-layer": "kara", paint: { "fill-color": R.kara } },
      { id: "tr-su", type: "fill", source: "turkiye", "source-layer": "su", paint: { "fill-color": R.su } },
      cizgi("tr-akarsu", "turkiye", "akarsu", R.akarsu, zum(8, 0.5, 12, 1.6)),
      cizgi("tr-kiyi", "turkiye", "kiyi", R.kiyi, zum(4, 0.5, 10, 1.2)),
      // Antalya ayrıntısı: önce kendi denizi, kaba kıyının üstünü örter
      { id: "an-deniz", type: "fill", ...an, "source-layer": "deniz", paint: { "fill-color": R.deniz, "fill-antialias": false } },
      { id: "d-renk-an", type: "raster", source: "derinrenk", minzoom: AYRINTI_Z - 1, paint: RENK_BOYA },
      { id: "an-kara", type: "fill", ...an, "source-layer": "kara", paint: { "fill-color": R.kara, "fill-antialias": false } },
      { id: "an-kumsal", type: "fill", ...an, "source-layer": "kumsal", paint: { "fill-color": R.kumsal } },
      { id: "an-su", type: "fill", ...an, "source-layer": "su", paint: { "fill-color": R.su } },
      cizgi("an-akarsu", "antalya", "akarsu", R.akarsu, zum(10, 0.8, 16, 4), { minzoom: 10 }),
      cizgi("an-kiyi", "antalya", "kiyi", R.kiyi, zum(10, 1.2, 16, 2), { minzoom: 10 }),
      { id: "uydu", type: "raster", source: "uydu", layout: { visibility: "none" }, paint: { "raster-fade-duration": 200 } },
      { id: "d-renk-foto", type: "raster", source: "derinrenk", layout: { visibility: "none" }, paint: RENK_BOYA },
      es("d-es", "derinlik", ["!=", ["get", "an"], 1], { minzoom: 5.5 }), es("d-es-ic", "derinlik", ["==", ["get", "an"], 1], { minzoom: 5.5, maxzoom: 10 }), es("d-es-an", "derinlik-antalya", null, { minzoom: 10, maxzoom: 13 }),
      cizgi("an-sokak", "antalya", "yol", R.yol, zum(13, 0.6, 16, 3), { minzoom: 13, filter: tur("sokak") }),
      cizgi("an-patika", "antalya", "yol", R.yolAna, zum(14, 0.7, 16, 1.6), { minzoom: 14, filter: tur("patika"), paint: { "line-color": R.yolAna, "line-width": 1, "line-dasharray": [2, 2] } }),
      cizgi("an-orta", "antalya", "yol", R.yol, zum(11, 0.6, 16, 5), { minzoom: 11, filter: tur("orta") }),
      cizgi("an-ana", "antalya", "yol", R.yolAna, zum(10, 0.8, 16, 7), { minzoom: 10, filter: tur("ana") }),
      cizgi("an-falez", "antalya", "falez", R.falez, zum(12, 1, 16, 3), { minzoom: 12 }),
      { id: "an-yapi", type: "fill", ...an, "source-layer": "yapi", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": R.yapi } },
      cizgi("an-yapi-c", "antalya", "yapi", R.yapi, zum(12, 1, 16, 5), { minzoom: 12, filter: ["==", ["geometry-type"], "LineString"] }),
      { id: "alan", type: "fill", source: "alan", minzoom: HALKA_BITIS, paint: { "fill-color": KAYNAK_RENK, "fill-opacity": 0.13 } },
      { id: "alan-c", type: "line", source: "alan", minzoom: HALKA_BITIS, paint: { "line-color": KAYNAK_RENK, "line-width": 2, "line-dasharray": [3, 2] } },
      { id: "alan-sec", type: "line", source: "alan", minzoom: HALKA_BITIS, filter: ["==", ["get", "id"], ""], paint: { "line-color": R.metin, "line-width": 3 } },
      { id: "kapali", type: "fill", source: "kapali", paint: { "fill-pattern": "tarama", "fill-opacity": 0.6 } },
      { id: "kapali-c", type: "line", source: "kapali", paint: { "line-color": R.yasak, "line-width": 2 } },
      { id: "ilce", type: "circle", source: "ilce", filter: ["any", ["get", "secili"], [">=", ["zoom"], 6.4]], paint: { "circle-radius": ["case", ["get", "secili"], 6, 3.5], "circle-color": ["case", ["get", "secili"], R.ben, R.metin2], "circle-stroke-color": R.hale, "circle-stroke-width": 1.5 } },
      { id: "ben-a", type: "fill", source: "ben", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": R.ben, "fill-opacity": 0.18 } },
      { id: "ben", type: "circle", source: "ben", filter: ["==", ["geometry-type"], "Point"], paint: { "circle-radius": 7, "circle-color": R.ben, "circle-stroke-color": "#fff", "circle-stroke-width": 2.5 } },
      esAd("d-ad", "derinlik", ["!=", ["get", "an"], 1]), esAd("d-ad-ic", "derinlik", ["==", ["get", "an"], 1], { maxzoom: 10 }), esAd("d-ad-an", "derinlik-antalya", null, { minzoom: 10, maxzoom: 13 }),
      yazi("suad", "turkiye", "suad", null, 6, 13, R.metinSu),
      yazi("an-akarsuad", "antalya", "akarsu", null, 12, 13, R.metinSu, { "symbol-placement": "line" }),
      yazi("sehir", "turkiye", "yer", null, 5, ["case", ["==", ["get", "tur"], "city"], 15.5, 14], R.metin, { "symbol-sort-key": ["-", 0, ["coalesce", ["get", "nufus"], 0]] }),
      yazi("an-doga", "antalya", "doga", null, 11, 13.5, R.metinSu),
      yazi("an-yapiad", "antalya", "yapi", null, 14, 13.5, R.metin2),
      yazi("an-yer", "antalya", "yer", null, 12, 13.5, R.metin2),
      yazi("kapali-ad", "kapali", null, null, 9, 14.5, R.yasak, { "text-field": ["concat", "Yasak: ", ["get", "ad"]], "text-allow-overlap": true, "text-offset": [0, 1.8] }, { "text-color": "#8A1C17", "text-halo-width": 2.5 }),
      { id: "kume", type: "symbol", source: "merkez", filter: ["has", "point_count"], layout: { "icon-image": ["concat", "kume-", ["to-string", ["round", ["/", ["*", 10, ["get", "kay"]], ["get", "point_count"]]]]], "icon-allow-overlap": true, "text-field": ["to-string", ["get", "point_count"]], "text-font": YAZI, "text-size": 14.5, "text-allow-overlap": true }, paint: { "text-color": "#06263F" } },
      { id: "pin", type: "symbol", source: "merkez", filter: PIN_SUZ, layout: { "symbol-sort-key": ["-", 0, ["get", "kaynakli"]], "symbol-z-order": "viewport-y", "icon-image": ["get", "simge"], "icon-size": zum(5, 0.72, 9, 0.86, 12, 1), "icon-anchor": ["case", ["==", ["get", "uc"], 1], "bottom", "center"], "icon-allow-overlap": true, "text-field": ["step", ["zoom"], "", 9.2, ["get", "ad"]], "text-font": YAZI, "text-size": 14, "text-max-width": 9, "text-variable-anchor-offset": ["top", [0, 1.1], "bottom", [0, -2.4], "right", [-1.6, 0], "left", [1.6, 0]], "text-optional": true, "text-padding": 6 }, paint: { "text-color": R.metin, "text-halo-color": R.hale, "text-halo-width": 1.8 } },
      { id: "kayitli", type: "symbol", source: "kayitli", layout: { "icon-image": "kayitli", "icon-anchor": "bottom", "icon-size": zum(5, 0.72, 9, 0.86, 12, 1), "icon-allow-overlap": true, "icon-ignore-placement": true, "text-field": ["step", ["zoom"], "", 8, ["get", "ad"]], "text-font": YAZI, "text-size": 14, "text-variable-anchor-offset": ["top", [0, 0.4], "bottom", [0, -4]], "text-optional": true }, paint: { "text-color": "#7A2410", "text-halo-color": R.hale, "text-halo-width": 1.8 } },
    ],
  };
}

const DERIN_RENK = ["d-renk", "d-renk-an", "d-renk-foto"], DERIN_CIZGI = ["d-es", "d-es-ic", "d-es-an", "d-ad", "d-ad-ic", "d-ad-an"];
const YOLLAR = ["an-sokak", "an-patika", "an-orta", "an-ana"], ALTLIK = ["an-falez", "an-yapi", "an-yapi-c"], ADLAR = ["suad", "an-akarsuad", "sehir", "an-doga", "an-yapiad", "an-yer"];
const ISARET = ["pin", "kapali-ad", "kayitli", "d-ad", "d-ad-ic", "d-ad-an"];
const DOKUN = ["kayitli", "pin", "kume", "kapali", "kapali-ad", "alan", "ilce"];

/**
 * Haritayı kurar; açılamazsa hata fırlatır. s: { kutu, avlaklar, kayitli, kapali, ilceler, ilce, secili, avlakSec, kapaliSec, ilceSec, bosluk, kabaMi, hareket, mesgul, ruzgar }
 * ruzgar(durum): rüzgâr yazısını tazeler, bkz. ruzgar.js
 * mesgul(): yer seçerken true döner, dokunuşlar kart açmaz.
 * Dönen nesne: kayitlilar(L), noktaGoster(lat, lon), merkez() → {lat, lon, z}, avlakGoster(id), kapaliGoster(id), sec(id), ilceGoster(id), suz(L), gorunen(), kesit(lat, lon), ruzgarSaat(k), benim(lat, lon, m), git(yer),
 * gorunum("harita" | "uydu" | "hibrit"), derinlik(ac), derinlikAt(lat, lon), derinlikAlan(lat, lon, km), ruzgar(ac), ruzgarOynat(o)
 */
export async function kur(s) {
  const p = new Protocol();
  const [tr, an] = await Promise.all([dosya("turkiye"), dosya("antalya")]);
  p.add(tr); p.add(an);
  const T = new Map(["derinlik", "derinlik-antalya", "derinlik-renk", "uydu", ...BOLGELER.map((b) => "uydu-" + b)].map((ad) => [ad, new PMTiles(new TembelKaynak(ad))]));
  for (const ad of ["derinlik", "derinlik-antalya"]) p.add(T.get(ad));
  const dOku = derinlikOku(T.get("derinlik"), T.get("derinlik-antalya"));
  addProtocol("pmtiles", p.tile);
  const karo = karoKur((ad) => T.get(ad), new URL("karo-isci.js", document.baseURI).href);
  for (const ad in karo.protokol) addProtocol(ad, karo.protokol[ad]);
  // Harita yazıları tuvale çizilir; yazı tipi hazır değilse yedek yazı tipiyle kalırdı
  if (document.fonts) await Promise.all(["400", "600"].map((k) => document.fonts.load(`${k} 13px Archivo`, "Iığş"))).catch(() => {});
  setWorkerUrl(new URL("harita-isci.js", document.baseURI).href);
  const map = new MLMap({
    container: s.kutu, style: stil(), bounds: TR, fitBoundsOptions: { padding: 6 }, minZoom: 3, maxZoom: 16,
    maxBounds: [[10, 22], [60, 54]], attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
    locale: { "NavigationControl.ZoomIn": "Yakınlaş", "NavigationControl.ZoomOut": "Uzaklaş", "Map.Title": "Avlak haritası", "AttributionControl.ToggleAttribution": "Harita kaynakları" },
  });
  map.touchZoomRotate.disableRotation();
  // Telefonda iki parmak ya da çift dokunma yeter; düğmeler fareyle kullanımda görünür (www/harita-arayuz.css)
  map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
  // Kaynak yazısı açık başlar, 6 saniye sonra ya da harita kayınca "i" düğmesine küçülür
  map.addControl(new AttributionControl({ compact: true, customAttribution: "© OpenStreetMap, Overture" }), "bottom-left");
  for (const tip in SIMGE) for (const b of ["igne", "yuvarlak", "aday"]) map.addImage(`${tip}-${b}`, pinVeri(tip, b), { pixelRatio: 3 });
  for (let i = 0; i <= 10; i++) map.addImage("kume-" + i, kumeVeri(i), { pixelRatio: 3 });
  map.addImage("kayitli", pinVeri("", "ben"), { pixelRatio: 3 });
  map.addImage("tarama", tarama(), { pixelRatio: 2 });
  await new Promise((tamam, hata) => {
    const son = setTimeout(() => hata(new Error("Harita zamanında açılmadı")), 20000);
    map.once("load", () => { clearTimeout(son); tamam(); });
    map.on("error", (e) => console.warn("harita:", e && e.error && e.error.message));
  }).catch((e) => { map.remove(); throw e; });

  let kayitli = s.kayitli || [];
  setTimeout(() => { const a = map.getContainer().querySelector(".maplibregl-ctrl-attrib"); if (a) { a.classList.remove("maplibregl-compact-show"); a.removeAttribute("open"); } }, 6000);
  const kaynak = (id, d) => map.getSource(id).setData(d);
  const bul = (id) => s.avlaklar.find((a) => a.id === id);
  const ilceVeri = (secili) => kaynak("ilce", { type: "FeatureCollection", features: s.ilceler.map((r) => ({ type: "Feature", geometry: { type: "Point", coordinates: [r.lon, r.lat] }, properties: { id: r.id, secili: r.id === secili } })) });
  // Seçilen avlak: işareti büyür, düşerek yerine oturur, çevresinde halka yayılır
  let secili = null;
  function sec(id) {
    map.setFilter("alan-sec", ["==", ["get", "id"], id || ""]);
    if (secili && secili.id === id) return;
    if (secili) secili.m.remove(); secili = null;
    const ben = !bul(id) && (kayitli.find((q) => q.id === id)), a = ben || bul(id);
    map.setFilter("pin", a && !ben ? ["all", PIN_SUZ, ["!=", ["get", "id"], id]] : PIN_SUZ);
    map.setFilter("kayitli", ben ? ["!=", ["get", "id"], id] : null);
    if (!a) return;
    const e = document.createElement("div"), b = ben ? "ben" : bicim(a), uc = ben || b === "igne";
    e.className = `mlsec ${b}${uc ? " uc" : ""}`; e.setAttribute("aria-hidden", "true"); e.innerHTML = "<i></i><i></i><span></span>"; e.lastChild.append(pinCiz(ben ? "" : a.tip, b));
    secili = { id, m: new Marker({ element: e, anchor: uc ? "bottom" : "center" }).setLngLat([a.lon, a.lat]).addTo(map) };
  }
  const sigdir = (x0, y0, x1, y1, ek) => {
    const pay = Math.min(s.bosluk ? s.bosluk() : 0, map.getContainer().clientHeight - 160);
    map.fitBounds([[x0, y0], [x1, y1]], { padding: { top: 56, left: 40, right: 40, bottom: 24 + pay }, maxZoom: 14, duration: 700, ...ek });
  };
  const cevre = (lon, lat, km, ek) => { const P = daire(lon, lat, km, 4); sigdir(P[2][0], P[3][1], P[0][0], P[1][1], ek); };

  kaynak("kapali", kapaliAlanlar(s.kapali));
  kaynak("alan", alanlar(s.avlaklar));
  kaynak("merkez", merkezler(s.avlaklar));
  ilceVeri(s.ilce);
  kaynak("kayitli", kayitliAvlaklar(kayitli));

  let gor = "harita", derin = false, balon = null, sonme = 0;
  const goster = (L, ac) => { for (const id of L) map.setLayoutProperty(id, "visibility", ac ? "visible" : "none"); };
  function uygula() {
    const foto = gor !== "harita";
    goster(["uydu"], foto); goster(DERIN_CIZGI, derin);
    clearTimeout(sonme);
    for (const id of DERIN_RENK) {
      const ac = derin && (id === "d-renk-foto") === foto;
      if (ac) { goster([id], true); map.setPaintProperty(id, "raster-opacity", foto ? 0.82 : 1); } else map.setPaintProperty(id, "raster-opacity", 0);
    }
    // Renk sönene kadar katman açık kalır, sonra karo hazırlamasın diye kapanır
    sonme = setTimeout(() => goster(DERIN_RENK.filter((id) => !(derin && (id === "d-renk-foto") === foto)), false), 950);
    goster(YOLLAR, gor !== "uydu"); goster(ADLAR, gor !== "uydu"); goster(ALTLIK, !foto);
    for (const id of ["zemin", "an-deniz"]) map.setPaintProperty(id, id === "zemin" ? "background-color" : "fill-color", foto ? DENIZ_FOTO : derin ? ["interpolate", ["linear"], ["zoom"], 6, VERISIZ, 8.5, SIG] : R.deniz);
    map.setPaintProperty("tr-kara", "fill-color", foto ? KARA_FOTO : R.kara); map.setPaintProperty("tr-su", "fill-color", foto ? DENIZ_FOTO : R.su);
    for (const [id, renk] of asil) { map.setPaintProperty(id, "text-color", foto ? F.metin : renk); map.setPaintProperty(id, "text-halo-color", foto ? F.hale : R.hale); }
    const kr = ["case", ["==", ["get", "kaynakli"], 1], foto ? F.kesin : R.kesin, foto ? F.aday : R.aday];
    map.setPaintProperty("alan", "fill-color", kr); map.setPaintProperty("alan-c", "line-color", kr); map.setPaintProperty("alan-sec", "line-color", foto ? "#fff" : R.metin);
    map.setPaintProperty("kapali-c", "line-color", foto ? F.yasak : R.yasak);
    for (const id of YOLLAR) map.setPaintProperty(id, "line-opacity", foto ? 0.6 : 1);
    for (const id of DERIN_CIZGI.slice(0, 3)) map.setPaintProperty(id, "line-color", foto || derin ? "#EAF7FA" : "#0E5E8C");
    for (const id of DERIN_CIZGI.slice(3)) { map.setPaintProperty(id, "text-color", "#FFFFFF"); map.setPaintProperty(id, "text-halo-color", "#0A3F68"); }
    rz.renk(foto ? "foto" : derin ? "derin" : "duz");
  }
  const asil = [...ADLAR, ...ISARET].map((id) => [id, map.getPaintProperty(id, "text-color")]);
  const rz = ruzgarKur(map, s.ruzgar || (() => {}));
  async function derinlikBalonu({ lng, lat }) {
    if (balon) balon.remove();
    const b = (balon = new Popup({ closeButton: true, maxWidth: "250px", className: "mlder", focusAfterOpen: false, locale: { "Popup.Close": "Kapat" } }).setLngLat([lng, lat]).setText("Derinliğe bakılıyor…").addTo(map));
    const e = document.createElement("div"); e.className = "mldal"; e.innerHTML = "<i></i><i></i><i></i>";
    const dal = new Marker({ element: e }).setLngLat([lng, lat]).addTo(map); setTimeout(() => dal.remove(), 1800);
    const d = await dOku.at(lat, lng).catch(() => null), z = derinlikSoz(d), k = document.createElement("div"), yaz = (t, m) => { const n = document.createElement(t); n.textContent = m; k.append(n); };
    yaz("b", "Derinlik: " + z.deger); yaz("p", d ? z.ek : "Burada deniz derinliği verisi yok. Göl, baraj ve akarsu derinlikleri de bilinmiyor.");
    if (d && !d.kiyi) yaz("p", "Seyir için kullanılmaz.");
    if (b !== balon) return;
    b.setDOMContent(k); if (s.derinlikOku) { s.derinlikOku(d && !d.kiyi ? d : null); b.on("close", () => balon === b && s.derinlikOku(null)); }
  }

  map.on("click", async (e) => {
    if (s.mesgul && s.mesgul()) return;
    const { x, y } = e.point, k = 12;
    const L = map.queryRenderedFeatures([[x - k, y - k], [x + k, y + k]], { layers: DOKUN });
    // Alanın içine dokunmak yeterli; komşu alanın kenarı parmak payına girse de seçilmez
    const icte = new Set(map.queryRenderedFeatures(e.point, { layers: ["alan"] }).map((f) => f.properties.id));
    const uygun = L.filter((f) => f.layer.id !== "alan" || icte.has(f.properties.id));
    for (const kat of DOKUN) {
      const f = uygun.filter((q) => q.layer.id === kat);
      if (!f.length) continue;
      if (kat === "kume") {
        const z = await map.getSource("merkez").getClusterExpansionZoom(f[0].properties.cluster_id);
        map.easeTo({ center: f[0].geometry.coordinates, zoom: z + 0.3 });
      } else if (kat.startsWith("kapali")) s.kapaliSec(f[0].properties.id);
      else if (kat === "kayitli") s.avlakSec(f[0].properties.id);
      else if (kat === "ilce") s.ilceSec(f[0].properties.id);
      else {
        // Üst üste binen alanlarda merkezi dokunulan yere en yakın olan seçilir
        const uzak = (a) => { const q = map.project([a.lon, a.lat]); return (q.x - x) ** 2 + (q.y - y) ** 2; };
        s.avlakSec(f.map((q) => bul(q.properties.id)).sort((a, b) => uzak(a) - uzak(b))[0].id);
      }
      return;
    }
    if (derin) derinlikBalonu(e.lngLat);
  });
  // Ayrıntılı altlığın dışında yakınlaşınca haritanın kaba olduğu söylenir
  const kaba = () => {
    const c = map.getCenter(), ic = c.lng > ANTALYA[0][0] && c.lng < ANTALYA[1][0] && c.lat > ANTALYA[0][1] && c.lat < ANTALYA[1][1];
    if (s.kabaMi) s.kabaMi(gor === "harita" ? map.getZoom() >= AYRINTI_Z && !ic : map.getZoom() >= 12.5 && !ic, gor);
  };
  map.on("moveend", kaba);
  if (s.hareket) map.on("move", s.hareket);

  const h = {
    map, sec,
    avlakGoster(id, ek) { const a = bul(id); if (!a) return; sec(id); cevre(a.lon, a.lat, yaricap(a) * 1.15, ek); },
    kapaliGoster(id) { const k = s.kapali.find((q) => q.id === id), X = k.sinir.map((q) => q[0]), Y = k.sinir.map((q) => q[1]); sigdir(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)); },
    ilceGoster: ilceVeri,
    kayitlilar(L) { kayitli = L; kaynak("kayitli", kayitliAvlaklar(L)); },
    noktaGoster(lat, lon, ek, id) { sec(id || ""); cevre(lon, lat, 0.4, ek); },
    // Dolgusuz ortalar: yer seçme artısı kutunun tam ortasında durur
    ortala(lat, lon, z) { map.easeTo({ center: [lon, lat], zoom: Math.max(map.getZoom(), z), duration: 500 }); },
    merkez() { const c = map.getCenter(); return { lat: c.lat, lon: c.lng, z: map.getZoom() }; },
    /** Yalnız verilen avlaklar kalır; kapalı alanlar hiçbir süzgeçte gizlenmez */
    suz(L) { kaynak("alan", alanlar(L)); kaynak("merkez", merkezler(L)); },
    gorunen() { const b = map.getBounds(); return { bati: b.getWest(), guney: b.getSouth(), dogu: b.getEast(), kuzey: b.getNorth() }; },
    kesit: karo.kesit, ruzgarSaat: (k) => rz.saat(k),
    benim(lat, lon, m) {
      const km = Math.max(m || 0, 1) / 1000;
      kaynak("ben", { type: "FeatureCollection", features: [
        { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [daire(lon, lat, km)] } },
        { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [lon, lat] } }] });
      cevre(lon, lat, Math.max(km * 1.3, 3));
    },
    gorunum(ad) { gor = ad; uygula(); kaba(); },
    derinlik(ac) { derin = ac; if (!ac && balon) balon.remove(); uygula(); },
    derinlikAt: (lat, lon) => dOku.at(lat, lon).then(derinlikSoz),
    derinlikAlan: (lat, lon, km) => dOku.alan(lat, lon, km).then((d) => { const z = derinlikSoz(d); return d ? { deger: z.deger, ek: d.olcum ? "Alanın içindeki aralık." : "Alanın içindeki aralık, kaba tahmin." } : z; }),
    ruzgar: (ac) => rz.ac(ac), ruzgarOynat: (o) => rz.oynat(o),
    git(yer) { map.fitBounds(Array.isArray(yer) ? yer : yer === "antalya" ? ANTALYA : TR, { padding: 6, duration: 700 }); },
  };
  if (s.secili && bul(s.secili)) h.avlakGoster(s.secili, { duration: 0 });
  else {
    // Boş bir Türkiye yerine seçili ilçenin kıyısıyla açılır
    const r = s.ilceler.find((q) => q.id === s.ilce); if (r) map.jumpTo({ center: [r.lon, r.lat], zoom: 8.6 });
  }
  return h;
}
