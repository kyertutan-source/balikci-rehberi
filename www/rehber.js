// Rehber: canlı giriş kartları, avlanma stilleri, deniz okuma, düğümler, takım dolabı;
// türlerde aktif türler akvaryumu, yüzen tür sayfası ve saat saat verim grafiği.
// Çizimler stil-sahne.js, dugum-sahne.js, simge.js ve data/balik-cizim.js içinde. İnternet gerekmez.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, C = window.BR_CIZIM, ST = window.BR_STIL, SM = window.BR_SIMGE;
  const durgun = matchMedia("(prefers-reduced-motion: reduce)");
  const ik = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const OYNA = ik('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), DUR = ik('<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>'), GERI = ik('<path d="M15 5l-7 7 7 7"/>'), ILERI = ik('<path d="M9 5l7 7-7 7"/>');
  let o = null, esc = null;

  /* ---------- ortak ---------- */
  // Tür çizimini <img> için bir kez adrese çevirir
  const adres = {};
  const resim = (id) => (id in adres ? adres[id] : (adres[id] = C.var(id) ? URL.createObjectURL(new Blob([C.svg(id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="312" height="150" ')], { type: "image/svg+xml" })) : ""));
  const turDugme = (id) => { const sp = o.tur(id); return sp ? `<button type="button" data-balik="${id}"><img src="${resim(id)}" alt="" loading="lazy" decoding="async">${esc(sp.ad)}</button>` : ""; };
  const turSira = (L) => `<div class="turs">${L.map(turDugme).join("")}</div>`;
  function gorunce(el, f) { const g = new IntersectionObserver((E) => { if (E.some((e) => e.isIntersecting)) { g.disconnect(); f(); } }, { rootMargin: "80px" }); g.observe(el); }
  const adimCubuk = (n) => `<div class="izb" aria-hidden="true">${"<i><b></b></i>".repeat(n)}</div>`;
  const cubukYaz = (kok, f, q) => kok.querySelectorAll(".izb b").forEach((b, i) => { b.style.transform = `scaleX(${i < f ? 1 : i > f ? 0 : q})`; });

  // Kendi tuvalimiz için döngü: görünmeyince durur, azaltılmış harekette tek kare çizer
  const donguler = new Set(), ortulu = (cv) => { const p = document.querySelector("dialog[open]"); return p && !p.contains(cv); };
  document.addEventListener("close", () => donguler.forEach((f) => f()), true);
  function dongu(cv, ciz) {
    let gor = false, no = 0, son = 0, t = 0;
    const tur = (s) => {
      no = 0; if (!cv.isConnected) { io.disconnect(); donguler.delete(yenile); return; }
      t += son ? Math.min(.05, (s - son) / 1000) : 0; son = s;
      const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(window.devicePixelRatio || 1, 1.75);
      if (w) { if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext("2d"); c.setTransform(r, 0, 0, r, 0, 0); ciz(c, w, h, durgun.matches ? 3 : t); }
      if (gor && !durgun.matches && !ortulu(cv)) no = requestAnimationFrame(tur);
    };
    const yenile = () => { if (!no) { son = 0; no = requestAnimationFrame(tur); } };
    const io = new IntersectionObserver((E) => { gor = E[E.length - 1].isIntersecting; if (gor) yenile(); }); io.observe(cv); donguler.add(yenile);
    return yenile;
  }
  const RND = (() => { const a = []; let t = 23; for (let i = 0; i < 160; i++) { t = (t * 16807) % 2147483647; a.push(t / 2147483647); } return (i) => a[i % 160]; })();
  const SU = { deniz: ["#8FCBDD", "#3E97BB", "#17699A", "#0A3F68"], gol: ["#9FCFC8", "#4F9F9C", "#247079", "#123F4B"], akarsu: ["#A9D8D6", "#5BABAA", "#2B7C83", "#154B55"] };
  function suZemin(c, w, h, tip, dipli) {
    const K = SU[tip] || SU.deniz, g = c.createLinearGradient(0, 0, 0, h); K.forEach((r, i) => g.addColorStop(i / 3, r)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (dipli) { const k = c.createLinearGradient(0, h * .8, 0, h); k.addColorStop(0, "#D9CBA6"); k.addColorStop(1, "#9C8A62"); c.fillStyle = k; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 12) c.lineTo(x, h * .82 + Math.sin(x * .021) * 5 + Math.sin(x * .06) * 1.6); c.lineTo(w, h); c.fill(); }
  }
  // Değişmeyen katman (su ve dip) bir kez çizilir, sonra kopyalanır
  const katman = new WeakMap();
  function su(c, w, h, t, tip, dipli) {
    const cv = c.canvas, an = [cv.width, cv.height, tip, !!dipli].join(); let kt = katman.get(cv);
    if (!kt || kt.an !== an) { const z = document.createElement("canvas"); z.width = cv.width; z.height = cv.height; const a = z.getContext("2d"); a.scale(cv.width / w, cv.height / h); suZemin(a, w, h, tip, dipli); kt = { an, z }; katman.set(cv, kt); }
    c.drawImage(kt.z, 0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = w * (.08 + i * .27) + Math.sin(t * .22 + i * 1.7) * 16, y = c.createLinearGradient(0, 0, 0, h * .86); y.addColorStop(0, "rgba(255,255,255,.12)"); y.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = y; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 26 + i * 6, 0); c.lineTo(x + 74 + i * 10, h); c.lineTo(x + 8, h); c.fill(); }
    c.fillStyle = "#fff"; for (let i = 0; i < 16; i++) { const q = (t * (.02 + RND(i) * .03) + RND(i + 20)) % 1; c.globalAlpha = .34 * Math.sin(q * Math.PI); c.beginPath(); c.arc(RND(i + 40) * w + Math.sin(t * .6 + i) * 7, h * (1 - q), .8 + RND(i + 60) * 1.7, 0, TAU); c.fill(); } c.globalAlpha = 1;
  }

  /* ---------- rehber girişi ---------- */
  const KARO = [["tani", "Fotoğraftan tür tanıma", "Kimliğini fotoğrafından öğren"], ["dolap", "Takım dolabım", "Kamış, makine, misina, sahte"], ["gear", "Ekipman listesi", "Çıkmadan önce işaretle"], ["wear", "Kıyafet önerisi", "Havaya göre ne giymeli"], ["safety", "Güvenlik ve ilk yardım", "Acil numaralar, sokmalar"], ["rules", "Kurallar ve yasaklar", "Boy, limit, yasak yerler"], ["ayar", "Ayarlar ve Pro", "Görünüm, bildirim, gizlilik"]];
  function giris() {
    const gun = Math.floor(Date.now() / 864e5), L = ST.LISTE.filter((k) => !ST.S[k].tatli), stil = L[gun % L.length];
    $("rmenu").firstElementChild.innerHTML = `<div class="over">Bilgi ve araçlar</div><h2>Rehber</h2><div class="rgir giris">${BR_PROVA.kartHtml}
<a class="rkap g" href="#stiller" data-ad="Avlanma stilleri"><span class="cv"><canvas id="rgs" aria-hidden="true"></canvas></span><span class="yz"><b>Avlanma stilleri</b><small>${ST.LISTE.length} hareketli sahne. Şu an oynayan: ${esc(ST.S[stil].ad)}</small></span><span class="oyd">${OYNA}</span></a>
<a class="rkap" href="#okuma" data-ad="Deniz okuma"><span class="cv"><canvas id="rgo" aria-hidden="true"></canvas></span><span class="yz"><b>Deniz okuma</b><small>Set, oluk, kanal ve dip</small></span></a>
<a class="rkap dg" href="#knots" data-ad="Düğümler"><span class="cv"><canvas id="rgd" aria-hidden="true"></canvas></span><span class="yz"><b>Düğümler</b><small>Bağlanırken izle</small></span></a>
${KARO.map(([id, ad, alt], i) => `<a class="rkut${i === KARO.length - 1 ? " y" : ""}" href="#${id}" data-ad="${ad}">${SM.kutu(id)}<span>${ad}<small>${alt}</small></span></a>`).join("")}</div>`;
    gorunce($("prk"), () => BR_PROVA.ornek($("prk")));
    gorunce($("rgs"), () => {
      ST.kur($("rgs"), stil, { net: 1.75 }); ST.kur($("rgo"), "kumsal", { dalga: 1, net: 1.5 });
      BR_DUGUM_SAHNE.kur($("rgd"), "palomar", { adim: 4, net: 1.5, degis() {} });
    });
    // Alt sayfaların başlığına aynı takımdan simge
    [...KARO.map((k) => k[0]), "knots"].forEach((id) => { const b = $(id) && $(id).querySelector("h2"); if (b && id !== "dolap") { b.classList.add("sbas"); b.insertAdjacentHTML("afterbegin", SM.kutu(id)); } });
  }

  /* ---------- avlanma stilleri ---------- */
  let oyn = null, secili = "", suz = "";
  const SUZ = [["", "Tümü"], ["kiyi", "Kıyıdan"], ["tekne", "Tekneden"], ["tatli", "Tatlı su"]];
  const uyar = (k) => !suz || (suz === "tatli" ? ST.S[k].tatli : ST.S[k].y.includes(suz));
  const stilTurleri = (k) => { const T = window.BR_TEKNIK.TUR; return Object.keys(T).filter((id) => T[id][0].includes(k) || T[id][1].includes(k)); };
  function stilKur() {
    const kok = $("stiller").firstElementChild; if (kok.dataset.kuruldu) return; kok.dataset.kuruldu = 1;
    kok.innerHTML = `<h2 class="sbas">${SM.kutu("stiller")}Avlanma stilleri</h2><p class="sub">Takımın suda ne yaptığını izle. Sahneler çizimdir; mesafe ve boylar ölçekli değildir.</p>
<div class="kart" id="stk"></div><div class="haps" role="group" aria-label="Stil süzgeci">${SUZ.map(([v, a]) => `<button type="button" class="hap" data-suz="${v}" aria-pressed="${v === suz}">${a}</button>`).join("")}</div><div class="stag" id="stag"></div>`;
    kok.querySelector(".haps").onclick = (e) => { const b = e.target.closest("[data-suz]"); if (!b) return; suz = b.dataset.suz; kok.querySelectorAll("[data-suz]").forEach((x) => x.setAttribute("aria-pressed", x === b)); galeri(); };
    $("stag").onclick = (e) => { const b = e.target.closest("[data-stil]"); if (b) { stilSec(b.dataset.stil); window.scrollTo({ top: 0, behavior: durgun.matches ? "auto" : "smooth" }); } };
    galeri(); stilSec(secili || "spin");
  }
  function galeri() {
    $("stag").innerHTML = ST.LISTE.filter(uyar).map((k) => `<button type="button" data-stil="${k}" aria-pressed="${k === secili}"><div class="shn"><canvas aria-hidden="true"></canvas></div><span>${esc(ST.S[k].ad)}</span></button>`).join("");
    $("stag").querySelectorAll("canvas").forEach((cv) => { const k = cv.closest("[data-stil]").dataset.stil; gorunce(cv, () => { const p = ST.kur(cv, k, { tek: 1 }), n = ST.S[k].faz.length; p.dur(true); p.git(Math.min(n - 1, Math.round(n * .55))); }); });
  }
  function oynatici(kart, k, ad) {
    const s = ST.S[k], n = s.faz.length, q = (x) => kart.querySelector(x); let f = 0, p = null;
    kart.querySelector(".oyk").innerHTML = `<div class="shn"><canvas role="img" aria-label="${esc(ad || s.ad)}: hareketli sahne"></canvas></div><div class="stiz">${adimCubuk(n)}</div><div class="anlat" aria-live="off"><i>1</i><p>${esc(s.faz[0][1])}</p></div>
<div class="oynat"><button type="button" class="yv" data-o="g" aria-label="Önceki adım">${GERI}</button><button type="button" class="yv a" data-o="d" aria-label="Durdur">${DUR}</button><button type="button" class="yv" data-o="i" aria-label="Sonraki adım">${ILERI}</button><span class="bos">Adım 1 / ${n}</span></div>`;
    const yaz = (i, m) => { f = i; q(".anlat i").textContent = i + 1; q(".anlat p").textContent = m; q(".oynat .bos").textContent = `Adım ${i + 1} / ${n}`; };
    p = ST.kur(q("canvas"), k, { faz: yaz, ilerle: (i, z) => cubukYaz(kart, i, durgun.matches ? 1 : z) });
    if (durgun.matches) { p.git(0); q("[data-o=d]").hidden = true; }
    const dur = (v) => { p.dur(v); const b = q("[data-o=d]"); b.innerHTML = v ? OYNA : DUR; b.setAttribute("aria-label", v ? "Oynat" : "Durdur"); };
    const git = (i) => { i = (i + n) % n; p.git(i); yaz(i, s.faz[i][1]); };
    q(".oynat").onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; if (b.dataset.o === "d") dur(!p.duruyor); else git(f + (b.dataset.o === "i" ? 1 : -1)); };
    q("canvas").onclick = () => { if (!durgun.matches) dur(!p.duruyor); };
    return p;
  }
  function stilSec(k) {
    if (!ST.S[k] || ST.S[k].gizli) return; secili = k; if (oyn) oyn.birak();
    const s = ST.S[k], t = window.BR_TEKNIK.T[k], L = stilTurleri(k), kart = $("stk");
    kart.innerHTML = `<div class="stbas"><div><h3>${esc(s.ad)}</h3><p>${esc(s.alt)}</p></div></div><div class="oyk"></div>${BR_PROVA.dugme(k)}
<div class="etkt">${s.y.map((y) => `<span>${y === "kiyi" ? "Kıyıdan" : "Tekneden"}</span>`).join("")}${s.tatli ? "<span>Tatlı su</span>" : ""}</div>
${L.length ? `<div class="altb">Bu stille avlanan türler</div>${turSira(L)}` : ""}
${t ? `<details class="tkd"><summary>Takım ve ayrıntılı anlatım${o.pro() ? "" : ' <span class="protag">Pro</span>'}</summary><div class="ic">${o.pro() ? `<h5>Takım</h5><p>${esc(t.takim)}</p><h5>Nasıl yapılır</h5><ol>${t.nasil.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>${t.ipucu ? `<h5>İpucu</h5><p>${esc(t.ipucu)}</p>` : ""}` : o.kilit("Takım seçimi, adım adım anlatım ve ipuçları Pro'da. Hareketli sahneler herkese açık.")}</div></details>` : ""}`;
    oyn = oynatici(kart, k);
    $("stag").querySelectorAll("[data-stil]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.stil === k));
  }
  // Başka yerden (tür sayfası) bir stile git
  function stilAc(k) { secili = k; if ($("stk")) stilSec(k); const a = document.createElement("a"); a.href = "#stiller"; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- deniz okuma ---------- */
  const DIP = [
    ["dip_kum", "Kum", "Kum ve çakılda balık dibi eşeler. Yem dipte ya da dibe çok yakın durmalı; takılma azdır, uzun atış rahattır.", ["mirmir", "barbun", "dil", "trakonya"]],
    ["dip_kaya", "Kayalık", "Kovuk ve yarıklar balığa barınak olur. Takım kolay takılır: kurşunu misinadan ince bir köstekle bağla, takılırsa yalnız kurşunu verirsin.", ["sargoz", "karagoz", "iskorpit", "muren", "eskina"]],
    ["dip_cayir", "Deniz çayırı", "Yukarıdan koyu leke gibi görünür. Birçok tür burada beslenir, saklanır ve yavrular. Çayırın kenarına at. Tekneyle çayırın üstüne demir atma: çapa kökleri söker.", ["isparoz", "subye", "tekir"]],
    ["dip_sinir", "Kum ve kaya sınırı", "Açık renkli kumun koyu kayaya döndüğü çizgi. Balık barınağa yakın kalıp kumda beslenir; yemi çizginin kum tarafına bırak.", ["cipura", "mercan", "mirmir"]],
  ];
  const KANALY = [[24, 41, "Set, köpüklü"], [51.5, 24, "Kanal, koyu"], [51.5, 92, "Kıyı"]];
  function okumaKur() {
    const kok = $("okuma").firstElementChild; if (kok.dataset.kuruldu) return; kok.dataset.kuruldu = 1;
    const N = ST.NOK;
    kok.innerHTML = `<h2 class="sbas">${SM.kutu("okuma")}Deniz okuma</h2><p class="sub">Balığın nerede beklediğini suyun yüzünden anla. Oltayı açmadan önce beş dakika yüksekten bak.</p>
<section class="kart"><h3 class="kartb">Kumsalın kesiti</h3><div class="shn"><canvas id="okk" role="img" aria-label="Kumsalın hareketli kesiti: kıyı kırılması, oluk, kum seti ve setin arkası"></canvas>${N.map((n, i) => `<button type="button" class="nokt" data-n="${i}" aria-pressed="${i === 1}" aria-label="${esc(n.ad)}" style="left:${n.x / 3.6}%;top:${(n.y + 14) / 2.3}%"><i>${i + 1}</i></button>`).join("")}</div>
<div class="nokk" id="okn" role="status"></div><div class="dlgs"><span>Dalga</span><div class="segin" id="okd" role="group" aria-label="Dalga boyu">${["Sakin", "Orta", "Büyük"].map((a, i) => `<button type="button" data-d="${i}" aria-pressed="${i === 1}">${a}</button>`).join("")}</div></div><p class="not" id="okdn"></p></section>
<section class="kart"><h3 class="kartb">Yukarıdan bak: kanalı bul</h3><div class="shn"><canvas id="oka" role="img" aria-label="Kumsalın üstten görünüşü: köpük çizgisindeki boşluktan su açığa döner"></canvas>${KANALY.map(([x, y, a]) => `<span class="shyz" style="left:${x}%;top:${y}%">${a}</span>`).join("")}</div>
<p>Kıyıya yığılan su, setin en alçak yerinden açığa geri döner. Orası kanaldır: köpük çizgisi kesilir, su daha koyu ve daha durgun görünür, yüzeyde açığa giden köpük ya da kum izi olur. Akıntı yemi de taşır; kanalın iki kenarı ilk denenecek yerdir.</p>
<div class="warn"><b>Bu kanal çeken akıntıdır.</b> Suya girme, bot ve çizmeyle de geçme. Kapılırsan kıyıya doğru değil, kıyıya paralel yüz; akıntıdan çıkınca kıyıya dön.</div></section>
<section class="kart"><h3 class="kartb">Dip yapısı</h3><div class="haps dips" role="group" aria-label="Dip tipi">${DIP.map((d, i) => `<button type="button" class="hap" data-dip="${i}" aria-pressed="${!i}">${d[1]}</button>`).join("")}</div><div class="shn" id="okds"></div><div id="okdy"></div></section>
<section class="kart"><h3 class="kartb">Beş dakikada kumsal okuma</h3><ol><li>Yüksek bir yere çık, güneşi arkana al.</li><li>Dalganın açıkta kırıldığı beyaz çizgiyi bul: set orada.</li><li>Set ile kıyı arasındaki koyu, köpüksüz şeride bak: oluk orada.</li><li>Beyaz çizginin kesildiği yeri işaretle: kanal orada.</li><li>Su çekilince aynı kumsala yeniden bak. Çukurlar açığa çıkar, fotoğrafını çek.</li></ol><p class="not">Kum yer değiştirir: set ve oluk her fırtınadan sonra değişebilir. Her gidişte yeniden bak.</p></section>
<p class="kyn">Kaynaklar: çeken akıntı ve kanal, <a href="https://www.weather.gov/safety/ripcurrent-science" target="_blank" rel="noopener">ABD Ulusal Hava Servisi</a>. Dalganın sığ suda kırılması, <a href="https://home.nps.gov/articles/coastal-processes-waves.htm" target="_blank" rel="noopener">ABD Ulusal Park Servisi</a>. Oluk ve balık, <a href="https://ncseagrant.ncsu.edu/coastwatch/finding-fish-in-lots-of-water/" target="_blank" rel="noopener">North Carolina Sea Grant</a>. Deniz çayırı, <a href="https://www.undp.org/tr/turkiye/news/ayvalikta-denizin-akcigerleri-koruma-altinda" target="_blank" rel="noopener">UNDP Türkiye</a>. Atış önerileri genel balıkçı bilgisidir. Tür eşleşmeleri rehberdeki tür sayfalarındandır.</p>`;
    const p = ST.kur($("okk"), "kumsal", { dalga: 1, sec: 1 });
    const DN = ["Sakin denizde dalga setin üstünden kırılmadan geçer. Seti köpükten değil, açık renkli kumdan tanırsın.", "Orta dalga setin üstünde kırılır, olukta yatışır, kıyıda yeniden kırılır.", "Büyük dalga daha açıkta kırılmaya başlar, köpük oluğa kadar yayılır. Takımı tutmak zorlaşır; kıyıya fazla yaklaşma."];
    const nok = (i) => { p.ayar("sec", i); $("okn").innerHTML = `<b>${i + 1}. ${esc(N[i].ad)}</b><p>${esc(N[i].m)}</p>`; kok.querySelectorAll("[data-n]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.n === i)); };
    const dal = (i) => { p.ayar("dalga", i); $("okdn").textContent = DN[i]; $("okd").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.d === i)); };
    let dp = null;
    const dip = (i) => { if (dp) dp.birak(); const d = DIP[i]; $("okds").innerHTML = `<canvas role="img" aria-label="${d[1]}: hareketli dip görünümü"></canvas>`; dp = ST.kur($("okds").firstElementChild, d[0], {}); $("okdy").innerHTML = `<p>${esc(d[2])}</p><div class="altb">Bu dipte bulunan türler</div>${turSira(d[3])}`; kok.querySelectorAll("[data-dip]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.dip === i)); };
    kok.addEventListener("click", (e) => { const n = e.target.closest("[data-n]"), d = e.target.closest("[data-d]"), k = e.target.closest("[data-dip]"); if (n) nok(+n.dataset.n); else if (d) dal(+d.dataset.d); else if (k) dip(+k.dataset.dip); });
    $("okdy").previousElementSibling.previousElementSibling.style.margin = "0 -16px"; nok(1); dal(1); dip(0); ST.kur($("oka"), "kanal", {});
  }

  /* ---------- düğümler ---------- */
  function dugumKur() {
    const K = window.BR_DUGUM.D, kart = $("kncard"); let p = null;
    kart.classList.add("dgk");
    $("knpick").innerHTML = K.map((k, i) => `<button type="button" role="tab" data-k="${i}" aria-selected="${!i}">${esc(k.ad.replace(/ \(.*\)/, ""))}</button>`).join("");
    function sec(i) {
      if (p) p.birak(); const k = K[i], n = k.adim.length;
      kart.innerHTML = `<div class="kart"><div class="knh"><h3>${esc(k.ad)}</h3><p>${esc(k.ne)}</p><div class="knb"><span>${esc(k.misina)}</span><span>Sağlamlık ${esc(k.guc)}</span><span>Zorluk <i class="z${k.zor}"></i></span></div></div>
<div class="shn" style="margin-top:14px"><canvas role="img" aria-label="${esc(k.ad)} düğümünün hareketli çizimi"></canvas></div><div class="stiz">${adimCubuk(n)}</div><div class="anlat"><i></i><p></p></div>
<div class="oynat"><button type="button" class="yv" data-o="g" aria-label="Önceki adım">${GERI}</button><button type="button" class="yv a" data-o="d" aria-label="Durdur">${DUR}</button><button type="button" class="yv" data-o="i" aria-label="Sonraki adım">${ILERI}</button><span class="bos"></span></div><p class="knip"><b>İpucu</b> ${esc(k.ip)}</p></div>`;
      const q = (x) => kart.querySelector(x), yaz = (a) => { q(".anlat i").textContent = a + 1; q(".anlat p").textContent = k.adim[a].t; q(".oynat .bos").textContent = `Adım ${a + 1} / ${n}`; };
      const cv = q("canvas"), P = p = BR_DUGUM_SAHNE.kur(cv, k.id, { adim: n, degis: yaz, ilerle: (a, z) => cubukYaz(kart, a, durgun.matches ? 1 : z) }); yaz(0);
      const git = (d) => P.git((P.adim + d + n) % n), dur = (v) => { P.dur(v); const b = q("[data-o=d]"); b.innerHTML = v ? OYNA : DUR; b.setAttribute("aria-label", v ? "Oynat" : "Durdur"); };
      if (durgun.matches) q("[data-o=d]").hidden = true;
      q(".oynat").onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; if (b.dataset.o === "d") dur(!P.duruyor); else { if (P.duruyor) dur(false); git(b.dataset.o === "i" ? 1 : -1); } };
      let x0 = null; cv.onpointerdown = (e) => { x0 = e.clientX; }; cv.onpointerup = (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) git(dx < 0 ? 1 : -1); else if (!durgun.matches) dur(!P.duruyor); };
    }
    $("knpick").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; $("knpick").querySelectorAll("[data-k]").forEach((x) => x.setAttribute("aria-selected", x === b)); sec(+b.dataset.k); };
    gorunce(kart, () => sec(0));
  }

  /* ---------- takım dolabı ---------- */
  const RAF = [["kamis", "Kamış", "Örnek: 2,40 m, 10–30 g"], ["makine", "Makine", "Örnek: 4000, yedek makara var"], ["misina", "Misina", "Örnek: örgü 0,14 mm, 150 m"], ["sahte", "Sahte yem", "Örnek: 11 cm yüzer maket"], ["igne", "İğne ve kurşun", "Örnek: 2 numara, 60 g"], ["diger", "Diğer", "Örnek: kepçe, kutu, lamba"]];
  let TK = [];
  const tkOku = () => { TK = (Array.isArray(o.oku()) ? o.oku() : []).map(BRYedek.takimTemizle).filter(Boolean); };
  const tkYaz = (L) => { if (!o.yaz(L)) return false; TK = L; return true; };
  function dolap() {
    const kok = $("dolap").firstElementChild, say = (k) => TK.filter((t) => t.tur === k), S = RAF.filter(([k]) => say(k).length);
    kok.innerHTML = `<h2 class="sbas">${SM.kutu("dolap")}Takım dolabım</h2><p class="sub">Yalnız bu telefonda saklanır. Av günlüğü yedeği alınca dolabın da yedeklenir.</p>
${TK.length ? `<button type="button" class="btn" data-ekle="" style="margin:0 0 16px">Takım ekle</button><div class="giris">${S.map(([k, ad]) => { const L = say(k), n = L.reduce((a, t) => a + t.adet, 0); return `<section class="kart"><div class="raf">${SM.kutu(k)}<h3>${ad}<small>${n} adet</small></h3></div><ul class="tks">${L.map((t) => `<li><button type="button" data-tk="${t.id}"><span><b>${esc(t.ad)}</b>${t.ozellik ? `<small>${esc(t.ozellik)}</small>` : ""}${t.not ? `<small>${esc(t.not)}</small>` : ""}</span>${t.adet > 1 ? `<em>${t.adet} adet</em>` : ""}</button></li>`).join("")}</ul></section>`; }).join("")}</div>` : `<div class="kart dbos">${SM.kutu("dolap", "b")}<h3>Dolabın boş</h3><p>Kamışını, makineni, misinanı ve sahtelerini ekle. Çıkmadan önce neyin olduğunu buradan gör.</p><button type="button" class="btn" data-ekle="">İlk takımı ekle</button></div>`}`;
  }
  let sil = 0;
  function tkForm(t) {
    let D = $("tkdlg"); if (!D) { D = document.createElement("dialog"); D.id = "tkdlg"; D.setAttribute("aria-labelledby", "tkb"); document.body.appendChild(D); D.addEventListener("click", (e) => { if (e.target === D) D.close(); }); }
    let tur = t ? t.tur : "kamis"; sil = 0;
    D.innerHTML = `<h2 id="tkb">${t ? "Takımı düzenle" : "Takım ekle"}</h2><div class="tktur" role="group" aria-label="Takım türü">${RAF.map(([k, ad]) => `<button type="button" data-tt="${k}" aria-pressed="${k === tur}">${SM.kutu(k)}${ad}</button>`).join("")}</div>
<label>Adı<input id="tka" maxlength="60" autocomplete="off" placeholder="Marka, model ya da kendi verdiğin ad"></label><label>Özelliği<input id="tko" maxlength="120" autocomplete="off"></label><label>Adet<input id="tkn" type="number" inputmode="numeric" min="1" max="999" value="1"></label><label>Not<textarea id="tkt" rows="2" maxlength="300" placeholder="İstersen: ne zaman aldın, nerede kullanıyorsun"></textarea></label>
<p id="tkh" role="alert"></p><div class="tkalt">${t ? '<button type="button" class="btn g sil" id="tks">Sil</button>' : '<button type="button" class="btn g" id="tkv">Vazgeç</button>'}<button type="button" class="btn" id="tkk">Kaydet</button></div>`;
    const yer = () => { $("tko").placeholder = RAF.find((r) => r[0] === tur)[2]; }; yer();
    if (t) { $("tka").value = t.ad; $("tko").value = t.ozellik; $("tkn").value = t.adet; $("tkt").value = t.not; }
    D.querySelector(".tktur").onclick = (e) => { const b = e.target.closest("[data-tt]"); if (!b) return; tur = b.dataset.tt; D.querySelectorAll("[data-tt]").forEach((x) => x.setAttribute("aria-pressed", x === b)); yer(); };
    if ($("tkv")) $("tkv").onclick = () => D.close();
    if ($("tks")) $("tks").onclick = () => { if (!sil) { sil = 1; $("tks").textContent = "Silinsin mi?"; return; } if (!tkYaz(TK.filter((x) => x.id !== t.id))) { $("tkh").textContent = "Silinemedi, tekrar dene."; return; } D.close(); dolap(); };
    $("tkk").onclick = () => {
      const y = BRYedek.takimTemizle({ id: t ? t.id : "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tur, ad: $("tka").value, ozellik: $("tko").value.trim(), adet: +$("tkn").value, not: $("tkt").value.trim(), created: t ? t.created : Date.now() });
      if (!y) { $("tkh").textContent = "Takıma bir ad yaz."; $("tka").focus(); return; }
      if (!tkYaz(t ? TK.map((x) => (x.id === t.id ? y : x)) : TK.concat(y))) { $("tkh").textContent = "Kaydedilmedi: telefonda yer kalmamış olabilir."; return; }
      D.close(); dolap();
    };
    D.showModal();
  }

  /* ---------- türler: aktif türler akvaryumu ---------- */
  let AK = [], akYenile = null; const KART = 156;
  function aktif() {
    const el = $("aktif"); if (!el) return;
    AK = o.arama() ? [] : o.sirali().slice(0, 14); el.hidden = !AK.length; if (!AK.length) return;
    if (!el.firstChild) {
      el.innerHTML = `<div class="akb"><h2>Bu mevsim aktif türler</h2></div><p class="sub" id="aky" style="margin:-4px 0 10px;font-size:14px"></p><div class="akv"><canvas aria-hidden="true"></canvas><div class="aks" id="aks"></div></div>`;
      el.querySelector("#aks").onscroll = () => akYenile && akYenile();
      akYenile = dongu(el.querySelector("canvas"), (c, w, h, t) => {
        const kay = $("aks").scrollLeft; su(c, w, h, t, o.suTip());
        const g = c.createLinearGradient(0, h * .52, 0, h); g.addColorStop(0, "rgba(4,27,48,0)"); g.addColorStop(1, "rgba(4,27,48,.72)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        AK.forEach((a, i) => { const x = i * KART + KART / 2 - kay; if (x < -120 || x > w + 120) return; const r = C.yukle(a.sp.id); if (r && !r.hazir) r.soz.then(akYenile); C.yuz(c, a.sp.id, x + Math.sin(t * .5 + i * 1.9) * 7, h * .39 + Math.sin(t * .8 + i * 2.3) * 5, 136, t + i, { hiz: 5.2 }); });
      });
    }
    $("aky").textContent = o.yerZaman() + ". Sezonu açık olanlar, o günün puanına göre sıralı.";
    $("aks").innerHTML = AK.map((a) => `<button type="button" data-balik="${a.sp.id}"><b>${esc(a.sp.ad)}</b><small>Puan ${a.sk.puan}</small></button>`).join(""); $("aks").scrollLeft = 0; akYenile();
  }

  /* ---------- tür sayfası ---------- */
  const DIPLI = { flat: 1, octo: 1, crab: 1 };
  const turUst = (sp) => (C.var(sp.id) ? `<canvas data-yuzen="${sp.id}" role="img" aria-label="${esc(sp.ad)} çizimi, suda hareket ediyor"></canvas>` : "");
  function yuzen(cv, sp) {
    const dipli = !!DIPLI[sp.f.t] || sp.id === "fener", tip = sp.su.includes("deniz") ? "deniz" : sp.su.includes("gol") ? "gol" : "akarsu"; let t0 = null, at = -9, son = 0;
    const yen = dongu(cv, (c, w, h, t) => {
      if (t0 == null) t0 = durgun.matches ? t - 9 : t; son = t; su(c, w, h, t, tip, dipli);
      const en = Math.min(w * .74, 400), gir = 1 - Math.pow(1 - Math.min(1, (t - t0) / 1.5), 3), k = t - at, at2 = k < 2.4 ? Math.sin(Math.min(1, k / 2.4) * Math.PI) : 0, X = w / 2 + (1 - gir) * w * .9 + Math.sin(t * .5) * w * .025 - at2 * w * .16, Yy = dipli ? h * .82 - en * .1 : h * .55 + Math.sin(t * .9) * 5;
      // Logodaki derinlik halkaları, balığın çevresinden yayılır
      c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const q = (t * .07 + i / 4) % 1; c.strokeStyle = `rgba(255,255,255,${.26 * Math.sin(q * Math.PI)})`; c.beginPath(); c.ellipse(w / 2, Yy, en * (.42 + q * .7), en * (.2 + q * .42), 0, 0, TAU); c.stroke(); }
      if (!dipli) [[.2, .3, .17, 1], [.83, .76, .14, 2.4], [.78, .27, .12, 4]].forEach(([x, y, b, f]) => C.yuz(c, sp.id, w * x + Math.sin(t * .22 + f) * 26, h * y, en * b * 1.5, t + f, { alfa: .3 }));
      C.yuz(c, sp.id, X, Yy, en, t, { hiz: 4.2 + (at2 > 0 ? 7 : 0), genlik: 1 + at2 * .7, aci: at2 * -.05 });
      c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const q = (t * .3 + i * .23) % 1; if (dipli && i > 1) break; c.globalAlpha = 1 - q; c.beginPath(); c.arc(X - en * .5 + Math.sin(q * 9 + i) * 4, Yy - q * h * .45, 1.6 + i * .7, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    });
    const r = C.yukle(sp.id, 1.4); if (r) r.soz.then(yen);
    cv.addEventListener("click", () => { at = son; });
  }
  // Dialog dolduktan sonra: üstteki balık, tekniklerin sahneleri
  function turKur(kok, sp) {
    const cv = kok.querySelector("[data-yuzen]"); if (cv) yuzen(cv, sp);
    kok.querySelectorAll("canvas[data-sahne]").forEach((x) => ST.kur(x, x.dataset.sahne, {}));
    saatBagla(kok, sp);
  }
  const teknikSahne = (id) => (ST.S[id] ? `<div class="shn tk"><canvas data-sahne="${id}" role="img" aria-label="${esc(ST.S[id].ad)}: hareketli sahne"></canvas></div>` : "");
  const teknikBag = (sp) => { const T = window.BR_TEKNIK.TUR[sp.id]; if (!T) return ""; const L = [...new Set([...T[0], ...T[1]])].filter((k) => ST.S[k]); return L.length ? `${BR_PROVA.turDugme(sp)}<h4>Hareketli sahneler</h4><div class="stk">${L.map((k) => `<button type="button" class="hap" data-stilac="${k}">${OYNA}${esc(ST.S[k].ad)}</button>`).join("")}</div>` : ""; };

  /* saat saat verim: gün içinde göreli, hesap skor.js içinde */
  const ss = (h) => { const k = Math.round((((h % 24) + 24) % 24) * 60); return String(Math.floor(k / 60) % 24).padStart(2, "0") + ":" + String(k % 60).padStart(2, "0"); };
  let SAAT = null;
  function saatlik(sp) {
    const v = o.saat(sp); SAAT = v; if (!v) return "";
    const iyi = (h) => v.pen && [0, 24, -24].some((k) => h + k + 1 > v.pen.a + .25 && h + k < v.pen.b - .25), yz = (h) => (h / 24) * 100;
    v.iyi = iyi;
    const gunes = '<svg class="gns" style="left:%" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1 13h14M4 13a4 4 0 0 1 8 0" /><path d="M8 5.500V2M3 7l1.2 1.200M13 7l-1.2 1.2"/></svg>';
    return `<div class="stg"><h4>Saat saat verim</h4><p>${v.pen ? `En iyi zaman ${esc(v.pen.metin)}, ${esc(v.pen.ad)}.` : ""} Yüksek çubuk, aynı günün öteki saatlerinden daha umutlu demek.</p>
<div class="stgc" data-stg role="img" aria-label="Saatlere göre göreli av verimi. ${v.pen ? "En iyi zaman " + esc(v.pen.metin) : ""}"><div class="zem"></div><div class="bnt" style="left:${yz(v.dogus)}%;width:${yz(v.batis - v.dogus)}%"></div>${v.simdi != null ? `<div class="sim" style="left:${yz(v.simdi)}%"></div>` : ""}${gunes.replace("%", yz(v.dogus) + "%")}${gunes.replace("%", yz(v.batis) + "%")}<div class="cbk">${v.S.map((x, i) => `<i class="${iyi(i) ? "iyi" : ""}" style="height:${Math.round(8 + x.v * 90)}%;--n:${i}"></i>`).join("")}</div></div>
<div class="stge">${[0, 6, 12, 18, 24].map((h) => `<span style="left:${yz(h)}%${h === 0 ? ";transform:none" : h === 24 ? ";transform:translateX(-100%)" : ""}">${String(h).padStart(2, "0")}</span>`).join("")}</div>
<div class="stgo" data-stgo role="status"></div><p class="legend" style="margin:0">Tahmindir. Gün doğumu ${ss(v.dogus)}, gün batımı ${ss(v.batis)}${v.hava ? " ve saatlik rüzgâr, yağış" : ""}${v.gece ? "; bu tür gece de beslenir" : ""}. Balık garantisi değildir.</p></div>`;
  }
  function saatBagla(kok) {
    const g = kok.querySelector("[data-stg]"), v = SAAT; if (!g || !v) return; const cb = g.querySelectorAll(".cbk i"), yz = kok.querySelector("[data-stgo]");
    const sec = (i) => { cb.forEach((b, j) => b.classList.toggle("sec", j === i)); const s = v.S[i]; yz.innerHTML = `<b>${String(i).padStart(2, "0")}:00–${String(i + 1).padStart(2, "0")}:00</b> ${s.v >= .7 ? "Umutlu" : s.v >= .4 ? "Orta" : "Zayıf"}, ${esc(s.ad)}${s.wind != null ? `. Rüzgâr ${Math.round(s.wind)} km/sa, yağış olasılığı %${Math.round(s.rain || 0)}` : ""}`; };
    const ol = (e) => { const r = g.getBoundingClientRect(); sec(Math.max(0, Math.min(23, Math.floor((e.clientX - r.left) / r.width * 24)))); };
    g.addEventListener("pointerdown", ol); g.addEventListener("pointermove", (e) => { if (e.pressure > 0 || e.buttons) ol(e); });
    let en = 0; v.S.forEach((s, i) => { if (v.simdi != null ? i === Math.floor(v.simdi) : s.v > v.S[en].v) en = i; }); sec(en);
  }

  /* ---------- kurulum ---------- */
  function kur(sec) {
    o = sec; esc = o.esc; giris(); dugumKur(); tkOku(); dolap();
    document.addEventListener("brh-page", (e) => { if (e.detail === "stiller") stilKur(); else if (e.detail === "okuma") okumaKur(); });
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-balik]"), s = e.target.closest("[data-stilac]"), ek = e.target.closest("[data-ekle]"), tk = e.target.closest("[data-tk]");
      if (t) o.turAc(t.dataset.balik); else if (s) { $("dlg").close(); stilAc(s.dataset.stilac); } else if (ek) tkForm(null); else if (tk) tkForm(TK.find((x) => x.id === tk.dataset.tk));
    });
  }
  window.BR_REHBER = { kur, aktif, resim, turUst, turKur, saatlik, teknikSahne, teknikBag, takimlar: () => TK, takimEkle: (L) => { const y = L.filter((x) => !TK.some((t) => t.id === x.id)); if (!y.length) return 0; if (!tkYaz(TK.concat(y))) return -1; dolap(); return y.length; }, proDegisti: () => { if ($("stk")) stilSec(secili); } };
})();
