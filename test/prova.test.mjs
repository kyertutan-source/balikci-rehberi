// "Olta sende" kuralları: doğru hareket balık getirir, yanlış hareketin sebebi doğru söylenir.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const w = { Math, WeakMap }; w.window = w; vm.createContext(w);
vm.runInContext(readFileSync(new URL("../www/data/prova-motor.js", import.meta.url), "utf8"), w);
const M = w.BR_PROVA_MOTOR, DT = 1 / 60;
const rnd = (t) => () => (t = (t * 16807) % 2147483647) / 2147483647;
const oyna = (o, girdi, sn = 120) => { const m = M.yeni(o); for (let i = 0; i < sn * 60 && m.s.evre !== "son"; i++) { m.adim(DT, girdi(m, i * DT) || {}); for (const v of [m.s.yem.x, m.s.yem.d, m.s.balik.x, m.s.balik.d, m.s.ger, m.s.ilgi]) assert.ok(Number.isFinite(v), o.tek + " sayı bozuldu"); } return m.s; };
const usta = () => { let b; return (m) => (b = b || M.bot(m))(DT); };

for (const tek of M.TEK) test(`${tek}: doğru oynayınca balık gelir`, () => {
  let tuttu = 0; for (let i = 1; i <= 20; i++) { const s = oyna({ tek, dalga: .4, ruzgar: 12, boyMin: 25, rnd: rnd(i * 977) }, usta()); if (s.sonuc && s.sonuc.tuttu) { tuttu++; assert.ok(s.sonuc.boy >= 18 && s.sonuc.boy <= 37); assert.ok(s.sonuc.tepki > 0); } }
  assert.ok(tuttu >= 16, `${tek}: 20 denemede ${tuttu}`);
});

// Vuruşa kadar usta oynar, sonra verilen hareket yapılır
const vurusta = (tek, f, seed = 5) => { let b; return oyna({ tek, dalga: .4, ruzgar: 12, boyMin: 25, rnd: rnd(seed * 31) }, (m) => { b = b || M.bot(m); return m.s.evre === "vurus" || m.s.evre === "mucadele" ? f(m) : b(DT); }).sonuc; };
test("yanlış hareketin sebebi", () => {
  assert.equal(vurusta("samandira", (m) => { if (!m.s.dal) m.tasma(); }).neden, "erken");
  assert.equal(vurusta("dip", () => ({})).neden, "gec");
  assert.equal(vurusta("spin", (m) => { if (m.s.dal) m.tasma(); }).neden, "sert");
  const isir = (bas) => (m) => { if (m.s.evre === "vurus") { if (m.s.dal && m.s.t > 0) m.tasma(); return {}; } return { bas }; };
  assert.equal(vurusta("jig", isir(true)).neden, "koptu"); assert.equal(vurusta("jig", isir(false)).neden, "bosluk");
});
test("yanlış derinlikte bekleyen şamandıraya vuruş gelmez, ipucu verilir", () => {
  const s = oyna({ tek: "samandira", dalga: 0, ruzgar: 0, rnd: () => .9 }, (m) => { if (m.s.evre === "at") m.at(.6); return { derinlik: 0 }; }, 20); assert.equal(s.evre, "av"); assert.equal(s.ipucu, "derin");
});
test("hiç oynatılmayan zoka ve hafif kurşun balık getirmez", () => {
  assert.equal(oyna({ tek: "jig", rnd: rnd(3) }, (m) => { if (m.s.evre === "at") m.at(1); }, 30).evre, "av");
  const s = oyna({ tek: "dip", dalga: 2, ruzgar: 25, kursun: 30, rnd: rnd(3) }, (m) => { if (m.s.evre === "at") m.at(.42); }, 3.2); assert.ok(s.kayma > 5); assert.equal(s.ipucu, "agir");
  assert.ok(M.gerekli({ dalga: .3, ruzgar: 10 }) < 60 && M.gerekli({ dalga: 1, ruzgar: 20 }) > 60);
});
