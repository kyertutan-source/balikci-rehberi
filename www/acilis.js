// Açılış: derinlik halkaları açılır, balık belirir, ad yazılır ve doğrudan Bugün sayfası görünür.
// Uygulama arkada yüklenmeye devam eder; dokununca hemen geçilir.
(() => {
  "use strict";
  const W = document.getElementById("welcome"), L = window.BR_LOGO;
  if (!W) return;
  let seen = false;
  try { seen = sessionStorage.getItem("brh-wel") === "1"; } catch (e) {}
  if (seen || location.hash || !L) { W.remove(); return; }

  const SURE = 2.0, EN_COK = 3500, AD = "Balıkçının Rehberi";
  const cv = W.querySelector("canvas"), c = cv.getContext("2d");
  const durgun = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const yol = (d) => new Path2D(d), halka = L.halka.map(yol), balik = L.balik.map(yol);
  const kes = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const yumusak = (x) => 1 - Math.pow(1 - x, 3), gidis = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let bitti = false, kare = 0, zaman = 0, once = 0;

  function ciz(t) {
    const w = W.clientWidth, h = W.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2.5);
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.fillStyle = L.zemin; c.fillRect(0, 0, w, h);
    // İlk kare Android'in kendi açılış simgesiyle aynı yer ve boydadır (200 dp, tam orta); oradan büyür.
    const k = gidis(kes(t, 0.05, 0.95)), son = Math.min(w * 0.86, 360), S = (200 + (son - 200) * k) / 512;
    const cx = w / 2, cy = h * (0.5 - 0.08 * k);
    const kat = (p, renk, q, ek) => {
      if (q <= 0) return;
      const m = (0.55 + 0.45 * yumusak(q)) * ek;
      c.save(); c.globalAlpha = Math.min(1, q * 2.2);
      c.translate(cx, cy); c.scale(S * m, S * m); c.translate(-256, -256);
      c.fillStyle = renk; c.fill(p); c.restore();
    };
    [[2.5, "#F3F8F9"], [1.9, "#F0F7F8"], [1.42, "#EEF6F7"]].forEach(([m, renk], i) => kat(halka[0], renk, kes(t, 0.6 + (2 - i) * 0.1, 1.4 + (2 - i) * 0.1), m));
    const n = halka.length;
    halka.forEach((p, i) => kat(p, L.halkaRenk[i], kes(t, 0.12 + (n - 1 - i) * 0.09, 0.85 + (n - 1 - i) * 0.09), 1));
    c.save(); c.translate(cx, cy); c.scale(S, S); c.translate(-256, -256);
    balik.forEach((p, i) => { c.fillStyle = L.balikRenk[i]; c.fill(p); });
    c.fillStyle = "#fff"; c.beginPath(); c.arc(L.goz[0], L.goz[1], 10, 0, 7); c.fill();
    c.restore();
    // Uygulamanın adı harf harf
    const boy = Math.min(30, w * 0.074), y = Math.min(h * 0.42 + (son / 512) * 300, h * 0.86);
    c.save(); c.font = `600 ${boy}px Archivo, system-ui, sans-serif`; c.textBaseline = "middle"; c.fillStyle = "#06263F";
    const x = (w - c.measureText(AD).width) / 2;
    [...AD].forEach((harf, i) => {
      const q = yumusak(kes(t, 0.95 + i * 0.02, 1.3 + i * 0.02));
      if (q <= 0) return;
      c.globalAlpha = q;
      c.fillText(harf, x + c.measureText(AD.slice(0, i + 1)).width - c.measureText(harf).width, y + (1 - q) * 14);
    });
    c.restore();
  }
  function kapat() {
    if (bitti) return;
    bitti = true; cancelAnimationFrame(kare);
    try { sessionStorage.setItem("brh-wel", "1"); } catch (e) {}
    W.classList.add("out"); setTimeout(() => W.remove(), 400);
  }
  function adim(su) {
    // Uygulama yüklenirken takılan kareler atlanmasın: bir kare en çok 40 ms ilerletir
    if (once) zaman += Math.min(su - once, 40) / 1000;
    once = su; ciz(Math.min(zaman, SURE));
    if (zaman >= SURE) { setTimeout(kapat, 150); return; }
    kare = requestAnimationFrame(adim);
  }
  W.addEventListener("click", kapat);
  if (document.fonts) document.fonts.load("600 30px Archivo", AD).catch(() => {});
  if (durgun) { ciz(SURE); setTimeout(kapat, 900); } else { ciz(0); kare = requestAnimationFrame(adim); }
  setTimeout(kapat, EN_COK);
})();
