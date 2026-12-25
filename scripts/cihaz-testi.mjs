// Android emülatöründe iki şeyi sınar:
// 1) Yayındaki sürümün üstüne kurulunca av günlüğü ve fotoğraflar aynen kalıyor mu?
// 2) Uçak modunda avlak haritası ve avlak kartı açılıyor mu?
// Kullanım: node scripts/cihaz-testi.mjs <eski.apk> <yeni.apk> <ekran görüntüsü klasörü>
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import assert from "node:assert/strict";

const [eski, yeni, cikti] = process.argv.slice(2), PAKET = "com.windpace.balikcirehberi";
mkdirSync(cikti, { recursive: true });
const adb = (...a) => execFileSync("adb", a, { maxBuffer: 1 << 27 });
const sh = (...a) => adb("shell", ...a).toString().trim();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const resim = (ad) => { const b = adb("exec-out", "screencap", "-p"); writeFileSync(`${cikti}/${ad}.png`, b); return b; };

// Ekran görüntüsünde (8 bit RGB/RGBA PNG) verilen renge yakın piksellerin yüzdesi
function oran(png, hex) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), k = png[25] === 6 ? 4 : 3, P = [];
  for (let i = 8; i < png.length;) { const n = png.readUInt32BE(i); if (png.toString("latin1", i + 4, i + 8) === "IDAT") P.push(png.subarray(i + 8, i + 8 + n)); i += n + 12; }
  const d = inflateSync(Buffer.concat(P)), s = w * k, o = new Uint8Array(s * h), hedef = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let say = 0;
  for (let y = 0; y < h; y++) {
    const f = d[y * (s + 1)];
    for (let x = 0; x < s; x++) {
      const a = x >= k ? o[y * s + x - k] : 0, b = y ? o[(y - 1) * s + x] : 0, c = x >= k && y ? o[(y - 1) * s + x - k] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      o[y * s + x] = d[y * (s + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
    }
    for (let x = 0; x < s; x += k) if (hedef.every((v, i) => Math.abs(o[y * s + x + i] - v) <= 6)) say++;
  }
  return (100 * say) / (w * h);
}
// src/harita.js içindeki deniz ve kara renkleri ekranda görünmeli; ölçüm Türkiye ve Antalya görünümünde yapılır
// Yavaş emülatörde çizim gecikebilir: 30 saniye boyunca denenir. Olmazsa ekranda ne olduğu yazılır.
async function cizildi(ad) {
  let deniz = 0, kara = 0;
  for (const bitis = Date.now() + 30000; Date.now() < bitis; await bekle(2000)) {
    const b = resim(ad); deniz = oran(b, "#0A2540"); kara = oran(b, "#2B4B68");
    if (deniz > 5 && kara > 5) break;
  }
  console.log(`${ad}: deniz %${deniz.toFixed(1)}, kara %${kara.toFixed(1)}`);
  if (deniz > 5 && kara > 5) return;
  console.log("Öndeki pencere:", sh("dumpsys window | grep -E 'mCurrentFocus|mFocusedApp'"));
  console.log("Yanıt vermeyen ya da çöken:", sh("logcat -d | grep -E 'ANR in|FATAL EXCEPTION|Render process.*(gone|crash)' | tail -10; true"));
  assert.fail(`${ad}: harita çizilmemiş`);
}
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
  // Sayfa açılırken WebView bağlantıyı kapatabiliyor; uygulamayı yeniden başlatmadan tekrar bağlanılır
  for (let i = 1; ; i++) {
    try { return await baglan(); } catch (e) { if (i === 3) throw e; console.log(`Bağlantı ${i} koptu: ${e.message}`); await bekle(1000); }
  }
}
async function baglan() {
  const hedef = await dene("WebView", 60, async () => {
    const pid = sh("pidof", PAKET);
    adb("forward", "tcp:9222", `localabstract:webview_devtools_remote_${pid}`);
    const L = await (await fetch("http://127.0.0.1:9222/json")).json();
    return L.find((x) => x.type === "page" && x.url.startsWith("https://localhost"));
  });
  const ws = new WebSocket(hedef.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let n = 0, kopuk = false; const W = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (W.has(d.id)) { W.get(d.id).ok(d); W.delete(d.id); } };
  // Yanıt bekleyen çağrılar sonsuza dek asılı kalmasın
  ws.onclose = () => { kopuk = true; for (const y of W.values()) y.no(new Error("WebView bağlantısı kapandı")); W.clear(); };
  const js = async (ifade) => {
    if (kopuk) throw new Error("WebView bağlantısı kapandı");
    const id = ++n, y = new Promise((ok, no) => W.set(id, { ok, no }));
    ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: ifade, awaitPromise: true, returnByValue: true } }));
    const d = await y, h = d.result.exceptionDetails;
    if (h) throw new Error((h.exception && h.exception.description) || h.text);
    return d.result.result.value;
  };
  await dene("sayfa", 60, async () => {
    if (kopuk) return "kopuk";
    return js(`document.readyState==="complete"&&typeof brBack==="function"`);
  });
  if (kopuk) throw new Error("WebView bağlantısı kapandı");
  return { js, kapat: () => ws.close() };
}

const KAYIT = [{ id: "ltest", tarih: "2026-12-20", reg: "ant_kemer", yer: "Şile “mendireği”", tur: "levrek", yon: "kiyi", adet: 2, boy: 42.5, kg: 1, yem: "karides", not: "ğüşiöç", birak: false, ay: "", foto: "ptest", created: 1, hava: "" }];
const GUNLUK = `(async()=>{const b=await PHOTOS.get("ptest");return JSON.stringify([JSON.parse(localStorage.getItem("brh-log")),b?[...new Uint8Array(await b.arrayBuffer())]:null])})()`;

// Yavaş emülatörde sistem uygulamalarının "yanıt vermiyor" penceresi ekranı kaplayıp ölçümü bozabilir
sh("settings", "put", "global", "hide_error_dialogs", "1");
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
await bekle(4000); await cizildi("1-turkiye");
await u.js(`document.getElementById("mlan").click()`); await bekle(4000); await cizildi("2-antalya");
await u.js(`(()=>{const s=document.getElementById("reg");s.value="ant_kemer";s.dispatchEvent(new Event("change"));return 1})()`);
await u.js(`document.querySelector('.avli[data-av="kemer"]').click()`); await bekle(5000); resim("3-kart");
const kart = await u.js(`document.getElementById("avsheet").open&&document.getElementById("avsheet").textContent`);
for (const t of ["Kemer marina mendireği", "Yaklaşık konum, doğrulanmadı", "Bilinmiyor", "Kontrol edilemedi"]) assert.ok(kart.includes(t), t);
sh("input", "keyevent", "4"); await bekle(1000);
assert.equal(await u.js(`document.getElementById("avsheet").open`), false, "geri tuşu kartı kapatmalı");
assert.equal(await u.js(GUNLUK), once, "harita kullanımı günlüğü değiştirdi");
u.kapat();
console.log("Harita ve kart uçak modunda açıldı.");
