// Harita karolarını arka planda hazırlar: renkli derinlik ve kademeli uydu görüntüsü. Ana ekran takılmasın diye ayrı işçidedir.
import { renk, KIYI_M } from "./derinlik-renk.js";

const PAY = 2, V = 256, G = V + 2 * PAY, SINIR = 48;
const bellek = new Map();
// Çözülen karolar kısa süre saklanır: yakınlaşınca aynı kaba karo defalarca kullanılır
function sakla(ad, yap) {
  let p = bellek.get(ad);
  if (p) bellek.delete(ad); else { p = yap(); p.catch(() => bellek.delete(ad)); }
  bellek.set(ad, p);
  if (bellek.size > SINIR) bellek.delete(bellek.keys().next().value);
  return p;
}
const resim = (b) => createImageBitmap(new Blob([b], { type: "image/webp" }));
const katlar = (p) => sakla("d" + p.ad, async () => {
  const r = await resim(p.veri), c = new OffscreenCanvas(G, 3 * G), x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(r, 0, 0);
  const d = x.getImageData(0, 0, G, 3 * G).data, o = new Uint8Array(3 * G * G);
  for (let i = 0; i < o.length; i++) o[i] = d[i * 4];
  return o;
});

const RN = 1024, PALET = new Uint8ClampedArray(RN * 3);
for (let i = 0; i < RN; i++) PALET.set(renk((i / (RN - 1)) * 255), i * 3);

// Kübik B-spline: 115 m'lik kareler yakınlaşınca basamak ya da baklava deseni vermez
function agirlik(n, bas, adim) {
  const I = new Int32Array(n), W = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const s = bas + (i + 0.5) * adim + PAY - 0.5, j = Math.floor(s), t = s - j, u = 1 - t;
    I[i] = j - 1;
    W.set([u * u * u, 3 * t * t * t - 6 * t * t + 4, 3 * u * u * u - 6 * u * u + 4, t * t * t].map((v) => v / 6), i * 4);
  }
  return [I, W];
}
function buyut(o, kat, n, bx, by, adim) {
  const [X, A] = agirlik(n, bx, adim), [Y, B] = agirlik(n, by, adim), y0 = Math.max(Y[0], 0), y1 = Math.min(Y[n - 1] + 3, G - 1);
  const ara = new Float32Array((y1 - y0 + 1) * n), c = new Float32Array(n * n), sin = (v, e) => (v < 0 ? 0 : v > e ? e : v);
  for (let y = y0; y <= y1; y++) for (let i = 0, s = (kat * G + y) * G, h = (y - y0) * n; i < n; i++) {
    const j = X[i], k = i * 4;
    ara[h + i] = o[s + sin(j, G - 1)] * A[k] + o[s + sin(j + 1, G - 1)] * A[k + 1] + o[s + sin(j + 2, G - 1)] * A[k + 2] + o[s + sin(j + 3, G - 1)] * A[k + 3];
  }
  for (let y = 0; y < n; y++) {
    const k = y * 4, h = [0, 1, 2, 3].map((q) => (sin(Y[y] + q, y1) - y0) * n);
    for (let i = 0; i < n; i++) c[y * n + i] = ara[h[0] + i] * B[k] + ara[h[1] + i] * B[k + 1] + ara[h[2] + i] * B[k + 2] + ara[h[3] + i] * B[k + 3];
  }
  return c;
}
// Verinin bittiği düz kenar görünmesin: karonun her satır ve sütunu için 0-1 saydamlık, kenara "pay" derece kala azalır
const DERIN_SINIR = [23.3, 33.8, 42.95, 43.1], UYDU_SINIR = [25.6, 35.75, 44.85, 42.2];
const yumusa = (v) => { const t = Math.min(Math.max(v, 0), 1); return t * t * (3 - 2 * t); };
function kenar(z, x, y, n, [b, g, d, k], pay) {
  const s = 2 ** z, X = new Float32Array(n), Y = new Float32Array(n); let tam = true;
  for (let i = 0; i < n; i++) {
    const lon = ((x + (i + 0.5) / n) / s) * 360 - 180, lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + (i + 0.5) / n)) / s))) * 180) / Math.PI;
    X[i] = yumusa(Math.min(lon - b, d - lon) / pay); Y[i] = yumusa(Math.min(lat - g, k - lat) / pay);
    if (X[i] < 1 || Y[i] < 1) tam = false;
  }
  return tam ? null : [X, Y];
}
async function derinlik({ z, x, y, n, p }) {
  const o = await katlar(p), k = 2 ** (z - p.z), adim = V / k / n, bx = (x / k - p.x) * V, by = (y / k - p.y) * V;
  const [d, m, g] = [0, 1, 2].map((i) => buyut(o, i, n, bx, by, adim)), r = new ImageData(n, n), q = r.data, K = kenar(z, x, y, n, DERIN_SINIR, 0.9);
  for (let i = 0, j = 0; i < d.length; i++, j += 4) {
    // Kıyıya 200 m kala renk silinir: orada veri karayla karışmıştır, altındaki harita ya da fotoğraf görünür
    let a = ((m[i] / 255) * KIYI_M - 20) / 180; if (a <= 0) continue;
    if (a > 1) a = 1; a = a * a * (3 - 2 * a);
    const e = Math.min(Math.max((d[i] / 255) * (RN - 1) + 0.5, 0), RN - 1) | 0, s = (g[i] - 128) / 128;
    for (let c = 0; c < 3; c++) { const v = PALET[e * 3 + c]; q[j + c] = s < 0 ? v * (1 + s * 0.42) : v + (255 - v) * s * 0.3; }
    q[j + 3] = a * 255 * (K ? K[0][i % n] * K[1][(i / n) | 0] : 1);
  }
  return createImageBitmap(r);
}
// Kabadan inceye üst üste çizilir; ince karonun olmadığı yerde kabası büyütülmüş olarak kalır
async function uydu({ z, x, y, n, L }) {
  const c = new OffscreenCanvas(n, n), t = c.getContext("2d"); t.imageSmoothingQuality = "high";
  const R = await Promise.all(L.map((p) => sakla("u" + p.ad, () => resim(p.veri)).catch(() => null)));
  R.forEach((r, i) => { if (!r) return; const p = L[i], k = 2 ** (z - p.z), b = r.width / k; t.drawImage(r, (x / k - p.x) * r.width, (y / k - p.y) * r.height, b, b, 0, 0, n, n); });
  const K = kenar(z, x, y, n, UYDU_SINIR, 0.5);
  if (K) { const v = t.getImageData(0, 0, n, n), q = v.data; for (let i = 0; i < n * n; i++) q[i * 4 + 3] *= K[0][i % n] * K[1][(i / n) | 0]; t.putImageData(v, 0, 0); }
  return c.transferToImageBitmap();
}
self.onmessage = async ({ data: m }) => {
  try {
    if (m.is === "ham") { const o = (await katlar(m.p)).slice(); self.postMessage({ no: m.no, o }, [o.buffer]); return; }
    const o = await (m.is === "uydu" ? uydu(m) : derinlik(m));
    self.postMessage({ no: m.no, o }, [o]);
  } catch (e) { self.postMessage({ no: m.no, hata: String(e && e.message) }); }
};
