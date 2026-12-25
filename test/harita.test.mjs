import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PMTiles } from "pmtiles";
import { izgara, kapsar, adres, coz, simdiki, oku, anlat, ESKI_SA } from "../src/ruzgar-veri.js";
import { derinlikOku, derinlikSoz, icinde } from "../src/derinlik.js";

const SA = 36e5, T0 = Date.UTC(2026, 0, 1, 12);
const yanit = (n, hiz, yon) => Array.from({ length: n }, () => ({ hourly: { time: Array.from({ length: 8 }, (_, i) => (T0 + (i - 1) * SA) / 1000), wind_speed_10m: Array(8).fill(hiz), wind_direction_10m: Array(8).fill(yon) } }));

test("rüzgâr ızgarası görünen alanı örter ve küçük kalır", () => {
  for (const s of [[25.6, 35.75, 44.85, 42.2], [29.25, 35.95, 32.65, 37], [30.5612, 36.5981, 30.5698, 36.6102], [10, 22, 60, 54]]) {
    const i = izgara(s);
    assert.ok(kapsar(i, s), String(s));
    assert.ok(i.nx * i.ny <= 150 && i.adim >= 0.25);
    assert.ok((i.nx - 1) * i.adim >= 1 && Number.isInteger(i.x0) && Number.isInteger(i.y0), "bakılan yer isteğe yansımamalı");
    assert.equal(new URL(adres(i)).searchParams.get("latitude").split(",").length, i.nx * i.ny);
  }
});

test("rüzgâr: yön estiği taraftır, eski ya da eksik tahmin oynatılmaz", () => {
  const i = izgara([30, 36, 31, 37]), v = coz(i, yanit(i.nx * i.ny, 20, 0), T0);
  const a = simdiki(v, T0 + 10 * 6e4), [dogu, kuzey] = oku(a, 30.5, 36.5);
  assert.ok(Math.abs(dogu) < 1e-9 && Math.abs(kuzey + 20) < 1e-9, "kuzey rüzgârı güneye akmalı");
  assert.match(anlat([dogu, kuzey]).soz, /kuzeyden 20 km\/sa/);
  assert.match(anlat([20, 0]).soz, /batıdan/);
  assert.equal(simdiki(v, T0 + (ESKI_SA + 1) * SA), null);
  assert.equal(simdiki({ ...v, alindi: T0 + 20 * SA }, T0 + 20 * SA), null, "saati geçmiş tahmin");
  assert.equal(simdiki(coz(i, yanit(i.nx * i.ny, null, 0), T0), T0), null);
  assert.throws(() => coz(i, yanit(3, 5, 5), T0));
});

const oz = (ad) => readFile(new URL(`../www/harita/${ad}.pmtiles`, import.meta.url)).then((b) => new PMTiles({ getKey: () => ad, getBytes: async (o, n) => ({ data: b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n) }) }));

test("derinlik: açık denizde aralık, karada ve gölde bilinmiyor", async () => {
  const d = derinlikOku(await oz("derinlik"), await oz("derinlik-antalya"));
  const acik = await d.at(36.2, 31); // Antalya körfezi açığı
  assert.ok(acik.a >= 1000 && acik.b > acik.a);
  assert.ok((await d.at(43, 34)).a >= 1000, "Karadeniz ortası");
  assert.equal(await d.at(37.0, 31.0), null, "kara");
  assert.equal(await d.at(37.75, 31.5), null, "Beyşehir Gölü");
  const alan = await d.alan(36.6, 30.62, 3);
  assert.ok(alan.b > alan.a);
  assert.equal(derinlikSoz(null).deger, "Bilinmiyor");
  assert.equal(derinlikSoz({ kiyi: true }).deger, "Bilinmiyor");
  assert.match(derinlikSoz({ a: 20, b: 50, olcum: false }).ek, /ölçüm yok/);
});

test("nokta-alan sınaması delikleri dışarıda bırakır", () => {
  const k = (a, b) => [{ x: a, y: a }, { x: b, y: a }, { x: b, y: b }, { x: a, y: b }, { x: a, y: a }];
  assert.ok(icinde([k(0, 10), k(4, 6)], 2, 2));
  assert.ok(!icinde([k(0, 10), k(4, 6)], 5, 5));
});
