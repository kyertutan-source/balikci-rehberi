// Açılış: ay hilali gibi kıvrılan balık bir tur yüzer, ışığı suda halka halka yayılır, ad yazılır ve doğrudan Bugün görünür.
// Uygulama arkada yüklenmeye devam eder; dokununca hemen geçilir.
(() => {
  "use strict";
  const W = document.getElementById("welcome"), L = window.BR_LOGO;
  // src/gorunum.js çubuk renklerini açılış bitince uygulamanın görünümüne çevirir
  const acildi = () => dispatchEvent(new Event("brh-acildi"));
  if (!W) { acildi(); return; }
  let seen = false;
  try { seen = sessionStorage.getItem("brh-wel") === "1"; } catch (e) {}
  if (seen || location.hash || !L) { W.remove(); acildi(); return; }

  const SURE = 2.1, EN_COK = 3500, AD = "Balıkçının Rehberi", ILK = [6, 36, 63]; // ILK: Android açılış ekranının rengi (acilis_zemin)
  const cv = W.querySelector("canvas"), c = cv.getContext("2d");
  const durgun = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const balik = new Path2D(L.balik), TAM = Math.PI * 2;
  const kes = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const yumusak = (x) => 1 - Math.pow(1 - x, 3), gidis = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const gecis = (h, q) => `rgb(${rgb(h).map((v, i) => Math.round(ILK[i] + (v - ILK[i]) * q)).join()})`;
  let bitti = false, kare = 0, zaman = 0, once = 0;

  function ciz(t) {
    const w = W.clientWidth, h = W.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2.5);
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    c.setTransform(r, 0, 0, r, 0, 0);
    // Zemin ortada aydınlanır; üst ve alt kenar telefonun çubuklarıyla aynı renkte kalır
    const d = yumusak(kes(t, 0, 0.7)), z = c.createLinearGradient(0, 0, 0, h);
    z.addColorStop(0, gecis(L.zemin[0], 0)); z.addColorStop(0.43, gecis("#0B3D66", d)); z.addColorStop(1, gecis(L.zemin[0], 0));
    c.fillStyle = z; c.fillRect(0, 0, w, h);
    // İlk kare Android'in kendi açılış simgesiyle aynı yer ve boydadır (200 dp, tam orta); oradan büyür.
    const k = gidis(kes(t, 0.05, 1.15)), son = Math.min(w * 0.72, 320), boyut = 200 + (son - 200) * k, S = boyut / 512;
    const cx = w / 2, cy = h * (0.5 - 0.07 * k);
    // Ay ışığı
    const isik = kes(t, 0.35, 1.3);
    if (isik > 0) {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, boyut * 1.25);
      g.addColorStop(0, `rgba(125,191,214,${0.2 * isik})`); g.addColorStop(1, "rgba(125,191,214,0)");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }
    // Suda yayılan halkalar
    c.lineWidth = 1.25;
    for (let i = 0; i < 5; i++) {
      const q = yumusak(kes(t, 0.4 + i * 0.13, 1.45 + i * 0.13)); if (q <= 0) continue;
      c.globalAlpha = (0.42 - i * 0.07) * Math.min(1, q * 1.6); c.strokeStyle = "#7DBFD6";
      c.beginPath(); c.arc(cx, cy, boyut * (0.3 + (0.17 + i * 0.16) * q), 0, TAM); c.stroke();
    }
    c.globalAlpha = 1;
    // Balık başının baktığı yöne doğru bir tam tur yüzer
    c.save(); c.translate(cx, cy); c.rotate(-TAM * gidis(kes(t, 0.1, 1.35))); c.scale(S, S); c.translate(-256, -256);
    const g = c.createLinearGradient(...L.yon); L.sedef.forEach(([o, renk]) => g.addColorStop(o, renk));
    c.fillStyle = g; c.fill(balik);
    c.fillStyle = L.gozRenk; c.beginPath(); c.arc(...L.goz, 0, TAM); c.fill();
    c.restore();
    // Uygulamanın adı harf harf
    const boy = Math.min(30, w * 0.074), y = Math.min(h * 0.43 + son * 0.66, h * 0.88);
    c.save(); c.font = `600 ${boy}px Archivo, system-ui, sans-serif`; c.textBaseline = "middle"; c.fillStyle = "#FFFFFF";
    const x = (w - c.measureText(AD).width) / 2;
    [...AD].forEach((harf, i) => {
      const q = yumusak(kes(t, 1.0 + i * 0.02, 1.35 + i * 0.02));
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
    W.classList.add("out"); acildi(); setTimeout(() => W.remove(), 400);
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
  // İlk kare çizildi: Android kendi açılış ekranını şimdi kaldırabilir (src/gorunum.js iletir)
  dispatchEvent(new Event("brh-cizildi"));
  setTimeout(kapat, EN_COK);
})();
