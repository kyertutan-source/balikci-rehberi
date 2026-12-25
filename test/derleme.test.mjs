// Sayfanın çağırdığı her betik ya depoda durmalı ya da build.mjs tarafından üretilmeli.
// Biri eksik kalırsa uygulama açılışta yarıda kesilir; eski derleme klasörde durduğu için geliştirirken görünmez.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const kok = new URL("..", import.meta.url);
const oku = (ad) => readFileSync(new URL(ad, kok), "utf8");

test("index.html'in çağırdığı her betik ve biçim dosyası depoda ya da derlemede var", () => {
  const sayfa = oku("www/index.html"), derleme = oku("scripts/build.mjs");
  const depo = new Set(execFileSync("git", ["ls-files", "www"], { cwd: kok, encoding: "utf8" }).split("\n"));
  const L = [...sayfa.matchAll(/<script src="([^"]+)"|<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1] || m[2]).filter((x) => !/^https?:/.test(x));
  assert.ok(L.length > 20);
  const eksik = L.filter((ad) => !depo.has("www/" + ad) && !derleme.includes(`www/${ad}`) && !derleme.includes(`src/${ad}`));
  assert.deepEqual(eksik, []);
});
