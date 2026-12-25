import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const window = {};
vm.runInNewContext(await readFile(new URL("../www/data/deniz.js", import.meta.url), "utf8"), { window });
const D = window.BR_DENIZ;

// Sentetik Open-Meteo yanıtı (yalnız test için)
const GUN = ["2026-12-25", "2026-12-26"], time = GUN.flatMap((g) => Array.from({ length: 24 }, (_, i) => `${g}T${String(i).padStart(2, "0")}:00`));
const yanit = (m = {}, f = {}) => ({
  f: { hourly: { time, wind_speed_10m: time.map(() => 10), wind_direction_10m: time.map((_, i) => (i % 2 ? 10 : 350)), ...f } },
  m: { hourly: { time, wave_height: time.map((_, i) => (i === 18 ? 1.4 : .5)), ...m } },
});

test("saatler arası ara değer, yönde kısa yoldan", () => {
  const S = D.gun(yanit(), GUN[0]);
  assert.equal(D.an(S, 17.5).dalga, .95);
  assert.equal(D.an(S, 0.5).ryon, 0);
  assert.equal(S.dalga.length, 25);
});

test("eksik veri uydurulmaz", () => {
  const S = D.gun({ f: yanit().f, m: null }, GUN[0]), o = D.an(S, 12);
  assert.equal(o.dalga, null);
  assert.equal(o.seviye, null);
  assert.equal(D.m1(o.dalga), "Bilinmiyor");
  assert.equal(D.durum(S, 12).soz, "Hafif rüzgâr");
  assert.equal(D.durum(S, 12).gidis, "");
  // bir ucu boş saat aralığı da boş kalır; 0 ise gerçek değerdir
  const B = D.gun(yanit({ wave_height: time.map((_, i) => (i === 3 ? null : 0)) }), GUN[0]);
  assert.equal(D.an(B, 2.5).dalga, null);
  assert.equal(D.an(B, 5).dalga, 0);
  assert.equal(D.durum(D.gun(null, GUN[0]), 5).soz, "Tahmin yok");
});

test("son günün gece yarısı verisi yoksa hata vermez", () => {
  const S = D.gun(yanit(), GUN[1]);
  assert.equal(S.dalga[24], null);
  assert.equal(D.an(S, 23).dalga, .5);
});

test("durum cümlesi, gidiş ve uyarı", () => {
  const S = D.gun(yanit(), GUN[0]);
  assert.equal(D.durum(S, 10).soz, "Dalga diz boyunda, hafif rüzgâr");
  assert.equal(D.durum(S, 10).gidis, "Yükseliyor: saat 18:00 için tahmin 1,4 m.");
  assert.equal(D.durum(S, 18).gidis, "Alçalıyor: saat 19:00 için tahmin 0,5 m.");
  assert.equal(D.durum(S, 10).uyari, "");
  assert.notEqual(D.durum(D.gun(yanit({ wave_height: time.map(() => 2) }), GUN[0]), 10).uyari, "");
});

test("deniz seviyesi günün ortalamasına göre santim", () => {
  const S = D.gun(yanit({ sea_level_height_msl: time.map((_, i) => (i % 2 ? -.3 : -.5)) }), GUN[0]);
  assert.ok(Math.abs(S.seviye[1] - S.seviye[0] - 20) < 1e-9);
  assert.ok(Math.abs(S.seviye.reduce((a, b) => a + b, 0)) < 1e-9);
});

test("Bofor sınırları", () => {
  assert.deepEqual([0, 5, 6, 28, 29, 200].map((k) => D.bofor(k).n), [0, 1, 2, 4, 5, 12]);
});

test("hafta en yüksek dalgayı verir", () => {
  const H = D.hafta(yanit());
  assert.equal(H.length, 2);
  assert.equal(H[0].dalga, 1.4);
  assert.equal(H[1].rdalga, null);
});

test("güneş ve ay: Kemer, 25 Aralık 2026", () => {
  const g = (s) => D.gok(new Date(`2026-12-25T${s}:00+03:00`), 36.6, 30.56);
  assert.ok(g("12:58").gunes.alt > 29 && g("12:58").gunes.alt < 31, "öğle yüksekliği 90 - 36,6 - 23,4");
  assert.ok(Math.abs(g("12:58").gunes.az - 180) < 2);
  assert.ok(g("09:00").gunes.az < 180 && g("22:00").gunes.alt < 0);
  assert.ok(Math.abs(g("12:00").evre - .5) < .08, "24 Aralık 2026 dolunay");
});
