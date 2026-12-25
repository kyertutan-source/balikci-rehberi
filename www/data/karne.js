// Av karnesi: yalnız günlükteki kayıtlardan hesaplanır, hiçbir örnek ya da varsayılan değer içermez.
// Sayılan birim "balıklı kayıt"tır (balık adedi değil): tek bir bereketli gün bütün karneyi belirlemesin.
// Kayıtlar çoğunlukla yalnız başarılı avlardır; sonuçlar başarı oranı değil, "balığın en çok ne zaman/neyle yazıldığı"dır.
(function () {
  "use strict";
  const EN_AZ = 5;  // Bir başlıkta sonuç göstermek için o bilgiyi taşıyan en az kayıt
  const AZ = 15;    // Bunun altında "daha çok ipucu" uyarısı gösterilir
  const SAAT = /^([01]\d|2[0-3]):[0-5]\d$/;
  const say = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);
  const kucuk = (s) => String(s || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");
  const balikli = (e) => say(e.adet) > 0 || say(e.boy) > 0 || say(e.kg) > 0;

  const DILIM = ["00–04", "04–08", "08–12", "12–16", "16–20", "20–24"];
  const RUZGAR = [[10, "10'un altı"], [20, "10–19"], [30, "20–29"], [Infinity, "30 ve üstü"]];
  const saatDilimi = (e) => (SAAT.test(e.saat) ? DILIM[Math.floor(+e.saat.slice(0, 2) / 4)] : "");
  // Kayıttaki hava metni: "18°, rüzgar KB 12 km/sa" (o günün bölge tahminindeki en yüksek rüzgar)
  function ruzgar(e) {
    const m = /rüzg[aâ]r\s+(?:\S+\s+)?(\d+)\s*km\/sa/.exec(String(e.hava || ""));
    return m ? RUZGAR.find((r) => +m[1] < r[0])[1] : "";
  }
  const ayNo = (e) => { const m = /^\d{4}-(\d{2})-\d{2}$/.exec(String(e.tarih || "")); return m && +m[1] >= 1 && +m[1] <= 12 ? +m[1] - 1 : -1; };

  // Kayıtları anahtara göre sayar. sabit: gösterilecek sıra (yoksa çoktan aza).
  // onde: yalnız tek bir seçenek diğerlerinden fazlaysa dolar; eşitlikte boştur.
  function dagilim(L, anahtar, sabit) {
    const M = new Map((sabit || []).map((k) => [k, 0]));
    let n = 0;
    for (const e of L) { const k = anahtar(e); if (k === "" || k == null) continue; n++; M.set(k, (M.get(k) || 0) + 1); }
    const sira = [...M].map(([ad, adet]) => ({ ad, adet })).sort((a, b) => b.adet - a.adet || String(a.ad).localeCompare(String(b.ad), "tr"));
    const onde = n && (sira.length === 1 || sira[0].adet > sira[1].adet) ? sira[0] : null;
    return { n, yeter: n >= EN_AZ, onde, liste: sabit ? sabit.map((ad) => ({ ad, adet: M.get(ad) })) : sira };
  }

  // tur verilirse karne o türün kayıtlarından çıkarılır
  function hesapla(log, tur) {
    const hepsi = (Array.isArray(log) ? log : []).filter((e) => e && typeof e === "object" && (!tur || e.tur === tur));
    const L = hepsi.filter(balikli);
    const T = new Map(), Y = new Map();
    for (const e of L) {
      const t = T.get(e.tur) || { tur: e.tur, kayit: 0, balik: 0, boy: 0, tarih: "" };
      t.kayit++; t.balik += say(e.adet);
      if (say(e.boy) > t.boy) { t.boy = say(e.boy); t.tarih = String(e.tarih || ""); }
      T.set(e.tur, t);
      const yer = String(e.yer || "").trim();
      if (yer) { const k = (e.reg || "") + "|" + kucuk(yer), y = Y.get(k) || { yer, reg: e.reg || "", kayit: 0, tur: {} }; y.kayit++; y.tur[e.tur] = (y.tur[e.tur] || 0) + 1; Y.set(k, y); }
    }
    const aylar = Array(12).fill(0);
    L.forEach((e) => { const i = ayNo(e); if (i >= 0) aylar[i]++; });
    return {
      kayit: L.length, bos: hepsi.length - L.length, balik: L.reduce((a, e) => a + say(e.adet), 0), az: L.length < AZ,
      saat: dagilim(L, saatDilimi, DILIM),
      yem: dagilim(L, (e) => kucuk(e.yem)),
      ruzgar: dagilim(L, ruzgar, RUZGAR.map((r) => r[1])),
      ay: dagilim(L, (e) => String(e.ay || "")),
      aylar,
      turler: [...T.values()].sort((a, b) => b.kayit - a.kayit || b.balik - a.balik),
      yerler: [...Y.values()].sort((a, b) => b.kayit - a.kayit).slice(0, 5).map((y) => ({ yer: y.yer, reg: y.reg, kayit: y.kayit, turler: Object.entries(y.tur).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]) })),
    };
  }

  // Kişisel rekor: aynı türden boyu yazılmış en az 2 başka kayıt var ve hepsinden büyük
  function rekor(log, e) {
    const b = log.filter((x) => x.id !== e.id && x.tur === e.tur && say(x.boy) > 0);
    return say(e.boy) > 0 && b.length >= 2 && b.every((x) => say(x.boy) < say(e.boy));
  }

  window.BR_KARNE = { EN_AZ, hesapla, rekor, saatGecerli: (s) => SAAT.test(s) };
})();
