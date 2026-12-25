import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { alanlar, merkezler, kapaliAlanlar, daire, yaricap } from "../src/harita-veri.js";

const window = {};
for (const f of ["bolgeler", "avlaklar-kaynakli", "avlaklar", "kapali"]) vm.runInNewContext(await readFile(new URL(`../www/data/${f}.js`, import.meta.url), "utf8"), { window });
const L = window.BR_AVLAK.L, K = window.BR_KAPALI;
const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.32 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 110.95);

test("avlak kayıtları: kaynağı olmayan kayıt kesin görünemez", () => {
  assert.equal(new Set(L.map((a) => a.id)).size, L.length);
  for (const a of L) {
    assert.ok(window.BR_REG.some((r) => r.id === a.reg), a.id);
    assert.ok(a.lon > 25.5 && a.lon < 44.9 && a.lat > 35.7 && a.lat < 42.3, a.id);
    if (a.durum === "aday") { assert.equal(a.hassas, "bolge", a.id); assert.ok(a.km >= 3, a.id); continue; }
    assert.ok(["kaynakli", "sahada", "ret"].includes(a.durum), a.id);
    assert.ok(a.kaynak && a.kaynak.ad && a.kaynak.url, `${a.id}: kaynak yok`);
  }
  for (const a of L) for (const [k, v] of Object.entries(a.bilgi || {})) assert.ok(v.kaynak && v.kaynak.url, `${a.id}.${k}: kaynak yok`);
});

test("aday avlak alan olarak çizilir, iğne olarak değil", () => {
  assert.equal(alanlar(L).features.length, L.length);
  assert.ok(merkezler(L).features.every((f) => f.properties.kesin === 0));
  // Sentetik kayıtlar: durum tek başına yetmez, hassasiyet de nokta olmalı
  const s = (o) => ({ id: "x", ad: "x", lat: 36.6, lon: 30.5, km: 3, durum: "aday", hassas: "nokta", ...o });
  assert.equal(merkezler([s()]).features[0].properties.kesin, 0);
  assert.equal(yaricap(s()), 3);
  assert.equal(merkezler([s({ durum: "kaynakli" })]).features[0].properties.kesin, 1);
  assert.equal(alanlar([s({ durum: "kaynakli" })]).features.length, 0);
  assert.equal(yaricap(s({ durum: "sahada", hassas: "yakin" })), 0.25);
  assert.equal(merkezler([s({ durum: "ret" })]).features.length, 0);
});

test("daire gerçek ölçekte ve kapalı", () => {
  const d = daire(30.57, 36.6, 3);
  assert.deepEqual(d[0], d.at(-1));
  for (const p of d) assert.ok(Math.abs(km([30.57, 36.6], p) - 3) < 0.05);
});

test("kapalı alanlar resmî metindeki yerde ve kaynaklı", () => {
  for (const k of K) assert.ok(k.kaynak.url && k.kaynak.kontrol && k.sinir.length >= 3, k.id);
  const u = K.find((k) => k.id === "ucadalar").sinir, c = K.find((k) => k.id === "kopru1915").sinir;
  assert.ok(Math.abs(u[0][1] - 36.46222) < 1e-4 && Math.abs(u[0][0] - 30.54417) < 1e-4);
  assert.ok(Math.abs(c[3][1] - 40.35052) < 1e-4 && Math.abs(c[3][0] - 26.62112) < 1e-4);
  assert.ok(km(u[0], u[3]) < 1.5 && km(c[0], c[3]) < 5);
  assert.deepEqual(kapaliAlanlar(K).features[0].geometry.coordinates[0].length, 5);
});

test("kaynaklı avlak: konum, yasak kontrolü ve tür kaynağı tamam, kapalı alanın dışında", async () => {
  const icinde = ([x, y], P) => P.reduce((v, [x1, y1], i) => {
    const [x2, y2] = P[(i + 1) % P.length];
    return (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !v : v;
  }, false);
  assert.ok(icinde([30.547, 36.4595], K.find((k) => k.id === "ucadalar").sinir));
  const html = await readFile(new URL("../www/index.html", import.meta.url), "utf8");
  const ek = await Promise.all(["turler-ek", "turler-ek2"].map((f) => readFile(new URL(`../www/data/${f}.js`, import.meta.url), "utf8")));
  const turler = html + ek.join("");
  const S = L.filter((a) => a.durum === "kaynakli");
  assert.ok(S.length > 0);
  for (const a of S) {
    assert.ok(a.konum && a.konum.url && a.konum.url !== a.kaynak.url, `${a.id}: konum kaynağı ayrı olmalı`);
    assert.ok(a.yasal && a.yasal.d && a.yasal.kaynak.url, `${a.id}: yasak kontrolü yok`);
    assert.ok(window.BR_AVLAK.TIP[a.tip], a.id);
    assert.ok(a.resmi || a.bilgi.kiyidan || a.bilgi.tekneden, a.id);
    if (a.resmi) assert.match(new URL(a.kaynak.url).hostname, /tarimorman\.gov\.tr$/, a.id);
    assert.ok(a.hassas !== "bolge" || a.km > 0.25, `${a.id}: alanın yarıçapı yok`);
    assert.equal(a.tur.length > 0, !!a.turKaynak, `${a.id}: tür varsa kaynağı da olmalı`);
    for (const t of a.tur) assert.match(turler, new RegExp(`id: ?"${t}"`), `${a.id}: ${t}`);
    for (const k of K) for (const p of [[a.lon, a.lat], ...daire(a.lon, a.lat, yaricap(a), 16)]) assert.ok(!icinde(p, k.sinir), `${a.id}: ${k.id} içinde`);
  }
});

test("kapalı alanın içinde kalan aday avlak yasağı söyler", () => {
  const icinde = ([x, y], P) => P.reduce((v, [x1, y1], i) => {
    const [x2, y2] = P[(i + 1) % P.length];
    return (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !v : v;
  }, false);
  const korfez = K.find((k) => k.id === "izmirkorfez").sinir;
  assert.ok(icinde([27.13, 38.44], korfez)); // Konak açığı
  assert.ok(!icinde([27.03, 38.42], korfez)); // hattın batısı
  for (const a of L) if (K.some((k) => icinde([a.lon, a.lat], k.sinir))) assert.match(a.yasal?.d || "", /^Yasak/, a.id);
});
