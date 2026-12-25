import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const window = {};
for (const f of ["bolgeler", "skor", "uyarilar", "karar", "hava"]) vm.runInNewContext(await readFile(new URL(`../www/data/${f}.js`, import.meta.url), "utf8"), { window });
const { BR_HAVA: H, BR_REG } = window, ant = BR_REG.find((r) => r.id === "ant"), gol = BR_REG.find((r) => r.id === "ank");
const AT = new Date("2026-12-25T08:40:00+03:00").getTime(), GUN = ["2026-12-25", "2026-12-26"];

// Sentetik Open-Meteo yanıtı (yalnız test için)
function yanit(o = {}) {
  const time = GUN.flatMap((g) => Array.from({ length: 24 }, (_, i) => `${g}T${String(i).padStart(2, "0")}:00`)), D = (v) => GUN.map(() => v), S = (v) => time.map(() => v), w = o.wind ?? 8;
  return {
    f: {
      daily: { time: GUN, weather_code: D(1), temperature_2m_max: D(18), temperature_2m_min: D(9), wind_speed_10m_max: D(w), wind_gusts_10m_max: D(w * 1.4), wind_direction_10m_dominant: D(0), precipitation_probability_max: D(0), precipitation_sum: D(0) },
      hourly: { time, temperature_2m: S(14), wind_speed_10m: S(w), wind_gusts_10m: S(w * 1.4), wind_direction_10m: S(0), precipitation_probability: S(0), precipitation: S(0), weather_code: S(1), pressure_msl: S(1015) },
    },
    m: { daily: { time: GUN, wave_height_max: D(0.4) }, hourly: { time, wave_height: S(0.4), sea_surface_temperature: S(19), swell_wave_height: S(0.1), swell_wave_period: S(4) } },
  };
}

test("özet uygulamadaki puan ve kararla aynı", () => {
  for (const wind of [8, 24, 45]) {
    const { f, m } = yanit({ wind }), o = H.ozet(ant, f, m, AT), w = H.parseWx(ant, f, m).days[GUN[0]];
    const sc = H.scoreOf(w, new Date(2026, 11, 25, 12), ant).sc, k = window.BR_KARAR.hava({ w, puan: sc, at: AT, simdi: AT, deniz: true, yon: "kiyi" });
    assert.deepEqual([o.gunler[0].puan, o.gunler[0].k, o.gunler[0].soz], [sc, k.k, k.soz]);
    assert.deepEqual([o.bolgeId, o.alindi, o.gunler.length], ["ant", AT, 2]);
  }
  const { f, m } = yanit();
  assert.equal(H.ozet(ant, f, m, AT).gunler[0].dalga, "0,4 m");
});

test("eksik veri puana dönüşmez", () => {
  const { f, m } = yanit();
  f.daily.wind_speed_10m_max[0] = null;
  assert.equal(H.ozet(ant, f, m, AT).gunler.map((g) => g.gun).join(), GUN[1]);
  assert.equal(H.ozet(ant, null, null, 0).gunler.length, 0);
  const g = H.ozet(ant, yanit().f, null, AT).gunler[0];
  assert.deepEqual([g.dalga, g.k], ["", "orta"]); // denizde dalga tahmini yoksa "Uygun" denmez
  assert.equal(H.ozet(gol, yanit().f, null, AT).gunler[0].dalga, "");
});

test("arka plan sorgusu seçili bölgeyi ve puanın kullandığı bütün alanları ister", () => {
  const u = H.adresler(ant), { f, m } = yanit();
  assert.equal(H.adresler(gol).deniz, null);
  for (const [adres, y, r] of [[u.hava, f, [ant.lat, ant.lon]], [u.deniz, m, [ant.mlat, ant.mlon]]]) {
    const q = new URL(adres).searchParams;
    assert.deepEqual([+q.get("latitude"), +q.get("longitude")], r);
    for (const k of ["daily", "hourly"]) assert.deepEqual(q.get(k).split(",").sort(), Object.keys(y[k]).filter((x) => x !== "time").sort());
  }
});

test("arka planda dalga alınamazsa bir kez daha denenir, yine olmazsa sonuç yazılmaz", async () => {
  globalThis.window = globalThis;
  const { calis } = await import("../src/widget-arka.js"), { f, m } = yanit(), asil = globalThis.fetch;
  let hata = 1, istek = 0;
  globalThis.fetch = async (u) => {
    if (!u.includes("marine")) return { ok: true, json: async () => f };
    istek++;
    return hata-- > 0 ? { ok: false, status: 502 } : { ok: true, json: async () => m };
  };
  try {
    assert.equal((await calis("ant")).gunler[0].dalga, "0,4 m");
    assert.equal(istek, 2);
    hata = 9;
    await assert.rejects(calis("ant"));
    assert.equal((await calis("ank")).gunler.length, 2); // gölde dalga istenmez
    assert.equal(istek, 4);
  } finally { globalThis.fetch = asil; }
});
