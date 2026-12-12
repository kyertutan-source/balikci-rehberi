// Yakındaki yemci, av malzemecisi, balıkçılar ve sağlık kuruluşları: OpenStreetMap verisi (Overpass API, ücretsiz, anahtarsız).
// Kapsam OSM'ye girilmiş dükkanlarla sınırlıdır; az sonuç çıkarsa harita uygulamasında arama bağlantısı verilir.
(function () {
  "use strict";

  const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  const AV = "[Oo]lta|[Yy]emci|[Bb]alık yemi|[Aa]v [Mm]alzeme|[Aa]v [Bb]ayi|[Ff]ishing|[Aa]vcılık";

  function sorgu(lat, lon, r) {
    const a = `(around:${r},${lat.toFixed(5)},${lon.toFixed(5)})`;
    return `[out:json][timeout:20];(` +
      `nwr${a}["shop"="fishing"];` +
      `nwr${a}["shop"="hunting"];` +
      `nwr${a}["shop"="outdoor"];` +
      `nwr${a}["shop"~"^(sports|hardware|pet)$"]["name"~"${AV}"];` +
      `nwr${a}["shop"="seafood"];` +
      `nwr${a}["amenity"="marketplace"]["name"~"[Bb]alık"];` +
      `nwr${a}["shop"]["name"~"${AV}|[Bb]alıkçı"];` +
      `);out center tags 80;`;
  }

  // Sağlık kuruluşları: hastane, sağlık merkezi/klinik/aile hekimi, eczane
  function sorguSaglik(lat, lon, r) {
    const a = `(around:${r},${lat.toFixed(5)},${lon.toFixed(5)})`;
    return `[out:json][timeout:20];(` +
      `nwr${a}["amenity"="hospital"];` +
      `nwr${a}["healthcare"="hospital"];` +
      `nwr${a}["amenity"~"^(clinic|doctors)$"];` +
      `nwr${a}["healthcare"~"^(clinic|centre|doctor)$"];` +
      `nwr${a}["amenity"="pharmacy"];` +
      `);out center tags 120;`;
  }

  function turSaglik(t) {
    if (t.amenity === "hospital" || t.healthcare === "hospital") return "hastane";
    if (t.amenity === "pharmacy" || t.healthcare === "pharmacy") return "eczane";
    return "merkez";
  }

  function tur(t) {
    const n = (t.name || "").toLocaleLowerCase("tr");
    if (t.shop === "seafood" || t.amenity === "marketplace" || (/balıkçı|balık hali|balık pazarı/.test(n) && !/olta|yem|av /.test(n))) return "balik";
    if (t.shop === "fishing" || /olta|yemci|balık yemi|fishing/.test(n)) return "av";
    if (t.shop === "hunting" || /av malzeme|av bayi|avcılık/.test(n)) return "av";
    if (t.shop === "outdoor") return "outdoor";
    return "av";
  }

  function mesafe(a, b, c, d) {
    const R = 6371, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
    const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function adres(t) {
    const p = [t["addr:street"] && (t["addr:street"] + (t["addr:housenumber"] ? " " + t["addr:housenumber"] : "")), t["addr:district"] || t["addr:suburb"], t["addr:city"]].filter(Boolean);
    return p.join(", ");
  }

  async function ara(lat, lon, r, signal, saglik) {
    let son;
    for (const u of OVERPASS) {
      try {
        const res = await fetch(u, { method: "POST", signal, headers: { "content-type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent((saglik ? sorguSaglik : sorgu)(lat, lon, r)) });
        if (!res.ok) { son = new Error("http " + res.status); continue; }
        return (await res.json()).elements || [];
      } catch (e) { if (e && e.name === "AbortError") throw e; son = e; }
    }
    throw son || new Error("overpass");
  }

  // Sonuç: [{id, ad, tur: "av"|"balik"|"outdoor", km, lat, lon, tel, saat, adres, web}]
  async function bul(lat, lon, opt) {
    const signal = opt && opt.signal, saglik = !!(opt && opt.saglik);
    const key = (saglik ? "brh-sag-" : "brh-sat-") + lat.toFixed(2) + "," + lon.toFixed(2);
    try {
      const c = JSON.parse(localStorage.getItem(key) || "null");
      if (c && Date.now() - c.at < 864e5 && !(opt && opt.yenile)) return c.list;
    } catch (e) { /* yok say */ }
    let el = await ara(lat, lon, 10000, signal, saglik);
    if (el.filter((x) => x.tags && x.tags.name).length < 5) el = await ara(lat, lon, 30000, signal, saglik);
    const gor = new Set();
    const list = el.filter((x) => x.tags && x.tags.name).map((x) => {
      const t = x.tags, la = x.lat != null ? x.lat : x.center && x.center.lat, lo = x.lon != null ? x.lon : x.center && x.center.lon;
      return {
        id: x.type + "/" + x.id, ad: t.name, tur: saglik ? turSaglik(t) : tur(t), acil: t.emergency === "yes", lat: la, lon: lo,
        km: la != null ? mesafe(lat, lon, la, lo) : 999,
        tel: t.phone || t["contact:phone"] || "", saat: t.opening_hours || "", adres: adres(t), web: t.website || t["contact:website"] || "",
      };
    }).filter((s) => { const k = s.ad.toLocaleLowerCase("tr") + Math.round(s.km * 10); if (gor.has(k)) return false; gor.add(k); return true; })
      .sort((a, b) => a.km - b.km).slice(0, saglik ? 60 : 40);
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch (e) { /* yok say */ }
    return list;
  }

  // Harita uygulamasında yol tarifi ve arama bağlantıları
  const yol = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`;
  const haritadaAra = (q, lat, lon) => `geo:${lat.toFixed(5)},${lon.toFixed(5)}?q=${encodeURIComponent(q)}`;
  const webdeAra = (q, lat, lon) => `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${lat.toFixed(5)},${lon.toFixed(5)},13z`;

  window.BR_SATICI = { bul, yol, haritadaAra, webdeAra, mesafe };
})();
