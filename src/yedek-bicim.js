// Yedek dosyasının biçimi: her satırı ayrı bir JSON olan tek dosya.
//   {"t":"balikci-yedek","v":1,...}  başlık
//   {"t":"av","v":{...}}             günlük kaydı (her kayıt bir satır)
//   {"t":"avlak","v":{...}}          kullanıcının kendi avlağı (eski sürümler bu satırı atlar)
//   {"t":"takim","v":{...}}          takım dolabından bir parça (eski sürümler atlar)
//   {"t":"foto","id","tip","veri"}   fotoğraf (base64)
//   {"t":"son","kayit":n,"foto":m,"avlak":k,"takim":j}   bitiş; yoksa dosya yarım kalmıştır
// Dosya yalnızca ASCII karakter içerir: uzunluğu bayt sayısına eşittir ve herhangi bir yerinden bölünebilir.
export const SURUM = 1;
const PARCA = 512 * 1024;
const okId = (id) => typeof id === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(id);

const satir = (o) => JSON.stringify(o).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")) + "\n";

function b64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return btoa(s);
}
function b64Coz(s) {
  const d = atob(s), a = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i++) a[i] = d.charCodeAt(i);
  return a;
}

// kayitlar: günlük; avlaklar: kendi avlakları; fotoAl(id) → Blob | undefined; yaz(metin): parçayı dosyaya ekler.
// Okunamayan fotoğraf yedeği durdurmaz, "eksik" olarak sayılır.
export async function yedekYaz(kayitlar, avlaklar, fotoAl, yaz, takimlar = []) {
  let bayt = 0;
  const ekle = async (s) => {
    for (let i = 0; i < s.length; i += PARCA) await yaz(s.slice(i, i + PARCA));
    bayt += s.length;
  };
  const idler = [...new Set(kayitlar.map((e) => e.foto).filter(okId))];
  await ekle(satir({ t: "balikci-yedek", v: SURUM, tarih: new Date().toISOString() }) + kayitlar.map((e) => satir({ t: "av", v: e })).join("") + avlaklar.map((a) => satir({ t: "avlak", v: a })).join("") + takimlar.map((a) => satir({ t: "takim", v: a })).join(""));
  let foto = 0, eksik = 0;
  for (const id of idler) {
    let s = null;
    try {
      const b = await fotoAl(id);
      if (b && b.size) s = satir({ t: "foto", id, tip: b.type || "image/jpeg", veri: b64(new Uint8Array(await b.arrayBuffer())) });
    } catch (e) { s = null; }
    if (s) { await ekle(s); foto++; } else eksik++;
  }
  await ekle(satir({ t: "son", kayit: kayitlar.length, foto, avlak: avlaklar.length, takim: takimlar.length }));
  return { kayit: kayitlar.length, avlak: avlaklar.length, takim: takimlar.length, foto, eksik, bayt };
}

async function* satirlar(dosya) {
  let kalan = [];
  for (let i = 0; i < dosya.size; i += PARCA) {
    const p = (await dosya.slice(i, i + PARCA).text()).split("\n");
    kalan.push(p[0]);
    for (let j = 1; j < p.length; j++) { yield kalan.join(""); kalan = [p[j]]; }
  }
  if (kalan.join("")) yield kalan.join("");
}
const coz = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };

const METIN = { tarih: 10, reg: 60, yer: 200, tur: 60, yon: 20, yem: 200, not: 2000, ay: 60, hava: 200 };
function kayitTemizle(v) {
  if (!v || typeof v !== "object" || !okId(v.id)) return null;
  const e = { id: v.id };
  for (const k in METIN) e[k] = typeof v[k] === "string" ? v[k].slice(0, METIN[k]) : "";
  for (const k of ["adet", "boy", "kg", "created"]) e[k] = Number.isFinite(+v[k]) ? +v[k] : 0;
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(v.saat)) e.saat = v.saat; // eski kayıtlarda yok
  const iz = globalThis.BR_IZ ? globalThis.BR_IZ.temizle(v.iz) : null; // deniz izi, eski kayıtlarda yok
  if (iz) e.iz = iz;
  e.birak = !!v.birak;
  e.foto = okId(v.foto) ? v.foto : "";
  return e;
}

// Kullanıcının kendi avlağı. Yeri ya da adı geçersizse null döner. Uygulama açılışta da bununla okur.
export function avlakTemizle(v) {
  if (!v || typeof v !== "object" || !okId(v.id) || typeof v.ad !== "string" || !v.ad.trim()) return null;
  if (typeof v.lat !== "number" || typeof v.lon !== "number" || !(Math.abs(v.lat) <= 85) || !(Math.abs(v.lon) <= 180)) return null;
  return {
    id: v.id, ad: v.ad.trim().slice(0, 60), lat: v.lat, lon: v.lon,
    su: ["deniz", "gol", "akarsu"].includes(v.su) ? v.su : "deniz", yon: v.yon === "tekne" ? "tekne" : "kiyi",
    hedef: okId(v.hedef) ? v.hedef : "", not: typeof v.not === "string" ? v.not.slice(0, 600) : "",
    created: Number.isFinite(+v.created) ? +v.created : 0,
  };
}

// Takım dolabındaki parça. Adı ya da türü geçersizse null döner. Uygulama açılışta da bununla okur.
export const TAKIM_TUR = ["kamis", "makine", "misina", "sahte", "igne", "diger"];
export function takimTemizle(v) {
  if (!v || typeof v !== "object" || !okId(v.id) || typeof v.ad !== "string" || !v.ad.trim()) return null;
  const m = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  return {
    id: v.id, tur: TAKIM_TUR.includes(v.tur) ? v.tur : "diger", ad: m(v.ad, 60), ozellik: m(v.ozellik, 120), not: m(v.not, 300),
    adet: Math.max(1, Math.min(999, Math.round(+v.adet) || 1)), created: Number.isFinite(+v.created) ? +v.created : 0,
  };
}

// Dosyadaki kayıtları okur. Yarım kalmış dosyada okunabilenleri verir, tam: false döner.
export async function yedekOku(dosya) {
  let ilk = true, tam = false, bozuk = 0, foto = 0;
  const kayitlar = new Map(), avlaklar = new Map(), takimlar = new Map();
  for await (const s of satirlar(dosya)) {
    const o = coz(s);
    if (ilk) {
      if (!o || o.t !== "balikci-yedek") throw Object.assign(new Error("yedek değil"), { code: "yedek_degil" });
      if (o.v > SURUM) throw Object.assign(new Error("yeni sürüm"), { code: "yeni_surum" });
      ilk = false;
      continue;
    }
    if (!s.trim()) continue;
    if (!o) bozuk++;
    else if (o.t === "av") { const e = kayitTemizle(o.v); if (e) kayitlar.set(e.id, e); else bozuk++; }
    else if (o.t === "avlak") { const a = avlakTemizle(o.v); if (a) avlaklar.set(a.id, a); else bozuk++; }
    else if (o.t === "takim") { const a = takimTemizle(o.v); if (a) takimlar.set(a.id, a); else bozuk++; }
    else if (o.t === "foto") foto++;
    else if (o.t === "son") tam = !bozuk && o.kayit === kayitlar.size && o.foto === foto && (o.avlak || 0) === avlaklar.size && (o.takim || 0) === takimlar.size;
  }
  if (ilk) throw Object.assign(new Error("yedek değil"), { code: "yedek_degil" });
  return { kayitlar: [...kayitlar.values()], avlaklar: [...avlaklar.values()], takimlar: [...takimlar.values()], tam };
}

// İstenen kimliklerdeki fotoğrafları sırayla koy(id, Blob) ile verir.
export async function fotolariOku(dosya, istenen, koy) {
  for await (const s of satirlar(dosya)) {
    const o = coz(s);
    if (!o || o.t !== "foto" || !istenen.has(o.id) || typeof o.veri !== "string") continue;
    let a;
    try { a = b64Coz(o.veri); } catch (e) { continue; }
    const tip = /^image\/[a-z0-9.+-]+$/i.test(o.tip) ? o.tip : "image/jpeg";
    await koy(o.id, new Blob([a], { type: tip }));
  }
}
