// Deniz izinin çizimi ve penceresi. Hesap data/iz.js içinde.
// İz, logodaki derinlik halkalarıdır: halkaları dalga oyar, rüzgâr estiği yöne çeker, dış çemberdeki nokta saati gösterir.
// Aynı deniz hep aynı izi verir; rastgele hiçbir şey eklenmez.
(function () {
  "use strict";
  const TAU = Math.PI * 2, I = window.BR_IZ, $ = (id) => document.getElementById(id);
  const durgun = matchMedia("(prefers-reduced-motion: reduce)"), gece = () => document.documentElement.hasAttribute("data-gece");
  const KAT = [1, 0.82, 0.65, 0.49, 0.34, 0.2];
  const RENK = ["#E3F0F4", "#CBE4EC", "#A3CFDE", "#5FA6C2", "#1F76A6", "#0B4672"], GECE = ["#0F2C44", "#143C5B", "#1B5179", "#256B9B", "#3B8DC0", "#8CCDEB"];
  const BOS = { d: 0, r: 0, y: 0, b: 1013, s: 15 };

  // k'ıncı halkanın köşeleri (merkez 0,0; en dış halka yaklaşık R). t: saniye, yalnız Bugün ekranındaki canlı iz için
  function noktalar(iz, k, R, t, n) {
    const z = iz || BOS, r = z.r || 0, d = z.d == null ? 0.15 : z.d, a = ((z.y || 0) + 90) * (Math.PI / 180); // rüzgârın gittiği yön, kuzey yukarıda
    const uz = Math.min(0.2, r / 170), oy = Math.min(0.17, 0.014 + d * 0.075), f = (t || 0) * (0.12 + Math.min(0.5, r / 60));
    const p1 = a + 0.16 * Math.sin(f), p2 = ((z.b || 1013) - 1000) * 0.33 + f * 0.5, p3 = (z.s || 15) * 0.6 - f * 0.35;
    const kay = (1 - k) * R * Math.min(0.24, r / 130), cx = Math.cos(a) * kay, cy = Math.sin(a) * kay, P = [];
    for (let i = 0; i < n; i++) {
      const q = (i / n) * TAU;
      const m = 1 + uz * 0.7 * Math.cos(2 * (q - a)) + oy * (Math.sin(3 * q + p1) + 0.6 * Math.sin(5 * q + p2 - k * 2.2) + 0.32 * Math.sin(8 * q + p3 + k * 3) * Math.min(1, d + 0.15));
      P.push([cx + Math.cos(q) * R * k * m * 0.86, cy + Math.sin(q) * R * k * m * 0.86]);
    }
    return P;
  }
  const yuvarla = (P, f0, f) => { // köşelerin ortasından geçen yumuşak kapalı eğri
    const n = P.length, or = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ilk = or(P[n - 1], P[0]);
    f0(ilk[0], ilk[1]); for (let i = 0; i < n; i++) { const o = or(P[i], P[(i + 1) % n]); f(P[i][0], P[i][1], o[0], o[1]); }
  };
  const nokta = (t, R) => { const q = (t / 24) * TAU + Math.PI / 2; return [Math.cos(q) * R, Math.sin(q) * R]; }; // 12.00 yukarıda, 00.00 aşağıda

  // Kayıtlardaki küçük iz. saat:false verilirse çember ve saat noktası çizilmez (paylaşım kartı)
  function svg(iz, boy, o) {
    const s = (x) => x.toFixed(1), saat = !o || o.saat !== false, R = saat ? 40 : 48;
    let g = "";
    KAT.forEach((k, i) => { let d = ""; yuvarla(noktalar(iz, k, R, 0, 40), (x, y) => { d = `M${s(x)} ${s(y)}`; }, (a, b, c, e) => { d += `Q${s(a)} ${s(b)} ${s(c)} ${s(e)}`; }); g += `<path class="izh h${i}" style="--i:${i}" d="${d}Z"/>`; });
    if (saat) { const [x, y] = nokta(iz.t, 47); g += `<circle class="izc" r="47"/><circle class="izn" cx="${s(x)}" cy="${s(y)}" r="3.6"/>`; }
    return `<svg class="iz" width="${boy}" height="${boy}" viewBox="-52 -52 104 104" aria-hidden="true">${g}</svg>`;
  }
  // Tuvale çizim. renk: iç halkadan dışa 6 renk; m: 0-1 açılma
  function ciz(c, iz, R, o) {
    const C = (o && o.renk) || (gece() ? GECE : RENK), t = (o && o.t) || 0, m = o && o.m != null ? o.m : 1;
    KAT.forEach((k, i) => {
      const q = Math.max(0, Math.min(1, m * 1.9 - (KAT.length - 1 - i) * 0.18)); if (!q) return;
      c.fillStyle = C[i]; c.globalAlpha = q; c.beginPath();
      yuvarla(noktalar(iz, k * (0.7 + 0.3 * q), R, t, 56), (x, y) => c.moveTo(x, y), (a, b, d, e) => c.quadraticCurveTo(a, b, d, e)); c.fill();
    });
    c.globalAlpha = 1;
  }

  /* ---------- sözler ---------- */
  const PUS = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"], sy = (x, n) => x.toFixed(n).replace(".", ",");
  const AD = { dalga: "Dalga", ruzgar: "Rüzgâr", yon: "Rüzgârın yönü", vakit: "Vakit", basinc: "Basınç", su: "Deniz suyu" };
  const deger = { dalga: (x) => sy(x, 1) + " m", ruzgar: (x) => x + " km/sa", yon: (x) => PUS[Math.round(x / 45) % 8], vakit: (x) => I.DILIM[x], basinc: (x) => x, su: (x) => Math.round(x) + "°" };
  const yaz = (k, x) => (x == null ? "Bilinmiyor" : deger[k](x));
  const saatYaz = (t) => { const k = Math.round(t * 60); return String(Math.floor(k / 60) % 24).padStart(2, "0") + ":" + String(k % 60).padStart(2, "0"); };
  const ozet = (iz) => [iz.d != null && "Dalga " + sy(iz.d, 1) + " m", "rüzgâr " + (iz.y != null && iz.r >= 6 ? PUS[Math.round(iz.y / 45) % 8] + " " : "") + iz.r + " km/sa", I.DILIM[iz.v]].filter(Boolean).join(", ");

  /* ---------- pencere ---------- */
  let D = null;
  function pencere() {
    if (D) return D;
    D = document.createElement("dialog"); D.id = "izdlg"; D.setAttribute("aria-labelledby", "izb"); document.body.appendChild(D);
    D.addEventListener("click", (e) => { if (e.target === D || e.target.closest("[data-izk]")) D.close(); });
    return D;
  }
  // o: { iz, baslik, alt, yeni, es: {iz, ad, k}, ad, dugme: [[yazı, işlev]] }
  function ac(o) {
    const p = pencere(), e = o.es, esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
    const satir = e ? e.k.L.map((x) => `<tr class="${x.ayni ? "ay" : x.ayni === false ? "fa" : "bi"}"><th scope="row">${AD[x.k]}</th><td>${esc(yaz(x.k, x.a))}</td><td>${esc(yaz(x.k, x.b))}</td><td><span>${x.ayni ? "Benzer" : x.ayni === false ? "Farklı" : "–"}</span></td></tr>`).join("")
      : [["dalga", o.iz.d], ["ruzgar", o.iz.r], ["yon", o.iz.y], ["vakit", o.iz.v], ["basinc", I.gidis(o.iz.e)], ["su", o.iz.s]].map(([k, x]) => `<tr><th scope="row">${AD[k]}</th><td>${esc(yaz(k, x))}</td></tr>`).join("");
    p.innerHTML = `<div class="izic${o.yeni ? " yeni" : ""}"><button type="button" class="x" data-izk aria-label="Kapat">×</button>
<div class="izr${e ? " cift" : ""}">${svg(o.iz, e ? 132 : 210)}${e ? svg(e.iz, 132) : ""}</div>
<h2 id="izb">${esc(o.baslik)}</h2>${o.alt ? `<p class="izalt">${esc(o.alt)}</p>` : ""}
<table class="izt">${e ? `<thead><tr><td></td><th scope="col">${esc(o.ad)}</th><th scope="col">${esc(e.ad)}</th><td></td></tr></thead>` : ""}<tbody>${satir}</tbody></table>
<p class="not">${e ? "Benzer koşullar aynı avı getirir demek değildir; balık sözü vermez. " : "Halkaları dalga oyar, rüzgâr estiği yöne çeker. Dıştaki nokta saattir: 12 yukarıda, gece yarısı aşağıda. "}Değerler o saatin bölge tahminidir, ölçüm değildir.</p>
<div class="izd">${(o.dugme || []).map((b, i) => `<button type="button" class="btn${i ? " g" : ""}" data-izd="${i}">${esc(b[0])}</button>`).join("")}</div></div>`;
    p.querySelectorAll("[data-izd]").forEach((b) => { b.onclick = () => { p.close(); o.dugme[+b.dataset.izd][1](); }; });
    if (!p.open) p.showModal(); p.scrollTop = 0;
  }

  window.BR_IZC = { svg, ciz, ac, ozet, saatYaz, nokta, durgun, gece, yaz, AD };
})();
