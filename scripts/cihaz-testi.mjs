// Android emülatöründe iki şeyi sınar:
// 1) Yayındaki sürümün üstüne kurulunca av günlüğü ve fotoğraflar aynen kalıyor mu?
// 2) Uçak modunda avlak haritası ve avlak kartı açılıyor mu?
// Kullanım: node scripts/cihaz-testi.mjs <eski.apk> <yeni.apk> <ekran görüntüsü klasörü>
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const [eski, yeni, cikti] = process.argv.slice(2), PAKET = "com.windpace.balikcirehberi";
mkdirSync(cikti, { recursive: true });
const adb = (...a) => execFileSync("adb", a, { maxBuffer: 1 << 27 });
const sh = (...a) => adb("shell", ...a).toString().trim();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const resim = (ad) => writeFileSync(`${cikti}/${ad}.png`, adb("exec-out", "screencap", "-p"));
async function dene(ad, sn, f) {
  let son;
  for (const bitis = Date.now() + sn * 1000; Date.now() < bitis; await bekle(500)) {
    try { const v = await f(); if (v) return v; } catch (e) { son = e; }
  }
  throw new Error(`${ad}: ${sn} saniyede olmadı ${son ? son.message : ""}`);
}

// Hata ayıklama sürümündeki WebView'e geliştirici aracı kanalıyla bağlanır
async function ac() {
  sh("am", "force-stop", PAKET);
  sh("am", "start", "-n", `${PAKET}/.MainActivity`);
  const hedef = await dene("WebView", 60, async () => {
    const pid = sh("pidof", PAKET);
    adb("forward", "tcp:9222", `localabstract:webview_devtools_remote_${pid}`);
    const L = await (await fetch("http://127.0.0.1:9222/json")).json();
    return L.find((x) => x.type === "page" && x.url.startsWith("https://localhost"));
  });
  const ws = new WebSocket(hedef.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let n = 0; const W = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (W.has(d.id)) { W.get(d.id)(d); W.delete(d.id); } };
  const js = async (ifade) => {
    const id = ++n, y = new Promise((r) => W.set(id, r));
    ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: ifade, awaitPromise: true, returnByValue: true } }));
    const d = await y, h = d.result.exceptionDetails;
    if (h) throw new Error((h.exception && h.exception.description) || h.text);
    return d.result.result.value;
  };
  await dene("sayfa", 60, () => js(`document.readyState==="complete"&&typeof brBack==="function"`));
  return { js, kapat: () => ws.close() };
}

const KAYIT = [{ id: "ltest", tarih: "2026-12-20", reg: "ant_kemer", yer: "Şile “mendireği”", tur: "levrek", yon: "kiyi", adet: 2, boy: 42.5, kg: 1, yem: "karides", not: "ğüşiöç", birak: false, ay: "", foto: "ptest", created: 1, hava: "" }];
const GUNLUK = `(async()=>{const b=await PHOTOS.get("ptest");return JSON.stringify([JSON.parse(localStorage.getItem("brh-log")),b?[...new Uint8Array(await b.arrayBuffer())]:null])})()`;

adb("install", "-r", eski);
let u = await ac();
await u.js(`(async()=>{localStorage.setItem("brh-log",${JSON.stringify(JSON.stringify(KAYIT))});await PHOTOS.put("ptest",new Blob([new Uint8Array([1,2,3,250])],{type:"image/png"}));return 1})()`);
const once = await u.js(GUNLUK);
assert.deepEqual(JSON.parse(once), [KAYIT, [1, 2, 3, 250]]);
await bekle(6000); // WebView yerel depoyu diske gecikmeli yazar
u.kapat();

sh("cmd", "connectivity", "airplane-mode", "enable");
sh("am", "force-stop", PAKET);
adb("install", "-r", "-d", yeni); // -d: bu iş akışının sürüm numarası yayındakinden küçük
await bekle(2000);
u = await ac();
assert.equal(await u.js(GUNLUK), once, "güncellemeden sonra günlük değişti");
console.log("Günlük ve fotoğraf güncellemeden sonra aynı.");
assert.equal(await u.js(`fetch("https://api.open-meteo.com/v1/forecast?latitude=36&longitude=30").then(()=>"var",()=>"yok")`), "yok", "internet kapalı olmalıydı");

await u.js(`(()=>{const w=document.getElementById("wgo");if(w)w.click();window.__t=performance.now();location.hash="#harita";return 1})()`);
const hazir = `(()=>{const g=i=>document.getElementById(i);if(!g("mapbox").hidden&&/açılamadı/.test(g("maphint").textContent))return "çizim";return !g("mlbox").hidden&&g("mln").hidden&&g("mlmap").querySelector("canvas")?"harita "+Math.round(performance.now()-window.__t):""})()`;
const sonuc = await dene("harita", 90, () => u.js(hazir));
console.log("Uçak modunda sonuç:", sonuc, "ms |", await u.js("navigator.userAgent"));
assert.match(sonuc, /^harita/, "harita motoru açılamadı, çizim haritaya düşüldü");
await bekle(4000); resim("1-turkiye");
await u.js(`document.getElementById("mlan").click()`); await bekle(4000); resim("2-antalya");
await u.js(`(()=>{const s=document.getElementById("reg");s.value="ant_kemer";s.dispatchEvent(new Event("change"));return 1})()`);
await u.js(`document.querySelector('.avli[data-av="kemer"]').click()`); await bekle(5000); resim("3-kart");
const kart = await u.js(`document.getElementById("avsheet").open&&document.getElementById("avsheet").textContent`);
for (const t of ["Kemer marina mendireği", "Yaklaşık konum, doğrulanmadı", "Bilinmiyor", "Kontrol edilemedi"]) assert.ok(kart.includes(t), t);
sh("input", "keyevent", "4"); await bekle(1000);
assert.equal(await u.js(`document.getElementById("avsheet").open`), false, "geri tuşu kartı kapatmalı");
assert.equal(await u.js(GUNLUK), once, "harita kullanımı günlüğü değiştirdi");
u.kapat();
console.log("Harita ve kart uçak modunda açıldı.");
