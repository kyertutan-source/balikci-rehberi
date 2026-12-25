// Avlak karşılaştırma: iki ya da üç avlağı aynı gün için yan yana koyar.
// Kararı burada hesaplamaz; index.html'deki avKarar (BR_KARAR) ne diyorsa onu gösterir, böylece avlak kartı ve öneriyle çelişmez.
// Kural: karar verilemeyen ya da yasak avlak öne çıkarılmaz; aynı ilçenin havasını kullanan avlaklar arasında hava farkı uydurulmaz.
(function () {
  "use strict";
  const EN_COK = 3, SIRA = { uygun: 0, orta: 1, zayif: 2 };
  // Bundan küçük farklar ilçe tahmininin hassasiyeti içinde kalır, fark diye yazılmaz (varsayım)
  const FARK = { ruzgar: 5, dalga: 0.3 };
  // İçinde virgül ya da "ve" geçen ad tırnağa alınır ki sayarken iki avlak sanılmasın
  const adi = (x) => (/,| ve /.test(x.ad) ? `“${x.ad}”` : x.ad);
  const adlar = (L) => (L.length < 2 ? L.map(adi).join("") : L.slice(0, -1).map(adi).join(", ") + " ve " + adi(L.at(-1)));
  const vir = (n) => String(Math.round(n * 10) / 10).replace(".", ",");

  // L: [{ ad, k, soz, bekle, bolge: {id, ad}|null, ruzgar, dalga, uyari: [ad] }]
  // → { tip, kazanan (L'deki sıra ya da -1), baslik, once: [önce okunacak uyarılar], not: [açıklamalar] }
  function ozet(L, gun) {
    const once = [], not = [], son = (tip, baslik, kazanan = -1) => ({ tip, baslik, kazanan, once, not });
    const yasak = L.filter((x) => x.k === "yasak"), yok = L.filter((x) => x.k === "yok"), deg = L.filter((x) => x.k in SIRA);
    if (yasak.length) once.push(`Yasak alan: ${adlar(yasak)}. Burada avlanma.`);
    for (const u of new Set(L.flatMap((x) => x.uyari || []))) once.push(`${u}: ${adlar(L.filter((x) => (x.uyari || []).includes(u)))}.`);
    if (L.some((x) => x.bekle)) return son("bekle", "Hava alınıyor…");

    if (yok.length) not.push(`${adlar(yok)} için karar verilemiyor, bu yüzden sıralamaya girmedi.`);
    const grup = new Map();
    for (const x of L) if (x.bolge) grup.set(x.bolge.id, [...(grup.get(x.bolge.id) || []), x]);
    for (const G of grup.values()) if (G.length > 1) not.push(`${adlar(G)} için aynı ilçenin tahmini kullanılıyor (${G[0].bolge.ad}). Aralarında hava farkı olup olmadığını bilmiyoruz.`);

    if (!deg.length) return yok.length ? son("yok", "Karar veremiyoruz") : son("yasak", L.length > 2 ? "Hepsi yasak alanda" : "İkisi de yasak alanda");
    const iyi = deg.filter((x) => x.k !== "zayif");
    if (!iyi.length) return son("zayif", deg.length === L.length ? `${gun} hiçbirine gitme` : `${gun} gitme: ${adlar(deg)}`);
    const en = Math.min(...iyi.map((x) => SIRA[x.k])), ust = iyi.filter((x) => SIRA[x.k] === en);
    if (ust.length > 1) {
      fark(ust, "ruzgar", "Rüzgâr", "km/sa", not);
      fark(ust, "dalga", "Açık deniz dalgası", "m", not);
      return son("esit", `${adlar(ust)} eşit: ${ust[0].soz}`);
    }
    const a = ust[0];
    if (deg.length + yasak.length === 1) return son("tek", `Yalnız ${a.ad} değerlendirilebildi: ${a.soz}`);
    if (a.bolge && deg.some((x) => x !== a && x.bolge && x.bolge.id === a.bolge.id)) not.push("Aynı tahmini kullanan avlaklarda karar farkı ilçe havasından değil; su, avlanma şekli, yasak, tür ya da saat bilgisinden gelir.");
    return son("kazanan", `${gun} daha uygun görünen: ${a.ad}`, L.indexOf(a));
  }
  // Kararı eşit olanlarda yalnız belirgin tahmin farkı yazılır; bu bir kazanan seçimi değildir
  function fark(L, alan, ad, birim, not) {
    if (L.some((x) => x[alan] == null)) return;
    const en = Math.min(...L.map((x) => x[alan])), az = L.filter((x) => x[alan] - en < FARK[alan]), cok = L.filter((x) => !az.includes(x));
    if (cok.length) not.push(`${ad} tahmini daha düşük olan: ${L.filter((x) => az.includes(x)).map((x) => `${adi(x)} (${vir(x[alan])} ${birim})`).join(", ")}. Diğer: ${cok.map((x) => `${adi(x)} (${vir(x[alan])} ${birim})`).join(", ")}.`);
  }

  // ---- Ekran ----
  let C = null, D = null, sec = [], liste = false, ara = "";
  const secili = () => sec.map(C.bul).filter((a) => a && C.uygunMu(a));
  function kaydet() { C.yaz("brh-karsi", sec); }

  function kur(c) {
    C = c;
    const v = C.oku("brh-karsi", []);
    sec = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, EN_COK) : [];
    D = document.createElement("dialog");
    D.id = "karsidlg"; D.setAttribute("aria-labelledby", "karsi-b");
    D.innerHTML = '<div class="dh"><h2 id="karsi-b" tabindex="-1">Avlakları karşılaştır</h2><button class="x" type="button" data-k="kapat" aria-label="Kapat">×</button></div><div class="karsi-ic"></div>';
    document.body.appendChild(D);
    D.addEventListener("click", tik);
    D.addEventListener("input", (e) => { if (e.target.id === "kara") { ara = e.target.value; satirlar(); } });
    D.addEventListener("change", (e) => {
      const id = e.target.dataset.sec; if (!id) return;
      sec = e.target.checked ? [...sec, id].slice(0, EN_COK) : sec.filter((x) => x !== id);
      kaydet(); satirlar(); D.querySelector(`[data-sec="${CSS.escape(id)}"]`)?.focus();
    });
  }
  // id verilirse o avlak seçime eklenir
  function ac(id) {
    sec = secili().map((a) => a.id);
    if (id && !sec.includes(id)) sec = [...sec.slice(0, EN_COK - 1), id];
    kaydet(); ara = ""; liste = sec.length < 2;
    if (!D.open) D.showModal();
    ciz(); D.scrollTop = 0;
  }
  function tik(e) {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const k = b.dataset.k;
    if (k === "kapat") D.close();
    else if (k === "liste") { liste = true; ara = ""; ciz(); D.scrollTop = 0; D.querySelector("#karsi-b").focus(); }
    else if (k === "bitti") { liste = false; ciz(); D.scrollTop = 0; D.querySelector("#karsi-b").focus(); }
    else if (k === "gun") { C.gunSec(+b.dataset.g); const n = D.querySelector(`[data-g="${b.dataset.g}"]`); if (n) n.focus({ preventScroll: true }); }
    else if (k === "avlak") { D.close(); C.goster(b.dataset.id); }
    else if (k === "yenile") C.yenile(secili());
  }

  function satirlar() {
    const esc = C.esc, q = ara.trim().toLocaleLowerCase("tr"), S = secili().map((a) => a.id);
    const H = C.adaylar(), L = H.filter((x) => !q || `${x.a.ad} ${x.alt}`.toLocaleLowerCase("tr").includes(q));
    D.querySelector("#klst").innerHTML = L.length ? L.map(({ a, alt }) => {
      const on = S.includes(a.id);
      return `<label class="ksat"><input type="checkbox" data-sec="${esc(a.id)}"${on ? " checked" : S.length >= EN_COK ? " disabled" : ""}><span><b>${esc(a.ad)}</b><small>${esc(alt)}</small></span></label>`;
    }).join("") : `<p class="sub">Bu adla kayıtlı avlak yok.</p>`;
    const n = S.length, b = D.querySelector('[data-k="bitti"]');
    b.disabled = n < 2; b.textContent = n < 2 ? `${2 - n} avlak daha seç` : `${n} avlağı karşılaştır`;
  }

  const bil = '<span class="yok">Bilinmiyor</span>';
  function tablo(L) {
    const esc = C.esc, n = L.length;
    const satir = (ad, f) => `<tr class="kl"><th colspan="${n}" scope="colgroup">${esc(ad)}</th></tr><tr>${L.map((x) => { const v = f(x); return `<td>${v ? esc(v) : bil}</td>`; }).join("")}</tr>`;
    const w = (f) => (x) => (x.o.w ? f(x.o.w, x) : "");
    const bilgi = C.alanlar.map(([k, ad]) => ({ ad, V: L.map(({ a }) => { const v = (a.bilgi || {})[k]; return v && v.d && v.kaynak ? v.d : ""; }) }));
    const dolu = bilgi.filter((b) => b.V.some(Boolean)), bos = bilgi.filter((b) => !b.V.some(Boolean));
    return `<table class="kt"><thead><tr>${L.map((x) => `<th scope="col"><button type="button" data-k="avlak" data-id="${esc(x.a.id)}">${esc(x.a.ad)}</button></th>`).join("")}</tr></thead><tbody>
<tr>${L.map((x) => `<td>${x.o.bekle ? "Hava alınıyor…" : `<span class="krs k-${x.o.K.k}">${esc(x.o.K.k === "yok" ? "Bilinmiyor" : x.o.K.soz)}</span><small>${esc(C.neden(x.o, x.a))}</small>`}</td>`).join("")}</tr>` +
      satir("Rüzgâr", w((h) => `${h.dir} ${Math.round(h.wind)} km/sa, hamle ${Math.round(h.gust)}`)) +
      satir("Açık deniz dalgası", (x) => (x.o.deniz === false ? "Deniz değil" : x.o.w && x.o.w.wave != null ? vir(x.o.w.wave) + " m" : "")) +
      satir("Yağış olasılığı", w((h) => `%${Math.round(h.rain)}`)) +
      satir("Hava", w((h) => `${Math.round(h.hi)}° / ${Math.round(h.lo)}°`)) +
      satir("Hangi balık denenir", (x) => (x.o.K.k === "yasak" ? "Önerilmez" : x.o.tur && x.o.tur.length && ["uygun", "orta"].includes(x.o.K.k) ? x.o.tur.map((t) => t.sp.ad).join(", ") : x.o.tur && x.o.w ? "Bu gün için öneri yok" : "")) +
      satir("Nereden", (x) => C.nereden(x.a)) +
      satir("Yasak durumu", (x) => C.yasak(x.a, x.o)) +
      satir("Hava tahmininin yeri", (x) => (x.o.b ? `${x.o.b.r.ad}, avlağa ${Math.round(x.o.b.km)} km` : "")) +
      satir("Tahminin alındığı saat", (x) => (x.o.w && x.o.c && x.o.c.at ? C.saat(x.o.c.at) : "")) +
      dolu.map((b) => satir(b.ad, (x) => b.V[L.indexOf(x)])).join("") + "</tbody></table>" +
      (bos.length ? `<p class="legend"><b>Hiçbirinde bilinmiyor:</b> ${esc(bos.map((b) => b.ad.toLocaleLowerCase("tr")).join(", "))}.</p>` : "");
  }

  function ciz() {
    if (!D || !D.open) return;
    const B = D.querySelector(".karsi-ic"), esc = C.esc, A = secili();
    if (liste || A.length < 2) {
      // Hava gelince yeniden çizim, yazılan aramayı ve odağı bozmasın
      if (!B.querySelector("#klst")) B.innerHTML = `<p class="sub">İki ya da üç avlak seç. Kendi avlakların ve kaynağı olan avlaklar burada.</p><input type="search" id="kara" aria-label="Avlak ara" placeholder="Avlak ara" autocomplete="off"><div id="klst"></div><div class="kalt"><button type="button" class="btn" data-k="bitti"></button></div>`;
      liste = true; satirlar(); return;
    }
    const g = C.gun(), L = A.map((a) => ({ a, o: C.karar(a, g) }));
    const s = ozet(L.map(({ a, o }) => ({
      ad: a.ad, k: o.K.k, soz: o.K.soz, bekle: o.bekle, bolge: o.b ? { id: o.b.r.id, ad: o.b.r.ad } : null,
      ruzgar: o.w ? o.w.wind : null, dalga: o.w && o.deniz ? o.w.wave : null, uyari: o.w ? (o.w.alerts || []).map((u) => u.ad) : [],
    })), C.gunAd(g));
    if (s.tip === "zayif") {
      let t = "";
      for (let i = g + 1; i < 4 && !t; i++) { const x = A.map((a) => ({ a, k: C.karar(a, i).K.k })).filter((y) => y.k in SIRA && y.k !== "zayif").sort((p, q) => SIRA[p.k] - SIRA[q.k])[0]; if (x) t = `En yakın elverişli gün: ${C.gunAd(i)}, ${x.a.ad}.`; }
      if (t) s.not.unshift(t);
    }
    const kz = s.kazanan >= 0 ? L[s.kazanan] : null, k = kz ? kz.o.K.k : s.tip === "esit" ? L.find((x) => x.o.K.k in SIRA && x.o.K.k !== "zayif" && s.baslik.endsWith(x.o.K.soz)).o.K.k : s.tip === "zayif" ? "zayif" : "yok";
    B.innerHTML = (s.once.length ? `<div class="avk ys" role="alert"><b>Önce bunu oku</b>${s.once.map((t) => `<p>${esc(t)}</p>`).join("")}</div>` : "") +
      `<div class="kr k-${k}" role="status"><b class="krb">${esc(s.baslik)}</b>${kz ? `<p>Kararı: ${esc(kz.o.K.soz)}. ${esc(C.neden(kz.o, kz.a))}</p>` : ""}${s.not.map((t) => `<p>${esc(t)}</p>`).join("")}</div>` +
      `<div class="krg" role="group" aria-label="Gün seç">${[0, 1, 2, 3].map((i) => `<button type="button" data-k="gun" data-g="${i}" aria-pressed="${i === g}">${esc(C.gunAd(i))}</button>`).join("")}</div>` +
      tablo(L) +
      `<div class="kalt"><button type="button" class="btn" data-k="liste">Avlakları değiştir</button>${L.some((x) => x.o.K.k === "yok" && x.o.b && !x.o.bekle) ? '<button type="button" class="btn g" data-k="yenile">Havayı yeniden al</button>' : ""}</div>` +
      `<p class="legend">Hava, dalga, mevsim ve yasaklara göre. Tahmin bütün ilçe içindir; avlağın kuytuda kalıp kalmadığı hesaba katılmaz. Balık tutacağının garantisi değildir. Ayrıntı için avlağın adına dokun.</p>`;
  }

  window.BR_KARSI = { ozet, kur, ac, ciz };
})();
