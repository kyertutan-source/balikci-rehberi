// Uygulama ve mağaza simgelerini www/data/logo.js içindeki şekillerden üretir.
// Kullanım: node scripts/ikon.mjs   (Playwright ve Chromium kurulu olmalı; günlük derlemede gerekmez)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const window = {}; new Function("window", readFileSync("www/data/logo.js", "utf8"))(window);
const L = window.BR_LOGO, RES = "android/app/src/main/res";

const balik = `${L.balik.map((d, i) => `<path d="${d}" fill="${L.balikRenk[i]}"/>`).join("")}<circle cx="${L.goz[0]}" cy="${L.goz[1]}" r="10" fill="#fff"/>`;
const buyuk = [[2.5, "#F3F8F9"], [1.9, "#F0F7F8"], [1.42, "#EEF6F7"]].map(([m, r]) => `<path transform="translate(256 256) scale(${m}) translate(-256 -256)" d="${L.halka[0]}" fill="${r}"/>`).join("");
const halka = buyuk + L.halka.map((d, i) => `<path d="${d}" fill="${L.halkaRenk[i]}"/>`).join("");
const svg = (ic, kutu = "0 0 512 512", kirp = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu}" width="100%" height="100%" style="display:block${kirp}">${ic}</svg>`;
const zemin = `<rect x="-600" y="-600" width="1800" height="1800" fill="${L.zemin}"/>`;
// Uyarlanabilir simge 108 dp'dir, görünen orta alan 72 dp: 512'lik logo ortaya, halkalar kenara kadar
const GENIS = "-128 -128 768 768";

const b = await chromium.launch(), s = await b.newPage();
async function yaz(yol, ic, w, h = w, saydam = false) {
  await s.setViewportSize({ width: w, height: h });
  await s.setContent(`<style>html,body{margin:0;height:100%;background:transparent}</style>${ic}`);
  await s.screenshot({ path: yol, omitBackground: saydam });
}
for (const [ad, k] of Object.entries({ ldpi: 0.75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const d = `${RES}/mipmap-${ad}`;
  await yaz(`${d}/ic_launcher_background.png`, svg(zemin + halka, GENIS), 108 * k);
  await yaz(`${d}/ic_launcher_foreground.png`, svg(balik, GENIS), 108 * k, 108 * k, true);
  await yaz(`${d}/ic_launcher.png`, svg(zemin + halka + balik, undefined, ";border-radius:22.6%"), 48 * k, 48 * k, true);
  await yaz(`${d}/ic_launcher_round.png`, svg(zemin + halka + balik, "-40 -40 592 592", ";border-radius:50%"), 48 * k, 48 * k, true);
}
mkdirSync("assets", { recursive: true });
await yaz("assets/icon-only.png", svg(zemin + halka + balik), 1024);
await yaz("assets/icon-background.png", svg(zemin + halka, GENIS), 1024);
await yaz("assets/icon-foreground.png", svg(balik, GENIS), 1024, 1024, true);
await yaz("play/ikon-512.png", svg(zemin + halka + balik), 512);

// Öne çıkan görsel, 1024 x 500
const yt = readFileSync("www/yazi/archivo-latin.woff2").toString("base64"), yt2 = readFileSync("www/yazi/archivo-latin-ext.woff2").toString("base64");
await s.setViewportSize({ width: 1024, height: 500 });
await s.setContent(`<style>@font-face{font-family:A;font-weight:400 700;src:url(data:font/woff2;base64,${yt2})}@font-face{font-family:A;font-weight:400 700;src:url(data:font/woff2;base64,${yt});unicode-range:U+0000-00FF,U+0131,U+2000-206F}
body{margin:0;position:relative;height:500px;overflow:hidden;background:${L.zemin};font-family:A;color:#06263F}.l{position:absolute;left:470px;top:-62px;width:620px;height:620px}.l svg{overflow:visible}
h1{position:absolute;left:64px;top:148px;margin:0;font:700 66px/1 A;letter-spacing:-.035em}p{position:absolute;left:66px;top:304px;margin:0;width:400px;font:500 25px/1.35 A;color:#2C4E64}</style>
<div class="l">${svg(halka + balik)}</div><h1>Balıkçının<br>Rehberi</h1><p>Nereye, ne zaman, neye? Denizler, göller ve akarsular için av rehberi.</p>`);
await s.evaluate(() => document.fonts.ready); await s.waitForTimeout(200);
await s.screenshot({ path: "play/tanitim-1024x500.png" });
await b.close();

// Android açılış simgesi ve tek renkli (temalı) simge: vektör
const vektor = (dp, kutu, ox, oy, ic) => `<?xml version="1.0" encoding="utf-8"?>
<!-- scripts/ikon.mjs üretir -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${kutu}" android:viewportHeight="${kutu}">
  <group android:translateX="${ox}" android:translateY="${oy}">
${ic}
  </group>
</vector>
`;
const kat = (d, r) => `    <path android:pathData="${d}" android:fillColor="${r}" />`;
const [gx, gy] = L.goz, goz = `M${gx - 10} ${gy}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z`;
// Açılış simgesi 288 dp; logo 200 dp olur, www/acilis.js ilk karesini aynı boyda çizer
const k = (288 * 512) / 200;
writeFileSync(`${RES}/drawable/acilis_simge.xml`, vektor(288, k, (k - 512) / 2, (k - 512) / 2, [...L.balik.map((d, i) => kat(d, L.balikRenk[i])), kat(goz, "#FFFFFF")].join("\n")));
writeFileSync(`${RES}/drawable/ic_launcher_monochrome.xml`, vektor(108, 768, 128, 128, `    <path android:pathData="${L.balik[0]}${L.balik[1]}${L.balik[2]}" android:fillType="evenOdd" android:fillColor="#FFFFFF" />`));
