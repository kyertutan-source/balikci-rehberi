import test from "node:test";
import assert from "node:assert/strict";
import { yedekYaz, yedekOku, fotolariOku } from "../src/yedek-bicim.js";

const kayit = (id, o) => ({ id, tarih: "2026-12-20", reg: "ant", yer: "", tur: "levrek", yon: "kiyi", adet: 1, boy: 0, kg: 0, yem: "", not: "", birak: false, ay: "", foto: "", created: 1, hava: "", ...o });
async function yaz(kayitlar, fotolar) {
  const p = [];
  const r = await yedekYaz(kayitlar, async (id) => fotolar[id], async (s) => { p.push(s); });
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
