// "Bugün gidilir mi" kararı: hava, dalga, yer yasağı, mevsim ve tür bilgisini tek söze indirir.
// Kural: eksik veri varken kesin konuşulmaz. Konumu doğrulanmamış avlak, tahmini olmayan ya da
// tahmini eskimiş gün "Değerlendirilemiyor" olur. Karar av garantisi değildir.
(function () {
  "use strict";
  const UYGUN = 70, ORTA = 45, ESKI_SAAT = 12, SERT = 29; // SERT: km/sa, Bofor 5
  const SOZ = { uygun: "Uygun", orta: "Orta", zayif: "Zayıf", yasak: "Yasak", yok: "Değerlendirilemiyor" };
  const SIRA = { uygun: 0, orta: 1, zayif: 2 };
  const enAz = (k, alt) => (SIRA[alt] > SIRA[k] ? alt : k);
  const sonuc = (k, neden) => ({ k, soz: SOZ[k], neden });

  // Av günü puanı: skor.js puanı + yeni ay/dolunay katkısı
  function puan(w, ayIsik, deniz) {
    const sc = window.BR_SKOR.gun(w, { deniz }).sc;
    return (ayIsik < 8 || ayIsik > 92) && sc >= 40 ? Math.min(100, sc + 5) : sc;
  }

  // Ham Open-Meteo yanıtında o günün karar için gereken alanları dolu mu? (parseWx boş alanı 0 yazar, 0 rüzgar sakin hava sanılır.)
  const GEREK = ["weather_code", "temperature_2m_max", "temperature_2m_min", "wind_speed_10m_max", "wind_gusts_10m_max", "precipitation_sum"];
  function tam(f, gun) {
    const D = (f && f.daily) || {}, i = (D.time || []).indexOf(gun);
    return i >= 0 && GEREK.every((k) => D[k] && D[k][i] != null);
  }

  // Yalnız hava ve deniz. o: { w (parseWx günü | null), puan, at (tahminin alındığı an), simdi, deniz, yon: "kiyi"|"tekne" }
  function hava(o) {
    const w = o.w;
    if (!w) return sonuc("yok", ["Bu gün için hava tahmini yok."]);
    const yas = o.at ? ((o.simdi || Date.now()) - o.at) / 36e5 : 0;
    if (yas > ESKI_SAAT) return sonuc("yok", [`Elimizdeki hava tahmini ${Math.round(yas)} saat önce alınmış. İnternete bağlanıp yenile.`]);
    let k = o.puan >= UYGUN ? "uygun" : o.puan >= ORTA ? "orta" : "zayif";
    const neden = [], tekne = o.yon === "tekne";
    for (const a of w.alerts || []) {
      const agir = a.lvl >= 2 || (tekne && ["ruzgar", "dalga", "olu", "sis"].includes(a.tur));
      k = enAz(k, agir ? "zayif" : "orta");
      neden.push(a.ad + (agir && a.lvl < 2 ? " (tekne için riskli)" : "") + ".");
    }
    // Bofor 5 uyarı eşiğinin altında kalır, ama Bugün ekranı bu rüzgarda "tekneye çıkma" der; karar da aynı şeyi söylemeli
    if (w.wind >= SERT && !(w.alerts || []).some((a) => a.tur === "ruzgar")) {
      if (tekne) k = "zayif";
      neden.push(`Sert rüzgar (${Math.round(w.wind)} km/sa). ${tekne ? "Tekneye çıkma." : "Korunaklı yer seç."}`);
    }
    if (o.deniz && w.wave == null) {
      if (tekne && k !== "zayif") return sonuc("yok", ["Dalga tahmini yok. Tekne için dalgayı bilmeden karar verilmez."]);
      k = enAz(k, "orta");
      neden.push("Dalga tahmini yok; denizi yerinde gör.");
    }
    return sonuc(k, neden);
  }

  // Nokta çokgenin içinde mi (sinir: [boylam, enlem] köşeleri)
  function icinde(lat, lon, sinir) {
    let ic = false;
    for (let i = 0, j = sinir.length - 1; i < sinir.length; j = i++) {
      const [xi, yi] = sinir[i], [xj, yj] = sinir[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) ic = !ic;
    }
    return ic;
  }
  function kenarKm(lat, lon, sinir) {
    const kx = 111.32 * Math.cos((lat * Math.PI) / 180), ky = 110.95;
    let en = Infinity;
    sinir.forEach((a, i) => {
      const b = sinir[(i + 1) % sinir.length];
      const ax = (a[0] - lon) * kx, ay = (a[1] - lat) * ky, dx = (b[0] - a[0]) * kx, dy = (b[1] - a[1]) * ky;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      en = Math.min(en, Math.hypot(ax + t * dx, ay + t * dy));
    });
    return en;
  }
  // Sınırı bilinen kapalı alanlara göre yer: { ic: alan|null, yakin: alan|null }. Alanın 500 m yakını "yakın" sayılır.
  function alan(lat, lon, K) {
    let yakin = null;
    for (const k of K || []) {
      if (icinde(lat, lon, k.sinir)) return { ic: k, yakin: null };
      if (kenarKm(lat, lon, k.sinir) < 0.5) yakin = k;
    }
    return { ic: null, yakin };
  }

  // Kurallar sayfasında geçen, sınır koordinatları henüz elimizde olmayan yer yasakları (bölge kimliğine göre).
  const KOSUL = [
    { ad: "Gökova özel çevre koruma bölgesi", reg: ["mug_akyaka"] },
    { ad: "Kaş–Kekova özel çevre koruma bölgesi", reg: ["ant_kas", "ant_demre"] },
    { ad: "Fethiye–Göcek özel çevre koruma bölgesi", reg: ["fet", "mug_gocek"] },
    { ad: "Datça–Bozburun özel çevre koruma bölgesi", reg: ["mug_datca", "mug_marmaris"] },
    { ad: "Saros özel çevre koruma bölgesi", reg: ["edi_enez", "cnk_gelibolu"] },
  ];
  const BOGAZ = ["ist", "cnk", "cnk_gelibolu"];
  // yakin: 25 km içindeki bölge kimlikleri. Yakında koşul varsa metin, yoksa "" döner.
  function kosul({ yakin, su, yon, ay, gun }) {
    if (su !== "deniz") {
      const v = ay * 100 + gun;
      return v >= 301 && v <= 815 ? "İç sularda bahar ve yaz yasağının tarihi ile göre değişir. İl müdürlüğünün duyurusuna bak." : "";
    }
    const k = KOSUL.find((x) => x.reg.some((r) => yakin.includes(r)));
    if (k) return `Yakında ${k.ad} var; içinde avcılığa kapalı alanlar bulunuyor ve sınırları uygulamada yok.`;
    if (yon === "tekne" && yakin.some((r) => BOGAZ.includes(r))) return "Boğazlarda trafik ayırım şeridinde avcılık yasak.";
    return "";
  }

  // Avlak kaydındaki yasal alan: "Yasak…" → "yasak", "Koşullu…" → "kosullu".
  // donem ([["04-01","11-15"]]) varsa yalnız o tarihlerde geçerlidir; yoksa hep geçerli sayılır.
  function yasal(y, ay, gun) {
    const d = String((y && y.d) || "").trim().toLocaleLowerCase("tr"), t = ay * 100 + gun;
    const k = d.startsWith("yasak") ? "yasak" : d.startsWith("koşullu") ? "kosullu" : "";
    const say = (s) => +s.replace("-", "");
    const icte = ([a, b]) => (say(a) <= say(b) ? t >= say(a) && t <= say(b) : t >= say(a) || t <= say(b));
    return y && y.donem && y.donem.length && !y.donem.some(icte) ? "" : k;
  }

  // Bir avlak ve bir gün için son karar.
  // o: { konumlu, alan (alan() sonucu), yasal: ""|"yasak"|"kosullu", kosul, hava (hava() sonucu), tur: null (bilinmiyor) | [{puan}], gecti }
  function avlak(o) {
    if (!o.konumlu) return { ...sonuc("yok", ["Yeri ve kaynağı doğrulanmamış avlağa karar verilmez."]), baslik: "Değerlendirilemiyor" };
    if (o.alan && o.alan.ic) return { ...sonuc("yasak", [`${o.alan.ic.ad} avcılığa kapalı alanın içinde.`]), baslik: "Burada avlanma: yasak alan" };
    if (o.yasal === "yasak") return { ...sonuc("yasak", ["Bu avlak avcılığa kapalı."]), baslik: "Burada avlanma: yasak alan" };
    const h = o.hava, neden = h.neden.slice();
    if (h.k === "yok") return { ...sonuc("yok", neden), baslik: "karar veremiyoruz" };
    let k = h.k;
    const kontrol = !!(o.kosul || o.yasal === "kosullu" || (o.alan && o.alan.yakin));
    if (o.alan && o.alan.yakin) neden.push(`${o.alan.yakin.ad} yasak alanı 500 metreden yakın.`);
    if (o.kosul) neden.push(o.kosul);
    if (o.yasal === "kosullu") neden.push("Bu avlakta avcılık koşullu.");
    if (kontrol) k = enAz(k, "orta");
    if (o.tur && !o.tur.length && k !== "zayif") { k = "orta"; neden.push("Sezonunda olup koşulları yeterli bir tür bulunamadı."); }
    if (o.gecti && k !== "zayif") { k = enAz(k, "orta"); neden.push("Günün en iyi saatleri geçti."); }
    const baslik = k === "zayif" ? "gitme" : kontrol ? "önce yasağı kontrol et" : o.tur ? (k === "uygun" ? "gidilir" : "dikkatli gidilir") : k === "uygun" ? "hava uygun" : "hava orta, dikkatli git";
    return { ...sonuc(k, neden), baslik };
  }

  window.BR_KARAR = { hava, avlak, alan, kosul, yasal, puan, tam, SOZ, UYGUN, ORTA, ESKI_SAAT };
})();
