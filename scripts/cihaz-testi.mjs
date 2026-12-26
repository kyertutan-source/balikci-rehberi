// Android emülatöründe dört şeyi sınar:
// 1) Yayındaki sürümün üstüne kurulunca av günlüğü ve fotoğraflar aynen kalıyor mu?
// 2) Uçak modunda avlak haritası ve avlak kartı açılıyor mu?
// 3) Ana ekran widget'ı ekleniyor, eski tahminle puan göstermiyor ve uygulama kapalıyken kendini yeniliyor mu?
// 4) Deniz ekranı gerçek tahminle doluyor, sahne WebGL ile çiziliyor ve hareket ediyor mu?
// Kullanım: node scripts/cihaz-testi.mjs <eski.apk> <yeni.apk> <ekran görüntüsü klasörü>
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync, inflateSync } from "node:zlib";
import assert from "node:assert/strict";

const [eski, yeni, cikti] = process.argv.slice(2), PAKET = "com.windpace.balikcirehberi";
mkdirSync(cikti, { recursive: true });
const adb = (...a) => execFileSync("adb", a, { maxBuffer: 1 << 27 });
const sh = (...a) => adb("shell", ...a).toString().trim();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const resim = (ad) => { const b = adb("exec-out", "screencap", "-p"); writeFileSync(`${cikti}/${ad}.png`, b); return b; };

// Ekran görüntüsünü (8 bit RGB/RGBA PNG) piksellere açar
function piksel(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), k = png[25] === 6 ? 4 : 3, P = [];
  for (let i = 8; i < png.length;) { const n = png.readUInt32BE(i); if (png.toString("latin1", i + 4, i + 8) === "IDAT") P.push(png.subarray(i + 8, i + 8 + n)); i += n + 12; }
  const d = inflateSync(Buffer.concat(P)), s = w * k, o = new Uint8Array(s * h);
  for (let y = 0; y < h; y++) {
    const f = d[y * (s + 1)];
    for (let x = 0; x < s; x++) {
      const a = x >= k ? o[y * s + x - k] : 0, b = y ? o[(y - 1) * s + x] : 0, c = x >= k && y ? o[(y - 1) * s + x - k] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      o[y * s + x] = d[y * (s + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
    }
  }
  return { w, h, k, o };
}
// Verilen renge yakın piksellerin yüzdesi
function oran(png, hex) {
  const { w, h, k, o } = piksel(png), hedef = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let say = 0;
  for (let i = 0; i < o.length; i += k) if (hedef.every((v, j) => Math.abs(o[i + j] - v) <= 6)) say++;
  return (100 * say) / (w * h);
}
// Renkli derinliğin derin uçtaki moru: kırmızısı yeşilinden fazla koyu mavi. Arayüzde ve verisiz denizde bu ton yok, katman çizilmezse yok olur (piksel yüzdesi)
function derinMor(png) {
  const { w, h, k, o } = piksel(png); let say = 0;
  for (let i = 0; i < o.length; i += k) if (o[i] > o[i + 1] && o[i + 2] - o[i] > 35 && o[i + 2] < 160) say++;
  return (100 * say) / (w * h);
}
// Ekranın küçük bir örneğini günlüğe yazar (satır satır onaltılık renkler): görüntü dosyası indirilemeyince ne çizildiği anlaşılsın
function ornek(png, n = 36) {
  const { w, h, k, o } = piksel(png), a = w / n;
  for (let y = 0; y < Math.floor(h / a); y++) console.log("ORNEK " + Array.from({ length: n }, (_, x) => { const i = (Math.floor((y + 0.5) * a) * w + Math.floor((x + 0.5) * a)) * k; return Buffer.from(o.subarray(i, i + 3)).toString("hex"); }).join(""));
}
// Gerçek ekranın küçültülmüş hâlini günlüğe yazar (sıkıştırılmış RGB): geliştirici aracının görüntüsünde WebGL çizimi eksik kalabiliyor
function ekranda(ad, png, n = 360) {
  const { w, h, k, o } = piksel(png), a = w / n, m = Math.floor(h / a), b = Buffer.alloc(n * m * 3);
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = (Math.floor((y + 0.5) * a) * w + Math.floor((x + 0.5) * a)) * k; for (let j = 0; j < 3; j++) b[(y * n + x) * 3 + j] = o[i + j]; }
  console.log(`EKRAN ${ad} ${n} ${m} ${deflateSync(b, { level: 9 }).toString("base64")}`);
}
// src/harita.js içindeki renkli derinlik ve kara rengi ekranda görünmeli; ölçüm Türkiye ve Antalya görünümünde yapılır
// Yavaş emülatörde çizim gecikebilir: 30 saniye boyunca denenir. Olmazsa ekranda ne olduğu yazılır.
async function cizildi(ad) {
  let deniz = 0, kara = 0;
  for (const bitis = Date.now() + 30000; Date.now() < bitis; await bekle(2000)) {
    const b = resim(ad); deniz = derinMor(b); kara = oran(b, "#FBFAF4");
    if (deniz > 1 && kara > 5) break;
  }
  console.log(`${ad}: deniz %${deniz.toFixed(1)}, kara %${kara.toFixed(1)}`);
  if (deniz > 1 && kara > 5) return;
  ornek(resim(ad));
  console.log("Öndeki pencere:", sh("dumpsys window | grep -E 'mCurrentFocus|mFocusedApp'"));
  console.log("Yanıt vermeyen ya da çöken:", sh("logcat -d | grep -E 'ANR in|FATAL EXCEPTION|Render process.*(gone|crash)' | tail -10; true"));
  assert.fail(`${ad}: harita çizilmemiş`);
}
// Test düşerse Android'in uygulamayı neden kapattığını yaz (sistem baskısı, bağlı sağlayıcının ölmesi, çökme)
process.on("uncaughtExceptionMonitor", () => { try { console.log("Uygulamanın kapanma kayıtları:\n" + sh(`logcat -d -b main,system,crash,events | grep -E "am_(kill|proc_died|crash|anr).*(${PAKET}|gms)|FATAL|Fatal signal|Watchdog" | tail -25; true`)); baglar(); } catch (e) { console.log("Sanal telefon yanıt vermiyor."); } });
// Uygulama ya da WebView çökmüşse testi durdurur
function cokme() {
  const L = sh(`logcat -d | grep -E '(Process:|>>>) ${PAKET}|Render(er)? process.*(gone|crash)' | tail -10; true`);
  assert.equal(L, "", "uygulama çöktü");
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
    try { return await baglan(); } catch (e) { if (i === 3) { console.log("Son olaylar:\n" + sh(`logcat -d -b main,system,crash,events | grep -E "am_proc_died|am_kill|am_crash|FATAL|Fatal signal|lowmemorykiller|SIG(SEGV|ABRT|ILL)|Render process|chromium.*(ERROR|FATAL)" | tail -40; true`)); throw e; } console.log(`Bağlantı ${i} koptu: ${e.message}`); await bekle(1000); }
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
  ws.onclose = (e) => { kopuk = true; console.log(`WebView bağlantısı kapandı (kod ${e.code})`); for (const y of W.values()) y.no(new Error("WebView bağlantısı kapandı")); W.clear(); };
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

// Uygulamanın kullandığı bellek: WebView ayrı bir işlemde çizer, ikisi de yazılır
// Uygulamanın bağlı olduğu başka uygulama sağlayıcıları: sağlayıcı ölürse Android uygulamayı da kapatır
const baglar = () => console.log("Bağlı sağlayıcılar:", sh(`dumpsys activity processes ${PAKET} | grep -A6 -i "conProviders\\|ConnectionRecord\\|ContentProviderConnection" | grep -E "ContentProvider|FontsProvider" | head -8; true`) || "yok");
const bellek = (ad) => console.log(`Bellek (${ad}):`, sh(`dumpsys meminfo | grep -E "K: .*(${PAKET}|webview:sandboxed)" | head -4; grep MemAvailable /proc/meminfo; true`).replace(/\s*\n\s*/g, " | "));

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
// Açılış (sistemin açılış ekranı, canlandırma, uygulama) ve ana ekrandaki simge: günlükteki görüntülerden gözle bakılır
sh("am", "start", "-n", `${PAKET}/.MainActivity`);
const kareler = [];
for (let i = 0; i < 9; i++) { kareler.push(resim(`0-acilis-${i}`)); await bekle(150); }
kareler.forEach((k, i) => ekranda(`acilis-${i}`, k, 180));
sh("input", "keyevent", "3"); await bekle(1500); sh("input", "swipe", "540", "1900", "540", "500", "200"); await bekle(2500);
ekranda("simge", resim("0-simge"));
u = await ac();
assert.equal(await u.js(GUNLUK), once, "güncellemeden sonra günlük değişti");
console.log("Günlük ve fotoğraf güncellemeden sonra aynı.");
// Uçak modu komutu döndükten sonra ağ bir süre daha açık kalabiliyor; harita ancak internet gerçekten kesilince denenir
await dene("internetin kesilmesi", 40, () => u.js(`fetch("https://api.open-meteo.com/v1/forecast?latitude=36&longitude=30",{cache:"no-store"}).then(()=>false,()=>true)`));

await u.js(`(()=>{const w=document.getElementById("welcome");if(w)w.click();window.__t=performance.now();window.__h=[];addEventListener("error",e=>window.__h.push(e.message+" "+(e.filename||"").split("/").pop()+":"+e.lineno));addEventListener("unhandledrejection",e=>window.__h.push("söz: "+(e.reason&&e.reason.stack||e.reason)));location.hash="#harita";return 1})()`);
const hazir = `(()=>{const g=i=>document.getElementById(i);if(!g("mapbox").hidden&&/açılamadı/.test(g("maphint").textContent))return "çizim";return !g("mlbox").hidden&&g("mln").hidden&&g("mlmap").querySelector("canvas")?"harita "+Math.round(performance.now()-window.__t):""})()`;
// Yavaş emülatörde hata ayıklama bağlantısı bu sırada da kopabiliyor. Uygulama çökmediyse yeniden bağlanılır:
// süreç aynı, günlükte çökme yok ve sayfa baştan yüklenmemiş (__t duruyor) olmalı.
const surec = sh("pidof", PAKET);
let sonuc;
for (let i = 1; !sonuc; i++) {
  try { sonuc = await dene("harita", 90, () => u.js(hazir).catch((e) => { if (/bağlantısı kapandı/.test(e.message)) return "kopuk"; throw e; })); } catch (e) { cokme(); throw e; }
  if (sonuc !== "kopuk") break;
  cokme();
  assert.equal(sh("pidof", PAKET), surec, "harita açılırken uygulama kapandı");
  assert.ok(i < 3, "WebView bağlantısı sürekli kopuyor");
  sonuc = ""; await bekle(1000); u = await baglan();
  assert.equal(await u.js("typeof window.__t"), "number", "harita açılırken sayfa baştan yüklendi");
}
console.log("Uçak modunda sonuç:", sonuc, "ms |", await u.js("navigator.userAgent"));
assert.match(sonuc, /^harita/, "harita motoru açılamadı, çizim haritaya düşüldü");
const git = (id) => u.js(`(()=>{document.getElementById("mlsuz").click();document.getElementById("${id}").click();return 1})()`);
await git("mltr"); await bekle(4000); await cizildi("1-turkiye");
await git("mlan"); await bekle(4000); await cizildi("2-antalya");
assert.match(await u.js(`document.getElementById("mlruz").textContent`), /tahmini yok/, "internet yokken rüzgâr oynatılmamalı");
// Uydu ve hibrit görünüm de internetsiz açılmalı: düz renkli kara kaybolur, yerine fotoğraf gelir
await u.js(`(()=>{const g=(i)=>document.getElementById(i);g("mltam").click();g("mlkat").click();document.querySelector("[data-g=hibrit]").click();g("mlkat").click();return 1})()`);
// Fotoğraf çizilmezse kara #6E6A52 kalır (ekranın %40'ı). Görünüm hiç değişmezse #FBFAF4 %30'dur; sistem çubukları da bu tona yakın, yaklaşık %10
let foto, tamam = false;
for (const bitis = Date.now() + 40000; Date.now() < bitis && !tamam; await bekle(2000)) {
  foto = resim("2b-hibrit"); const duz = oran(foto, "#6E6A52"), acik = oran(foto, "#FBFAF4"); tamam = duz < 5 && acik < 15;
  console.log(`Hibrit: düz kara %${duz.toFixed(1)}, açık kara %${acik.toFixed(1)}`);
}
if (!tamam) ornek(foto);
assert.ok(tamam, "uydu görüntüsü çizilmedi");
sh("input", "keyevent", "4"); await bekle(1000);
assert.equal(await u.js(`document.getElementById("mlbox").classList.contains("tam")`), false, "geri tuşu tam ekranı kapatmalı");
await u.js(`document.querySelector("[data-g=harita]").click()`);
await u.js(`(()=>{const s=document.getElementById("reg");s.value="ant_kemer";s.dispatchEvent(new Event("change"));return 1})()`);
// Bölge değişince o bölgenin avlakları hemen listelenmeli; listelenmediyse sayfanın durumu ve hataları yazılır
const liste = JSON.parse(await u.js(`JSON.stringify({kemer:!!document.querySelector('.avli[data-av="kemer"]'),bolge:document.getElementById("reg").value,baslik:document.getElementById("avlakh").textContent,avlak:[...document.querySelectorAll("#avlakl [data-av]")].map(x=>x.dataset.av),ayniSayfa:typeof window.__t==="number",kayitliBolge:(JSON.parse(localStorage.getItem("brh")||"{}")).reg,hata:window.__h||null})`));
if (!liste.kemer) console.log("Avlak listesi:", JSON.stringify(liste));
assert.ok(liste.kemer, "bölge değişince avlak listesi yenilenmedi");
await u.js(`document.querySelector('.avli[data-av="kemer"]').click()`); await bekle(5000); resim("3-kart");
const kart = await u.js(`document.getElementById("avsheet").open&&document.getElementById("avsheet").textContent`);
for (const t of ["Kemer marina mendireği", "Yaklaşık konum, doğrulanmadı", "Bilinmiyor", "Kontrol edilemedi"]) assert.ok(kart.includes(t), t);
sh("input", "keyevent", "4"); await bekle(1000);
assert.equal(await u.js(`document.getElementById("avsheet").open`), false, "geri tuşu kartı kapatmalı");
assert.equal(await u.js(GUNLUK), once, "harita kullanımı günlüğü değiştirdi");
console.log("Harita ve kart uçak modunda açıldı.");

// Widget. Aşağıdaki tahmin uydurmadır, yalnız bu test telefonuna yazılır.
const ekran = () => { try { sh("uiautomator", "dump", "/sdcard/e.xml"); return sh("cat", "/sdcard/e.xml"); } catch { return ""; } };
const gunTR = (t) => new Date(t).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
const yaz = (bolgeId, bolge, yas) => {
  const simdi = Date.now(), g = { k: "uygun", soz: "Uygun", puan: 88, neden: "Test verisi.", ruzgar: "K 8 km/sa", dalga: "0,4 m", sicaklik: "18° / 9°" };
  const o = { bolgeId, bolge, alindi: simdi - yas * 36e5, gunler: [0, 1].map((i) => ({ gun: gunTR(simdi + i * 864e5), ...g })) };
  return u.js(`Capacitor.Plugins.AvWidget.kaydet({veri:${JSON.stringify(JSON.stringify(o))}}).then(()=>1)`);
};
await yaz("bod", "Muğla · Bodrum", 0);
await u.js("BRWidget.ekle().then(()=>1)");
const ekleDugmesi = () => ekran().match(/<node[^>]*text="Add to home screen"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i);
let dugme = await dene("ekleme penceresi", 30, ekleDugmesi);
resim("4-widget-ekle");
// Pencere hâlâ kayarak açılıyorsa dokunuş düğmeyi ıskalayabilir: pencere açık kaldıysa düğmenin yeni yerine yeniden dokunulur
for (let i = 1; dugme && i <= 3; i++) {
  if (i > 1) console.log(`Ekleme penceresi açık kaldı, ${i}. dokunuş`);
  sh("input", "tap", String((+dugme[1] + +dugme[3]) / 2), String((+dugme[2] + +dugme[4]) / 2));
  await bekle(3000); dugme = ekleDugmesi();
}
sh("input", "keyevent", "3");
// Beklenen yazı gelmezse ekranda ne olduğu ve widget'ın eklenip eklenmediği yazılır
const widget = (ad, ...metin) => dene(ad, 90, () => { const e = ekran(); return metin.every((m) => e.includes(m)) && e; }).catch((h) => {
  console.log("Ekrandaki yazılar:", [...ekran().matchAll(/ text="([^"]+)"/g)].map((x) => x[1]).join(" | ") || "okunamadı");
  console.log("Ekli widget'lar:\n" + sh(`dumpsys appwidget | grep -A6 -i "${PAKET}" | head -40; true`));
  throw h;
});
await widget("taze widget", "Bodrum", "Uygun", "88", "Tahmin: bugün"); resim("5-widget-taze");
await yaz("ant", "Antalya · Konyaaltı", 13);
const eskiEkran = await widget("eski tahminli widget", "Konyaaltı", "Değerlendirilemiyor", "Son tahmin"); resim("6-widget-eski");
assert.ok(!eskiEkran.includes('text="88"'), "eski tahminle puan gösterildi");
console.log("Widget eklendi; 13 saatlik tahminle puan göstermedi.");

u.kapat();
sh("cmd", "connectivity", "airplane-mode", "disable");
sh("am", "kill", PAKET); await bekle(15000);
// Gerçek hava ve dalga servisine gider; servis yanıt vermezse Android'in yapacağı gibi yeniden dener
let yeniEkran = "";
for (let i = 1; i <= 4 && !yeniEkran; i++) {
  sh("cmd", "jobscheduler", "run", "-f", PAKET, "4101");
  yeniEkran = await dene("arka planda yenileme", 50, () => { const e = ekran(); return e.includes("Konyaaltı") && e.includes("Tahmin: bugün") && e; }).catch(() => "");
  if (!yeniEkran) console.log(`Yenileme denemesi ${i} olmadı:`, sh("logcat", "-d", "-s", "WidgetIsi:*").split("\n").pop());
}
assert.ok(yeniEkran, "arka planda yenilenmedi"); resim("7-widget-yenilendi");
console.log("Uygulama kapalıyken yenilendi:", [...yeniEkran.matchAll(/text="([^"]+)" resource-id="com\.windpace[^"]*"/g)].map((x) => x[1]).join(" | "));
sh("am", "start", "-n", PAKET + "/.MainActivity"); u = await ac();
assert.equal(await u.js(GUNLUK), once, "widget günlüğü değiştirdi");
// Haritadaki rüzgâr, gerçek tahmin servisiyle: yazı gelmeli ve çizgiler gerçekten hareket etmeli
await u.js(`(()=>{const w=document.getElementById("welcome");if(w)w.click();location.hash="#harita";return 1})()`);
const ruzgar = await dene("canlı rüzgâr", 120, () => u.js(`(()=>{const b=document.getElementById("mlruz");return !b.hidden&&!b.disabled&&b.textContent})()`));
assert.match(ruzgar, /^Rüzgâr .*Saat \d\d:\d\d tahmini/);
await u.js(`(()=>{const b=document.getElementById("mlruz");if(b.querySelector("svg[aria-label=Oynat]"))b.click();return 1})()`); // test telefonunda animasyonlar kapalı, elle başlatılır
const izle = () => u.js(`(()=>{const c=document.querySelector("#mlmap canvas[aria-hidden=true]"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let h=0,n=0;for(let i=3;i<d.length;i+=4)if(d[i]){n++;h=(h*31+i)|0}return n+":"+h})()`);
await bekle(3000); const iz1 = await izle(); await bekle(1500); const iz2 = await izle(); resim("8-ruzgar");
console.log("Rüzgâr gerçek tahminle:", ruzgar, "| çizim", iz1, iz2);
assert.ok(parseInt(iz1) > 100 && iz1 !== iz2, "rüzgâr çizgileri hareket etmiyor");
console.log("Dalga servisi:", await u.js(`(async()=>{const r=BR_REG.find(x=>x.id==="ant");try{const y=await fetch(BR_HAVA.adresler(r).deniz),t=await y.text();return y.status+" "+t.slice(0,300)+" … "+t.slice(-250)}catch(e){return String(e)}})()`));

bellek("harita"); baglar();
// Deniz ekranı, gerçek tahmin servisiyle. Test telefonunda animasyonlar kapalıdır; hareketi görmek için açılır.
sh("settings", "put", "global", "animator_duration_scale", "1"); sh("settings", "put", "global", "transition_animation_scale", "1"); sh("settings", "put", "global", "window_animation_scale", "1");
u.kapat(); u = await ac(); // WebView hareket ayarını yalnız açılışta okur
await u.js(`(()=>{const w=document.getElementById("welcome");if(w)w.click();const s=document.getElementById("reg");s.value="ant_kemer";s.dispatchEvent(new Event("change",{bubbles:true}));location.hash="#deniz";scrollTo(0,0);return 1})()`);
// Tahmin servisi yanıt vermezse uygulama en çok iki kez kendiliğinden yeniden ister; ayrıca kullanıcının yapacağı gibi "Tekrar dene"ye en çok 3 kez basılır
let tekrar = 0;
const deniz = await dene("deniz tahmini", 120, async () => {
  const [soz, not] = await u.js(`[document.getElementById("dzsoz").textContent,document.getElementById("wxnote").textContent]`);
  if (/^(Dalga|Deniz)/.test(soz)) return soz;
  if (/Tekrar dene/.test(not) && tekrar < 3) { console.log(`Deniz tahmini gelmedi (${++tekrar}): ${soz} | ${not}`); await bekle(10000); await u.js(`(()=>{const b=document.querySelector("#wxnote button");if(b)b.click();return 1})()`); }
});
await bekle(6000); ekranda("9-deniz", resim("9-deniz"));
console.log("Deniz:", deniz, "|", await u.js(`[...document.querySelectorAll("#dzkosl .olcu:not(.pus)")].map(x=>x.innerText.replace(/\\n/g," ")).join(", ")`));
assert.equal(await u.js(`document.querySelectorAll("#dzkosl .yok").length`), 0, "servisin göndermediği deniz alanı var");
const sahne = await u.js(`(async()=>{let n=0;const t=performance.now();await new Promise(ok=>{const f=()=>{n++;performance.now()-t<4000?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});const c=document.querySelectorAll("#dzsahne canvas");return JSON.stringify({kare:Math.round(n/4),azalt:matchMedia("(prefers-reduced-motion: reduce)").matches,tuval:c.length,boyut:c[0].width+"x"+c[0].height,webgl:!!c[0].getContext("webgl")&&!c[0].getContext("webgl").isContextLost()})})()`);
console.log("Sahne:", sahne, "| hız", JSON.stringify(await u.js("BR_DENIZE.hiz()"))); bellek("deniz");
assert.equal(JSON.parse(sahne).azalt, false, "test telefonunda hareket kapalı kaldı");
assert.ok(JSON.parse(sahne).webgl && JSON.parse(sahne).tuval === 2, "sahne WebGL ile açılmadı");
const sah = () => u.js(`(()=>{const c=document.querySelectorAll("#dzsahne canvas")[1],d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=16)h=(h*31+d[i])|0;return h})()`);
// WebGL tuvalinde gerçekten resim olmalı: çizimden hemen sonra, aynı karede okunur
const renk = await u.js(`(async()=>{const G=document.querySelector("#dzsahne canvas"),c=document.createElement("canvas");c.width=c.height=12;const x=c.getContext("2d",{willReadFrequently:true});let en=0;for(let i=0;i<120&&en<8;i++){await new Promise(requestAnimationFrame);x.drawImage(G,0,0,12,12);const d=x.getImageData(0,0,12,12).data,S=new Set();for(let j=0;j<d.length;j+=4)S.add(d[j]+","+d[j+1]+","+d[j+2]);en=Math.max(en,S.size)}return en})()`);
console.log("Sahnedeki renk sayısı:", renk); assert.ok(renk >= 8, "deniz sahnesi boş çiziliyor");
const s1 = await sah(); await bekle(1200); assert.notEqual(await sah(), s1, "deniz sahnesi hareket etmiyor");
await u.js(`BRGorunum.sec("gece")`); await bekle(1500); const geceEkran = resim("10-deniz-gece"); ekranda("10-deniz-gece", geceEkran);
{ const { w, h, k, o } = piksel(geceEkran); for (const y of [4, h - 4]) { const i = (y * w + 40) * k; assert.ok(o[i] < 40 && o[i + 2] < 70, "gece görünümünde saat ya da gezinme çubuğunun arkası açık renk kaldı"); } }
 await u.js(`scrollTo(0,900)`); await bekle(2500); ekranda("11-deniz-grafik", resim("11-deniz-grafik")); await u.js(`BRGorunum.sec("acik")`);
// Bugün ekranı ve deniz izi, gerçek tahminle: kadran çiziliyor, saatiyle yazılan avın izi kayda giriyor, eski kayıt değişmiyor
await u.js(`(()=>{location.hash="#bugun";scrollTo(0,0);return 1})()`); await bekle(3000);
console.log("Bugün:", await u.js(`[sctag,verdict,scwhy].map(x=>x.textContent).join(" | ")`));
assert.match(await u.js("sctag.textContent"), /^(Gidilir|Dikkatli|Gitme|Geçti)$/);
const kadran = await dene("Bugün kadranı", 20, async () => { const n = await u.js(`(()=>{const c=kdtuval,x=c.getContext("2d"),S=new Set();for(let i=0;i<40;i++){const d=x.getImageData(Math.floor(c.width*(.5+i/110)),Math.floor(c.height/2),1,1).data;if(d[3]>250)S.add(d.join())}return S.size})()`); return n >= 6 && n; });
console.log("Kadrandaki halka rengi:", kadran);
ekranda("12-bugun", resim("12-bugun"));
await u.js(`(()=>{document.getElementById("addbtn").click();document.querySelector('[data-once="0"]').click();return 1})()`); await bekle(1200); ekranda("13-av-girisi", resim("13-av-girisi"));
await u.js(`(()=>{fsave.click();return 1})()`); await dene("deniz izi penceresi", 15, () => u.js(`!!document.querySelector("#izdlg[open]")`)); await bekle(1800); ekranda("14-deniz-izi", resim("14-deniz-izi"));
const son = JSON.parse(await u.js(`localStorage.getItem("brh-log")`));
assert.equal(son.length, 2); assert.deepEqual(son[0], KAYIT[0], "yeni kayıt eski kaydı değiştirdi"); assert.ok(son[1].iz && son[1].iz.r != null, "deniz izi kayda girmedi");
console.log("Deniz izi:", JSON.stringify(son[1].iz));
cokme();
u.kapat();
