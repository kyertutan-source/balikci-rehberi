// Deniz ekranı: sahne, saat kaydırıcısı, grafikler ve yedi gün. Hesaplar data/deniz.js, çizim deniz-sahne.js içinde.
// Bütün parçalar tek bir saati (t) paylaşır; bir grafiğe dokununca sahne ve öteki grafikler de o saate gider.
(function () {
  "use strict";
  const D = window.BR_DENIZ, $ = (id) => document.getElementById(id), svg = (b, k = 24) => `<svg viewBox="0 0 ${k} ${k}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const IK = {
    dalga: svg('<path d="M2 17c2.4 0 2.4-1.6 4.8-1.6S9.2 17 12 17s2.4-1.6 5.2-1.6S19.6 17 22 17"/><path d="M3 11c1.5-5 6-7.5 10.5-5.5 2.4 1.1 2.5 4 .3 4.3-1.4.2-2.3-1-1.5-2"/><path d="M14 9.8c2 1.4 4.5 1.6 7 1.2"/>'),
    ruzgar: svg('<path d="M3 9h10.5a2.5 2.5 0 1 0-2.3-3.5M3 13h15a2.7 2.7 0 1 1-2.5 3.8M3 17h7"/>'),
    seviye: svg('<path d="M3 20c2 0 2-1.4 4.5-1.4S10 20 12 20s2-1.4 4.5-1.4S19 20 21 20"/><path d="M8 14V4M5 7l3-3 3 3M16 4v10M13 11l3 3 3-3"/>'),
    basinc: svg('<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.4"/>'),
    takvim: svg('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 15.5c1.2 0 1.2-1 2.3-1s1.2 1 2.3 1 1.2-1 2.3-1 1.2 1 2.3 1"/>'),
    kosul: svg('<path d="M4 7h10M18 7h2M4 12h3M11 12h9M4 17h8M16 17h4"/><circle cx="16" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="14" cy="17" r="2"/>'),
  };
  const PUS = { K: "kuzeyden", KD: "kuzeydoğudan", D: "doğudan", GD: "güneydoğudan", G: "güneyden", GB: "güneybatıdan", B: "batıdan", KB: "kuzeybatıdan" };
  const yonAd = (d) => (d == null ? null : PUS[["K", "KD", "D", "GD", "G", "GB", "B", "KB"][Math.round(d / 45) % 8]]);
  const bas = (z) => z && z.charAt(0).toLocaleUpperCase("tr") + z.slice(1);
  const cm = (x) => (Math.round(x) === 0 ? "0 cm" : (x < 0 ? "−" : "+") + Math.abs(Math.round(x)) + " cm"), nk = (x, n = 0) => x.toFixed(n).replace(".", ","), iki = (n) => String(n).padStart(2, "0");
  const saatYaz = (t) => { const k = Math.round(t * 60); return iki(Math.floor(k / 60) % 24) + ":" + iki(k % 60); };
  const durgun = matchMedia("(prefers-reduced-motion: reduce)");

  let o = null, sahne = null, S = null, c = null, r = null, gun = "", t = 12, oyn = 0, G = [], canli = true, anahtar = "", acik = false, bekleyen = false, alinamadi = false;

  function kur(secenek) {
    o = secenek;
    $("deniz").firstElementChild.innerHTML = `
<div class="dzb"><h1>Deniz</h1><label>${svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>')}<span id="dzyer"></span><select id="dzreg" aria-label="Bölge"></select></label></div>
<div id="dzicerik" class="giris">
<section class="kart dzs" aria-label="Seçili saatin denizi">
 <div id="dzsahne"><div class="dzc" id="dzcr"></div><div class="dzc" id="dzcs"></div><div class="dzc" id="dzcd" hidden></div></div>
 <div class="dzg"><h2 id="dzsoz"></h2><p id="dzgidis"></p><button class="btn" id="dztek" hidden>Tekrar dene</button><p id="dzuyari" hidden></p>
  <div class="dzt"><b id="dzsaat"></b><span id="dzgunad"></span><button type="button" id="dzsimdi">Şimdiye dön</button></div>
  <div class="dzk"><button type="button" class="btn" id="dzoyn" aria-pressed="false" aria-label="Günü oynat"><svg class="oy" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.7l-11-6.9A1 1 0 0 0 8 5.2z"/></svg><svg class="du" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.5"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5"/></svg></button>
  <div class="dzr"><svg id="dzray" viewBox="0 0 240 64" preserveAspectRatio="none" aria-hidden="true"></svg><div id="dzbas"></div><input type="range" id="dzt" min="0" max="23.75" step=".25" aria-label="Saat"></div></div>
  <p class="not" id="dznot"></p></div>
</section>
<section class="kart" id="dzkos"><h3 class="kartb">${IK.kosul}<span id="dzkosb"></span></h3><div class="olculer" id="dzkosl"></div></section>
<section class="kart" id="dzdal"><h3 class="kartb">${IK.dalga}Dalga</h3><p class="dzo"></p><div class="dzgr"></div><p class="dzle"></p><p class="not">Dalga: bütün dalgaların birlikte yüksekliği. Rüzgâr dalgası: yalnız o anki rüzgârın kaldırdığı kısım.</p></section>
<section class="kart" id="dzruz"><h3 class="kartb">${IK.ruzgar}Rüzgâr</h3><p class="dzo"></p><div class="dzgr"></div><p class="dzle"></p></section>
<section class="kart" id="dzgel"><h3 class="kartb">${IK.seviye}Deniz seviyesi ve gelgit</h3><p class="dzo"></p><div class="dzgr"></div><p class="not" id="dzgeln">Günün ortalamasına göre fark. Gelgit ve hava basıncını birlikte hesaplayan modelin tahminidir; koy ve liman içinde farklı olabilir. Seyir için kullanma.</p></section>
<section class="kart" id="dzbsn"><h3 class="kartb">${IK.basinc}Hava basıncı</h3><p class="dzo"></p><div class="dzgr"></div></section>
<section class="kart" id="dzhaf"><h3 class="kartb">${IK.takvim}7 günlük dalga</h3><div class="dzhb"><span>Gün</span><span></span><span><i style="background:var(--g-dalga)"></i>En yüksek dalga</span><span><i style="background:var(--g-rdalga)"></i>Rüzgâr dalgası</span></div><div class="dzh"></div><p class="not">Bir güne dokun, yukarıdaki sahne ve grafikler o güne geçsin. İleri günlerin tahmini daha az kesindir.</p></section>
<section class="kart"><details class="dzd" style="margin:0;border:0;padding:0"><summary>Saat saat tablo</summary><div class="dztb" id="dztablo"></div></details>
<p class="not" id="dzkay"></p></section></div>`;
    const g = $("gelgit"); if (g) $("dzgel").appendChild(g); // eski gelgit kutusu artık burada
    $("dzreg").innerHTML = $("reg").innerHTML;
    $("dzreg").onchange = (e) => o.bolgeSec(e.target.value);
    $("dzt").addEventListener("input", (e) => { dur(); canli = false; git(+e.target.value); });
    $("dzsimdi").onclick = () => { dur(); canli = true; gunSec(bugun(), true); };
    $("dztek").onclick = () => o.yenile();
    $("dzoyn").onclick = () => (oyn ? dur() : oynat());
    $("dzhaf").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (!b) return; dur(); canli = false; gunSec(b.dataset.g); $("dzsahne").scrollIntoView({ behavior: durgun.matches ? "auto" : "smooth", block: "center" }); });
    // Ekran açık kaldıkça "şimdi" ilerler
    setInterval(() => { if (!document.hidden && canli && S && $("deniz").offsetParent) { if (gun !== bugun()) gunSec(bugun(), true); else { t = simdi(); git(t); grafikler(false); } } }, 60000);
    document.addEventListener("visibilitychange", () => { if (document.hidden) dur(); });
    new ResizeObserver(() => { if (S && !bekleyen) isaretle(); }).observe($("dzicerik")); // ekran ilk açılınca ve dönünce imleçler yerine otursun
    const gor = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("yeni"); gor.unobserve(e.target); } }), { threshold: .3 });
    document.querySelectorAll("#deniz .dzgr,#deniz .dzh").forEach((e) => gor.observe(e));
    document.querySelectorAll("#deniz .dzgr").forEach(surukle);
    // Çizim yalnız sekme açıkken yapılır; açılışı yavaşlatmasın diye WebGL de ilk açılışta kurulur
    new IntersectionObserver((E) => { acik = E[E.length - 1].isIntersecting; if (acik && bekleyen) ciz(); }).observe($("deniz"));
  }
  function sahneKur() {
    sahne = window.BR_SAHNE.kur($("dzsahne"), { olcu: (x, y) => { const e = $("dzcd"); e.style.transform = `translate(calc(${Math.round(x)}px - 100%),calc(${Math.round(y)}px - 50%))`; } });
  }
  const simdi = () => { const d = new Date(Date.now() + 108e5); return Math.min(23.75, d.getUTCHours() + d.getUTCMinutes() / 60); }; // Türkiye saati
  const bugun = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10); // tahmin günleri Türkiye saatiyledir; telefonun saat dilimi başka olabilir
  const bugunMu = () => gun === bugun();

  // Bölge ya da hava değişince. v: ham Open-Meteo yanıtı ({f,m,at}) ya da null
  function yaz(bolge, v, durum) {
    if (!o) return;
    const yeniBolge = !r || r.id !== bolge.id; r = bolge; c = v; alinamadi = !v && durum === "yok";
    $("dzreg").value = r.id; $("dzyer").textContent = r.ad;
    if (yeniBolge || !gun) { dur(); canli = true; }
    if (canli || gun < bugun()) { gun = bugun(); canli = true; t = simdi(); }
    if (acik) ciz(); else bekleyen = true;
  }
  function gunSec(g, an) {
    if (!o.gunAcik(g)) return;
    gun = g; if (an) t = simdi(); ciz();
  }

  function ciz() {
    bekleyen = false; if (!sahne) sahneKur();
    const dz = r.su.includes("deniz");
    S = D.gun(c, gun); $("dznot").textContent = dz ? "Kaydır ya da oynat, sahne o saate göre değişsin. Dalga yüksekliği ile balıkçı aynı ölçekte; kıyı, dip ve balıklar temsili. Sahnenin solu doğu, sağı batı. Dalga tahmini birkaç kilometre açık içindir, kıyıda ve koyda daha küçük olabilir." : "Bu bölge iç suda. Dalga ve su tahmini yalnız denizde var; rüzgâr, hava ve basınç bu bölgenin tahminidir. Sahne temsilidir.";
    const [y, a, g] = gun.split("-").map(Number), d = new Date(y, a - 1, g, 12); G = [d, o.gunes(d, r)];
    $("dzgunad").textContent = bugunMu() ? "Bugün" : o.gunAdi(d);
    for (const id of ["dzdal", "dzgel", "dzhaf"]) $(id).hidden = !dz;
    ray(); grafikler(true); hafta(); tablo(); git(t, true);
    $("dzkay").innerHTML = `Hepsi tahmindir, ölçüm değil. Kaynak: <a href="https://open-meteo.com/">Open-Meteo</a> (CC BY 4.0)${dz ? "; dalga modelinin ızgarası yaklaşık 5-9 km" : ""}.${c && c.at ? " Güncelleme: " + new Date(c.at).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) + "." : " Tahmin henüz alınamadı."}`;
  }

  const kesirSaat = (dt) => { const e = new Date(dt.getTime() + 108e5); return e.getUTCHours() + e.getUTCMinutes() / 60; };
  // Yuvarlatılmış ama taşmayan eğri (monoton kübik); null olan yerde kopar
  function egri(L, X, Y) {
    let s = "", P = []; const bit = () => {
      if (P.length > 1) {
        const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
        for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
        s += `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += `C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + m[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)} ${(P[i + 1][1] - m[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)} ${P[i + 1][1].toFixed(1)}`; }
      } P = [];
    };
    L.forEach((v, i) => (v == null ? bit() : P.push([X(i), Y(v)]))); bit(); return s;
  }
  const alan = (d, y0) => d.split("M").filter(Boolean).map((p) => { const n = p.match(/-?[\d.]+/g); return `M${p}L${n[n.length - 2]} ${y0}L${n[0]} ${y0}Z`; }).join("");

  function ray() {
    const [, s] = G, a = kesirSaat(s.rise), b = kesirSaat(s.set), L = r.su.includes("deniz") ? S.dalga : S.ruzgar, V = L.filter((x) => x != null), en = Math.max(...V, r.su.includes("deniz") ? .5 : 15), d = V.length ? egri(L, (i) => i * 10, (v) => 60 - (v / en) * 40) : "";
    $("dzray").innerHTML = `<defs><linearGradient id="dzrg" x1="0" x2="1" y1="0" y2="0"><stop offset="${Math.max(0, a / 24 - .03)}" stop-color="var(--g-gece)"/><stop offset="${a / 24 + .03}" stop-color="var(--g-gunduz)"/><stop offset="${b / 24 - .03}" stop-color="var(--g-gunduz)"/><stop offset="${b / 24 + .03}" stop-color="var(--g-gece)"/></linearGradient></defs><rect width="240" height="64" fill="url(#dzrg)"/>${d ? `<path d="${alan(d, 64)}" fill="var(${r.su.includes("deniz") ? "--g-dalga" : "--g-ruzgar"})" opacity=".85"/>` : ""}`;
  }

  // Grafikler: hepsi 24 saat, tek eksen. TAN[id] = seriler ve biçim
  const TAN = {
    dzdal: { S: [["dalga", "--g-dalga", "Dalga"], ["rdalga", "--g-rdalga", "Rüzgâr dalgası", 1]], bic: (v) => nk(v, 1) + " m", eks: (v) => nk(v, 1), sifir: true, enaz: .5 },
    dzruz: { S: [["ruzgar", "--g-ruzgar", "Rüzgâr"], ["hamle", "--g-ruzgar", "Hamle", 1]], bic: (v) => Math.round(v) + " km/sa", eks: (v) => nk(v), sifir: true, enaz: 20 },
    dzgel: { S: [["seviye", "--g-seviye", "Deniz seviyesi"]], bic: cm, eks: (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(Math.round(v)), enaz: 20 },
    dzbsn: { S: [["basinc", "--g-basinc", "Basınç"]], bic: (v) => Math.round(v) + " hPa", eks: (v) => nk(v), enaz: 6 },
  };
  const W = 340, H = 204, X0 = 38, X1 = 332, Y0 = 26, Y1 = 168, gx = (h) => X0 + (h / 24) * (X1 - X0);
  function adimBul(a) { const u = Math.pow(10, Math.floor(Math.log10(a / 3))), k = a / 3 / u; return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * u; }
  function grafikler(yeni) {
    for (const id in TAN) {
      const T = TAN[id], K = $(id), kutu = K.querySelector(".dzgr"), V = T.S.flatMap(([k]) => S[k]).filter((v) => v != null), oz = K.querySelector(".dzo");
      const le = K.querySelector(".dzle");
      if (!V.length) { kutu.innerHTML = `<p class="bos">${c ? "Bu gün ve bölge için tahmin yok: Bilinmiyor." : "Tahmin alınamadı. İnternet gelince burada görünür."}</p>`; kutu._y = null; oz.textContent = ""; if (le) le.innerHTML = ""; continue; }
      let a = T.sifir ? 0 : Math.min(...V), b = Math.max(...V); if (b - a < T.enaz) { if (T.sifir) b = a + T.enaz; else { const o1 = (a + b) / 2; a = o1 - T.enaz / 2; b = o1 + T.enaz / 2; } }
      const ad = adimBul(b - a); a = Math.floor(a / ad + 1e-9) * ad; b = Math.ceil(b / ad - 1e-9) * ad;
      const gy = (v) => Y1 - ((v - a) / (b - a)) * (Y1 - Y0), izg = []; for (let v = a; v <= b + ad / 2; v += ad) izg.push(v);
      const [, s] = G, da = kesirSaat(s.rise), ba = kesirSaat(s.set), n = simdi();
      const yol = T.S.map(([k]) => egri(S[k], gx, gy));
      const uc = D.uclar(S[T.S[0][0]]), isaret = id === "dzgel" && uc ? [[uc.en, -9], [uc.az, 17]].map(([i, k]) => `<circle cx="${gx(i)}" cy="${gy(S.seviye[i])}" r="4" fill="var(--yuz)" stroke="var(--g-seviye)" stroke-width="2"/><text class="ek" x="${Math.min(X1 - 14, Math.max(X0 + 16, gx(i)))}" y="${gy(S.seviye[i]) + k}" text-anchor="middle" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--yuz);stroke-width:3px">${D.saat(i)}</text>`).join("") : "";
      kutu.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.S[0][2]}, gün içinde en düşük ${T.bic(Math.min(...S[T.S[0][0]].filter((v) => v != null)))}, en yüksek ${T.bic(Math.max(...S[T.S[0][0]].filter((v) => v != null)))}. Bütün saatler aşağıdaki tabloda.">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(${T.S[0][1]})" stop-opacity=".34"/><stop offset="1" stop-color="var(${T.S[0][1]})" stop-opacity=".03"/></linearGradient><linearGradient id="n${id}" gradientUnits="userSpaceOnUse" x1="${X0}" x2="${X1}" y1="0" y2="0"><stop offset="${da / 24 - .025}" stop-color="var(--g-gece)"/><stop offset="${da / 24 + .025}" stop-color="var(--g-gunduz)"/><stop offset="${ba / 24 - .025}" stop-color="var(--g-gunduz)"/><stop offset="${ba / 24 + .025}" stop-color="var(--g-gece)"/></linearGradient></defs>
<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="8" fill="url(#n${id})"/>
${izg.map((v) => `<path d="M${X0} ${gy(v)}H${X1}" stroke="var(--g-izgara)" stroke-width="1"/><text class="ek" x="${X0 - 6}" y="${gy(v) + 4}" text-anchor="end">${T.eks(Math.abs(v) < 1e-9 ? 0 : v)}</text>`).join("")}
${[0, 6, 12, 18, 24].map((h) => `<text class="ek" x="${gx(h)}" y="${Y1 + 18}" text-anchor="${h === 24 ? "end" : "middle"}">${iki(h)}</text>`).join("")}
${[[da, saatYaz(da), "M-4 3h8M0-5v4M-2.5-2.8 0-5l2.5 2.2M-7 3h1M6 3h1"], [ba, saatYaz(ba), "M-4 3h8M0-5v4M-2.5-3.2 0-1l2.5-2.2M-7 3h1M6 3h1"]].map(([h, z, p]) => `<g transform="translate(${gx(h) - 20} 13)"><path d="${p}" fill="none" stroke="var(--g-gunes)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><text class="gu" x="${gx(h) - 9}" y="17">${z}</text>`).join("")}
<path class="al" d="${alan(yol[0], Y1)}" fill="url(#g${id})"/>${T.S.map(([, renk, , ks], i) => (yol[i] ? `<path class="cz${ks ? " ks" : ""}" ${ks ? "" : 'pathLength="1"'} d="${yol[i]}" stroke="var(${renk})"/>` : "")).reverse().join("")}${isaret}
${bugunMu() ? `<path d="M${gx(n)} ${Y0}V${Y1}" stroke="var(--g-simdi)" stroke-width="1.3" stroke-dasharray="3 3" opacity=".55"/><text class="ek" x="${Math.min(X1, Math.max(X0, gx(n)))}" y="${H - 1}" text-anchor="${n > 21 ? "end" : n < 2 ? "start" : "middle"}" style="font-weight:700;fill:var(--ink)">şimdi</text>` : ""}
<g class="im"><path d="M0 ${Y0}V${Y1}" stroke="var(--g-simdi)" stroke-width="1.6"/>${T.S.map(([, renk]) => `<circle r="5.5" fill="var(${renk})" stroke="var(--yuz)" stroke-width="2.5"/>`).join("")}</g></svg><div class="dzip" aria-hidden="true"></div>`;
      if (!yeni) kutu.classList.remove("yeni");
      kutu._y = gy;
      if (le) le.innerHTML = T.S.map(([k, renk, z, ks]) => `<span><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M2 4h20" stroke="var(${renk})" stroke-width="3" stroke-linecap="round"${ks ? ' stroke-dasharray="1 5.5"' : ""}/></svg>${z}${S[k].some((v) => v != null) ? "" : ": Bilinmiyor"}</span>`).join("");
      oz.textContent = ozet(id);
    }
    isaretle();
  }
  function ozet(id) {
    const u = (k) => D.uclar(S[k]);
    if (id === "dzdal") { const k = u("dalga"); return k ? (S.dalga[k.en] - S.dalga[k.az] < .15 ? `Gün boyu ${D.m1(S.dalga[k.en])} dolayında.` : `En yüksek ${D.m1(S.dalga[k.en])}, saat ${D.saat(k.en)}. En sakin ${D.m1(S.dalga[k.az])}, saat ${D.saat(k.az)}.`) : ""; }
    if (id === "dzruz") { const k = u("ruzgar"), h = u("hamle"); return k ? `En kuvvetli ${Math.round(S.ruzgar[k.en])} km/sa, saat ${D.saat(k.en)}.${h ? ` Hamle ${Math.round(S.hamle[h.en])} km/sa'ya çıkabilir.` : ""}` : ""; }
    if (id === "dzgel") { const k = u("seviye"); return k ? `Gün içinde yaklaşık ${Math.round(S.seviye[k.en] - S.seviye[k.az])} cm oynuyor. En yüksek ${D.saat(k.en)}, en alçak ${D.saat(k.az)}.` : ""; }
    const a = S.basinc[0], b = S.basinc[24] == null ? S.basinc[23] : S.basinc[24]; if (a == null || b == null) return ""; const f = Math.round(b - a);
    return f >= 1 ? `Gün içinde ${f} hPa yükseliyor.` : f <= -1 ? `Gün içinde ${-f} hPa düşüyor.` : "Gün boyu aynı kalıyor.";
  }

  function isaretle() {
    const v = D.an(S, t);
    for (const id in TAN) {
      const kutu = $(id).querySelector(".dzgr"), im = kutu.querySelector(".im"); if (!im || !kutu._y) continue; const x = gx(t); im.firstElementChild.setAttribute("transform", `translate(${x} 0)`);
      const T = TAN[id]; im.querySelectorAll("circle").forEach((e, i) => { const d = v[T.S[i][0]]; e.style.display = d == null ? "none" : ""; if (d != null) { e.setAttribute("cx", x); e.setAttribute("cy", kutu._y(d)); } });
      const ip = kutu.querySelector(".dzip"), a = v[T.S[0][0]], b = T.S[1] && v[T.S[1][0]]; ip.innerHTML = `${saatYaz(t)}<b>${a == null ? "Bilinmiyor" : T.bic(a)}</b>${b == null ? "" : T.S[1][2] + " " + T.bic(b)}`;
      const k = kutu.clientWidth / W || 1, g = ip.offsetWidth, ust = a == null || kutu._y(a) > (Y0 + Y1) / 2, yan = t > 13 ? x * k - g - 10 : x * k + 10; ip.style.transform = `translate(${Math.round(yan)}px,${Math.round(ust ? (Y0 + 6) * k : (Y1 - 6) * k - ip.offsetHeight)}px)`;
    }
  }
  // Parmakla grafikte gez: yatay hareket saati, dikey hareket sayfayı kaydırır
  function surukle(kutu) {
    const at = (e) => { const b = kutu.getBoundingClientRect(), h = (((e.clientX - b.left) / b.width) * W - X0) / (X1 - X0) * 24; dur(); canli = false; git(Math.round(Math.min(23.75, Math.max(0, h)) * 4) / 4); };
    let bas = false; kutu.addEventListener("pointerdown", (e) => { if (!kutu._y) return; bas = true; at(e); }); kutu.addEventListener("pointermove", (e) => { if (bas || e.pointerType === "mouse" && e.buttons) at(e); });
    for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => { bas = false; });
  }

  // Saati değiştir: sahne, cümle, koşullar, imleçler
  function git(z, aninda) {
    t = z; const v = D.an(S, t), d = D.durum(S, t), dz = r.su.includes("deniz"), b = D.bofor(v.ruzgar), an = new Date(`${gun}T00:00:00+03:00`).getTime() + t * 36e5;
    sahne.ayar(v, D.gok(new Date(an), r.lat, r.lon), aninda && anahtar !== r.id + gun); anahtar = r.id + gun;
    const yaz1 = (id, s) => { const e = $(id); if (e.innerHTML !== s) e.innerHTML = s; };
    yaz1("dzcr", v.ruzgar == null ? "Rüzgâr: Bilinmiyor" : `${IK.ruzgar}<span>${Math.round(v.ruzgar)} km/sa<small>${v.ryon == null ? "yönü bilinmiyor" : yonAd(v.ryon)}</small></span>`);
    yaz1("dzcs", dz ? (v.su == null ? "Su: Bilinmiyor" : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3c3.5 4.3 6 7.3 6 11a6 6 0 0 1-12 0c0-3.7 2.5-6.7 6-11z"/></svg><span>${nk(v.su)}°<small>su</small></span>`) : v.hava == null ? "" : `<span>${nk(v.hava)}°<small>hava</small></span>`);
    const cd = $("dzcd"); cd.hidden = v.dalga == null; if (v.dalga != null) cd.textContent = D.m1(v.dalga);
    $("dzcs").hidden = !dz && v.hava == null;
    yaz1("dzsoz", d.soz + (d.soz === "Tahmin yok" ? "" : ".")); yaz1("dzgidis", d.gidis || (dz && c && v.dalga == null ? "Dalga tahmini bilinmiyor." : !c ? (alinamadi ? "Hava ve deniz tahmini alınamadı." : "Hava ve deniz tahmini yükleniyor.") : "")); $("dztek").hidden = !alinamadi; $("dzuyari").hidden = !d.uyari; $("dzuyari").textContent = d.uyari;
    const si = bugunMu() && Math.abs(t - simdi()) < .2; $("dzsaat").textContent = saatYaz(t); $("dzsimdi").hidden = si; $("dzgunad").textContent = si ? "Şimdi, tahmin" : bugunMu() ? "Bugün, tahmin" : o.gunAdi(G[0]);
    $("dzkosb").textContent = si ? "Şu anki koşullar" : saatYaz(t) + " koşulları"; const ip = $("dzt"); ip.value = t; ip.setAttribute("aria-valuetext", `${saatYaz(t)}, ${d.soz}`); $("dzbas").style.left = (t / 24) * 100 + "%";
    if (!oyn || Math.abs(t - kosT) > .45) { kosullar(v, b, dz); kosT = t; }
    isaretle();
  }
  let kosT = -1;
  function kosullar(v, b, dz) {
    const K = $("dzkosl"), L = [];
    const e = (ad, d) => L.push([ad, d == null ? "Bilinmiyor" : d, d == null]);
    if (dz) { e("Dalga yönü", bas(yonAd(v.yon))); e("Dalga aralığı", v.aralik == null ? null : nk(v.aralik, 1) + " sn"); e("Rüzgâr dalgası", v.rdalga == null ? null : D.m1(v.rdalga)); e("Ölü dalga", v.olu == null ? null : D.m1(v.olu)); e("Deniz suyu", v.su == null ? null : nk(v.su, 1) + " °C"); e("Akıntı", v.akinti == null ? null : nk(v.akinti, 1) + " km/sa"); }
    e("Hava", v.hava == null ? null : Math.round(v.hava) + " °C"); e("Basınç", v.basinc == null ? null : Math.round(v.basinc) + " hPa");
    if (!K.querySelector(".pus") || K.children.length !== L.length + 1) K.innerHTML = `<div class="olcu pus"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="var(--yuz)" stroke="var(--line)" stroke-width="2"/>${Array.from({ length: 24 }, (_, i) => `<path d="M50 ${i % 6 ? 10 : 8}v${i % 6 ? 4 : 7}" stroke="var(--g-eksen)" stroke-width="${i % 6 ? 1.2 : 2.4}" transform="rotate(${i * 15} 50 50)"/>`).join("")}<text x="50" y="29" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">K</text><g id="dzpusi"><path d="M50 82 L41 30 L50 38 L59 30 Z" fill="var(--parlak)"/><circle cx="50" cy="50" r="4" fill="var(--yuz)"/></g></svg><div><span id="dzpb"></span><b id="dzpr"></b><span id="dzph"></span></div></div>` + L.map(() => '<div class="olcu"><span></span><b></b></div>').join("");
    // İğne rüzgârın gittiği yöne bakar; en kısa yoldan döner
    const g = $("dzpusi"); if (v.ryon != null) { const e0 = +g.dataset.a || 0, h = v.ryon, f = ((h - e0 + 540) % 360 + 360) % 360 - 180; g.dataset.a = e0 + f; g.style.transform = `rotate(${e0 + f}deg)`; } g.style.display = v.ryon == null ? "none" : "";
    $("dzpb").textContent = b ? `Bofor ${b.n}` : "Rüzgâr"; $("dzpr").textContent = b ? b.ad : "Bilinmiyor"; $("dzph").textContent = b ? `${v.ryon == null ? "" : yonAd(v.ryon) + " "}${Math.round(v.ruzgar)} km/sa${v.hamle == null ? "" : `, hamle ${Math.round(v.hamle)}`}` : "";
    L.forEach(([a, d, yok], i) => { const k = K.children[i + 1]; k.className = "olcu" + (yok ? " yok" : ""); k.firstChild.textContent = a; k.lastChild.textContent = d; });
  }

  function hafta() {
    const L = D.hafta(c), en = Math.max(1, ...L.map((x) => x.dalga || 0)), K = $("dzhaf").querySelector(".dzh");
    if (!L.length) { K.innerHTML = '<p class="bos">Tahmin alınamadı. İnternet gelince burada görünür.</p>'; return; }
    K.innerHTML = L.map((x) => { const [y, a, g] = x.gun.split("-").map(Number), d = new Date(y, a - 1, g, 12), z = (h) => (h == null ? "Bilinmiyor" : D.m1(h)); return `<button type="button" data-g="${x.gun}" aria-pressed="${x.gun === gun}"><span><b>${x.gun === bugun() ? "Bugün" : o.gunKisa(d)}</b><small>${o.tarih(d)}</small></span><span class="cb" aria-hidden="true">${x.dalga == null ? "" : `<i style="width:${(x.dalga / en) * 100}%"></i>`}${x.rdalga == null ? "" : `<i style="width:${(x.rdalga / en) * 100}%"></i>`}</span><span class="sy">${z(x.dalga)}</span><span class="sy r">${z(x.rdalga)}</span></button>`; }).join("");
  }
  function tablo() {
    const dz = r.su.includes("deniz"), y = (v, f) => (v == null ? "–" : f(v)), n = (v) => nk(v, 1);
    $("dztablo").innerHTML = `<table><thead><tr><th scope="col">Saat</th>${dz ? '<th scope="col">Dalga m</th><th scope="col">Rüzgâr dalgası m</th>' : ""}<th scope="col">Rüzgâr km/sa</th><th scope="col">Hamle</th>${dz ? '<th scope="col">Seviye cm</th>' : ""}<th scope="col">Basınç hPa</th></tr></thead><tbody>${Array.from({ length: 24 }, (_, i) => `<tr><th scope="row">${D.saat(i)}</th>${dz ? `<td>${y(S.dalga[i], n)}</td><td>${y(S.rdalga[i], n)}</td>` : ""}<td>${y(S.ruzgar[i], Math.round)}</td><td>${y(S.hamle[i], Math.round)}</td>${dz ? `<td>${y(S.seviye[i], Math.round)}</td>` : ""}<td>${y(S.basinc[i], Math.round)}</td></tr>`).join("")}</tbody></table><p class="not">Çizgi (–): tahmin yok.</p>`;
  }

  // Günü oynat: 24 saat yaklaşık 16 saniyede
  function oynat() {
    canli = false; if (t > 23.4) t = 0; let son = performance.now(); $("dzoyn").setAttribute("aria-pressed", "true"); $("dzoyn").setAttribute("aria-label", "Durdur");
    const adim = (ts) => { const dt = Math.min(.1, (ts - son) / 1000); son = ts; if (!$("deniz").offsetParent) return dur(); const z = t + dt * 1.5; if (z >= 23.75) { git(23.75); return dur(); } oyn = requestAnimationFrame(adim); git(z); }; oyn = requestAnimationFrame(adim);
  }
  function dur() { if (oyn) cancelAnimationFrame(oyn); const v = oyn; oyn = 0; if ($("dzoyn")) { $("dzoyn").setAttribute("aria-pressed", "false"); $("dzoyn").setAttribute("aria-label", "Günü oynat"); } if (v && S) git(Math.round(t * 4) / 4); }

  window.BR_DENIZE = { kur, yaz, git: (g, z) => { dur(); canli = false; gunSec(g); if (S && gun === g) git(z); }, yerles: () => S && git(t), sahneDur: () => dur(), hiz: () => sahne && sahne.hiz() };
})();
