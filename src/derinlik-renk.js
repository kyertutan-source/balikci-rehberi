// Derinlik renkleri ve verinin sayı kodu. Hem haritanın hem ölçek çubuğunun hem de işçinin kaynağı burasıdır.
// Kod, scripts/harita/derinlik_renk.py ile aynı: 0-255 arası, sığda ayrıntılı, derinde kaba (logaritmik).
const EN = Math.log1p(5000 / 12);
export const kod = (m) => (Math.log1p(Math.max(m, 0) / 12) / EN) * 255;
export const metre = (k) => 12 * Math.expm1((k / 255) * EN);
export const KIYI_M = 800; // ikinci katın üst sınırı: kıyıya uzaklık (m)

// Açık sudan turkuaza, oradan geceye: açıktan koyuya tek yönlü gider, renk körlüğünde de sırası okunur
export const RENK = [[0, 206, 245, 238], [10, 150, 234, 228], [20, 98, 218, 221], [50, 38, 198, 214], [100, 22, 164, 214], [200, 28, 121, 203], [500, 38, 82, 176], [1000, 45, 55, 145], [2000, 38, 33, 105], [4000, 22, 15, 64]];

export function renk(k) {
  const m = metre(k);
  let i = 1; while (i < RENK.length - 1 && RENK[i][0] < m) i++;
  const a = RENK[i - 1], b = RENK[i], t = Math.min(Math.max((k - kod(a[0])) / (kod(b[0]) - kod(a[0])), 0), 1);
  return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * t);
}
export const hex = (m) => "#" + renk(kod(m)).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
/** Ölçek çubuğunda bir derinliğin yeri, yüzde */
export const yer = (m) => (kod(Math.min(m, 4000)) / kod(4000)) * 100;
export const gecis = (yon = "to right") => `linear-gradient(${yon},${RENK.map(([m]) => `${hex(m)} ${yer(m).toFixed(1)}%`).join(",")})`;
