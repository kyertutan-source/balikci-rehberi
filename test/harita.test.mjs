import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PMTiles } from "pmtiles";
import { izgara, kapsar, adres, coz, simdiki, oku, anlat, ESKI_SA, hedef } from "../src/ruzgar-veri.js";
import { derinlikOku, derinlikSoz, icinde } from "../src/derinlik.js";
import { kod, metre, renk } from "../src/derinlik-renk.js";
import { bolge, BOLGELER, kesit } from "../src/karo.js";
import { bicim } from "../src/harita-veri.js";
import { access } from "node:fs/promises";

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

test("rüzgâr saati: +3, +6 ve sabah aynı tahminden okunur", () => {
  const i = izgara([30, 36, 31, 37]), y = yanit(i.nx * i.ny, 20, 0), n = 33;
  for (const q of y) { q.hourly.time = Array.from({ length: n }, (_, k) => (T0 + (k - 1) * SA) / 1000); q.hourly.wind_speed_10m = q.hourly.time.map((_, k) => k); q.hourly.wind_direction_10m = Array(n).fill(0); }
  const v = coz(i, y, T0), hiz = (s) => Math.round(-oku(simdiki(v, T0, hedef(s, T0)), 30.5, 36.5)[1]);
  assert.deepEqual([hiz("0"), hiz("3"), hiz("6")], [1, 4, 7]);
  assert.equal(new Date(hedef("sabah", T0)).toISOString(), "2026-01-02T03:00:00.000Z", "Türkiye saatiyle ertesi sabah 06.00");
  assert.equal(hedef("sabah", Date.UTC(2026, 0, 2, 0)), Date.UTC(2026, 0, 2, 3), "gece yarısından sonra aynı günün sabahı");
  assert.equal(hiz("sabah"), 16);
});

test("renkli derinlik: kod geri çevrilir, derinleştikçe koyulaşır", async () => {
  for (const m of [0, 7, 50, 900, 4000]) assert.ok(Math.abs(metre(kod(m)) - m) < 1e-6 * (m + 1));
  const parlak = [0, 10, 20, 50, 100, 200, 500, 1000, 2000, 4000].map((m) => { const [r, g, b] = renk(kod(m)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; });
  parlak.reduce((a, b) => (assert.ok(b < a), b));
});

test("uydu dosyası karonun yerine göre seçilir ve pakette vardır", async () => {
  for (const b of BOLGELER) await access(new URL(`../www/harita/uydu-${b}.pmtiles`, import.meta.url));
  const k = (lon, lat, z = 11) => { const n = 2 ** z; return bolge(z, Math.floor(((lon + 180) / 360) * n), Math.floor(((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n)); };
  assert.deepEqual([k(27.1, 38.4), k(29, 41), k(39.7, 41), k(34.6, 36.8)], ["ege", "marmara", "karadeniz", "dogu"]);
});

test("deniz tabanı kesiti açığa bakar, kıyının ilk 250 metresini boş bırakır", async () => {
  // Kıyı 36 enleminde doğu-batı uzanır, deniz güneydedir; derinlik uzaklığın onda biri
  const deniz = async (lon, lat) => { const u = Math.max((36 - lat) * 110950, 0); return [u / 10, Math.min(u, 800)]; };
  const k = await kesit(deniz, 36, 30);
  assert.equal(k.yon, 180);
  assert.equal(k.N[0].m, null); assert.equal(k.N[2].m, null);
  assert.ok(Math.abs(k.N[20].m - 200) < 2);
  assert.equal(await kesit(async () => null, 39, 33), null, "karada kesit yok");
});

test("ucu olan iğne yalnız yeri 250 m içinde bilinen kaynaklı avlakta", () => {
  assert.equal(bicim({ durum: "kaynakli", hassas: "yakin" }), "igne");
  assert.equal(bicim({ durum: "kaynakli", hassas: "bolge", km: 1 }), "yuvarlak");
  assert.equal(bicim({ durum: "aday", hassas: "yakin" }), "aday");
  assert.equal(bicim({}), "aday");
});
