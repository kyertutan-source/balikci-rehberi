import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { yedekYaz, yedekOku } from "../src/yedek-bicim.js";

globalThis.window = globalThis;
for (const f of ["deniz", "iz"]) (0, eval)(readFileSync(new URL(`../www/data/${f}.js`, import.meta.url), "utf8"));
const { yap, temizle, kiyas, ara, arsivle, seri, vakit } = globalThis.BR_IZ;

const DOG = 7, BAT = 18;
const ham = (gunler, f = {}) => {
  const time = gunler.flatMap((g) => Array.from({ length: 24 }, (_, i) => `${g}T${String(i).padStart(2, "0")}:00`)), d = (v) => time.map(() => v);
  return { at: 1, f: { hourly: { time, wind_speed_10m: d(12), wind_direction_10m: d(220), pressure_msl: d(1014), ...f.f } }, m: f.m === null ? null : { hourly: { time, wave_height: d(0.6), sea_surface_temperature: d(19), ...f.m } } };
};
const iz = (o = {}) => ({ t: 17, v: "aksam", d: 0.6, r: 14, y: 220, b: 1014, e: 0, s: 19, ...o });

test("iz o saatin tahmininden çıkar, bilinmeyen değer boş kalır", () => {
  const S = BR_DENIZ.gun(ham(["2026-12-25"], { m: null }), "2026-12-25"), z = yap(S, 17.5, DOG, BAT);
  assert.deepEqual(z, { t: 17.5, v: "aksam", d: null, r: 12, y: 220, b: 1014, e: 0, s: null });
  assert.equal(yap(BR_DENIZ.gun({ f: {}, m: {} }, "2026-12-25"), 17, DOG, BAT), null, "rüzgâr yoksa iz yok");
  assert.equal(yap(null, 17, DOG, BAT), null);
});
test("vakit gün doğumu ve batımına göre", () => {
  assert.deepEqual([3, 6.5, 12, 17, 22].map((t) => vakit(t, DOG, BAT)), ["gece", "safak", "gunduz", "aksam", "gece"]);
});
test("benzerlik: vakit ve rüzgâr tutmalı, dalga farklı olmamalı, en çok bir koşul ayrı olabilir", () => {
  assert.equal(kiyas(iz(), iz()).benzer, true);
  assert.equal(kiyas(iz(), iz({ s: 25 })).benzer, true);
  assert.equal(kiyas(iz(), iz({ s: 25, y: 40 })).benzer, false, "iki fark");
  assert.equal(kiyas(iz(), iz({ d: 1.4 })).benzer, false, "dalga");
  assert.equal(kiyas(iz(), iz({ v: "gece" })).benzer, false, "vakit");
  assert.equal(kiyas(iz(), iz({ r: 28 })).benzer, false, "rüzgâr");
  assert.equal(kiyas(iz({ y: 350 }), iz({ y: 10 })).L.find((x) => x.k === "yon").ayni, true, "kuzey çevresi");
});
test("bilinmeyen koşul benzer sayılmaz; çok az bilgiyle benzerlik denmez", () => {
  const k = kiyas(iz({ s: null }), iz());
  assert.equal(k.bilinen, 5); assert.equal(k.L.find((x) => x.k === "su").ayni, null);
  assert.equal(kiyas(iz({ d: null, s: null, e: null }), iz({ d: null })).benzer, false);
});
test("önümüzdeki saatlerde ardışık benzer saatler tek aralık olur, gün sınırında bölünür", () => {
  const S = [16, 17, 18, 21].map((saat) => ({ gun: "2026-12-26", saat, iz: iz({ t: saat, v: saat > 19 ? "gece" : "aksam" }) }));
  const L = ara([{ id: "a", tarih: "2026-11-14", iz: iz() }], S);
  assert.equal(L.length, 1); assert.deepEqual([L[0].gun, L[0].bas, L[0].son, L[0].k.ayni], ["2026-12-26", 16, 19, 6]);
  assert.deepEqual(ara([{ id: "b", iz: iz({ d: 3 }) }], S), []);
});
test("daha çok koşulu tutan aralık, erken olana yeğlenir", () => {
  const S = [{ gun: "2026-12-26", saat: 17, iz: iz({ s: 25 }) }, { gun: "2026-12-28", saat: 17, iz: iz() }];
  assert.equal(ara([{ id: "a", iz: iz() }], S)[0].gun, "2026-12-28");
});
test("arşiv: geçmiş gün sonradan okunur, eskiyen gün silinir, bozuk arşiv sorun çıkarmaz", () => {
  let A = arsivle(null, "ant_kemer", ham(["2026-12-10", "2026-12-11"]), ["2026-12-10", "2026-12-11"]);
  assert.deepEqual(yap(seri(A, "ant_kemer", "2026-12-10"), 17, DOG, BAT), iz({ r: 12 }));
  A = arsivle(A, "ant_kemer", ham(["2026-12-26"]), ["2026-12-26"]);
  assert.deepEqual(Object.keys(A.ant_kemer), ["2026-12-26"]);
  assert.equal(seri(A, "ant_kemer", "2026-12-10"), null); assert.equal(seri(A, "yok", "2026-12-26"), null);
  assert.equal(seri({ a: { g: { dalga: "x" } } }, "a", "g"), null);
  assert.ok(arsivle([], "a", ham(["2026-12-26"]), ["2026-12-26"]).a);
});
test("yedek izi korur, bozuk izi atar, eski kayda iz eklemez", async () => {
  const K = [{ id: "a", tarih: "2026-12-25", tur: "levrek", adet: 1, saat: "17:00", iz: iz() }, { id: "b", tarih: "2026-12-25", tur: "levrek", adet: 1, iz: { v: "ne", r: 5 } }, { id: "c", tarih: "2025-01-01", tur: "levrek", adet: 1 }];
  let m = ""; await yedekYaz(K, [], async () => null, async (s) => { m += s; });
  const o = await yedekOku(new Blob([m]));
  assert.equal(o.tam, true); assert.deepEqual(o.kayitlar[0].iz, iz()); assert.ok(!("iz" in o.kayitlar[1])); assert.ok(!("iz" in o.kayitlar[2]));
  assert.equal(temizle({ t: 25, v: "gece", r: 3 }), null); assert.equal(temizle(iz({ d: 999 })).d, null);
});
