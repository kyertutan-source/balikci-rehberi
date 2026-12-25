// Rehber çizimlerinin veriyle eşleşmesi, saatlik verim hesabı ve takım dolabının yedeği.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { yedekYaz, yedekOku, takimTemizle } from "../src/yedek-bicim.js";

const kok = new URL("../www/", import.meta.url), oku = (y) => readFileSync(new URL(y, kok), "utf8");
class Bos { observe() {} unobserve() {} disconnect() {} }
const w = { matchMedia: () => ({ matches: false, addEventListener() {} }), IntersectionObserver: Bos, requestAnimationFrame() {}, console, Math, Set, Map };
w.window = w; vm.createContext(w);
for (const y of ["data/bolgeler.js", "data/turler-ek.js", "data/turler-ek2.js", "data/teknikler.js", "data/dugumler.js", "data/skor.js", "data/balik-cizim.js", "stil-sahne.js", "dugum-sahne.js", "simge.js"]) vm.runInContext(oku(y), w, { filename: y });
const html = oku("index.html");
// index.html içindeki temel türler ve ek dosyalardaki türler
const turler = [...new Set([...html.slice(html.indexOf("const SP=["), html.indexOf("function status(")).matchAll(/\bid:"([a-z_]+)",ad:/g)].map((m) => m[1]))];

test("her stil sahnesinin teknik metni, her tekniğin sahnesi var", () => {
  const L = [...w.BR_STIL.LISTE], T = Object.keys(w.BR_TEKNIK.T);
  assert.deepEqual([...L].sort(), [...T].sort());
  for (const k of L) { const s = w.BR_STIL.S[k]; assert.ok(s.faz.length >= 3, k); assert.ok(s.faz.every((f) => f[0] > 0 && f[1].length > 15), k); assert.ok(s.y.length, k); }
});

test("her türün çizimi var ve tek renk degrade kimlikleri çakışmıyor", () => {
  assert.ok(turler.length > 50, "tür listesi okunamadı");
  const idler = new Set(w.BR_CIZIM.idler), eksik = turler.filter((id) => !idler.has(id));
  assert.deepEqual(eksik, []);
  for (const id of w.BR_CIZIM.idler) { const s = w.BR_CIZIM.svg(id); assert.doesNotMatch(s, /NaN|undefined/, id); for (const [, u] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(s.includes(`id="${u}"`), id + " " + u); }
  for (const id of Object.keys(w.BR_TEKNIK.TUR)) assert.ok(idler.has(id), id);
});

test("her düğümün çizim motoru var, bütün adımları çizilebiliyor", () => {
  for (const d of w.BR_DUGUM.D) { const k = w.BR_DUGUM_SAHNE.K[d.id]; assert.ok(k, d.id); for (let a = 0; a < d.adim.length; a++) for (const q of [0, .3, .7, 1]) { const L = []; k(L, a, q); assert.ok(L.length > 0, `${d.id} ${a} ${q}`); assert.ok(L.every((p) => Number.isFinite(p.z)), `${d.id} ${a} ${q}`); } }
});

test("saatlik verim: 24 saat, 0–1 arası, tepe gün doğumu ya da batımında; sert rüzgâr düşürür", () => {
  const sp = { id: "levrek" }, H = [...Array(24)].map((_, h) => ({ h, wind: 8, gust: 12, rain: 0 }));
  const a = w.BR_SKOR.saatlik(sp, H, 6.5, 18.5, 9);
  assert.equal(a.S.length, 24); assert.ok(a.S.every((s) => s.v >= 0 && s.v <= 1));
  const tepe = a.S.reduce((m, s, i) => (s.v > a.S[m].v ? i : m), 0);
  assert.ok((tepe >= 5 && tepe <= 8) || (tepe >= 16 && tepe <= 19), String(tepe));
  assert.ok(a.S[7].v > a.S[13].v && a.S[13].v > a.S[1].v);
  const sert = H.map((h) => (h.h < 12 ? { ...h, wind: 45, gust: 70 } : h)), b = w.BR_SKOR.saatlik(sp, sert, 6.5, 18.5);
  assert.ok(b.S[7].v < a.S[7].v); assert.equal(b.pen.ad, "gün batımı");
  assert.ok(w.BR_SKOR.saatlik({ id: "kalamar" }, H, 6.5, 18.5).S[21].v > a.S[21].v, "gece beslenen tür");
  assert.equal(w.BR_SKOR.saatlik(sp, null, 6.5, 18.5).hava, false);
});

test("takım dolabı yedeğe girer, geri okunur, bozuk satır yedeği durdurmaz", async () => {
  const T = [{ id: "t1", tur: "kamis", ad: "LRF kamışı", ozellik: "2,10 m, 1–7 g", not: "", adet: 1, created: 5 }, { id: "t2", tur: "sahte", ad: "Şeffaf maket", ozellik: "", not: "gece", adet: 3, created: 6 }];
  let s = ""; const r = await yedekYaz([], [], async () => null, async (p) => { s += p; }, T);
  assert.equal(r.takim, 2); assert.equal(r.bayt, s.length);
  const g = await yedekOku(new Blob([s])); assert.deepEqual(g.takimlar, T); assert.equal(g.tam, true);
  const b = await yedekOku(new Blob([s.replace('"ad":"LRF', '"xd":"LRF')])); assert.equal(b.takimlar.length, 1); assert.equal(b.tam, false);
  // Takım satırı olmayan eski yedek de tam sayılır
  let e = ""; await yedekYaz([], [], async () => null, async (p) => { e += p; }); assert.equal((await yedekOku(new Blob([e.replace(',"takim":0', "")]))).tam, true);
  assert.equal(takimTemizle({ id: "a", ad: " " }), null); assert.equal(takimTemizle({ id: "a", ad: "x", tur: "yok", adet: -4 }).tur, "diger"); assert.equal(takimTemizle({ id: "a", ad: "x", adet: -4 }).adet, 1);
});
