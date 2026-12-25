// Olta sende: av tekniğini tek parmakla deneme. Kurallar data/prova-motor.js içinde, burada çizim, ekran ve titreşim var.
// Dalga ve rüzgâr seçili günün tahmininden, türler sezondaki listeden gelir. Balığın yeri ve gücü temsilîdir.
(function () {
  "use strict";
  const M = window.BR_PROVA_MOTOR, P = window.BR_STIL.C, C = window.BR_CIZIM, SM = window.BR_SIMGE, TAU = Math.PI * 2, durgun = matchMedia("(prefers-reduced-motion: reduce)");
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), kar = (a, b, q) => a + (b - a) * q;
  const GOK = { sabah: [["#A9CFE0", "#FBE6CC"], ["#8FC6D6", "#2F86AC", "#0C4B77", "#072F4E"]], gunduz: [["#BFE0EE", "#F1F9FB"], ["#8ECBDD", "#348DB3", "#125A8A", "#083556"]], aksam: [["#46688C", "#F6B98C"], ["#7FA9BC", "#2B6F95", "#0D3F66", "#062843"]], gece: [["#061627", "#1B4261"], ["#1F5876", "#12405E", "#0A2944", "#051829"]] };
  const TEK = {
    samandira: { ad: "Şamandıralı", alt: "Derinliği bul, batınca kaldır", tur: "kefal", basla: "Geriye çek ve bırak: atış" },
    spin: { ad: "Spin", alt: "Sar, duraksa, sabit sararak getir", tur: "levrek", basla: "Geriye çek ve bırak: atış" },
    dip: { ad: "Yemli dip", alt: "Kurşunu seç, oluğu bul, ucu izle", tur: "mirmir", basla: "Kurşunu seç, sonra geriye çek ve bırak" },
    jig: { ad: "Zoka", alt: "Dibe indir, kaldır ve düşür", tur: "mercan", basla: "Zokayı bırak, dibe insin" },
  };
  const IPUCU = { derin: "Vuruş yok. Balık daha derinde olabilir, ipi uzat.", yuzey: "Vuruş yok. Balık daha yukarıda olabilir, ipi kısalt.", duraksa: "Hep aynı hızda sarıyorsun. Bir an dur.", sar: "Çok bekledin, yem dibe iniyor. Sar.", batir: "Yem yüzeye yakın. Dur, biraz batsın.", kaldir: "Yem dibe yakın. Sararak yükselt.", agir: "Kurşun hafif kaldı, takım sürükleniyor. Topla, ağırını seç.", oluk: "Balık çukurda gezer. Topla, kıyı ile set arasındaki çukura at.", oynat: "Zoka dipte duruyor. Kaldır ve bırak, düşsün." };
  const NEDEN = {
    erken: ["Erken davrandın", "Tıklamalar yoklamaydı, yem henüz ağzında değildi. Hareket netleşene kadar bekle."],
    gec: ["Geç kaldın", "Balık yemi aldı ve bıraktı. Hareket netleşince beklemeden davran."],
    sert: ["Sert kaldırdın", "Spinde örgü ip esnemez, sert kaldırış yemi ağzından çeker. Kamışı dik tut, sabit sar."],
    koptu: ["Misina koptu", "Balık kaçarken sardın. Kaçarken bırak, yorulunca sar."],
    bosluk: ["İğne düştü", "Misinada boşluk kaldı. Balık kaçmıyorken sarmayı bırakma."],
  };
  const DAL = { samandira: "Battı! Kaldır!", dip: "Uç eğildi! Kaldır!", spin: "Vuruş! Sabit sar!", jig: "İp boşaldı! Kaldır!" };

  /* ---------- çizim ---------- */
  const RND = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function saatIsigi(h, dog, bat) { return h < dog - .7 || h > bat + .7 ? "gece" : h < dog + 1.5 ? "sabah" : h > bat - 1.5 ? "aksam" : "gunduz"; }
  // v: {en, boy, isik, dalga, ruzgar, altGizli, tur, dolu}
  function ciz(c, m, v, T) {
    const s = m.s, W = 360, H = v.boy, u = Math.round(H * v.ufuk), dipP = H * v.taban, ky = (dipP - u) / 285, tek = s.tek, K = GOK[v.isik], jig = tek === "jig", dy = (d) => (d < 0 ? u + d : u + d * ky);
    const am = durgun.matches ? 1 : kis(v.dalga * 8, 1.2, 15), dal = (x, k) => u + (Math.sin(x * .03 - T * 1.5) + Math.sin(x * .071 + T * 1.1) * .45) * am * (k || 1);
    const hx = 170 + 400 * kis(v.cek || 0, .12, 1), nisan = v.cek > 0 && s.evre === "at" && !jig, hc = jig ? 16 : nisan ? Math.max(0, hx - 290) : kis(s.yem.x - 215, 0, 400); v.kam = v.kam == null ? hc : v.kam + (hc - v.kam) * .09; const kx = v.kam;
    let g = c.createLinearGradient(0, 0, 0, u + 8); g.addColorStop(0, K[0][0]); g.addColorStop(1, K[0][1]); c.fillStyle = g; c.fillRect(0, 0, W, u + 20);
    if (v.isik === "gece") { for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.25 + RND(i) * .6})`; c.beginPath(); c.arc(RND(i + 50) * W, RND(i + 90) * u * .85, .5 + RND(i) * .8, 0, TAU); c.fill(); } }
    c.fillStyle = v.isik === "gece" ? "#F4EFD8" : v.isik === "gunduz" ? "rgba(255,255,255,.9)" : "rgba(255,226,170,.95)"; c.beginPath(); c.arc(300, v.isik === "gunduz" || v.isik === "gece" ? u * .42 : u - 14, 15, 0, TAU); c.fill();
    c.fillStyle = v.isik === "gece" ? "#0E2B42" : "rgba(90,140,165,.42)"; c.beginPath(); c.moveTo(0, u + 14); for (let x = 0; x <= W; x += 8) { const X = x + kx * .12; c.lineTo(x, u - 6 - 15 * Math.abs(Math.sin(X * .013 + 1)) - 6 * Math.sin(X * .041)); } c.lineTo(W, u + 14); c.fill();
    // su
    g = c.createLinearGradient(0, u - 6, 0, dipP); K[1].forEach((r, i) => g.addColorStop(i / 3, r)); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, dal(x + kx)); c.lineTo(W, H); c.fill();
    if (v.isik !== "gece") for (let i = 0; i < 5; i++) { const x = ((i * 96 - kx * .35 + 600) % 480) - 60 + Math.sin(T * .25 + i) * 12; g = c.createLinearGradient(0, u, 0, dipP); g.addColorStop(0, "rgba(255,255,255,.13)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, u + 6); c.lineTo(x + 26, u + 6); c.lineTo(x + 2, dipP); c.lineTo(x - 52, dipP); c.fill(); }
    c.fillStyle = "#fff"; for (let i = 0; i < 18; i++) { c.globalAlpha = .12 + .16 * RND(i); c.beginPath(); c.arc((((RND(i + 7) * 420 - kx * .8 - T * 4) % 420) + 420) % 420 - 30, u + 20 + RND(i + 30) * (dipP - u - 30) + Math.sin(T * .7 + i) * 5, .7 + RND(i + 3), 0, TAU); c.fill(); } c.globalAlpha = 1;
    c.save(); c.translate(-kx, 0);
    // dip
    g = c.createLinearGradient(0, dipP - 150, 0, H); if (v.isik === "gece") { g.addColorStop(0, "#5F6A66"); g.addColorStop(1, "#333D42"); } else { g.addColorStop(0, "#E3D3AC"); g.addColorStop(1, "#A8936A"); } c.fillStyle = g; c.beginPath(); c.moveTo(kx - 10, H + 5); for (let x = Math.floor(kx / 6) * 6 - 6; x <= kx + W + 8; x += 6) c.lineTo(x, dy(s.dip(x)) + 2); c.lineTo(kx + W + 10, H + 5); c.fill();
    for (let i = Math.floor(kx / 9) - 1; i < (kx + W) / 9 + 1; i++) { c.fillStyle = i % 2 ? "rgba(70,55,30,.18)" : "rgba(255,255,255,.22)"; c.beginPath(); c.arc(i * 9 + RND(i) * 9, dy(s.dip(i * 9)) + 8 + RND(i + 9) * 60, .7 + RND(i + 4), 0, TAU); c.fill(); }
    const kayalar = tek === "spin" ? [[230, 60, 34], [430, 80, 46], [560, 60, 34]] : jig ? [[70, 90, 60], [300, 110, 74]] : [[520, 90, 52]]; kayalar.forEach(([x, w, h], i) => { if (x > kx - 80 && x < kx + W + 80) P.kaya(c, x, dy(s.dip(x)) + 12, w, h, i % 2); });
    (jig ? [[130, 8, 26]] : [[190, 10, 30], [398, 12, 34], [500, 9, 28], [640, 12, 34]]).forEach(([x, n, h]) => { if (tek !== "dip" || x > 480) if (x > kx - 40 && x < kx + W + 40) P.ot(c, x, dy(s.dip(x)) + 4, n, h, T, v.isik === "gece" ? "#235B4A" : ""); });
    const Y = s.yem, B = s.balik, yy = Y.d <= 3 ? Math.min(dal(Y.x) + Y.d, dy(Y.d) + am) : dy(Y.d), cekis = s.evre === "mucadele", sonuc = s.evre === "son", en = v.balikEn || 92;
    // arka plandaki aynı tür ve ilgili balık
    if (!v.altGizli) {
      if (!cekis && !sonuc) { C.yuz(c, v.tur, B.x + 74 + Math.sin(T * .4) * 16, kis(dy(B.d) + 20, u + 26, dy(s.dip(B.x + 74)) - 14), en * .62, T + 3, { alfa: .55, yon: -1 }); C.yuz(c, v.tur, B.x + 124 + Math.sin(T * .33 + 2) * 18, kis(dy(B.d) - 24, u + 26, dy(s.dip(B.x + 124)) - 14), en * .5, T + 5, { alfa: .4, yon: -1 }); }
      if (!sonuc || !s.sonuc.tuttu) { const kacti = sonuc ? s.t * 130 : 0, agz = s.evre === "vurus" || cekis; const bx = agz ? yy && Y.x : B.x + kacti; C.yuz(c, v.tur, bx + (agz && B.yon < 0 ? en * .39 : 0), agz ? yy + 2 : dy(B.d), en, T, { yon: sonuc ? 1 : cekis && s.kac ? -1 : B.yon, hiz: cekis ? (s.kac ? 17 : 10) : 5 + s.ilgi * 4, genlik: cekis ? (s.kac ? 2 : 1.3) : 1, aci: cekis ? .22 : 0 }); }
    }
    // kıyı, tekne ve balıkçı
    const eg = kis(s.uc + s.titre * .12 * Math.sin(T * 60), 0, 1.15); let uc, atA = s.evre === "at" ? kar(.9, 2.2, v.cek || 0) : s.evre === "ucus" ? .6 : cekis ? 1.15 : s.evre === "vurus" && s.dal ? .7 : .62;
    if (jig) { const by = dal(150, .7) - 8; atA = kar(.12, .95, s.evre === "av" ? v.kaldir || 0 : cekis ? .7 : .1); uc = P.tekne(c, 138, by, T, { aci: atA, egim: eg, boy: 66, ky: by }); }
    else { if (tek === "spin") { P.kaya(c, 58, dy(s.dip(80)) + 30, 190, dy(s.dip(80)) + 30 - (u - 26), 1); P.kaya(c, 20, H, 150, H - (u - 20)); } else { c.fillStyle = "#6E5335"; for (const x of [18, 72]) c.fillRect(x, u - 14, 9, H); c.fillStyle = "#8C6B45"; c.fillRect(-20, u - 22, 118, 10); c.fillStyle = "#A98558"; c.fillRect(-20, u - 25, 120, 5); } uc = P.kisi(c, 44, u - 25, atA, eg, { boy: 92 }); }
    // misina: rüzgâr havadaki kısmı şişirir
    const rz = kis(v.ruzgar, 0, 45) * .55, samX = Y.x, samY = dal(Y.x) + (s.evre === "vurus" ? (s.dal ? 26 + s.t * 10 : s.titre * 5) : 0), hedef = tek === "samandira" && s.evre !== "at" && s.evre !== "ucus" && !cekis && !sonuc ? { x: samX, y: samY - 6 } : { x: s.evre === "at" ? uc.x : Y.x, y: s.evre === "at" ? uc.y + 16 : yy };
    if (!sonuc) {
      const ger = cekis || (s.evre === "vurus" && s.dal) || s.evre === "at"; c.lineWidth = v.isik === "gece" ? 1.3 : 2.4; c.strokeStyle = v.isik === "gece" ? "rgba(6,38,63,.3)" : "rgba(6,38,63,.62)";
      const yol = () => { c.beginPath(); c.moveTo(uc.x, uc.y); if (jig) c.lineTo(hedef.x, hedef.y); else c.quadraticCurveTo((uc.x + hedef.x) / 2 + (ger ? 0 : rz), (uc.y + hedef.y) / 2 + (ger ? 0 : s.evre === "ucus" ? -18 : 16 - rz * .5), hedef.x, hedef.y); c.stroke(); };
      yol(); c.strokeStyle = cekis && s.ger > .8 ? "#FFB49A" : "rgba(255,255,255,.95)"; c.lineWidth = 1.1; yol();
      if (hedef.y !== yy && s.evre !== "at" && !v.altGizli) { c.beginPath(); c.moveTo(samX, samY + 12); c.lineTo(Y.x, yy); c.stroke(); }
      const alt = Y.d > 6 && v.altGizli;
      if (!alt) { if (tek === "spin") P.TK.maket(c, hedef.x, hedef.y, 0, s.evre === "av" && v.bas ? T : 0); else if (jig) P.TK.zoka(c, hedef.x, hedef.y, s.evre === "av" && !v.kaldir ? Math.sin(T * 9) * .35 : 0); else if (tek === "dip") { P.TK.kursun(c, hedef.x, hedef.y, 5 + s.kursun / 25); if (s.evre !== "at" && !cekis) { c.beginPath(); c.moveTo(hedef.x, hedef.y); c.lineTo(hedef.x + 24, hedef.y + 1); c.stroke(); P.TK.yem(c, hedef.x + 24, hedef.y - 5, "#D77B5A"); } } else if (s.evre !== "at") P.TK.yem(c, Y.x, yy - 4); }
      if (tek === "samandira" && !cekis) P.TK.samandira(c, s.evre === "at" ? uc.x : samX, s.evre === "at" ? uc.y + 14 : s.evre === "ucus" ? yy : samY, s.evre === "vurus" ? Math.sin(T * 30) * s.titre * .3 : Math.cos(samX * .03 - T * 1.5) * .05 * am * .3);
    }
    if (v.sic > 0) { P.sicra(c, v.sicX, dal(v.sicX), 1 - v.sic); } if (cekis && s.kalan < .3) P.sicra(c, Y.x, u, (T * 1.4) % 1); if (s.evre === "vurus" && s.dal && s.t < 3) P.vurus(c, hedef.x, hedef.y, kis((T - (v.dalT || T)) / .6, 0, 1));
    c.restore();
    // ön dalga çizgisi
    c.strokeStyle = v.isik === "gece" ? "#CDE6F0" : "#fff"; c.globalAlpha = .9; c.lineWidth = 1.8; c.beginPath(); for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, dal(x + kx)) : c.moveTo(x, dal(x + kx)); c.stroke(); c.globalAlpha = 1;
    if (v.altGizli) { g = c.createLinearGradient(0, u + 4, 0, u + 90); g.addColorStop(0, "rgba(5,33,61,.12)"); g.addColorStop(1, "rgba(5,33,61,.97)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, dal(x + kx) + 3); c.lineTo(W, H); c.fill(); }
    if (nisan) { // yemin düşeceği yer
      const X = hx - kx; c.fillStyle = v.isik === "gece" ? "#fff" : "#0B4672"; for (let i = 1; i < 12; i++) { const q = i / 12; c.globalAlpha = .35 + .6 * q; c.beginPath(); c.arc(kar(uc.x, hx, q) - kx, kar(uc.y, u, q * q), 1.6 + q * 1.2, 0, TAU); c.fill(); } c.globalAlpha = 1; c.strokeStyle = c.fillStyle; c.lineWidth = 2.6; c.beginPath(); c.ellipse(X, dal(hx), 17 + Math.sin(T * 7) * 2, 6, 0, 0, TAU); c.stroke(); c.fillStyle = "rgba(4,27,48,.8)"; c.fillRect(X - 34, u + 18, 68, 9); c.fillStyle = "#fff"; c.fillRect(X - 32, u + 20, 64 * v.cek, 5);
    }
    if (v.lup && s.evre !== "at" && s.evre !== "ucus" && !sonuc) lup(c, 56, v.lupY, eg, s, T, v);
  }
  // Kamış ucunun büyütülmüş görünümü
  function lup(c, x, y, eg, s, T, v) {
    const R = 43; c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = "rgba(4,27,48,.82)"; c.fill(); c.clip();
    const b = eg * 40 + s.titre * 5 * Math.sin(T * 55), X = x + 22 - eg * 6, Y2 = y - 20 + b; c.lineCap = "round"; const q = (n, r, w) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(x - 46, y + 26); c.quadraticCurveTo(x - 4, y - 20 + b * .12, X, Y2); c.stroke(); };
    q(0, "#7CC4F5", 5.5); q(0, "#E9F5FB", 2); c.strokeStyle = "#F0705C"; c.lineWidth = 4.6; c.beginPath(); c.moveTo(X - 9, Y2 - 4 + b * .06); c.lineTo(X, Y2); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, Y2); c.lineTo(X + 34, Y2 + 62); c.stroke(); c.restore();
    c.strokeStyle = s.dal && s.evre === "vurus" ? "#FFB49A" : "rgba(255,255,255,.85)"; c.lineWidth = s.dal && s.evre === "vurus" ? 4 : 2; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
    c.fillStyle = "#fff"; c.font = "600 11px Archivo,system-ui,sans-serif"; c.textAlign = "center"; c.fillText("Kamış ucu", x, y + R + 14);
  }
  // Boyut her karede ölçülmez: ekran değişince yenilenir
  function hazirla(cv, net) { if (!cv._w) { const olc = () => { cv._w = cv.clientWidth; cv._h = cv.clientHeight; }; olc(); new ResizeObserver(olc).observe(cv); } const r = Math.min(window.devicePixelRatio || 1, net || 2), gw = Math.round(cv._w * r), gh = Math.round(cv._h * r); if (cv.width !== gw || cv.height !== gh) { cv.width = gw; cv.height = gh; } const c = cv.getContext("2d"); c.setTransform(gw / 360, 0, 0, gw / 360, 0, 0); c.lineJoin = "round"; return c; }

  /* ---------- giriş kartındaki kendi oynayan örnek ---------- */
  function ornek(cv, tur) {
    const tek = ["samandira", "spin", "jig"][Math.floor(Date.now() / 864e5) % 3]; let m = M.yeni({ tek, dalga: .5, ruzgar: 8 }), b = M.bot(m), T = 0, son = 0, no = 0, gor = false; const v = { ufuk: .3, taban: .96, isik: "gunduz", dalga: .5, ruzgar: 8, tur: tur || TEK[tek].tur, balikEn: 84 }; C.yukle(v.tur);
    const kare = (z) => { no = 0; if (!cv.isConnected) return; const p = document.querySelector("dialog[open]"); if (!gor || p) return; const dt = son ? Math.min(.05, (z - son) / 1000) : 0; son = z; T += dt; const g = b(dt); v.bas = g.bas; v.kaldir = (v.kaldir || 0) + (g.kaldir - (v.kaldir || 0)) * .2; m.adim(dt, g); m.s.olay.forEach((o) => { if (o === "dal") v.dalT = T; if (o === "sicra") { v.sic = 1; v.sicX = m.s.yem.x; } }); m.s.olay.length = 0; v.sic = Math.max(0, (v.sic || 0) - dt * 1.4); if (m.s.evre === "son" && m.s.t > 1.6) { m = M.yeni({ tek, dalga: .5, ruzgar: 8 }); b = M.bot(m); } const cx = hazirla(cv, 1.75); if (cv._w) { v.boy = 360 * cv._h / cv._w; ciz(cx, m, v, T); }; if (!durgun.matches) no = requestAnimationFrame(kare); };
    const bas = () => { if (!no) { son = 0; no = requestAnimationFrame(kare); } }; new IntersectionObserver((E) => { gor = E[E.length - 1].isIntersecting; if (gor) bas(); }).observe(cv); document.addEventListener("close", bas, true); const y = C.yukle(v.tur); if (y) y.soz.then(bas);
    if (durgun.matches) { m.at(.5); for (let i = 0; i < 90; i++) m.adim(1 / 30, { derinlik: .4 }); }
  }

  /* ---------- ekran ---------- */
  let o = null, esc = null, D = null, m = null, v = null, sec = { tek: "samandira", tur: "", titre: true, alt: true, kursun: 60 }, girdi = {}, no = 0, son = 0, T = 0, mesaj = "", mesT = 0, cekB = null, basB = 0, evre0 = "at", net = 2, ort = .017; // net: yavaş telefonda çözünürlük kendiliğinden düşer
  const q = (x) => D.querySelector(x), ik = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const titret = (p) => { if (sec.titre && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* desteklenmiyor */ } };
  const boyMin = (sp) => { const x = /^(\d+) cm/.exec(sp.boy || ""); return x ? +x[1] : null; };
  // Teknik için türler: önce bugün sezonda ve bölgede olanlar, puana göre
  function turler(tek) {
    const U = window.BR_TEKNIK.TUR, uy = (id) => U[id] && (U[id][0].includes(tek) || U[id][1].includes(tek)) && C.var(id), bugun = o.sirali().map((x) => x.sp).filter((sp) => uy(sp.id));
    return bugun.length ? { bugun: true, L: bugun.slice(0, 8) } : { bugun: false, L: Object.keys(U).filter(uy).map(o.tur).filter((sp) => sp && sp.su.includes("deniz") && o.durum(sp) !== "no").slice(0, 6) };
  }
  function oneri() { let en = null; for (const t of M.TEK) { const X = turler(t); if (!X.bugun) continue; const s = o.sirali().findIndex((x) => x.sp.id === X.L[0].id); if (!en || s < en.s) en = { t, s, sp: X.L[0] }; } return en; }
  const nk = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  function hava() { const w = o.hava() || null, deniz = o.deniz(); return { w, dalga: w && w.wave != null && deniz ? w.wave : .3, ruzgar: w ? w.wind : 8 }; }
  function havaYazi(h) { return h.w ? `${o.yerZaman()}: ${h.w.wave != null && o.deniz() ? "dalga " + nk(h.w.wave) + " m, " : ""}rüzgâr en çok ${Math.round(h.w.wind)} km/sa` : "Hava tahmini yok, sakin denizde açılıyor"; }
  function ac(tek, tur) {
    if (!D) { D = document.createElement("dialog"); D.id = "prdlg"; D.setAttribute("aria-label", "Olta sende: av tekniği provası"); document.body.appendChild(D); D.addEventListener("close", kapat); }
    const on = oneri(); sec.tek = M.TEK.includes(tek) ? tek : on ? on.t : "samandira"; sec.tur = tur || ""; document.querySelectorAll("dialog[open]").forEach((x) => x.close());
    D.innerHTML = `<canvas id="prc" aria-hidden="true"></canvas><div class="prust"><button type="button" class="pry" data-p="kapat" aria-label="Kapat">${ik('<path d="M6 6l12 12M18 6L6 18"/>')}</button><b id="prb"></b><button type="button" class="pry" data-p="alt" aria-label="Su altını göster">${ik('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>')}</button><button type="button" class="pry" data-p="titre" aria-label="Titreşim">${ik('<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 8.500v7M19.5 8.500v7M1.8 10.500v3M22.2 10.500v3"/>')}</button></div>
<div class="prg" id="prg" hidden><span>Misina</span><i><b></b></i><em></em></div><div class="prm" id="prm" role="status"></div><div class="prd" id="prd" role="slider" tabindex="0" aria-label="Yem derinliği" aria-valuemin="0" aria-valuemax="100" hidden><span>Yüzey</span><i><b></b></i><span>Dip</span></div>
<div class="pra" id="pra"></div><div class="prs" id="prs"></div>`;
    D.onclick = tikla; const cv = q("#prc"); cv.onpointerdown = pBas; cv.onpointermove = pHar; cv.onpointerup = cv.onpointercancel = pBirak; const R = q("#prd"); R.onpointerdown = R.onpointermove = ray; R.onkeydown = (e) => { const k = { ArrowDown: .05, ArrowUp: -.05 }[e.key]; if (k) { e.preventDefault(); der(girdi.derinlik + k); } };
    D.showModal(); kurulum(); son = 0; if (!no) no = requestAnimationFrame(kare);
  }
  function kapat() { if (D.open) return; cancelAnimationFrame(no); no = 0; titret(0); D.innerHTML = ""; }
  function yeniOyun() {
    const h = hava(), sp = o.tur(sec.tur), n = new Date(Date.now() + 108e5), gs = o.gunes(), saat = n.getUTCHours() + n.getUTCMinutes() / 60; m = M.yeni({ tek: sec.tek, dalga: h.dalga, ruzgar: h.ruzgar, boyMin: boyMin(sp), kursun: sec.kursun }); C.yukle(sp.id);
    v = { ufuk: .27, taban: .77, isik: saatIsigi(saat, gs[0], gs[1]), dalga: h.dalga, ruzgar: h.ruzgar, tur: sp.id, lup: true, altGizli: !sec.alt, cek: 0, kaldir: 0, balikEn: 92 }; girdi = { bas: false, derinlik: .3, kaldir: 0 }; mesaj = ""; cekB = null; evre0 = "at"; basB = 0;
  }
  const tarih = () => { q("[data-p=alt]").setAttribute("aria-pressed", sec.alt); q("[data-p=titre]").setAttribute("aria-pressed", sec.titre); };
  function kurulum() {
    const X = turler(sec.tek), h = hava(), on = oneri(); if (!X.L.some((s) => s.id === sec.tur)) sec.tur = X.L.length ? X.L[0].id : TEK[sec.tek].tur;
    if (sec.oto !== sec.tek && sec.tek === "dip") { sec.kursun = M.KURSUN.find((k) => k >= M.gerekli(h)) || 100; sec.oto = "dip"; }
    yeniOyun(); tarih(); D.classList.add("kur"); q("#prb").textContent = ""; q("#pra").innerHTML = ""; q("#prg").hidden = q("#prd").hidden = true; q("#prm").textContent = "";
    const uy = h.w && (h.w.wind >= 29 || (o.deniz() && h.w.wave >= 1.25));
    q("#prs").innerHTML = `<h2>Tekniği seç, oltayı sen kullan</h2><p class="prh">${esc(havaYazi(h))}.${on ? ` Sezondaki en yüksek puanlı uygun tür: ${esc(on.sp.ad)}, ${esc(TEK[on.t].ad.toLocaleLowerCase("tr"))}.` : ""}</p>${uy ? '<p class="warn">Bugün deniz sert. Bu yalnız prova, gerçekte çıkma.</p>' : ""}
<div class="prt">${M.TEK.map((t) => `<button type="button" data-tek="${t}" aria-pressed="${t === sec.tek}"><b>${TEK[t].ad}</b><small>${TEK[t].alt}</small></button>`).join("")}</div>
<div class="prl">${X.bugun ? "Bugün sezondaki türler" : "Bu teknikle avlanan türler"}</div><div class="turs">${X.L.map((s) => `<button type="button" data-ptur="${s.id}" aria-pressed="${s.id === sec.tur}"><img src="${o.resim(s.id)}" alt="">${esc(s.ad)}</button>`).join("")}</div>
<button type="button" class="btn prbas" data-p="basla">Başla</button><p class="not">Balığın yeri, gücü ve boylar temsilîdir. Telefon titreşimle vuruşu hissettirir.</p>`;
  }
  function basla() { q("#prs").innerHTML = ""; D.classList.remove("kur"); q("#prb").textContent = TEK[sec.tek].ad + " · " + o.tur(sec.tur).ad; yeniOyun(); dugmeler(); }
  function kursunSec() { return sec.tek === "dip" ? `<div class="prk" role="group" aria-label="Kurşun">${M.KURSUN.map((k) => `<button type="button" data-kur="${k}" aria-pressed="${k === sec.kursun}">${k} g</button>`).join("")}</div>` : ""; }
  let dugAn = "";
  function dugmeler() {
    const e = m.s.evre, an = e + sec.tek; if (an === dugAn && q("#pra").firstChild) return; dugAn = an; const A = q("#pra"), jig = sec.tek === "jig", spin = sec.tek === "spin"; girdi.bas = false;
    q("#prd").hidden = !(sec.tek === "samandira" && (e === "av" || e === "ucus")); q("#prg").hidden = e !== "mucadele";
    if (e === "at") { v.kaldir = girdi.kaldir = 0; A.innerHTML = `${kursunSec()}<button type="button" class="prx" data-b="${jig ? "indir" : "at"}">${jig ? "Zokayı bırak" : "Basılı tut, bırakınca at"}</button>`; soyle(TEK[sec.tek].basla); }
    else if (e === "ucus") A.innerHTML = "";
    else if (e === "av" || e === "vurus") { if (!(A.dataset.av === sec.tek && A.firstChild && !A.querySelector("[data-b=at],[data-b=indir]"))) { A.innerHTML = spin ? '<button type="button" class="prx" data-b="sar">Basılı tut: sar</button>' : `<button type="button" class="prx" data-b="tasma">${jig ? "Bas: kaldır, bırak: düşsün" : "Kaldır"}</button>${jig ? "" : '<button type="button" class="prz" data-b="sar">Topla</button>'}`; } A.dataset.av = sec.tek; if (e === "av") soyle({ samandira: "Sağdaki çubukla yemi derinleştir", spin: "Bir sar, bir dur", dip: "Bekle ve kamış ucunu izle", jig: "Dibe insin, sonra kaldırıp düşür" }[sec.tek]); }
    else if (e === "mucadele") { delete A.dataset.av; A.innerHTML = '<button type="button" class="prx" data-b="sar">Basılı tut: sar</button>'; soyle("Kaçarken bırak, yorulunca sar"); }
    A.querySelectorAll("[data-b]").forEach((b) => { b.onpointerdown = (z) => { try { b.setPointerCapture(z.pointerId); } catch (x) { /* yok */ } dug(b.dataset.b, true); }; b.onpointerup = b.onpointercancel = () => dug(b.dataset.b, false); b.oncontextmenu = (z) => z.preventDefault(); b.onkeydown = (z) => { if ((z.key === " " || z.key === "Enter") && !z.repeat) { z.preventDefault(); dug(b.dataset.b, true); } }; b.onkeyup = (z) => { if (z.key === " " || z.key === "Enter") dug(b.dataset.b, false); }; });
  }
  function dug(b, bas) {
    if (b === "sar") { girdi.bas = bas; q(`[data-b=sar]`) && q(`[data-b=sar]`).classList.toggle("bas", bas); }
    else if (b === "tasma") { if (sec.tek === "jig" && m.s.evre === "av") girdi.kaldir = bas ? 1 : 0; else if (bas) m.tasma(); else girdi.kaldir = 0; }
    else if (b === "indir") { if (bas) m.at(1); }
    else if (bas) basB = T + .001; else if (basB) { const g = Math.min(1, (T - basB) / 1.1); basB = 0; m.at(g); }
  }
  const soyle = (x, sn) => { if (mesaj === x) return; mesaj = x; mesT = sn ? T + sn : 0; const e = q("#prm"); e.textContent = x; e.classList.toggle("v", /!$/.test(x)); };
  const der = (x) => { girdi.derinlik = kis(x, 0, 1); const R = q("#prd"); R.style.setProperty("--d", girdi.derinlik); R.setAttribute("aria-valuenow", Math.round(girdi.derinlik * 100)); };
  function ray(e) { if (e.type === "pointerdown") q("#prd").setPointerCapture(e.pointerId); else if (!e.buttons) return; const r = q("#prd i").getBoundingClientRect(); der((e.clientY - r.top) / r.height); }
  function pBas(e) { if (D.classList.contains("kur") || !m) return; cekB = { x: e.clientX, y: e.clientY, t: performance.now() }; q("#prc").setPointerCapture(e.pointerId); if ((m.s.evre === "av" && sec.tek === "spin") || m.s.evre === "mucadele") dug("sar", true); }
  function pHar(e) { if (!cekB || !m) return; cekB.sx = e.clientX; cekB.sy = e.clientY; const dx = cekB.x - e.clientX, dy = e.clientY - cekB.y, k = D.clientWidth / 360; if (m.s.evre === "at" && sec.tek !== "jig") v.cek = kis(Math.hypot(Math.max(0, dx), Math.max(0, dy)) / (150 * k), 0, 1); else if (m.s.evre === "av" && sec.tek === "jig") girdi.kaldir = kis(-dy / (120 * k), 0, 1); else if (m.s.evre === "vurus" && -dy > 34 * k && sec.tek !== "spin") { cekB = null; m.tasma(); } }
  function pBirak() { if (!m) return; if (m.s.evre === "at" && v.cek > .1) m.at(v.cek); else if (m.s.evre === "at" && sec.tek === "jig" && cekB) m.at(1); v.cek = 0; girdi.kaldir = 0; if (cekB && (sec.tek === "spin" || m.s.evre === "mucadele")) dug("sar", false); cekB = null; }
  function olay(ad) {
    if (ad === "sicra") { v.sic = 1; v.sicX = m.s.yem.x; titret(15); } else if (ad === "tik") { titret(28); if (m.s.evre === "vurus" && !m.s.dal) soyle("Yokluyor, bekle…"); }
    else if (ad === "dal") { v.dalT = T; titret([0, 220, 40, 120]); soyle(DAL[sec.tek]); } else if (ad === "kanca") { titret(80); } else if (ad === "kacis") { titret([60, 50, 60, 50, 60]); soyle("Kaçıyor, sarma!"); } else if (ad === "takildi") { titret(120); soyle("Dibe takıldı. Bir an bekle, kurtuluyor.", 1.6); } else if (ad === "kiyida") soyle("Takım kıyıda. Yeniden at."); else if (ad === "bos") soyle("Vuruş yoktu, balık ürktü.", 2); else if (ad === "dibe") titret(20);
    else if (ad === "tuttu") { titret([0, 60, 60, 60, 60, 160]); } else if (ad === "kacti") titret(260);
  }
  function kare(z) {
    no = 0; if (!D.open) return; const ham = son ? (z - son) / 1000 : 0, dt = Math.min(.05, ham); if (ham && ham < .4) { ort += (ham - ort) * .06; if (ort > .026 && net > 1) { net = Math.max(1, net - .4); ort = .017; } } son = z; T += dt; const cv = q("#prc"), kur = D.classList.contains("kur");
    if (basB) v.cek = Math.min(1, (T - basB) / 1.1); v.bas = girdi.bas; v.kaldir += (girdi.kaldir - v.kaldir) * .3; const e0 = evre0; if (!kur) { m.adim(dt, girdi); m.s.olay.splice(0).forEach(olay); }
    evre0 = m.s.evre; if (m.s.evre !== e0 && !kur) { if (cekB && cekB.sy) { cekB.x = cekB.sx; cekB.y = cekB.sy; } if (m.s.evre !== "at") v.cek = 0; if (m.s.evre === "son") { q("#pra").innerHTML = ""; dugAn = ""; q("#prg").hidden = q("#prd").hidden = true; setTimeout(() => D.open && m.s.evre === "son" && sonuc(), m.s.sonuc.tuttu ? 500 : 1000); if (!m.s.sonuc.tuttu) soyle(NEDEN[m.s.sonuc.neden][0]); } else dugmeler(); }
    if (!kur && m.s.evre === "av" && (!mesT || T > mesT) && m.s.ipucu) soyle(IPUCU[m.s.ipucu]);
    if (m.s.evre === "mucadele") { const g = q("#prg"); g.style.setProperty("--g", m.s.ger); g.classList.toggle("cok", m.s.ger > .78); g.classList.toggle("az", m.s.ger < .16); g.querySelector("em").textContent = m.s.kac || m.s.ger > .78 ? "Bırak" : m.s.ger < .16 ? "Sar" : "İyi"; if (!m.s.kac && mesaj === "Kaçıyor, sarma!") soyle("Yoruldu, sar"); }
    v.sic = Math.max(0, (v.sic || 0) - dt * 1.4); v.altGizli = !sec.alt; v.lup = !kur; const cx = hazirla(cv, net); if (cv._w) { v.boy = 360 * cv._h / cv._w; v.ufuk = kur ? .2 : .27; v.taban = kur ? .42 : .77; v.lupY = v.boy * .27 + 78; ciz(cx, m, v, T); } no = requestAnimationFrame(kare);
  }
  // Çizimin çevresindeki boşluğu ölçer: burun sıfıra, kuyruk ucu yazan santime gelsin
  function olcekle(g) {
    const w = 240, h = Math.round(w * g.naturalHeight / g.naturalWidth) || 120, k = document.createElement("canvas"); k.width = w; k.height = h; const c = k.getContext("2d"); c.drawImage(g, 0, 0, w, h); const d = c.getImageData(0, 0, w, h).data; let a = w, b = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { if (x < a) a = x; if (x > b) b = x; } if (b <= a) return; const en = g.dataset.en * w / (b - a); g.style.width = en + "%"; g.style.marginLeft = -en * a / w + "%";
  }
  function sonuc() {
    const s = m.s.sonuc, sp = o.tur(sec.tur), b = boyMin(sp), S = q("#prs"), alt = `<div class="tkalt"><button type="button" class="btn g" data-p="kurulum">Tekniği değiştir</button><button type="button" class="btn" data-p="yine">Yeniden dene</button></div>`; q("#prm").textContent = ""; mesaj = "";
    const kayit = o.oku(), k = kayit[sec.tek] || { d: 0, t: 0 }; k.d++; if (s.tuttu) k.t++; if (s.tepki) k.h = k.h ? Math.min(k.h, s.tepki) : s.tepki; kayit[sec.tek] = k; o.yaz(kayit);
    const say = `<p class="prh">${TEK[sec.tek].ad}: ${k.d} denemede ${k.t} balık.${s.tepki ? ` Tepki süren ${String(s.tepki.toFixed(2)).replace(".", ",")} sn, en iyin ${String(k.h.toFixed(2)).replace(".", ",")} sn.` : ""}</p>`;
    if (!s.tuttu) { const n = NEDEN[s.neden]; S.innerHTML = `<h2>${n[0]}</h2><p>${n[1]}</p>${say}${alt}`; return; }
    if (!b || !s.boy) { S.innerHTML = `<h2>Tuttun: ${esc(sp.ad)}</h2><img class="prf" src="${o.resim(sp.id)}" alt=""><p>Asgari boy: ${esc(sp.boy)}. Günlük limit: ${esc(sp.lim)}.</p>${say}${alt}`; return; }
    const uz = Math.max(s.boy, b) * 1.18, yz = (x) => (x / uz) * 100, cent = []; for (let i = 0; i <= uz; i += uz > 70 ? 20 : uz > 34 ? 10 : 5) cent.push(i);
    S.innerHTML = `<h2>${esc(sp.ad)}, ${s.boy} cm</h2><p>Bu türün asgari boyu ${b} cm. Ne yaparsın?</p><div class="prc"><img src="${o.resim(sp.id)}" alt="" data-en="${yz(s.boy)}" style="width:${yz(s.boy)}%"><i style="left:${yz(b)}%"><span>${b} cm</span></i><div>${cent.map((x) => `<span style="left:${yz(x)}%">${x}</span>`).join("")}</div></div><div class="tkalt" id="prka"><button type="button" class="btn g" data-karar="birak">Bırakırım</button><button type="button" class="btn g" data-karar="al">Alırım</button></div><div id="prkn" role="status"></div>`;
    const g = S.querySelector(".prc img"); if (g.complete) olcekle(g); else g.onload = () => olcekle(g); S.dataset.alt = say + alt; S.querySelectorAll("[data-karar]").forEach((d) => { d.onclick = () => { const al = d.dataset.karar === "al", kucuk = s.boy < b; q("#prka").remove(); q("#prkn").innerHTML = `<p><b>${kucuk ? (al ? "Bunu alamazsın." : "Doğru, bırakman gerekir.") : al ? "Alabilirsin." : "Bırakmak her zaman serbest."}</b> ${kucuk ? `${s.boy} cm, asgari ${b} cm'nin altında. Islak elle, hemen ve canlı olarak suya bırak.` : `Boyu tutuyor. Günlük limit: ${esc(sp.lim)}.`}</p>${S.dataset.alt}`; }; });
  }
  function tikla(e) {
    const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
    if (x.p === "kapat") D.close(); else if (x.p === "alt") { sec.alt = !sec.alt; tarih(); if (!D.classList.contains("kur")) soyle(sec.alt ? "Su altı görünüyor" : "Su altı gizli: yüzeyi, kamış ucunu ve titreşimi izle", 3); } else if (x.p === "titre") { sec.titre = !sec.titre; tarih(); titret(60); } else if (x.p === "basla" || x.p === "yine") basla(); else if (x.p === "kurulum") kurulum();
    else if (x.tek) { sec.tek = x.tek; sec.tur = ""; kurulum(); } else if (x.ptur) { sec.tur = x.ptur; v.tur = x.ptur; C.yukle(x.ptur); D.querySelectorAll("[data-ptur]").forEach((k) => k.setAttribute("aria-pressed", k === b)); } else if (x.kur) { sec.kursun = +x.kur; m.s.kursun = sec.kursun; D.querySelectorAll("[data-kur]").forEach((k) => k.setAttribute("aria-pressed", k === b)); }
  }
  // Kart ve düğmeler
  const kartHtml = `<button type="button" class="rkap g prkart" data-prova=""><span class="cv"><canvas id="prk" aria-hidden="true"></canvas></span><span class="yz"><b>Olta sende</b><small>At, sar, vuruşu hisset. Bugünkü denizde kendin dene.</small></span><span class="oyd">${ik('<path d="M8 5.500v13l10.5-6.500z" fill="currentColor"/>')}</span></button>`;
  const dugme = (tek, tur) => (M.TEK.includes(tek) ? `<button type="button" class="btn prdug" data-prova="${tek}" data-ptr="${tur || ""}">Oltayı eline al</button>` : "");
  const turDugme = (sp) => { const U = window.BR_TEKNIK.TUR[sp.id], t = U && [...U[0], ...U[1]].find((k) => M.TEK.includes(k)); return t && sp.su.includes("deniz") && o.durum(sp) !== "no" ? dugme(t, sp.id).replace("Oltayı eline al", TEK[t].ad + ": oltayı eline al") : ""; };
  function kur(s) { o = s; esc = s.esc; document.addEventListener("click", (e) => { const b = e.target.closest("[data-prova]"); if (b) ac(b.dataset.prova, b.dataset.ptr); }); }
  window.BR_PROVA = { kur, ac, ornek, kartHtml, dugme, turDugme, _m: () => m, _g: () => girdi };
})();
