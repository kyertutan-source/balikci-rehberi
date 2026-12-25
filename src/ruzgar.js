// Haritanın üstünde akan rüzgâr çizgileri. Çizgiler o saatin tahmininden hesaplanır; tahmin yoksa hiçbir şey oynamaz.
// Pil için: saniyede en çok 30 kare, harita görünmüyorken ve harita kaydırılırken durur.
import { izgara, kapsar, adres, coz, simdiki, oku, anlat } from "./ruzgar-veri.js";

const DEPO = "brh-ruzgar", IZ = 22, KARE = 1000 / 30, N = 18;
const saatYaz = (t) => new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** durum({hal, soz, saat, alindi, nereden, oynuyor}) her değişiklikte çağrılır. hal: kapali | bekliyor | var | yok */
export function ruzgarKur(map, durum) {
  const c = document.createElement("canvas"), kutu = map.getContainer();
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .25s";
  c.setAttribute("aria-hidden", "true");
  map.getCanvasContainer().after(c);
  const x = c.getContext("2d"), az = matchMedia("(prefers-reduced-motion: reduce)");
  let acik = false, dur = az.matches, renk = "#05213D", veri = null, alan = null, hiz = null, P = [], W = 0, H = 0, kare = 0, sonKare = 0, gorunur = true, kayiyor = false, istek = 0, bekle = 0, hataAn = 0;
  try { veri = JSON.parse(localStorage.getItem(DEPO)); } catch { veri = null; }

  const sinir = () => { const b = map.getBounds(); return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]; };
  function bildir(hal) {
    if (hal !== "var") { durum({ hal }); return; }
    const m = map.getCenter(), a = anlat(oku(alan, m.lng, m.lat));
    durum({ hal, ...a, saat: saatYaz(alan.saat), alindi: saatYaz(alan.alindi), oynuyor: !dur });
  }
  const yeni = (p) => { p.x = Math.random() * W; p.y = Math.random() * H; p.o = 20 + Math.random() * 70; p.iz = []; return p; };
  // Ekranı kaba bir ızgaraya bölüp rüzgârı bir kez hesaplar; her karede yalnız ara değer alınır
  function hazirla() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = kutu.clientWidth; H = kutu.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
    hiz = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const q = map.unproject([(i / N) * W, (j / N) * H]); hiz.push(oku(alan, q.lng, q.lat)); }
    P = Array.from({ length: Math.round(Math.min(340, Math.max(100, (W * H) / 1250))) }, () => yeni({}));
  }
  function yerel(px, py) {
    const a = Math.min(Math.max((px / W) * N, 0), N - 1e-6), b = Math.min(Math.max((py / H) * N, 0), N - 1e-6), i = a | 0, j = b | 0, p = a - i, q = b - j, n = j * (N + 1) + i;
    const A = hiz[n], B = hiz[n + 1], C = hiz[n + N + 1], D = hiz[n + N + 2];
    return [0, 1].map((k) => (A[k] * (1 - p) + B[k] * p) * (1 - q) + (C[k] * (1 - p) + D[k] * p) * q);
  }
  function ilerle(p) {
    const [u, v] = yerel(p.x, p.y), h = Math.hypot(u, v);
    // Görünür hız rüzgârla artar ama fırtınada bile izlenebilir kalır
    const k = h ? (0.35 + 2.1 * Math.min(h / 45, 1.4)) / h : 0;
    p.iz.push(p.x, p.y); if (p.iz.length > IZ * 2) p.iz.splice(0, 2);
    p.x += u * k; p.y -= v * k;
    if (--p.o < 0 || p.x < -8 || p.y < -8 || p.x > W + 8 || p.y > H + 8) yeni(p);
  }
  function ciz() {
    x.clearRect(0, 0, W, H); x.strokeStyle = renk; x.lineCap = "round"; x.lineWidth = 1.7;
    for (const [a, b, op] of [[0, 0.45, 0.22], [0.4, 0.75, 0.5], [0.7, 1, 0.9]]) {
      x.globalAlpha = op; x.beginPath();
      for (const p of P) {
        const n = p.iz.length / 2; if (n < 3) continue;
        const i0 = Math.floor(a * (n - 1)), i1 = Math.ceil(b * (n - 1));
        x.moveTo(p.iz[i0 * 2], p.iz[i0 * 2 + 1]);
        for (let i = i0 + 1; i <= i1; i++) x.lineTo(p.iz[i * 2], p.iz[i * 2 + 1]);
      }
      x.stroke();
    }
    x.globalAlpha = 1;
  }
  function oklar() { // duran görünüm: seyrek oklar
    x.clearRect(0, 0, W, H); x.strokeStyle = renk; x.lineCap = "round"; x.lineWidth = 2; x.globalAlpha = 0.85; x.beginPath();
    for (let py = 40; py < H; py += 72) for (let px = 36; px < W; px += 72) {
      const [u, v] = yerel(px, py), h = Math.hypot(u, v); if (h < 1) continue;
      const a = u / h, b = -v / h, L = 8 + Math.min(h, 60) / 5, ux = px + a * L, uy = py + b * L;
      x.moveTo(px - a * L, py - b * L); x.lineTo(ux, uy);
      x.moveTo(ux - a * 6 - b * 4, uy - b * 6 + a * 4); x.lineTo(ux, uy); x.lineTo(ux - a * 6 + b * 4, uy - b * 6 - a * 4);
    }
    x.stroke(); x.globalAlpha = 1;
  }
  const calisabilir = () => acik && alan && gorunur && !kayiyor && !document.hidden;
  function tik(t) {
    kare = 0;
    if (!calisabilir() || dur) return;
    if (t - sonKare >= KARE - 3) {
      sonKare = t;
      if (Date.now() - alan.saat > 45 * 6e4) { tazele(); if (!alan) return; }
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
  async function tazele() {
    if (!acik) return;
    const s = sinir(), i = izgara(s);
    const uygun = (v) => v && kapsar(v, s) && v.adim <= i.adim * 2.5 && simdiki(v, Date.now());
    const goster = () => { alan = uygun(veri) || null; if (alan) { hazirla(); bildir("var"); } calistir(); return alan; };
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
  map.on("movestart", () => { kayiyor = true; calistir(); });
  const durdu = () => { kayiyor = false; if (!acik) return; clearTimeout(bekle); bekle = setTimeout(tazele, 180); };
  map.on("moveend", durdu); map.on("resize", durdu);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tazele(); });
  new IntersectionObserver((L) => { gorunur = L[L.length - 1].isIntersecting; calistir(); }).observe(kutu);
  window.addEventListener("online", () => { hataAn = 0; tazele(); });
  return {
    ac(a) { acik = a; if (a) { hataAn = 0; tazele(); } else { istek++; alan = null; calistir(); bildir("kapali"); } },
    oynat(o) { dur = !o; if (alan) { bildir("var"); calistir(); } },
    renk(r) { renk = r; if (dur) calistir(); },
    get oynuyor() { return !!kare; },
  };
}
