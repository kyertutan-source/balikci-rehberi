import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const window = {};
for (const f of ["bolgeler", "kapali", "skor", "karar"]) vm.runInNewContext(await readFile(new URL(`../www/data/${f}.js`, import.meta.url), "utf8"), { window });
const { hava, avlak, alan, kosul, yasal, tam } = window.BR_KARAR;
const w = (o) => ({ wind: 8, gust: 14, rain: 5, mm: 0, code: 1, hi: 20, lo: 12, wave: 0.4, alerts: [], ...o });
const H = (o, ek) => hava({ w: w(o), puan: 95, at: 0, simdi: 0, deniz: true, yon: "kiyi", ...ek });
const iyi = { konumlu: true, alan: { ic: null, yakin: null }, yasal: "", kosul: "", tur: [{ puan: 80 }], gecti: false };

test("veri yokken ya da eskiyken karar verilmez", () => {
  assert.equal(hava({ w: null, puan: 95 }).k, "yok");
  const at = 1e12;
  assert.equal(H({}, { at, simdi: at + 11 * 36e5 }).k, "uygun");
  assert.equal(H({}, { at, simdi: at + 13 * 36e5 }).k, "yok");
  assert.equal(avlak({ ...iyi, konumlu: false, hava: H({}) }).k, "yok");
});

test("dalga bilinmiyorsa kıyıda en fazla orta, teknede karar yok", () => {
  assert.equal(H({ wave: null }).k, "orta");
  assert.equal(H({ wave: null }, { yon: "tekne" }).k, "yok");
  assert.equal(H({ wave: null }, { deniz: false }).k, "uygun");
});

test("uyarı puanı ne olursa olsun kararı düşürür", () => {
  const u = (lvl, tur) => ({ alerts: [{ lvl, tur, ad: "Uyarı" }] });
  assert.equal(H(u(1, "dalga")).k, "orta");
  assert.equal(H(u(1, "dalga"), { yon: "tekne" }).k, "zayif");
  assert.equal(H(u(2, "firtina")).k, "zayif");
  assert.deepEqual([70, 69, 45, 44].map((puan) => H({}, { puan }).k), ["uygun", "orta", "orta", "zayif"]);
});

test("sert rüzgarda tekneye çıkılmaz, kıyıda neden yazılır", () => {
  assert.equal(H({ wind: 29 }, { yon: "tekne" }).k, "zayif");
  assert.equal(H({ wind: 28 }, { yon: "tekne" }).k, "uygun");
  assert.equal(H({ wind: 30 }, { yon: "tekne", deniz: false }).k, "zayif");
  assert.match(H({ wind: 30 }).neden.join(" "), /Sert rüzgar \(30 km\/sa\)/);
  assert.equal(H({ wind: 45, alerts: [{ lvl: 1, tur: "ruzgar", ad: "Kuvvetli rüzgar" }] }).neden.length, 1);
});

test("ham tahminde boş alan varsa gün eksik sayılır", () => {
  const f = { daily: { time: ["2026-12-25"], weather_code: [1], temperature_2m_max: [20], temperature_2m_min: [12], wind_speed_10m_max: [8], wind_gusts_10m_max: [14], precipitation_sum: [0] } };
  assert.equal(tam(f, "2026-12-25"), true);
  assert.equal(tam(f, "2026-12-26"), false);
  f.daily.wind_speed_10m_max[0] = null;
  assert.equal(tam(f, "2026-12-25"), false);
  assert.equal(tam(null, "2026-12-25"), false);
});

test("yasak alan her şeyin önünde gelir", () => {
  const K = window.BR_KAPALI, ic = alan(36.4590, 30.5495, K);
  assert.equal(ic.ic && ic.ic.id, "ucadalar");
  assert.equal(avlak({ ...iyi, alan: ic, hava: hava({ w: null }) }).k, "yasak");
  assert.equal(avlak({ ...iyi, yasal: "yasak", hava: H({}) }).k, "yasak");
  const y = alan(36.4650, 30.5495, K);
  assert.deepEqual([y.ic, y.yakin && y.yakin.id], [null, "ucadalar"]);
  assert.equal(avlak({ ...iyi, alan: y, hava: H({}) }).k, "orta");
  const u = alan(36.6, 30.56, K);
  assert.deepEqual([u.ic, u.yakin], [null, null]);
});

test("sınırı bilinmeyen yer yasağı kesin 'gidilir' dedirtmez", () => {
  const k = kosul({ yakin: ["ant_kas"], su: "deniz", yon: "kiyi", ay: 12, gun: 25 });
  assert.match(k, /Kekova/);
  const o = avlak({ ...iyi, kosul: k, hava: H({}) });
  assert.deepEqual([o.k, o.baslik], ["orta", "önce yasağı kontrol et"]);
  assert.equal(kosul({ yakin: ["ant_kemer"], su: "deniz", yon: "kiyi", ay: 12, gun: 25 }), "");
  assert.equal(kosul({ yakin: [], su: "gol", yon: "kiyi", ay: 2, gun: 28 }), "");
  assert.ok(kosul({ yakin: [], su: "gol", yon: "kiyi", ay: 3, gun: 1 }));
  const src = window.BR_REG.map((r) => r.id);
  for (const id of ["mug_akyaka", "ant_kas", "ant_demre", "fet", "mug_gocek", "mug_datca", "mug_marmaris", "edi_enez", "cnk_gelibolu", "ist", "cnk"]) assert.ok(src.includes(id), id);
});

test("dönemi yazılı yasal koşul yalnız o tarihlerde geçerli", () => {
  const y = { d: "Koşullu: 1 Nisan–15 Kasım", donem: [["04-01", "11-15"]] };
  assert.deepEqual([yasal(y, 3, 31), yasal(y, 4, 1), yasal(y, 11, 15), yasal(y, 12, 25)], ["", "kosullu", "kosullu", ""]);
  const kis = { d: "Yasak", donem: [["12-01", "02-28"]] };
  assert.deepEqual([yasal(kis, 1, 10), yasal(kis, 6, 1)], ["yasak", ""]);
  assert.deepEqual([yasal({ d: "Koşullu" }, 1, 1), yasal({ d: "Kayıtlı yasak yok" }, 1, 1), yasal(undefined, 1, 1)], ["kosullu", "", ""]);
});

test("tür bilinmiyorsa yalnız hava için konuşur; uygun tür ya da saat yoksa düşer", () => {
  assert.equal(avlak({ ...iyi, hava: H({}) }).baslik, "gidilir");
  assert.equal(avlak({ ...iyi, tur: null, hava: H({}) }).baslik, "hava uygun");
  assert.equal(avlak({ ...iyi, tur: [], hava: H({}) }).k, "orta");
  assert.equal(avlak({ ...iyi, gecti: true, hava: H({}) }).k, "orta");
});

test("biten saat penceresi önerilmez", () => {
  const S = window.BR_SKOR, sp = { id: "levrek" };
  assert.equal(S.pencere(sp, [], 8, 18).ad, "gün doğumu");
  assert.equal(S.pencere(sp, [], 8, 18, 12).ad, "gün batımı");
  assert.equal(S.pencere(sp, [], 8, 18, 19.5), null);
  assert.equal(S.pencere({ id: "kalamar" }, [], 8, 18, 19.5).ad, "gece");
});
