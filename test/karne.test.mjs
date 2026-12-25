import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const window = {};
vm.runInNewContext(await readFile(new URL("../www/data/karne.js", import.meta.url), "utf8"), { window });
const K = window.BR_KARNE, duz = (x) => JSON.parse(JSON.stringify(x));
const av = (o) => ({ id: "x", tarih: "2026-12-20", reg: "ant", yer: "", tur: "levrek", adet: 1, boy: 0, kg: 0, yem: "", ay: "", hava: "", ...o });
const kez = (n, o) => Array.from({ length: n }, () => av(o));

test("boş ya da bozuk günlükte sonuç uydurulmaz", () => {
  for (const L of [[], null, {}, [null, 3]]) {
    const r = K.hesapla(L);
    assert.equal(r.kayit, 0);
    for (const k of ["saat", "yem", "ruzgar", "ay"]) assert.deepEqual([r[k].n, r[k].yeter, r[k].onde], [0, false, null]);
  }
});

test("saati olmayan eski kayıtlar saat sonucuna girmez", () => {
  const r = K.hesapla([...kez(8, { yem: "Karides" }), ...kez(4, { saat: "06:10" }), av({ saat: "99:00" })]);
  assert.deepEqual([r.kayit, r.saat.n, r.saat.yeter, r.yem.yeter], [13, 4, false, true]);
});

test("dilim sınırları ve öne çıkan", () => {
  const r = K.hesapla([...kez(3, { saat: "04:00" }), av({ saat: "07:59" }), av({ saat: "08:00" }), av({ saat: "00:00" }), av({ saat: "23:59" })]);
  assert.deepEqual(duz(r.saat.liste.map((x) => x.adet)), [1, 4, 1, 0, 0, 1]);
  assert.deepEqual(duz(r.saat.onde), { ad: "04–08", adet: 4 });
});

test("eşitlikte öne çıkan yazılmaz", () => {
  assert.equal(K.hesapla([...kez(3, { yem: "Karides" }), ...kez(3, { yem: "Mamun" })]).yem.onde, null);
});

test("tek bereketli kayıt karneyi belirlemez; yazım farkları birleşir", () => {
  const r = K.hesapla([av({ yem: "Çapari", adet: 60 }), av({ yem: "IŞILTILI  Kaşık" }), av({ yem: "ışıltılı kaşık " })]);
  assert.deepEqual(duz(r.yem.onde), { ad: "ışıltılı kaşık", adet: 2 });
  assert.equal(r.balik, 62);
});

test("balıksız kayıt ayrı sayılır, boyu yazılı kayıt balıklıdır", () => {
  const r = K.hesapla([av({ adet: 0, yem: "Karides" }), av({ adet: 0, boy: 30 }), av({})]);
  assert.deepEqual([r.kayit, r.bos, r.yem.n], [2, 1, 0]);
});

test("rüzgar kayıttaki hava metninden okunur", () => {
  const r = K.hesapla(["18°, rüzgar KB 9 km/sa", "18°, rüzgar K 10 km/sa", "-1°, rüzgar GGB 34 km/sa", "20°, rüzgar  12 km/sa", "", "güneşli"].map((hava) => av({ hava })));
  assert.deepEqual(duz(r.ruzgar.liste.map((x) => x.adet)), [1, 2, 0, 1]);
});

test("rekor için en az iki başka ölçü gerekir ve eşitlik rekor değildir", () => {
  const L = [av({ id: "a", boy: 30 }), av({ id: "b", boy: 40 }), av({ id: "c", boy: 45 }), av({ id: "d", tur: "lufer", boy: 60 })];
  assert.equal(K.rekor(L, L[2]), true);
  assert.equal(K.rekor(L, L[1]), false);
  assert.equal(K.rekor(L, L[3]), false);
  assert.equal(K.rekor(L.slice(0, 2), L[1]), false);
  assert.equal(K.rekor([...L, av({ id: "e", boy: 45 })], L[2]), false);
});
