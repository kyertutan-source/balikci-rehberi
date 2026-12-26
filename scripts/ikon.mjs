// Uygulama ve mağaza simgelerini www/data/logo.js içindeki şekillerden üretir.
// Kullanım: node scripts/ikon.mjs   (Playwright ve Chromium kurulu olmalı; günlük derlemede gerekmez)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const window = {}; new Function("window", readFileSync("www/data/logo.js", "utf8"))(window);
const L = window.BR_LOGO, RES = "android/app/src/main/res", [gx, gy, gr] = L.goz;

const tanim = `<defs><linearGradient id="z" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="512"><stop stop-color="${L.zemin[0]}"/><stop offset="1" stop-color="${L.zemin[1]}"/></linearGradient><linearGradient id="s" gradientUnits="userSpaceOnUse" x1="${L.yon[0]}" y1="${L.yon[1]}" x2="${L.yon[2]}" y2="${L.yon[3]}">${L.sedef.map(([o, r]) => `<stop offset="${o}" stop-color="${r}"/>`).join("")}</linearGradient></defs>`;
const balik = `<path d="${L.balik}" fill="url(#s)"/><circle cx="${gx}" cy="${gy}" r="${gr}" fill="${L.gozRenk}"/>`;
const zemin = `<rect x="-600" y="-600" width="1800" height="1800" fill="url(#z)"/>`;
const svg = (ic, kutu = "0 0 512 512", kirp = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu}" width="100%" height="100%" style="display:block${kirp}">${tanim}${ic}</svg>`;
// Uyarlanabilir simge 108 dp'dir, görünen orta alan 72 dp: 512'lik logo tam o alana oturur
const GENIS = "-128 -128 768 768";

const b = await chromium.launch(), s = await b.newPage();
async function yaz(yol, ic, w, h = w, saydam = false) {
  await s.setViewportSize({ width: w, height: h });
  await s.setContent(`<style>html,body{margin:0;height:100%;background:transparent}</style>${ic}`);
  await s.screenshot({ path: yol, omitBackground: saydam });
}
for (const [ad, k] of Object.entries({ ldpi: 0.75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const d = `${RES}/mipmap-${ad}`;
  await yaz(`${d}/ic_launcher_background.png`, svg(zemin, GENIS), 108 * k);
  await yaz(`${d}/ic_launcher_foreground.png`, svg(balik, GENIS), 108 * k, 108 * k, true);
  await yaz(`${d}/ic_launcher.png`, svg(zemin + balik, undefined, ";border-radius:22.6%"), 48 * k, 48 * k, true);
  await yaz(`${d}/ic_launcher_round.png`, svg(zemin + balik, "-20 -20 552 552", ";border-radius:50%"), 48 * k, 48 * k, true);
}
mkdirSync("assets", { recursive: true });
await yaz("assets/icon-only.png", svg(zemin + balik), 1024);
await yaz("assets/icon-background.png", svg(zemin, GENIS), 1024);
await yaz("assets/icon-foreground.png", svg(balik, GENIS), 1024, 1024, true);
await yaz("play/ikon-512.png", svg(zemin + balik), 512);
writeFileSync("www/tema/logo.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${tanim}<rect width="512" height="512" rx="116" fill="url(#z)"/>${balik}</svg>\n`);

// Öne çıkan görsel, 1024 x 500: ay ışığı gibi genişleyen halkalar, sağda balık
const yt = readFileSync("www/yazi/archivo-latin.woff2").toString("base64"), yt2 = readFileSync("www/yazi/archivo-latin-ext.woff2").toString("base64");
await s.setViewportSize({ width: 1024, height: 500 });
const isik = [235, 300, 372, 452, 540].map((r, i) => `<circle cx="256" cy="256" r="${r}" fill="none" stroke="#7DBFD6" stroke-width="1.5" opacity="${(0.34 - i * 0.06).toFixed(2)}"/>`).join("");
await s.setContent(`<style>@font-face{font-family:A;font-weight:400 700;src:url(data:font/woff2;base64,${yt2})}@font-face{font-family:A;font-weight:400 700;src:url(data:font/woff2;base64,${yt});unicode-range:U+0000-00FF,U+0131,U+2000-206F}
body{margin:0;position:relative;height:500px;overflow:hidden;background:linear-gradient(${L.zemin});font-family:A;color:#fff}.l{position:absolute;left:560px;top:35px;width:430px;height:430px}.l svg{overflow:visible}
h1{position:absolute;left:64px;top:148px;margin:0;font:700 66px/1 A;letter-spacing:-.035em}p{position:absolute;left:66px;top:304px;margin:0;width:400px;font:500 25px/1.35 A;color:#BFE0EA}</style>
<div class="l">${svg(isik + balik)}</div><h1>Balıkçının<br>Rehberi</h1><p>Nereye, ne zaman, neye? Denizler, göller ve akarsular için av rehberi.</p>`);
await s.evaluate(() => document.fonts.ready); await s.waitForTimeout(200);
await s.screenshot({ path: "play/tanitim-1024x500.png" });
await b.close();

// Android açılış simgesi ve tek renkli (temalı) simge: vektör
const vektor = (dp, kutu, ox, oy, ic) => `<?xml version="1.0" encoding="utf-8"?>
<!-- scripts/ikon.mjs üretir -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${kutu}" android:viewportHeight="${kutu}">
  <group android:translateX="${ox}" android:translateY="${oy}">
${ic}
  </group>
</vector>
`;
const kat = (d, r) => `    <path android:pathData="${d}" android:fillColor="${r}" />`;
const goz = `M${gx - gr} ${gy}a${gr} ${gr} 0 1 0 ${2 * gr} 0a${gr} ${gr} 0 1 0 ${-2 * gr} 0Z`;
const sedef = `    <path android:pathData="${L.balik}">
      <aapt:attr name="android:fillColor">
        <gradient android:type="linear" android:startX="${L.yon[0]}" android:startY="${L.yon[1]}" android:endX="${L.yon[2]}" android:endY="${L.yon[3]}">
${L.sedef.map(([o, r]) => `          <item android:offset="${o}" android:color="${r}" />`).join("\n")}
        </gradient>
      </aapt:attr>
    </path>`;
// Açılış simgesi 288 dp; logo 200 dp olur, www/acilis.js ilk karesini aynı boyda çizer
const k = (288 * 512) / 200;
writeFileSync(`${RES}/drawable/acilis_simge.xml`, vektor(288, k, (k - 512) / 2, (k - 512) / 2, [sedef, kat(goz, L.gozRenk)].join("\n")));
writeFileSync(`${RES}/drawable/ic_launcher_monochrome.xml`, vektor(108, 768, 128, 128, `    <path android:pathData="${L.balik}${goz}" android:fillType="evenOdd" android:fillColor="#FFFFFF" />`));
