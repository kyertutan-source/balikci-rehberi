// Haritadaki rüzgâr: hangi noktalar için tahmin alınacağı, saatin seçilmesi ve ara değerler. Ekrandan bağımsızdır, test edilir.
// Seçilen saat (şimdi, +3, +6, sabah) aynı tahminin başka bir saatidir; seçince yeni istek çıkmaz.
// Kural: istenen saatin tahmini yoksa ya da tahmin ESKI_SA saatten önce alındıysa rüzgâr oynatılmaz.

export const ESKI_SA = 6;
const SAAT = 36e5;
const SABAH = 6, UFUK = 32; // sabah: Türkiye saatiyle 06.00; tahmin ertesi sabahı da kapsar
const ADIM = [0.25, 0.5, 1, 2, 4]; // derece; 0,25 yaklaşık 25 km
const BLOK = 1; // istek hep tam derecelik (yaklaşık 100 km) bloklar içindir; bakılan yerin kendisi ya da konum isteğe girmez
const COK = 48; // bir istekte en çok nokta

// Görünen alanı örten ızgara. Köşeler sabit bir kafese oturur; aynı yere dönünce aynı istek çıkar.
export function izgara([b0, g0, d0, k0]) {
  const [b, g] = [b0, g0].map((v) => Math.floor(v / BLOK) * BLOK), [d, k] = [d0, k0].map((v) => Math.ceil(v / BLOK) * BLOK);
  for (const adim of ADIM) {
    const x0 = Math.floor(b / adim + 1e-9), y0 = Math.floor(g / adim + 1e-9), nx = Math.ceil(d / adim - 1e-9) - x0 + 1, ny = Math.ceil(k / adim - 1e-9) - y0 + 1;
    if (nx * ny > COK && adim !== ADIM[ADIM.length - 1]) continue;
    const y = (v) => Math.round(v * adim * 100) / 100;
    return { adim, x0: y(x0), y0: y(y0), nx: Math.max(nx, 2), ny: Math.max(ny, 2) };
  }
}
export const kapsar = (i, [b, g, d, k]) => i.x0 <= b && i.y0 <= g && i.x0 + (i.nx - 1) * i.adim >= d && i.y0 + (i.ny - 1) * i.adim >= k;

export function adres(i) {
  const la = [], lo = [];
  for (let y = 0; y < i.ny; y++) for (let x = 0; x < i.nx; x++) { la.push(+(i.y0 + y * i.adim).toFixed(2)); lo.push(+(i.x0 + x * i.adim).toFixed(2)); }
  return `https://api.open-meteo.com/v1/forecast?latitude=${la.join(",")}&longitude=${lo.join(",")}&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh&timeformat=unixtime&timezone=GMT&past_hours=1&forecast_hours=${UFUK}`;
}

// Yanıtı küçük bir kayda çevirir; eksik noktası olan yanıt kullanılmaz
export function coz(i, yanit, alindi) {
  const L = Array.isArray(yanit) ? yanit : [yanit];
  if (L.length !== i.nx * i.ny) throw new Error("rüzgâr yanıtı eksik");
  const saat = L[0].hourly.time.map((t) => t * 1000);
  return { ...i, alindi, saat, hiz: L.map((n) => n.hourly.wind_speed_10m), yon: L.map((n) => n.hourly.wind_direction_10m) };
}

// Seçimin gösterdiği an. Türkiye yıl boyu UTC+3'tür.
export function hedef(secim, simdi) {
  if (secim === "3" || secim === "6") return simdi + secim * SAAT;
  if (secim !== "sabah") return simdi;
  const gun = 24 * SAAT, t = Math.floor((simdi + 3 * SAAT) / gun) * gun + (SABAH - 3) * SAAT;
  return t > simdi + SAAT / 2 ? t : t + gun;
}

// İstenen saatin alanı: her nokta için doğuya (u) ve kuzeye (v) giden hız. Yoksa null.
export function simdiki(v, simdi, an = simdi) {
  if (!v || simdi - v.alindi > ESKI_SA * SAAT || simdi < v.alindi - SAAT) return null;
  const s = v.saat.findIndex((t) => Math.abs(an - t) <= SAAT / 2);
  if (s < 0) return null;
  const u = [], w = [];
  for (let n = 0; n < v.nx * v.ny; n++) {
    const h = v.hiz[n][s], y = v.yon[n][s];
    if (h == null || y == null) return null;
    const r = (y * Math.PI) / 180; // yön, rüzgârın estiği taraftır
    u.push(-h * Math.sin(r)); w.push(-h * Math.cos(r));
  }
  return { x0: v.x0, y0: v.y0, adim: v.adim, nx: v.nx, ny: v.ny, u, v: w, saat: v.saat[s], alindi: v.alindi };
}

export function oku(a, lon, lat) {
  const kis = (q, n) => Math.min(Math.max(q, 0), n - 1.000001);
  const x = kis((lon - a.x0) / a.adim, a.nx), y = kis((lat - a.y0) / a.adim, a.ny), i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, n = j * a.nx + i;
  const ara = (d) => (d[n] * (1 - p) + d[n + 1] * p) * (1 - q) + (d[n + a.nx] * (1 - p) + d[n + a.nx + 1] * p) * q;
  return [ara(a.u), ara(a.v)];
}

const YON = ["kuzeyden", "kuzeydoğudan", "doğudan", "güneydoğudan", "güneyden", "güneybatıdan", "batıdan", "kuzeybatıdan"];
export function anlat([u, v]) {
  const hiz = Math.hypot(u, v), nereden = ((Math.atan2(-u, -v) * 180) / Math.PI + 360) % 360;
  return { hiz, nereden, soz: hiz < 1 ? "Rüzgâr çok hafif" : `Rüzgâr ${YON[Math.round(nereden / 45) % 8]} ${Math.round(hiz)} km/sa` };
}
