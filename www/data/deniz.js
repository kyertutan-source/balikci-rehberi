// Deniz ekranının hesapları: Open-Meteo'nun ham yanıtından bir günün saatlik serileri, ara değerler, sözlü durum ve gök cisimlerinin yeri.
// Ölçüm değil tahmin kullanılır. Yanıtta olmayan değer null kalır ve ekranda "Bilinmiyor" yazar; hiçbir değer başka değerden türetilmez.
(function () {
  "use strict";
  const say = (x) => (x == null || x === "" || isNaN(x) ? null : +x);
  // Seri adı: [yanıt (f: hava, m: deniz), alan]
  const ALAN = {
    dalga: ["m", "wave_height"], yon: ["m", "wave_direction"], aralik: ["m", "wave_period"], rdalga: ["m", "wind_wave_height"], olu: ["m", "swell_wave_height"],
    seviye: ["m", "sea_level_height_msl"], akinti: ["m", "ocean_current_velocity"], su: ["m", "sea_surface_temperature"],
    ruzgar: ["f", "wind_speed_10m"], hamle: ["f", "wind_gusts_10m"], ryon: ["f", "wind_direction_10m"], basinc: ["f", "pressure_msl"], hava: ["f", "temperature_2m"], kod: ["f", "weather_code"],
  };
  const ACI = { yon: 1, ryon: 1 };

  // Günün 00:00'ından ertesi günün 00:00'ına 25 değer
  function gun(c, ymd) {
    const S = {}, ix = {};
    for (const k of ["f", "m"]) ix[k] = ((((c && c[k]) || {}).hourly || {}).time || []).indexOf(ymd + "T00:00");
    for (const ad in ALAN) {
      const [k, alan] = ALAN[ad], D = (((c && c[k]) || {}).hourly || {})[alan];
      S[ad] = Array.from({ length: 25 }, (_, i) => (D && ix[k] >= 0 ? say(D[ix[k] + i]) : null));
    }
    // Deniz seviyesi: günün ortalamasına göre santim
    const L = S.seviye.filter((x) => x != null), ort = L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0;
    S.seviye = S.seviye.map((x) => (x == null ? null : (x - ort) * 100));
    return S;
  }
  // t: saat (0-24, kesirli). Saatler arası düz çizgi; biri eksikse uydurulmaz.
  function an(S, t) {
    const o = { t }, i = Math.max(0, Math.min(24, Math.floor(t))), u = t - i;
    for (const ad in S) {
      const a = S[ad][i], b = u ? S[ad][i + 1] : a;
      if (ad === "kod") o.kod = S.kod[Math.min(24, Math.round(t))];
      else if (a == null || b == null) o[ad] = null;
      else if (ACI[ad]) o[ad] = (a + (((b - a + 540) % 360) - 180) * u + 360) % 360;
      else o[ad] = a + (b - a) * u;
    }
    return o;
  }
  const uclar = (L) => {
    let en = null, az = null;
    L.slice(0, 24).forEach((v, i) => { if (v == null) return; if (en == null || v > L[en]) en = i; if (az == null || v < L[az]) az = i; });
    return en == null ? null : { en, az };
  };

  const BOFOR = [[1, "Sakin"], [6, "Esinti"], [12, "Hafif rüzgâr"], [20, "Tatlı rüzgâr"], [29, "Orta rüzgâr"], [39, "Sert rüzgâr"], [50, "Kuvvetli rüzgâr"], [62, "Fırtınamsı rüzgâr"], [75, "Fırtına"], [89, "Kuvvetli fırtına"], [103, "Tam fırtına"], [118, "Çok şiddetli fırtına"], [1e9, "Orkan"]];
  const bofor = (k) => { if (k == null) return null; const i = BOFOR.findIndex(([l]) => Math.round(k) < l); return { n: i, ad: BOFOR[i][1] }; };
  // Dalganın sahnedeki 1,75 m'lik balıkçıya göre boyu
  const boy = (h) => h == null ? null : h < .1 ? "Deniz çarşaf gibi" : h < .35 ? "Dalga ayak bileğini biraz geçiyor" : h < .65 ? "Dalga diz boyunda" : h < .9 ? "Dalga diz ile bel arasında" : h < 1.2 ? "Dalga bel boyunda" : h < 1.5 ? "Dalga göğüs boyunda" : h < 1.85 ? "Dalga insan boyunda" : "Dalga insan boyunu aşıyor";
  const m1 = (h) => (h == null ? "Bilinmiyor" : h.toFixed(1).replace(".", ",") + " m");
  const saat = (i) => String(i % 24).padStart(2, "0") + ":00";

  // Bir cümle durum + günün gidişi
  function durum(S, t) {
    const o = an(S, t), b = boy(o.dalga), r = bofor(o.ruzgar);
    const rz = r ? (r.n === 0 ? "rüzgâr yok denecek kadar az" : r.ad.toLocaleLowerCase("tr")) : null;
    const soz = b ? b + (rz ? ", " + rz : "") : rz ? rz.charAt(0).toLocaleUpperCase("tr") + rz.slice(1) : "Tahmin yok";
    let gidis = "";
    if (o.dalga != null) {
      const L = S.dalga.map((v, i) => ({ v, i })).filter((x) => x.i > t && x.v != null);
      const en = L.reduce((a, x) => (!a || x.v > a.v ? x : a), null), az = L.reduce((a, x) => (!a || x.v < a.v ? x : a), null);
      const ne = (x) => (x.i === 24 ? "gece yarısı" : "saat " + saat(x.i));
      if (en && en.v - o.dalga >= .2 && en.v - o.dalga >= o.dalga - az.v) gidis = `Yükseliyor: ${ne(en)} için tahmin ${m1(en.v)}.`;
      else if (az && o.dalga - az.v >= .2) gidis = `Alçalıyor: ${ne(az)} için tahmin ${m1(az.v)}.`;
      else if (L.length > 1) gidis = "Günün kalanında dalga pek değişmiyor.";
    }
    const uyari = o.dalga >= 1.5 || o.ruzgar >= 39 || (o.kod != null && o.kod >= 95) ? "Kıyıda dalga üstüne gelebilir. Kayalıktan ve mendirek ucundan uzak dur." : "";
    return { soz, gidis, uyari };
  }

  // Yedi gün: en yüksek dalga ve en yüksek rüzgâr dalgası (saatlik tahminden). Verisi olmayan gün null.
  function hafta(c, n = 7) {
    const T = (((c && c.f) || {}).hourly || {}).time || [], G = [...new Set(T.map((t) => t.slice(0, 10)))].slice(0, n);
    return G.map((g) => {
      const S = gun(c, g), en = (L) => { const u = uclar(L); return u ? L[u.en] : null; };
      return { gun: g, dalga: en(S.dalga), rdalga: en(S.rdalga), ruzgar: en(S.ruzgar) };
    });
  }

  // Güneş ve ayın yüksekliği ve yönü (derece, yön kuzeyden saat yönünde). Yaklaşık formüller, sahne için.
  const R = Math.PI / 180;
  function yer(dt, lat, lon, ra, dec) {
    const d = dt.getTime() / 864e5 + 2440587.5 - 2451545, H = (280.46062 + 360.98564737 * d + lon) * R - ra, f = lat * R;
    return { alt: Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / R, az: (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) / R + 540) % 360 };
  }
  function ekv(l, b) { const e = 23.44 * R; return [Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l))]; }
  function gok(dt, lat, lon) {
    const d = dt.getTime() / 864e5 + 2440587.5 - 2451545, M = (357.529 + .98560028 * d) * R, L = (280.459 + .98564736 * d + 1.915 * Math.sin(M) + .02 * Math.sin(2 * M)) * R;
    const mm = (134.963 + 13.064993 * d) * R, F = (93.272 + 13.22935 * d) * R, ml = (218.316 + 13.176396 * d) * R + 6.289 * R * Math.sin(mm), mb = 5.128 * R * Math.sin(F);
    const s = ekv(L, 0), a = ekv(ml, mb), ev = (((ml - L) / (2 * Math.PI)) % 1 + 1) % 1;
    return { gunes: yer(dt, lat, lon, s[0], s[1]), ay: yer(dt, lat, lon, a[0], a[1]), evre: ev };
  }

  window.BR_DENIZ = { gun, an, uclar, bofor, boy, durum, hafta, gok, m1, saat };
})();
