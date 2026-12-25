import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const window = {};
vm.runInNewContext(await readFile(new URL("../www/karsilastir.js", import.meta.url), "utf8"), { window });
const SOZ = { uygun: "Uygun", orta: "Orta", zayif: "Zayıf", yasak: "Yasak", yok: "Değerlendirilemiyor" };
const x = (ad, k, o) => ({ ad, k, soz: SOZ[k], bekle: false, bolge: { id: ad, ad: ad + " ilçesi" }, ruzgar: 10, dalga: 0.5, uyari: [], ...o });
const oz = (...L) => window.BR_KARSI.ozet(L, "Bugün");

test("kararı daha iyi olan öne çıkar", () => {
  const s = oz(x("A", "orta"), x("B", "uygun"), x("C", "zayif"));
  assert.equal(s.tip, "kazanan"); assert.equal(s.kazanan, 1);
  assert.match(s.baslik, /Bugün daha uygun görünen: B/);
});

test("yasak ve karar verilemeyen avlak öne çıkmaz", () => {
  assert.equal(oz(x("A", "yasak"), x("B", "orta")).kazanan, 1);
  assert.match(oz(x("A", "yasak"), x("B", "orta")).once[0], /Yasak alan: A/);
  const tek = oz(x("A", "yok"), x("B", "uygun"));
  assert.deepEqual([tek.tip, tek.kazanan], ["tek", -1]);
  assert.match(tek.not[0], /A için karar verilemiyor/);
  assert.equal(oz(x("A", "yok"), x("B", "yok")).tip, "yok");
  assert.equal(oz(x("A", "yasak"), x("B", "yasak")).tip, "yasak");
  assert.equal(oz(x("A", "yasak"), x("B", "yok")).tip, "yok");
});

test("hepsi zayıfsa hiçbiri önerilmez, uyarı önce gelir", () => {
  const s = oz(x("A", "zayif", { uyari: ["Fırtına"] }), x("B", "zayif", { uyari: ["Fırtına"] }));
  assert.deepEqual([s.tip, s.kazanan], ["zayif", -1]);
  assert.deepEqual([...s.once], ["Fırtına: A ve B."]);
});

test("eşitlikte kazanan yok; yalnız belirgin tahmin farkı yazılır", () => {
  const s = oz(x("A", "uygun", { ruzgar: 8 }), x("B", "uygun", { ruzgar: 16 }));
  assert.deepEqual([s.tip, s.kazanan], ["esit", -1]);
  assert.match(s.not.join(" "), /Rüzgâr tahmini daha düşük olan: A \(8 km\/sa\)/);
  assert.equal(oz(x("A", "uygun", { ruzgar: 8 }), x("B", "uygun", { ruzgar: 12 })).not.length, 0);
  assert.equal(oz(x("A", "uygun", { dalga: null }), x("B", "uygun", { dalga: 2 })).not.length, 0);
});

test("aynı ilçenin havasını kullananlar söylenir", () => {
  const bolge = { id: "ant_kemer", ad: "Kemer" };
  const s = oz(x("A", "uygun", { bolge }), x("B", "uygun", { bolge }));
  assert.equal(s.not.length, 1);
  assert.match(s.not[0], /A ve B için aynı ilçenin tahmini kullanılıyor \(Kemer\)/);
  assert.match(oz(x("A", "uygun", { bolge }), x("B", "orta", { bolge })).not.join(" "), /karar farkı ilçe havasından değil/);
});

test("hava gelmeden sonuç söylenmez, yasak yine önce yazılır", () => {
  const s = oz(x("A", "yasak"), x("B", "yok", { bekle: true }));
  assert.equal(s.tip, "bekle"); assert.equal(s.once.length, 1);
});

test("adında virgül olan avlak iki avlak gibi yazılmaz", () => {
  assert.equal(oz(x("Koy", "uygun"), x("Lara sahili, Sera", "uygun")).baslik, "Koy ve “Lara sahili, Sera” eşit: Uygun");
});
