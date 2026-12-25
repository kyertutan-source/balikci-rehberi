// Hava ve deniz uyarıları. Open-Meteo Forecast ve Marine yanıtlarından gün gün uyarı üretir.
// Seviye: 1 sarı (dikkat), 2 turuncu (tehlikeli), 3 kırmızı (çok tehlikeli).
// Eşikler: Beaufort ölçeği (rüzgâr), WMO deniz durumu kodu (dalga), MGM yağış sınıfları (günlük mm).
(function () {
  "use strict";

  const ESIK = {
    ruzgar: [[39, 1, "Kuvvetli rüzgâr", "Bofor 6"], [50, 2, "Fırtınaya yakın rüzgâr", "Bofor 7"], [62, 3, "Fırtına", "Bofor 8"], [89, 3, "Kuvvetli fırtına", "Bofor 10"]],
    hamle: [[60, 1], [80, 2], [100, 3]],
    dalga: [[1.25, 1, "Dalgalı deniz"], [2.5, 2, "Çok dalgalı deniz"], [4, 3, "Fırtınalı deniz"]],
    olu: [[0.8, 1], [1.5, 2]],
    yagis: [[20, 1, "Kuvvetli yağış"], [50, 2, "Çok kuvvetli yağış"], [100, 3, "Aşırı yağış"]],
    saatlik: 15, // mm/saat: sağanak, ani sel
    soguk: [[0, 1], [-10, 2]],
    sicak: [[35, 1], [40, 2]],
  };

  // Türkiye'de kullanılan rüzgâr adları (esen yöne göre)
  const AD = ["Yıldız", "Poyraz", "Gündoğusu", "Keşişleme", "Kıble", "Lodos", "Batı (günbatısı)", "Karayel"];
  const ruzgarAdi = (deg) => (deg == null || isNaN(deg) ? "" : AD[Math.round((((+deg % 360) + 360) % 360) / 45) % 8]);

  const YONNOT = {
    Lodos: "Lodos Marmara, Batı Karadeniz ve Kuzey Ege kıyılarında dalgayı kıyıya yığar; mendirek, kayalık ve iskele uçlarından uzak dur.",
    Poyraz: "Poyraz Karadeniz ve Boğaz'da sert ve soğuk eser; açığa çıkma, kıyıda serpinti ve kaygan zemin olur.",
    Karayel: "Karayel ani bastırır ve soğutur; teknede iskele tarafını ve dönüş yolunu planla.",
    Kıble: "Kıble Akdeniz ve Ege'de dalgayı güneyden kıyıya taşır; güneye açık koylarda dikkat.",
  };

  function lvlOf(v, tbl) { let r = null; for (const t of tbl) if (v >= t[0]) r = t; return r; }

  // f: forecast yanıtı, m: marine yanıtı (null olabilir), deniz: bölge deniz kıyısında mı, akarsu: akarsu bölgesi mi
  function hesapla(f, m, opt) {
    const deniz = !!(opt && opt.deniz), akarsu = !!(opt && opt.akarsu);
    const D = (f && f.daily) || {}, H = (f && f.hourly) || {};
    const MD = (m && m.daily) || {}, MH = (m && m.hourly) || {};
    const gun = {};
    const ekle = (t, a) => { (gun[t] || (gun[t] = [])).push(a); };

    // Saatlik verileri güne göre topla
    const saat = {};
    (H.time || []).forEach((t, i) => {
      const g = t.slice(0, 10), o = saat[g] || (saat[g] = { yagisMax: 0, yagisSaat: "", kod: 0, kodSaat: "", ruzgar: {} });
      const p = +(H.precipitation || [])[i] || 0;
      if (p > o.yagisMax) { o.yagisMax = p; o.yagisSaat = t.slice(11, 16); }
      const c = +(H.weather_code || [])[i] || 0;
      if (c > o.kod) { o.kod = c; o.kodSaat = t.slice(11, 16); }
      o.ruzgar[t] = +(H.wind_speed_10m || [])[i] || 0;
    });
    const olu = {};
    (MH.time || []).forEach((t, i) => {
      const s = +(MH.swell_wave_height || [])[i];
      if (!(s > 0)) return;
      const g = t.slice(0, 10), w = (saat[g] && saat[g].ruzgar[t]) || 0;
      if (w >= 20) return; // rüzgâr varken gelen dalga ölü dalga sayılmaz
      const o = olu[g];
      if (!o || s > o.h) olu[g] = { h: s, p: +(MH.swell_wave_period || [])[i] || 0, t: t.slice(11, 16) };
    });
    const dalga = {};
    (MD.time || []).forEach((t, i) => { dalga[t] = +(MD.wave_height_max || [])[i]; });

    (D.time || []).forEach((t, i) => {
      const w = +(D.wind_speed_10m_max || [])[i] || 0, g = +(D.wind_gusts_10m_max || [])[i] || 0;
      const deg = (D.wind_direction_10m_dominant || [])[i], ad = ruzgarAdi(deg);
      const rz = lvlOf(w, ESIK.ruzgar), hm = lvlOf(g, ESIK.hamle);
      const lv = Math.max(rz ? rz[1] : 0, hm ? hm[1] : 0);
      if (lv) {
        const adli = ad === "Lodos" || ad === "Poyraz" || ad === "Karayel" || ad === "Kıble";
        const baslik = adli ? (lv >= 2 ? "Şiddetli " : "Kuvvetli ") + ad.toLocaleLowerCase("tr") : (rz ? rz[2] : "Sert hamleler");
        ekle(t, {
          lvl: lv, tur: "ruzgar", ad: baslik,
          metin: `${ad ? ad + ", " : ""}${Math.round(w)} km/sa${rz ? " (" + rz[3] + ")" : ""}, hamlelerde ${Math.round(g)} km/sa. ` +
            (lv >= 3 ? "Denize çıkma, kıyıda açık mendireklere gitme." : lv === 2 ? "Küçük teknelerle çıkma; korunaklı koyda kıyıdan dene." : "Küçük teknede dikkatli ol, dönüşü erken planla.") +
            (adli && YONNOT[ad] ? " " + YONNOT[ad] : ""),
        });
      }
      if (deniz) {
        const h = dalga[t];
        const dl = h > 0 ? lvlOf(h, ESIK.dalga) : null;
        if (dl) ekle(t, { lvl: dl[1], tur: "dalga", ad: dl[2], metin: `Açık denizde dalga ${h.toFixed(1).replace(".", ",")} m'ye kadar. ` + (dl[1] >= 2 ? "Tekneyle çıkma; kayalıkta dalga setleri seni alabilir." : "Küçük teknede ve kayalıkta dikkat; dalga setlerini izle.") });
        const o = olu[t];
        const ol = o ? lvlOf(o.h, ESIK.olu) : null;
        if (ol) ekle(t, { lvl: ol[1], tur: "olu", ad: "Ölü dalga", metin: `Rüzgâr yokken ${o.h.toFixed(1).replace(".", ",")} m${o.p ? ", " + Math.round(o.p) + " sn periyotlu" : ""} kabarma bekleniyor (en çok ${o.t} civarı). Uzun ve sessiz gelir, kayalıkta ve iskelede insanı alabilir; zıpkın dalışında görüş düşer ve kıyıya çıkış zorlaşır.` });
      }
      const ys = +(D.precipitation_sum || [])[i] || 0, yl = lvlOf(ys, ESIK.yagis), st = saat[t];
      const sag = st && st.yagisMax >= ESIK.saatlik;
      if (yl || sag) {
        ekle(t, {
          lvl: Math.max(yl ? yl[1] : 0, sag ? 2 : 0), tur: "yagis", ad: yl ? yl[2] : "Kuvvetli sağanak",
          metin: `Günlük ${Math.round(ys)} mm yağış` + (sag ? `, ${st.yagisSaat} civarı saatte ${Math.round(st.yagisMax)} mm'ye varan sağanak` : "") + ". " +
            (akarsu ? "Dere ve nehirlerde su hızla yükselebilir; dere yatağında ve köprü altında durma. " : "") + "Görüş düşer, kayalık ve iskele kayganlaşır.",
        });
      }
      const kod = +(D.weather_code || [])[i] || 0;
      if (kod >= 95) ekle(t, { lvl: kod >= 96 ? 3 : 2, tur: "firtina", ad: kod >= 96 ? "Dolulu gök gürültülü fırtına" : "Gök gürültülü sağanak", metin: `${st && st.kodSaat ? st.kodSaat + " civarı. " : ""}Karbon olta kamışı yıldırımı iletir. Gök gürlediğini duyduğun anda kamışı bırak, sudan ve açık alandan uzaklaş, kapalı bir yere ya da araca geç.` });
      else if (kod === 45 || kod === 48) ekle(t, { lvl: 1, tur: "sis", ad: "Sis", metin: "Görüş çok düşük. Teknede seyir fenerlerini yak, sis düdüğü ve VHF 16'yı hazır tut; tanımadığın sularda çıkma." });
      const mn = +(D.temperature_2m_min || [])[i], mx = +(D.temperature_2m_max || [])[i];
      const sg = !isNaN(mn) && mn <= 0 ? (mn <= -10 ? 2 : 1) : 0;
      if (sg) ekle(t, { lvl: sg, tur: "soguk", ad: sg >= 2 ? "Sert ayaz" : "Don ve buzlanma", metin: `En düşük ${Math.round(mn)}°C. İskele, taş ve tekne güvertesi buzlanır. Göl buzunun üstüne çıkma. Islanırsan hipotermi hızla gelir; yedek kuru kıyafet al.` });
      const sc = !isNaN(mx) && mx >= 35 ? (mx >= 40 ? 2 : 1) : 0;
      if (sc) ekle(t, { lvl: sc, tur: "sicak", ad: sc >= 2 ? "Aşırı sıcak" : "Sıcak hava", metin: `En yüksek ${Math.round(mx)}°C. 11.00–16.00 arası gölgede kal, şapka ve bol su; güneş çarpması belirtilerine dikkat et.` });
    });
    for (const t in gun) gun[t].sort((a, b) => b.lvl - a.lvl);
    return gun;
  }

  const SEVIYE = ["Bilgi", "Dikkat", "Tehlikeli", "Çok tehlikeli"];
  // Open-Meteo sorgularına eklenecek alanlar
  const ALAN = {
    gunluk: "precipitation_sum",
    saatlik: "precipitation,weather_code",
    deniz: "swell_wave_height,swell_wave_period",
  };

  window.BR_UYARI = { hesapla, ruzgarAdi, SEVIYE, ESIK, ALAN };
})();
