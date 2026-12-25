// Avlak türlerinin çizimleri ve harita iğneleri. Çizimler bize aittir; 24 birimlik kutuda, çizgi olarak.
export const SIMGE = {
  mendirek: "M9.4 19.5 10.5 9h3l1.1 10.5M8.5 9h7M10.4 9V5.8L12 4.4l1.6 1.4V9M3.5 19.5h17M17.5 6.2l2.6-1M6.5 6.2l-2.6-1",
  iskele: "M2.5 10h19M6 10v9M12 10v9M18 10v9M6 14.5l6-4.5M12 14.5l6-4.5M9 6.5V10M9 6.5h3",
  burun: "M2.5 19 8 9.5l3 4.2L15.4 5l6.1 14zM15.4 5l-1.6 6 2.7 2.4",
  kumsal: "M4 19.5h16M12.8 19.5 11 6.2M3.6 12.2C4 8 7 5.6 11 6.2s6.3 3.9 5.7 7.8M11 6.2c-2.2 1.6-3.2 4-3 6.6M11 6.2c1.7 1.9 2.3 4.3 1.7 7.2",
  agiz: "M7 3.5c3.5 3.5-2.5 5 .8 9M17 3.5c-3.5 3.5 2.5 5-.8 9M3 17c1.8-1.8 3.6-1.8 5.4 0s3.6 1.8 5.4 0 3.6-1.8 5.4 0L21 18.2",
  gol: "M3 10c1.8-1.8 3.6-1.8 5.4 0s3.6 1.8 5.4 0 3.6-1.8 5.4 0L21 11.2M5.5 15.5c1.7-1.5 3.2-1.5 4.9 0s3.2 1.5 4.9 0 2.4-1.3 3.4-.8M8 5.5h8",
  baraj: "M3 6h18M5.5 6 8 19h8l2.5-13M9.5 6l1 13M14.5 6l-1 13M3 9.5h3M18 9.5h3",
  akarsu: "M6.5 3.5c5 4.5-3 7.5 1.5 12.5 1 1.2 1.3 2.7 1.2 4.5M14 3.5c5 4.5-3 7.5 1.5 12.5 1 1.2 1.3 2.7 1.2 4.5M10.2 7.5c.6 2-.8 3.6-.4 6",
  sig: "M3 14.5h18L18.5 19h-12zM11.5 14.5V4.5l6 7.5h-6M8.5 7.5v4.5",
  liman: "M12 8.5V20M5 13c.2 4.3 3 7 7 7s6.8-2.7 7-7M8.5 11.5h7M14.1 6.4a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 0 1 4.2 0",
  rihtim: "M4 20 16.5 5.5c1.5-1.5 3.5-1 3.5 1V14M20 14v1.5a1.7 1.7 0 1 1-3.4 0M7.4 16l2.2 2",
};
SIMGE.tekne = SIMGE.sig;
const YILDIZ = "M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8L8 13.6l-4.3-4 5.8-.7z";
export const svg = (tip, b = 22) => `<svg width="${b}" height="${b}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SIMGE[tip] || YILDIZ}"/></svg>`;

const RENK = { kaynakli: ["#1B84BE", "#0A3F68"], ben: ["#F0703F", "#B93A17"] };
export const PIN = { w: 46, h: 58, r: 18 };
/**
 * bicim "igne": yeri 250 m içinde bilinen kaynaklı avlak ya da kendi avlağın, ucu yeri gösterir.
 * "yuvarlak": yalnız alanı bilinen kaynaklı avlak. "aday": kaynağı olmayan kayıt, kesikli kenar.
 */
export function pinCiz(tip, bicim, o = 3) {
  const { w, h, r } = PIN, c = document.createElement("canvas"); c.width = w * o; c.height = h * o;
  const x = c.getContext("2d"), igne = bicim === "igne" || bicim === "ben", cy = igne ? 22 : h / 2, cx = w / 2;
  x.scale(o, o);
  const govde = (k) => { x.beginPath(); if (igne) { x.arc(cx, cy, k, Math.PI * 0.8, Math.PI * 0.2); x.quadraticCurveTo(cx + k * 0.42, cy + k * 1.15, cx, cy + k + 13.5 - (r - k)); x.quadraticCurveTo(cx - k * 0.42, cy + k * 1.15, cx + k * Math.cos(Math.PI * 0.8), cy + k * Math.sin(Math.PI * 0.8)); } else x.arc(cx, cy, k, 0, 7); x.closePath(); };
  x.save(); x.shadowColor = "rgba(3,24,42,.45)"; x.shadowBlur = 5 * o; x.shadowOffsetY = 2 * o; x.fillStyle = "#fff"; govde(r); x.fill(); x.restore();
  if (bicim === "aday") {
    x.fillStyle = "#FFF8EC"; govde(r - 1); x.fill();
    x.setLineDash([4.4, 3.15]); x.lineWidth = 2.2; x.strokeStyle = "#B25A00"; govde(r - 2.8); x.stroke(); x.setLineDash([]); x.strokeStyle = "#8A4500";
  } else {
    const [a, b] = RENK[bicim === "ben" ? "ben" : "kaynakli"], g = x.createLinearGradient(0, cy - r, 0, cy + r + (igne ? 10 : 0)); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; govde(r - 2.2); x.fill();
    x.save(); govde(r - 2.2); x.clip(); x.fillStyle = "rgba(255,255,255,.16)"; x.beginPath(); x.ellipse(cx, cy - r * 0.85, r * 1.1, r * 0.8, 0, 0, 7); x.fill(); x.restore();
    x.strokeStyle = "#fff";
  }
  const e = bicim === "aday" ? 0.86 : 0.98;
  x.translate(cx - 12 * e, cy - 12 * e); x.scale(e, e); x.lineWidth = 2; x.lineCap = x.lineJoin = "round";
  const p = new Path2D(SIMGE[tip] || YILDIZ); if (!SIMGE[tip]) { x.fillStyle = "#fff"; x.fill(p); } x.stroke(p);
  return c;
}
export const pinVeri = (tip, bicim, o = 3) => { const c = pinCiz(tip, bicim, o); return c.getContext("2d").getImageData(0, 0, c.width, c.height); };
/** Küme: halkanın dolu bölümü kaynaklı avlakların payı (onda bir adımlarla) */
export function kumeVeri(pay, o = 3) {
  const n = 50, c = document.createElement("canvas"); c.width = c.height = n * o;
  const x = c.getContext("2d"), m = n / 2; x.scale(o, o);
  x.save(); x.shadowColor = "rgba(3,24,42,.4)"; x.shadowBlur = 5 * o; x.shadowOffsetY = 1.5 * o; x.fillStyle = "#fff"; x.beginPath(); x.arc(m, m, 19, 0, 7); x.fill(); x.restore();
  x.lineWidth = 4; x.strokeStyle = "#E7A65A"; x.beginPath(); x.arc(m, m, 16, 0, 7); x.stroke();
  if (pay) { x.strokeStyle = "#0B5A8F"; x.beginPath(); x.arc(m, m, 16, -Math.PI / 2, -Math.PI / 2 + (pay / 10) * 2 * Math.PI); x.stroke(); }
  return x.getImageData(0, 0, n * o, n * o);
}
