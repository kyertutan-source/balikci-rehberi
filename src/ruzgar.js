// Haritanın üstünde akan rüzgâr çizgileri. Çizgiler o saatin tahmininden hesaplanır; tahmin yoksa hiçbir şey oynamaz.
// Pil için: saniyede en çok 30 kare, harita görünmüyorken ve harita kaydırılırken durur.
import { izgara, kapsar, adres, coz, simdiki, oku, anlat, hedef } from "./ruzgar-veri.js";

const DEPO = "brh-ruzgar", IZ = 34, KARE = 1000 / 30, N = 18, GECIS = 900;
// Hız basamakları (km/sa): renk yalnız sert havada değişir
const HIZ = [[0, null], [29, ["#FFC24B", "#A65A00"]], [39, ["#FF6B57", "#C22A1C"]]];
const saatYaz = (t) => new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

// [çizgi, kontur]: koyu zeminde beyaz, açık zeminde lacivert
const ACIK = ["#FFFFFF", "rgba(3,24,42,.8)"], KOYU = ["#05213D", "rgba(255,255,255,.75)"];

/** durum({hal, secim, soz, saat, alindi, nereden, oynuyor}) her değişiklikte çağrılır. hal: kapali | bekliyor | var | yok */
export function ruzgarKur(map, durum) {
  const c = document.createElement("canvas"), kutu = map.getContainer();
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .25s";
  c.setAttribute("aria-hidden", "true");
  map.getCanvasContainer().after(c);
  const x = c.getContext("2d"), az = matchMedia("(prefers-reduced-motion: reduce)");
  let acik = false, dur = az.matches, zemin = "duz", kara = null, secim = "0", eskiHiz = null, gecisAn = 0, veri = null, alan = null, hiz = null, P = [], W = 0, H = 0, kare = 0, sonKare = 0, gorunur = true, kayiyor = false, istek = 0, bekle = 0, hataAn = 0;
  try { veri = JSON.parse(localStorage.getItem(DEPO)); } catch { veri = null; }

  const sinir = () => { const b = map.getBounds(); return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]; };
  function bildir(hal) {
    if (hal !== "var") { durum({ hal, secim }); return; }
    const m = map.getCenter(), a = anlat(oku(alan, m.lng, m.lat));
    durum({ hal, ...a, saat: saatYaz(alan.saat), alindi: saatYaz(alan.alindi), oynuyor: !dur, secim });
  }
  const yeni = (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.o = 30 + Math.random() * 80; p.iz = []; p.s = 0; return p; };
  // Ekranı kaba bir ızgaraya bölüp rüzgârı bir kez hesaplar; her karede yalnız ara değer alınır
  function hazirla() {
    const r = Math.min(devicePixelRatio || 1, 2);
    eskiHiz = null;
    W = kutu.clientWidth; H = kutu.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
    hiz = ornekle(); karaBak();
    P = Array.from({ length: Math.round(Math.min(240, Math.max(80, (W * H) / 1700))) }, () => yeni({}));
  }
  // Renkli derinlikte kara açık, deniz koyudur; çizgi bulunduğu yere göre renk alır
  function karaBak() {
    kara = null; if (zemin !== "derin" || !map.getLayer("tr-kara")) return;
    const L = ["tr-kara", "an-kara"], K = [];
    for (let j = 0; j < 2 * N; j++) for (let i = 0; i < 2 * N; i++) K.push(map.queryRenderedFeatures([((i + 0.5) / (2 * N)) * W, ((j + 0.5) / (2 * N)) * H], { layers: L }).length > 0);
    kara = K;
  }
  const goz = (v, en) => Math.min(Math.max((v / en) * 2 * N, 0), 2 * N - 1) | 0;
  const acikta = (px, py) => zemin === "foto" || (zemin === "derin" && !(kara && kara[goz(py, H) * 2 * N + goz(px, W)]));
  function ornekle() {
    const L = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const q = map.unproject([(i / N) * W, (j / N) * H]); L.push(oku(alan, q.lng, q.lat)); }
    return L;
  }
  function yerel(px, py) {
    const a = Math.min(Math.max((px / W) * N, 0), N - 1e-6), b = Math.min(Math.max((py / H) * N, 0), N - 1e-6), i = a | 0, j = b | 0, p = a - i, q = b - j, n = j * (N + 1) + i;
    const al = (T, k) => (T[n][k] * (1 - p) + T[n + 1][k] * p) * (1 - q) + (T[n + N + 1][k] * (1 - p) + T[n + N + 2][k] * p) * q;
    // Saat değişince çizgiler yeni yöne yumuşak döner
    const t = eskiHiz ? Math.min((performance.now() - gecisAn) / GECIS, 1) : 1;
    if (t >= 1) { eskiHiz = null; return [al(hiz, 0), al(hiz, 1)]; }
    return [0, 1].map((k) => al(eskiHiz, k) * (1 - t) + al(hiz, k) * t);
  }
  function ilerle(p) {
    const [u, v] = yerel(p.x, p.y), h = Math.hypot(u, v);
    // Görünür hız rüzgârla artar ama fırtınada bile izlenebilir kalır
    const k = h ? (0.55 + 2.1 * Math.min(h / 45, 1.4)) / h : 0;
    p.iz.push(p.x, p.y); if (p.iz.length > IZ * 2) p.iz.splice(0, 2);
    p.s = h; p.x += u * k; p.y -= v * k;
    if (--p.o < 0 || p.x < -8 || p.y < -8 || p.x > W + 8 || p.y > H + 8) yeni(p);
  }
  // Her çizgi başa doğru kalınlaşır; altındaki ince kontur onu fotoğrafın ve renkli denizin üstünde de okutur
  function ciz() {
    x.clearRect(0, 0, W, H); x.lineCap = "round"; x.lineJoin = "round";
    const yol = (L, a, b) => {
      x.beginPath();
      for (const p of L) {
        const n = p.iz.length / 2; if (n < 3) continue;
        const i0 = Math.floor(a * (n - 1)), i1 = Math.ceil(b * (n - 1));
        x.moveTo(p.iz[i0 * 2], p.iz[i0 * 2 + 1]);
        for (let i = i0 + 1; i <= i1; i++) x.lineTo(p.iz[i * 2], p.iz[i * 2 + 1]);
      }
      x.stroke();
    };
    const [B, A] = [true, false].map((k) => P.filter((p) => acikta(p.x, p.y) === k));
    for (const [L, r] of [[B, ACIK], [A, KOYU]]) { x.strokeStyle = r[1]; x.globalAlpha = 0.4; x.lineWidth = 3.5; yol(L, 0.6, 1); }
    HIZ.forEach(([alt, r], i) => {
      const ust = HIZ[i + 1] ? HIZ[i + 1][0] : Infinity;
      for (const [M, k] of [[B, ACIK], [A, KOYU]]) {
        const L = M.filter((p) => p.s >= alt && p.s < ust); if (!L.length) continue;
        x.strokeStyle = r ? r[k === ACIK ? 0 : 1] : k[0];
        for (const [a, b, op, en] of [[0, 0.4, 0.22, 0.9], [0.35, 0.72, 0.55, 1.4], [0.68, 1, 1, 2.1]]) { x.globalAlpha = op; x.lineWidth = en; yol(L, a, b); }
      }
    });
    x.globalAlpha = 1;
  }
  function oklar() { // duran görünüm: seyrek oklar
    x.clearRect(0, 0, W, H); x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
    for (let py = 40; py < H; py += 72) for (let px = 36; px < W; px += 72) {
      const [u, v] = yerel(px, py), h = Math.hypot(u, v); if (h < 1) continue;
      const a = u / h, b = -v / h, L = 8 + Math.min(h, 60) / 5, ux = px + a * L, uy = py + b * L;
      x.moveTo(px - a * L, py - b * L); x.lineTo(ux, uy);
      x.moveTo(ux - a * 6 - b * 4, uy - b * 6 + a * 4); x.lineTo(ux, uy); x.lineTo(ux - a * 6 + b * 4, uy - b * 6 - a * 4);
    }
    const r = zemin === "duz" ? KOYU : ACIK; x.strokeStyle = r[1]; x.lineWidth = 5; x.stroke(); x.strokeStyle = r[0]; x.lineWidth = 2.4; x.stroke();
  }
  const calisabilir = () => acik && alan && gorunur && !kayiyor && !document.hidden;
  function tik(t) {
    kare = 0;
    if (!calisabilir() || dur) return;
    if (t - sonKare >= KARE - 3) {
      sonKare = t;
      if (Math.abs(hedef(secim, Date.now()) - alan.saat) > 45 * 6e4) { tazele(); if (!alan) return; }
      for (const p of P) ilerle(p);
      ciz();
    }
    kare = requestAnimationFrame(tik);
  }
  function calistir() {
    c.style.opacity = acik && alan && !kayiyor ? 1 : 0;
    if (!calisabilir()) return;
    if (dur) oklar(); else if (!kare) kare = requestAnimationFrame(tik);
  }
  // Elde uygun tahmin varsa onu kullanır, yoksa ister. Alınamazsa eskisi canlıymış gibi oynatılmaz.
  async function tazele(yalnizSaat) {
    if (!acik) return;
    const s = sinir(), i = izgara(s);
    const uygun = (v) => v && kapsar(v, s) && v.adim <= i.adim * 2.5 && simdiki(v, Date.now(), hedef(secim, Date.now()));
    const goster = () => { alan = uygun(veri) || null; if (alan) { if (yalnizSaat && P.length && W === kutu.clientWidth) hiz = ornekle(); else hazirla(); bildir("var"); } calistir(); return alan; };
    if (goster() && Date.now() - veri.alindi < 36e5) return;
    if (Date.now() - hataAn < 3e4) { if (!alan) bildir("yok"); return; }
    if (!alan) bildir("bekliyor");
    const no = ++istek, ac = new AbortController(), tm = setTimeout(() => ac.abort(), 12000);
    try {
      const r = await fetch(adres(i), { signal: ac.signal }); if (!r.ok) throw new Error("http " + r.status);
      const v = coz(i, await r.json(), Date.now());
      if (no !== istek || !acik) return;
      veri = v; try { localStorage.setItem(DEPO, JSON.stringify(v)); } catch { /* yer yoksa yalnız bellekte kalır */ }
    } catch (e) { if (no !== istek || !acik) return; hataAn = Date.now(); console.warn("rüzgâr:", e && e.message); } finally { clearTimeout(tm); }
    if (!goster()) bildir("yok");
  }
  map.on("idle", () => { if (acik && alan && !kayiyor && zemin === "derin") karaBak(); });
  map.on("movestart", () => { kayiyor = true; calistir(); });
  const durdu = () => { kayiyor = false; if (!acik) return; clearTimeout(bekle); bekle = setTimeout(() => tazele(), 180); };
  map.on("moveend", durdu); map.on("resize", durdu);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tazele(); });
  new IntersectionObserver((L) => { gorunur = L[L.length - 1].isIntersecting; calistir(); }).observe(kutu);
  window.addEventListener("online", () => { hataAn = 0; tazele(); });
  return {
    ac(a) { acik = a; if (a) { hataAn = 0; tazele(); } else { istek++; alan = null; calistir(); bildir("kapali"); } },
    oynat(o) { dur = !o; if (alan) { bildir("var"); calistir(); } },
    saat(k) {
      if (k === secim) return; secim = k;
      const e = hiz, w = W, h = H; tazele(true);
      if (alan && e && w === W && h === H && !dur) { eskiHiz = e; gecisAn = performance.now(); }
    },
    renk(z) { zemin = z; karaBak(); if (dur) calistir(); },
    get oynuyor() { return !!kare; },
  };
}
