// Bugün ekranı: gün şeridi, günün saatini ve denizini tek çizimde gösteren kadran, deniz izi kartı ve günün balıkları.
// Karar ve puan burada hesaplanmaz; index.html aynı kaynaktan (BR_KARAR, BR_HAVA) hazır verir. Ek istek yapılmaz.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), I = window.BR_IZ, C = window.BR_IZC;
  // Kadranın renkleri: koyuluk hep "daha iyi" demek. Dıştan içe
  const RENK = {
    uygun: ["#CBE4EC", "#7DBBD0", "#1F76A6", "#13639A", "#0B4672", "#093A60"], orta: ["#E3F0F4", "#B5D9E4", "#3A7F9E", "#327592", "#2A6A87", "#245F7A"],
    zayif: ["#EFF5F8", "#E3ECF1", "#D7E3EA", "#CBDAE3", "#C0D1DC", "#B7CAD6"], yok: ["#F3F8FA", "#EAF2F5", "#E1ECF0", "#D9E6EC", "#D3E2E8", "#CEDEE5"],
  };
  const GECE = {
    uygun: ["#12385A", "#175080", "#1C669E", "#2076B3", "#2585C6", "#2C92D6"], orta: ["#10304A", "#17445F", "#265F7A", "#2C6B88", "#317694", "#3781A0"],
    zayif: ["#0E2538", "#152F44", "#1D3A50", "#24445B", "#2B4E66", "#325870"], yok: ["#0C2134", "#11293D", "#163146", "#1B394F", "#204158", "#254960"],
  };
  const R = 122, DIS = 158; // halkaların ve saat çemberinin yarıçapı (çizim birimi)
  let o = null, v = null, tut = null, birak = 0, ac = 0, zaman = 0, son = 0, no = 0, gorunur = false;

  function kur(secenek) {
    o = secenek;
    const cv = $("kdtuval");
    new IntersectionObserver((E) => { gorunur = E[E.length - 1].isIntersecting; if (gorunur) uyan(); }).observe(cv);
    new ResizeObserver(uyan).observe(cv);
    new MutationObserver(uyan).observe(document.documentElement, { attributes: true, attributeFilter: ["data-gece"] });
    document.addEventListener("visibilitychange", uyan);
    document.addEventListener("close", uyan, true);
    // Çembere dokununca ya da yana kaydırınca o saate bakılır; dikey kaydırma sayfada kalır
    const el = $("kdbas"), git = (e) => {
      const b = $("kadran").getBoundingClientRect(), a = Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2));
      saatSec((((a - Math.PI / 2) / (Math.PI * 2)) * 24 + 48) % 24);
    };
    el.addEventListener("pointerdown", (e) => { git(e); el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => { if (el.hasPointerCapture(e.pointerId)) git(e); });
    const bitti = () => { clearTimeout(birak); birak = setTimeout(() => { tut = null; merkez(); uyan(); }, 3500); };
    el.addEventListener("pointerup", bitti); el.addEventListener("pointercancel", bitti);
    $("gunler").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) o.gunSec(+b.dataset.i); };
    $("gecti").onclick = () => o.gunSec(1);
    $("izkart").onclick = (e) => { if (e.target.closest("[data-yeni]")) o.yeni(); else if (e.target.closest("[data-es]")) esAc(); };
    $("balikl").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) o.turAc(b.dataset.id); };
  }
  function saatSec(t) {
    if (!v || !v.S) return;
    const y = Math.floor(t * 2) / 2; clearTimeout(birak);
    if (tut === y) return;
    if (tut != null && Math.floor(y) !== Math.floor(tut)) o.titre();
    tut = y; merkez(); uyan();
  }
  const suan = () => (tut != null ? tut : v.simdi != null ? v.simdi : Math.max(0, v.dogus));
  const izAl = (t) => (v && v.S ? I.yap(v.S, Math.min(23.99, t), v.dogus, v.batis) : null);

  /* ---------- kadran ---------- */
  const yay = (a, b, r) => { const p = C.nokta(a, r), q = C.nokta(b, r); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  function cember() {
    const P = v.pencere, et = [0, 6, 12, 18].map((h) => { const [x, y] = C.nokta(h, DIS + 17); return `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}">${String(h).padStart(2, "0")}</text>`; }).join("");
    let cz = ""; for (let h = 0; h < 24; h++) if (h % 6) { const [x, y] = C.nokta(h, DIS + 13); cz += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1"/>`; }
    $("kdcember").innerHTML = `<circle class="kc" r="${DIS}"/><path class="kg" d="${yay(v.dogus, v.batis, DIS)}"/>${P.map((p) => `<path class="kp" d="${yay(p.a, p.b, DIS)}"/>`).join("")}<g class="kt">${cz}</g><g class="ky">${et}</g><g id="kdsimdi"><circle r="9"/><circle r="4"/></g>`;
  }
  function merkez() {
    const t = suan(), s = $("kdsimdi"), M = $("score"), n = C.nokta(t, DIS);
    if (s) { s.setAttribute("transform", `translate(${n[0].toFixed(1)} ${n[1].toFixed(1)})`); s.style.display = v.simdi == null && tut == null ? "none" : ""; }
    M.classList.toggle("bak", tut != null);
    if (tut != null) {
      const z = izAl(tut);
      $("kdsaat").innerHTML = `<b>${C.saatYaz(tut)}</b><span>${z ? (z.d != null ? C.yaz("dalga", z.d) + " dalga<br>" : "") + (z.r >= 6 && z.y != null ? C.yaz("yon", z.y) + " " : "") + z.r + " km/sa" : "Tahmin yok"}</span>`;
    }
  }
  // Canlı çizim: yalnız ekrandayken ve üstünde pencere yokken; azaltılmış harekette tek kare
  const PERDE = [2.3, 1.9, 1.55];
  let ara = null; // görünen iz, seçilen saate yumuşak geçer
  function cizim(dt) {
    const cv = $("kdtuval"), w = cv.clientWidth, h = cv.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !v) return;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    const c = cv.getContext("2d"), hedef = izAl(suan()) || { d: 0.2, r: 4, y: 0, b: 1013, s: 15 }, g = C.gece();
    if (!ara || C.durgun.matches) ara = { ...hedef };
    else for (const k of ["d", "r", "b", "s", "y"]) { if (hedef[k] == null) { ara[k] = hedef[k]; continue; } if (ara[k] == null) ara[k] = hedef[k]; const f = k === "y" ? ((hedef.y - ara.y + 540) % 360) - 180 : hedef[k] - ara[k]; ara[k] += f * Math.min(1, dt * 7); }
    const b = $("kadran").getBoundingClientRect().width / 390 || w / 390;
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2); c.scale(b, b);
    const P = (g ? GECE : RENK)[v.k] || RENK.yok, m = C.durgun.matches ? 1 : ac;
    PERDE.forEach((k, i) => C.ciz(c, ara, R * k * (0.9 + 0.1 * m), { t: zaman, m, renk: Array(6).fill(g ? ["#091D30", "#0A2136", "#0C263D"][i] : ["#FAFCFD", "#F6FAFB", "#F1F7F9"][i]) }));
    C.ciz(c, ara, R, { t: zaman, m, renk: P });
  }
  function kare(su) {
    no = 0; const dt = son ? Math.min(0.05, (su - son) / 1000) : 0; son = su; zaman += dt; ac = Math.min(1, ac + dt / 0.9);
    cizim(dt);
    if (gorunur && !document.hidden && !C.durgun.matches && !document.querySelector("dialog[open]")) no = requestAnimationFrame(kare);
  }
  function uyan() { if (!no && v) { son = 0; no = requestAnimationFrame(kare); } }

  /* ---------- ekran ---------- */
  // d: { k, soz, puan, S, dogus, batis, pencere:[{ad,a,b}], simdi|null, gunler:[...], gecti }
  function yaz(d) {
    v = d; if (tut != null) { tut = null; clearTimeout(birak); }
    const M = $("score"); M.dataset.k = d.k; $("sctag").textContent = d.soz;
    $("kdpuan").hidden = d.puan == null; $("sc").textContent = d.puan == null ? "–" : d.puan;
    $("gunler").innerHTML = d.gunler.map((g) => `<button type="button" data-i="${g.i}" class="k-${g.k}" aria-pressed="${g.sec}" aria-label="${g.uzun}: ${g.soz}${g.kilit ? ", Pro" : ""}"><span>${g.ad}</span><b>${g.no}</b><i aria-hidden="true"></i></button>`).join("");
    const s = $("gunler").querySelector("[aria-pressed=true]"); if (s) $("gunler").scrollLeft = s.offsetLeft - 60;
    cember(); merkez(); saatler(); $("gecti").hidden = !d.gecti; if (d.gecti) $("gecti").innerHTML = d.gecti;
    uyan();
  }
  const sure = (x) => { const k = Math.max(1, Math.round(x * 60)), s = Math.floor(k / 60), d = k % 60; return (s ? s + " sa" : "") + (s && d ? " " : "") + (d ? d + " dk" : ""); };
  function saatler() {
    const s = v.simdi;
    $("wins").hidden = v.k === "zayif"; // "gitme" denen günde iyi saat gösterilmez
    $("wins").innerHTML = v.pencere.map((p) => { const du = s == null ? "" : s < p.a ? sure(p.a - s) + " sonra" : s <= p.b ? "Şimdi, " + sure(p.b - s) + " kaldı" : "Geçti"; return `<div class="${s != null && s > p.b ? "gec" : s != null && s >= p.a ? "su" : ""}"><span>${p.ad}</span><b>${C.saatYaz(p.a)}–${C.saatYaz(p.b)}</b><small>${du}</small></div>`; }).join("");
  }

  /* ---------- deniz izi kartı ---------- */
  let ES = null;
  const balikli = (e) => +e.adet > 0 || +e.boy > 0 || +e.kg > 0;
  function iz() {
    const K = $("izkart"), x = o.iz(); // {kayit, ham, bolge, gunler:[{gun, S, dogus, batis, bas, uygun}], ...}
    const hepsi = x.kayit.filter((e) => e.iz), L = hepsi.filter((e) => e.reg === x.reg), esc = o.esc; ES = null;
    const kendi = izAl(suan()), bas = (r, ic) => `<div class="izk"><div class="izkr${r.length > 1 ? " cift" : ""}">${r.join("")}</div><div>${ic}</div></div>`;
    const bos = kendi ? C.svg(kendi, 84) : "";
    if (!hepsi.length) {
      K.innerHTML = `<h3 class="kartb">Deniz izi</h3>` + bas([bos], `<b>Her denizin bir izi var</b><p>Avını saatiyle yaz, o anın dalgası ve rüzgârı kayda işlensin. Benzeri gelirken burada görürsün.</p><button type="button" class="btn" data-yeni>Avını yaz</button>`);
      return;
    }
    const S = []; for (const g of x.gunler) { if (!g.uygun || !g.S) continue; for (let h = g.bas; h < 24; h++) { const z = I.yap(g.S, h, g.dogus, g.batis); if (z && z.r < 29) S.push({ gun: g.gun, saat: h, iz: z }); } }
    const B = I.ara(L.filter(balikli), S).filter((m) => o.acik(m.e.tur, m.gun));
    if (!B.length) {
      const n = L.length;
      K.innerHTML = `<h3 class="kartb">Deniz izi</h3>` + bas([bos], n ? `<b>Benzeri görünmüyor</b><p>${esc(x.ad)} için ${n} izli kaydın var. ${S.length ? `Önümüzdeki ${x.gunler.length} günde o denizlere benzeyen bir saat yok.` : "Karşılaştırmak için hava tahmini gerekiyor."}</p>` : `<b>Bu bölgede izin yok</b><p>İzler bölgesine göre karşılaştırılır. ${esc(x.ad)} için saatiyle bir av yazınca burası dolar.</p>`);
      return;
    }
    const m = B[0], e = m.e; ES = m; m.bos = L.filter((b) => !balikli(b) && I.kiyas(b.iz, m.iz).benzer).length;
    K.innerHTML = `<h3 class="kartb">Deniz izi</h3><button type="button" class="izes" data-es>` + bas([C.svg(e.iz, 78), C.svg(m.iz, 78)], `<b>${esc(o.gunAd(m.gun))} ${C.saatYaz(m.bas)}–${C.saatYaz(m.son)}</b><p>${esc(o.tarih(e.tarih))} günü ${esc(o.av(e))} yazdığın denize benziyor. ${m.k.bilinen} koşuldan ${m.k.ayni} tanesi benzer.</p><span class="izd2">Yan yana gör ›</span>`) + "</button>";
  }
  function esAc() {
    const m = ES; if (!m) return; const e = m.e;
    C.ac({ iz: e.iz, es: { iz: m.iz, ad: o.gunAd(m.gun), k: m.k }, ad: o.tarih(e.tarih, true), baslik: `${o.gunAd(m.gun)} ${C.saatYaz(m.bas)}–${C.saatYaz(m.son)}`, alt: `${o.tarih(e.tarih)}: ${o.av(e)}${e.yer ? ", " + e.yer : ""}${e.yem ? ", yem " + e.yem : ""}.${m.bos ? ` Benzer denizde balıksız döndüğün ${m.bos} kayıt da var.` : ""}`, dugme: [["Denizini gör", () => o.denizAc(m.gun, m.bas)]] });
  }
  // Günün balıkları: çizim, ad ve en iyi saat
  function baliklar(baslik, L) {
    $("balikh").textContent = baslik; const el = $("balikl");
    el.innerHTML = L.length ? L.map((x) => `<button type="button" data-id="${x.id}"><img src="${x.resim}" alt="" loading="lazy" decoding="async"><b>${o.esc(x.ad)}</b><small>${o.esc(x.alt)}</small></button>`).join("") : `<p class="not">Bu gün için öne çıkan bir tür yok. Türler sayfasından hepsine bakabilirsin.</p>`;
    el.scrollLeft = 0;
  }
  window.BR_BUGUN = { kur, yaz, iz, baliklar, izAl, suan };
})();
