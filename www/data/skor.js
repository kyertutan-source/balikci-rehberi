// Türe özel av skoru: 0–100 arası puan ve puanı oluşturan etkenler (açıklanabilir tahmin).
// Girdi: tür (SP nesnesi) ve o günün koşulları. Hava yoksa sezon, ay ve mevsim ortalaması su sıcaklığıyla hesaplar.
(function () {
  "use strict";

  const set = (s) => new Set(s.split(" "));
  // Türlerin davranış özellikleri
  const PELAJIK = set("lufer palamut istavrit kolyoz uskumru hamsi sardalya zargana akya lambuka sarikuyruk orkinos tirsi gumus kilic");
  const DALGA = set("levrek minekop sariagiz mirmir sargoz eskina kefal melanurya");
  const AVCI = set("lufer levrek palamut akya lambuka sarikuyruk orkinos minekop sariagiz turna sudak yayin tatlisulevregi kilic");
  const GECE = set("kalamar subye gelincik berlam eskina yayin sudak dil kerevit fener lahos");
  const KAFADAN = set("kalamar subye ahtapot");
  const BULANIK = set("sazan yayin levrek kefal sudak tatlisukefali biyikli capak karabalik havuz mavi_yengec");
  // Sevdiği su sıcaklığı aralığı (°C), yaklaşık
  const SST = {
    lufer: [14, 22], palamut: [15, 22], levrek: [11, 24], cipura: [14, 26], istavrit: [10, 22], hamsi: [7, 14], mezgit: [6, 14],
    kalkan: [6, 14], kalamar: [13, 22], subye: [13, 22], sargoz: [14, 26], akya: [18, 28], lambuka: [18, 27], sarikuyruk: [19, 28],
    ahtapot: [12, 26], barbun: [12, 24], kefal: [10, 28], uskumru: [9, 17], kolyoz: [14, 24], mercan: [14, 24], karagoz: [14, 26],
    aslan: [18, 30], sardalya: [12, 22], minekop: [14, 26], sariagiz: [16, 27], mirmir: [16, 27], tirsi: [10, 20],
  };

  // Ek türlerin (turler-ek2.js) sıcaklık ve davranış bilgileri
  const EK2 = window.BR_TUR_EK2;
  if (EK2) {
    Object.assign(SST, EK2.SST);
    const G = { PELAJIK, DALGA, AVCI, GECE, BULANIK };
    for (const k in EK2.GRUP) if (G[k]) EK2.GRUP[k].forEach((id) => G[k].add(id));
  }

  function bofor(k) { const L = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103]; let i = 0; for (const l of L) { if (k < l) return i; i++; } return 11; }
  const r1 = (x) => Math.round(x * 10) / 10;

  // ctx: { sezon: "ok"|"off"|"no"|"mid", deniz: bool, w: {wind,gust,rain,thunder,wave,sst,sstKaynak,pDelta}|null, ayEvre: 0..1, ayIsik: 0..100 }
  function hesapla(sp, ctx) {
    const E = [], id = sp.id;
    const ekle = (p, t) => { if (p) E.push({ p, t }); };
    if (ctx.sezon === "no") return { puan: 0, etk: [{ p: -100, t: "Yasak dönemde. Bu türü şu an avlayamazsın." }], yasak: true };
    let puan = 40;
    if (ctx.sezon === "ok") ekle(20, "Sezonunda: bu ay en verimli aylarından.");
    else if (ctx.sezon === "mid") ekle(5, "Sezonunda, ama ilin yasak dönemini kontrol et.");
    else ekle(-20, "Sezon dışı: rastlanır ama az.");

    const w = ctx.w, tekneTur = !sp.y.kiyi;
    if (w) {
      const b = bofor(w.wind);
      if (w.thunder > 30) ekle(-20, "Gök gürültüsü riski: suyun yanında ve teknede durma.");
      if (b >= 6) ekle(tekneTur ? -35 : -25, `Kuvvetli rüzgar (${Math.round(w.wind)} km/sa, Bofor ${b}).`);
      else if (b === 5) ekle(tekneTur ? -18 : -10, `Sert rüzgar (${Math.round(w.wind)} km/sa).`);
      else if (b <= 2) ekle(DALGA.has(id) ? 0 : 8, "Sakin hava: takım kontrolü kolay.");
      else if (DALGA.has(id)) ekle(6, "Hafif rüzgar suyu çırpıyor; bu tür sever.");
      if (ctx.deniz && w.wave != null) {
        if (DALGA.has(id)) {
          if (w.wave >= 0.5 && w.wave <= 1.6) ekle(12, `Köpüklü su (dalga ${r1(w.wave)} m): ${sp.ad.toLocaleLowerCase("tr")} yem için kıyıya yaklaşır.`);
          else if (w.wave > 2.5) ekle(-15, `Dalga çok yüksek (${r1(w.wave)} m): kıyıda güvenli değil.`);
          else if (w.wave < 0.3) ekle(-4, "Deniz çarşaf: bu tür dalgalı suyu sever.");
        } else if (w.wave > 2.5) ekle(-20, `Dalga ${r1(w.wave)} m: çıkmak zor.`);
        else if (w.wave > 1.25) ekle(tekneTur ? -15 : -8, `Dalgalı deniz (${r1(w.wave)} m).`);
        else if (w.wave < 0.6) ekle(5, "Sakin deniz.");
      }
      if (w.rain > 70) ekle(BULANIK.has(id) ? 5 : -5, BULANIK.has(id) ? "Yağış suyu bulandırır; bu tür bulanık suda iştahlı." : "Yağışlı gün.");
      if (w.pDelta != null) {
        if (w.pDelta <= -3) ekle(AVCI.has(id) ? 10 : 3, `Basınç düşüyor (${r1(w.pDelta)} hPa): cephe öncesi ${AVCI.has(id) ? "avcı balıklar iştahlı" : "balık hareketli"}.`);
        else if (w.pDelta >= 4) ekle(-6, `Basınç hızla yükseliyor (+${r1(w.pDelta)} hPa): cephe sonrası balık temkinli.`);
      }
    }
    const tr = SST[id], sst = w && w.sst != null ? w.sst : ctx.sstOrt;
    if (tr && sst != null && ctx.deniz) {
      const kay = w && w.sst != null ? "tahmin" : "mevsim ortalaması";
      if (sst >= tr[0] && sst <= tr[1]) ekle(10, `Su ${Math.round(sst)}°C (${kay}): bu tür için uygun.`);
      else if (sst < tr[0] - 2) ekle(-12, `Su ${Math.round(sst)}°C (${kay}): bu tür için soğuk.`);
      else if (sst > tr[1] + 2) ekle(-10, `Su ${Math.round(sst)}°C (${kay}): bu tür için sıcak, derine çekilir.`);
    }
    if (ctx.ayIsik != null) {
      if (KAFADAN.has(id) && id !== "ahtapot" && ctx.ayIsik < 20) ekle(6, "Karanlık gece: ışık altında kalamar ve sübye toplanır.");
      else if (GECE.has(id) && ctx.ayIsik > 85) ekle(-4, "Dolunay: gece beslenen türler dağınık olur.");
      const e = ctx.ayEvre;
      if (PELAJIK.has(id) && (e < 0.05 || e > 0.95 || Math.abs(e - 0.5) < 0.05)) ekle(4, "Yeni ay ya da dolunay: sürüler hareketlenir (balıkçı gözlemi).");
    }
    for (const x of E) puan += x.p;
    puan = Math.max(3, Math.min(97, Math.round(puan)));
    E.sort((a, b) => Math.abs(b.p) - Math.abs(a.p));
    return { puan, etk: E, yasak: false };
  }

  // En iyi saat penceresi. H: o günün saatleri [{h(0-23), wind, gust, rain}], dogus/batis saat (ondalık)
  function pencere(sp, H, dogus, batis) {
    const ad = [
      { ad: "gün doğumu", a: dogus - 1, b: dogus + 2 },
      { ad: "gün batımı", a: batis - 2, b: batis + 1 },
    ];
    if (GECE.has(sp.id)) ad.push({ ad: "gece", a: batis + 1, b: batis + 4 });
    let best = null;
    for (const p of ad) {
      const hs = (H || []).filter((h) => h.h >= Math.floor(p.a) && h.h <= Math.ceil(p.b));
      const kotu = hs.length ? hs.reduce((s, h) => s + h.wind + h.gust * 0.3 + h.rain * 0.2, 0) / hs.length : 0;
      const tercih = GECE.has(sp.id) && p.ad === "gece" ? -6 : 0;
      const v = kotu + tercih;
      if (!best || v < best.v) best = { v, p };
    }
    const fmt = (x) => { x = (x + 24) % 24; const h = Math.floor(x), m = Math.round((x - h) * 60 / 5) * 5; return String(h + (m === 60 ? 1 : 0)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
    return best ? { ad: best.p.ad, metin: fmt(best.p.a) + "–" + fmt(best.p.b) } : null;
  }

  window.BR_SKOR = { hesapla, pencere, bofor };
})();
