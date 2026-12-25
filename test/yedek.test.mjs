import test from "node:test";
import assert from "node:assert/strict";
import { yedekYaz, yedekOku, fotolariOku, avlakTemizle } from "../src/yedek-bicim.js";

const kayit = (id, o) => ({ id, tarih: "2026-12-20", reg: "ant", yer: "", tur: "levrek", yon: "kiyi", adet: 1, boy: 0, kg: 0, yem: "", not: "", birak: false, ay: "", foto: "", created: 1, hava: "", ...o });
async function yaz(kayitlar, fotolar, avlaklar = []) {
  const p = [];
  const r = await yedekYaz(kayitlar, avlaklar, async (id) => fotolar[id], async (s) => { p.push(s); });
  return { r, metin: p.join("") };
}

test("kayıtlar ve fotoğraflar aynen geri gelir", async () => {
  const bytes = new Uint8Array(1_700_000).map((_, i) => (i * 7919) % 256);
  const L = [kayit("l1", { yer: "Şile “mendireği” 🎣\nikinci satır", foto: "p1", boy: 42.5 }), kayit("l2", { not: "ğüşiöç" })];
  const { r, metin } = await yaz(L, { p1: new Blob([bytes], { type: "image/png" }) });
  const f = new Blob([metin]);
  assert.deepEqual([r.kayit, r.foto, r.eksik, r.bayt], [2, 1, 0, f.size]);
  const o = await yedekOku(f);
  assert.equal(o.tam, true);
  assert.deepEqual(o.kayitlar, L);
  const g = {};
  await fotolariOku(f, new Set(["p1"]), async (id, b) => { g[id] = b; });
  assert.equal(g.p1.type, "image/png");
  assert.deepEqual(new Uint8Array(await g.p1.arrayBuffer()), bytes);
});

test("okunamayan fotoğraf eksik sayılır, kayıt korunur", async () => {
  const { r, metin } = await yaz([kayit("l1", { foto: "yok" })], {});
  assert.deepEqual([r.foto, r.eksik], [0, 1]);
  assert.equal((await yedekOku(new Blob([metin]))).kayitlar.length, 1);
});

test("yarım kalmış dosyadan okunabilenler alınır ve belirtilir", async () => {
  const { metin } = await yaz([kayit("l1", { foto: "p1" }), kayit("l2")], { p1: new Blob([new Uint8Array(5000)]) });
  const o = await yedekOku(new Blob([metin.slice(0, -2000)]));
  assert.equal(o.tam, false);
  assert.equal(o.kayitlar.length, 2);
});

test("yedek olmayan ve daha yeni sürüm dosyalar reddedilir", async () => {
  await assert.rejects(yedekOku(new Blob(['{"a":1}'])), { code: "yedek_degil" });
  await assert.rejects(yedekOku(new Blob([])), { code: "yedek_degil" });
  await assert.rejects(yedekOku(new Blob(['{"t":"balikci-yedek","v":99}\n'])), { code: "yeni_surum" });
});

const avlak = (id, o) => ({ id, ad: "Küçük koy 🎣", lat: 36.60123, lon: 30.56321, su: "deniz", yon: "kiyi", hedef: "levrek", not: "sağ kayalık\nşafak", created: 5, ...o });

test("kendi avlakları yedekle gider ve aynen geri gelir", async () => {
  const A = [avlak("k1"), avlak("k2", { ad: "Baraj", su: "gol", yon: "tekne", hedef: "" })];
  const { r, metin } = await yaz([kayit("l1")], {}, A);
  assert.equal(r.avlak, 2);
  const o = await yedekOku(new Blob([metin]));
  assert.deepEqual([o.avlaklar, o.kayitlar.length, o.tam], [A, 1, true]);
  const eksik = metin.split("\n").filter((s) => !s.includes('"k2"')).join("\n");
  assert.equal((await yedekOku(new Blob([eksik]))).tam, false);
});

test("avlak satırı olmayan eski yedek tam sayılır", async () => {
  const eski = ['{"t":"balikci-yedek","v":1}', JSON.stringify({ t: "av", v: kayit("l1") }), '{"t":"son","kayit":1,"foto":0}', ""].join("\n");
  const o = await yedekOku(new Blob([eski]));
  assert.deepEqual([o.tam, o.avlaklar, o.kayitlar.length], [true, [], 1]);
});

test("yeri ya da adı geçersiz avlak alınmaz", () => {
  for (const o of [{ lat: null }, { lat: "36" }, { lon: NaN }, { lon: 400 }, { ad: "  " }, { id: "a b" }]) assert.equal(avlakTemizle(avlak("k1", o)), null);
  assert.equal(avlakTemizle(avlak("k1", { yon: "uçak" })).yon, "kiyi");
});

test("saat yedekten geri gelir; saatsiz eski kayıt değişmez, bozuk saat atılır", async () => {
  const L = [kayit("l1", { saat: "06:40" }), kayit("l2"), kayit("l3", { saat: "25:00" })];
  const o = await yedekOku(new Blob([(await yaz(L, {})).metin]));
  assert.equal(o.tam, true);
  assert.deepEqual(o.kayitlar, [L[0], L[1], kayit("l3")]);
});
