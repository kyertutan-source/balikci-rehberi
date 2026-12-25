import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { bilgi, basinc } from "../src/gelgit.js";

const window = {};
for (const f of ["bolgeler", "gelgit-veri"]) vm.runInNewContext(await readFile(new URL(`../www/data/${f}.js`, import.meta.url), "utf8"), { window });
const V = window.BR_GELGIT_VERI, bolge = (id) => window.BR_REG.find((r) => r.id === id);

test("Antalya'da saatler bağımsız hesapla aynı", () => {
  // Beklenen değerler aynı sabitlerle UTide 0.3 (Python) kütüphanesinden, dakikalık adımla (UTC)
  const beklenen = {
    "2026-12-25": [["2026-12-25T03:21Z", -12], ["2026-12-25T09:16Z", 4.9], ["2026-12-25T14:43Z", -8.2]],
    "2027-01-02": [["2027-01-01T22:34Z", -3.2], ["2027-01-02T03:59Z", 0.8], ["2027-01-02T09:38Z", -3.9], ["2027-01-02T16:47Z", 6.8]],
  };
  for (const [gun, L] of Object.entries(beklenen)) {
    const u = bilgi(bolge("ant"), gun, V).uclar;
    assert.equal(u.pop().ertesi, true);
    assert.equal(u.length, L.length);
    L.forEach(([t, cm], i) => {
      assert.ok(Math.abs(u[i].t - new Date(t)) <= 120_000, `${gun} ${i}`);
      assert.ok(Math.abs(u[i].cm - cm) < 0.2, `${gun} ${i}`);
    });
  }
});

test("bir yıl boyunca gelgit küçük kalır ve her gün hesaplanır", () => {
  for (let i = 0; i < 365; i++) {
    const g = bilgi(bolge("ant"), new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), V);
    assert.ok(g.uclar.length >= 2 && g.uclar.filter((u) => u.ertesi).length === 1 && g.fark > 1 && g.fark < 30, String(i));
  }
});

test("saat yalnız Antalya kıyısında; diğer kıyıda kaynaklı fark, gölde hiçbir şey", () => {
  for (const r of window.BR_REG) {
    const g = bilgi(r, "2026-12-25", V);
    if (!r.su.includes("deniz")) { assert.equal(g, null, r.id); continue; }
    assert.equal(g.tur, r.il === "Antalya" ? "saat" : "aralik", r.id);
    const k = (g.ist || g.yer).kaynak;
    assert.ok(k.ad && /^https:/.test(k.url), r.id);
    if (g.yer) assert.ok(g.yer.dz.some((d) => r.dz.includes(d)), r.id);
  }
});

test("basınç etkisi yalnız Ege ve Akdeniz'de", () => {
  assert.equal(basinc(bolge("ant"), 1003), 10);
  assert.equal(basinc(bolge("izm"), 1023), -10);
  assert.equal(basinc(bolge("sam"), 1003), null);
  assert.equal(basinc(bolge("cnk"), 1003), null);
  assert.equal(basinc(bolge("ant"), null), null);
});
