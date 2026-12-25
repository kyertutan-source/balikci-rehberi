// Deniz izi: bir avın yapıldığı saatin denizi (tahminden) ve o denizin önümüzdeki günlerde benzeri.
// Kurallar: kayıtta saat yoksa iz yoktur, tahmin edilmez. Yalnız aynı bölgenin izleri karşılaştırılır, çünkü rüzgârın
// kıyıya göre yönü bölgeden bölgeye değişir. Benzerlik yüzde değil, aynı olan koşulların sayısıdır ve balık sözü değildir.
(function () {
  "use strict";
  const SAKLA = 14, BOLGE = 12; // arşivde gün ve bölge sınırı
  const say = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);
  const yv = (x, n) => (x == null ? null : Math.round(x * 10 ** n) / 10 ** n);
  // [alan, geçerli en az, en çok]. d dalga (m), r rüzgâr (km/sa), y rüzgârın geldiği yön, b basınç (hPa), e basıncın 3 saatlik gidişi, s su (°C)
  const SINIR = { d: [0, 20], r: [0, 250], y: [0, 360], b: [850, 1100], e: [-40, 40], s: [-3, 40] };
  const DILIM = { gece: "gece", safak: "gün doğumu", gunduz: "gündüz", aksam: "gün batımı" };

  // Gün doğumu ve batımına göre vakit (saat ondalık). Bugün ekranındaki pencerelerle aynı sınırlar.
  function vakit(t, dogus, batis) {
    if (t >= dogus - 1 && t <= dogus + 1.5) return "safak";
    if (t >= batis - 1.5 && t <= batis + 1) return "aksam";
    return t > dogus && t < batis ? "gunduz" : "gece";
  }

  // S: BR_DENIZ.gun() serileri. Rüzgârı bilinmeyen saatin izi olmaz.
  function yap(S, saat, dogus, batis) {
    if (!S) return null;
    const o = window.BR_DENIZ.an(S, saat), once = saat >= 3 ? window.BR_DENIZ.an(S, saat - 3).basinc : null;
    if (o.ruzgar == null) return null;
    return { t: yv(saat, 2), v: vakit(saat, dogus, batis), d: yv(o.dalga, 1), r: yv(o.ruzgar, 0), y: yv(o.ryon, 0), b: yv(o.basinc, 1), e: o.basinc != null && once != null ? yv(o.basinc - once, 1) : null, s: yv(o.su, 1) };
  }

  // Kayıttan ya da yedekten okunan iz. Tanınmayan alanlar atılır, bozuksa null.
  function temizle(v) {
    if (!v || typeof v !== "object" || !DILIM[v.v]) return null;
    const t = say(v.t), o = { t, v: v.v };
    if (t == null || t < 0 || t >= 24) return null;
    for (const k in SINIR) { const x = v[k] == null ? null : say(v[k]); o[k] = x != null && x >= SINIR[k][0] && x <= SINIR[k][1] ? x : null; }
    return o.r == null ? null : o;
  }

  const gidis = (e) => (e == null ? null : e <= -1 ? "düşüyor" : e >= 1 ? "yükseliyor" : "sabit");
  const aci = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  // İki izin koşul koşul karşılaştırması. k: koşul, a ve b değerleri, ayni: true | false | null (biri bilinmiyor)
  function kiyas(a, b) {
    const L = [], ek = (k, x, y, f) => L.push({ k, a: x, b: y, ayni: x == null || y == null ? null : f(x, y) });
    ek("dalga", a.d, b.d, (x, y) => Math.abs(x - y) <= Math.max(0.2, 0.25 * Math.max(x, y)) + 1e-9);
    ek("ruzgar", a.r, b.r, (x, y) => Math.abs(x - y) <= 6);
    // Çok hafif rüzgârın yönü denizi değiştirmez
    if (a.r < 6 && b.r < 6) L.push({ k: "yon", a: a.y, b: b.y, ayni: true, hafif: true }); else ek("yon", a.y, b.y, (x, y) => aci(x, y) <= 45);
    ek("vakit", a.v, b.v, (x, y) => x === y);
    ek("basinc", gidis(a.e), gidis(b.e), (x, y) => x === y);
    ek("su", a.s, b.s, (x, y) => Math.abs(x - y) <= 2);
    const bil = L.filter((x) => x.ayni != null), ay = bil.filter((x) => x.ayni).length, tut = (k) => L.find((x) => x.k === k).ayni;
    // Benzer: vakit ve rüzgâr tutmalı, dalga bilinip farklı olmamalı, bilinenlerin en çok biri farklı olmalı
    return { L, ayni: ay, bilinen: bil.length, benzer: tut("vakit") === true && tut("ruzgar") === true && tut("dalga") !== false && bil.length >= 4 && ay >= bil.length - 1 };
  }

  // kayitlar: aynı bölgenin izli kayıtları; saatler: [{gun, saat, iz}] sıralı. Her kayıt için en yakın benzer aralık.
  function ara(kayitlar, saatler) {
    const S = [];
    for (const e of kayitlar) {
      let en = null, ac = null;
      for (const h of saatler) {
        const k = kiyas(e.iz, h.iz);
        if (ac && k.benzer && h.gun === ac.gun && h.saat === ac.son) { ac.son = h.saat + 1; if (k.ayni > ac.k.ayni) { ac.k = k; ac.iz = h.iz; } continue; }
        if (ac) { en = en && en.k.ayni >= ac.k.ayni ? en : ac; ac = null; }
        if (k.benzer) ac = { e, gun: h.gun, bas: h.saat, son: h.saat + 1, k, iz: h.iz };
      }
      if (ac && !(en && en.k.ayni >= ac.k.ayni)) en = ac;
      if (en) S.push(en);
    }
    return S.sort((a, b) => b.k.ayni - a.k.ayni || a.gun.localeCompare(b.gun) || a.bas - b.bas || String(b.e.tarih).localeCompare(String(a.e.tarih)));
  }

  // Geçmiş günlerin denizi: her hava alışında o gün ve ertesi gün küçük bir özet olarak telefonda kalır, böylece
  // ertesi gün yazılan avın da izi olur. Ek istek yapılmaz. A: { bölge: { gün: {dalga:[25], ...} } }
  const SERI = [["dalga", 1], ["ruzgar", 0], ["ryon", 0], ["basinc", 1], ["su", 1]];
  function arsivle(A, bolge, ham, gunler) {
    const Y = {}, eski = A && typeof A === "object" && !Array.isArray(A) ? A : {};
    for (const b in eski) Y[b] = { ...eski[b] };
    const B = (Y[bolge] = Y[bolge] || {});
    for (const g of gunler) {
      const S = window.BR_DENIZ.gun(ham, g);
      if (S.ruzgar.every((x) => x == null)) continue;
      B[g] = Object.fromEntries(SERI.map(([k, n]) => [k, S[k].map((x) => yv(x, n))]));
    }
    const son = (b) => Object.keys(Y[b]).sort().pop() || "", enson = Object.keys(Y).map(son).sort().pop() || "";
    const sinir = new Date(Date.parse(enson + "T12:00:00Z") - SAKLA * 864e5);
    for (const b in Y) { for (const g in Y[b]) if (!isNaN(sinir) && g < sinir.toISOString().slice(0, 10)) delete Y[b][g]; if (!Object.keys(Y[b]).length) delete Y[b]; }
    Object.keys(Y).sort((a, b) => son(b).localeCompare(son(a))).slice(BOLGE).forEach((b) => { if (b !== bolge) delete Y[b]; });
    return Y;
  }
  // Arşivdeki günü BR_DENIZ.an()'ın beklediği seriye çevirir
  function seri(A, bolge, gun) {
    const G = A && A[bolge] && A[bolge][gun];
    if (!G || !SERI.every(([k]) => Array.isArray(G[k]) && G[k].length === 25)) return null;
    return Object.fromEntries(SERI.map(([k]) => [k, G[k].map(say)]));
  }

  window.BR_IZ = { DILIM, vakit, yap, temizle, kiyas, ara, arsivle, seri, gidis };
})();
