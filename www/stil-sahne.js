// Hareketli av sahneleri: takımın suda nasıl çalıştığını gösterir. Her şey tuvale kodla çizilir, internet gerekmez.
// Sahne koordinatı 360 x 230. Suyun katmanları logodaki derinlik halkalarını izler.
// Kural: ekranda olmayan sahne durur; azaltılmış hareket ayarında her adım tek kare çizilir.
(function () {
  "use strict";

  const G = 360, Y = 230, TAU = Math.PI * 2;
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), kar = (a, b, q) => a + (b - a) * q;
  const yum = (q) => { q = kis(q, 0, 1); return q * q * (3 - 2 * q); }, ara = (t, a, b) => kis((t - a) / (b - a), 0, 1);
  // Anahtar kareler: K = [[an, x, y], ...]; aradaki değerler yumuşak geçer
  function kf(t, K) {
    if (t <= K[0][0]) return K[0].slice(1);
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const q = yum((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[i].slice(1).map((v, j) => kar(K[i - 1][j + 1], v, q)); }
    return K[K.length - 1].slice(1);
  }
  const RND = (() => { const a = []; let t = 17; for (let i = 0; i < 400; i++) { t = (t * 16807) % 2147483647; a.push(t / 2147483647); } return (i) => a[((i % 400) + 400) % 400]; })();

  const IK = {
    gunduz: { gok: ["#CFE8F2", "#F3FAFB"], su: ["#9AD0E0", "#63B0CB", "#348DB3", "#17699A", "#0C4B77", "#083556"], kum: ["#EADFC6", "#CDB991"], cizgi: "#FFFFFF", isik: .16, tepe: "#B5D3DE" },
    sabah: { gok: ["#BFDDEA", "#FCE9D2"], su: ["#A9D3DB", "#6BB2C6", "#378DAF", "#176796", "#0C4A74", "#083454"], kum: ["#E9DBC0", "#C9B28A"], cizgi: "#FFFFFF", isik: .18, tepe: "#A9C6D2" },
    gece: { gok: ["#071A2E", "#1B4261"], su: ["#1F5876", "#164A69", "#103C59", "#0B2E49", "#08233A", "#061A2D"], kum: ["#6E7468", "#4B5452"], cizgi: "#CDE6F0", isik: .05, tepe: "#0E2B42" },
    gol: { gok: ["#D5EAEC", "#F6FBF7"], su: ["#A8D3CB", "#74B5AF", "#4A9695", "#2B777C", "#1A5B65", "#11454F"], kum: ["#B9A77E", "#8F7E5B"], cizgi: "#FFFFFF", isik: .13, tepe: "#9FBFA8" },
    golgece: { gok: ["#0A1C28", "#1C4350"], su: ["#22545A", "#19474F", "#133A44", "#0E2E38", "#0A242D", "#071B23"], kum: ["#5F6350", "#434938"], cizgi: "#CBE3E0", isik: .04, tepe: "#0F2C33" },
    derin: { gok: ["#040F1C", "#0F2C44"], su: ["#164562", "#0F3450", "#0A2740", "#071C31", "#051425", "#030D1A"], kum: ["#3A444C", "#28323A"], cizgi: "#BFDCEA", isik: .03, tepe: "#0A2134" },
  };

  /* ---------- sabit arka plan (bir kez çizilir) ---------- */
  function arka(c, s) {
    const K = IK[s.isik || "gunduz"], u = s.ufukArka || s.ufuk;
    let g = c.createLinearGradient(0, 0, 0, u + 6);
    g.addColorStop(0, K.gok[0]); g.addColorStop(1, K.gok[1]); c.fillStyle = g; c.fillRect(0, -20, G, u + 30);
    const gece = /gece|derin/.test(s.isik || "");
    if (gece) { for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(255,255,255,${.25 + RND(i) * .6})`; c.beginPath(); c.arc(RND(i + 40) * G, RND(i + 80) * u * .8, .4 + RND(i + 9) * .7, 0, TAU); c.fill(); }
      if (s.ay !== 0) { c.fillStyle = "#F4EFD8"; c.beginPath(); c.arc(306, 24, 10, 0, TAU); c.fill(); c.fillStyle = K.gok[0]; c.beginPath(); c.arc(301, 21, 9, 0, TAU); c.fill(); } }
    else { c.fillStyle = s.isik === "sabah" ? "rgba(255,214,150,.9)" : "rgba(255,255,255,.85)"; c.beginPath(); c.arc(300, s.isik === "sabah" ? u - 9 : 24, 12, 0, TAU); c.fill(); }
    if (!s.acik) { c.fillStyle = K.tepe; c.beginPath(); c.moveTo(150, u + 4); for (let x = 150; x <= G; x += 10) c.lineTo(x, u - 5 - 9 * Math.abs(Math.sin(x * .021 + 1)) - 5 * Math.sin(x * .05)); c.lineTo(G, u + 4); c.fill(); }
    // Suyun derinlik katmanları
    const n = K.su.length, h = Y - u;
    K.su.forEach((r, i) => { const y = u + h * Math.pow(i / n, .92); c.fillStyle = r; c.beginPath(); c.moveTo(0, i ? y + Math.sin(i * 2) * 3 : u); for (let x = 0; x <= G; x += 12) c.lineTo(x, i ? y + Math.sin(x * .018 + i * 1.9) * (3 + i) : u); c.lineTo(G, Y); c.lineTo(0, Y); c.fill(); });
  }
  function dipCiz(c, s) {
    const K = IK[s.isik || "gunduz"], d = s.dip; if (!d) return;
    let en = Y; for (let x = 0; x <= G; x += 8) en = Math.min(en, d(x));
    const g = c.createLinearGradient(0, Math.max(en, 60), 0, Y); g.addColorStop(0, K.kum[0]); g.addColorStop(1, K.kum[1]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, Y); for (let x = 0; x <= G; x += 3) c.lineTo(x, d(x)); c.lineTo(G, Y); c.fill();
    // Derine indikçe kum suyun rengini alır
    const g2 = c.createLinearGradient(0, s.ufuk + 10, 0, Y); g2.addColorStop(0, "rgba(14,70,110,0)"); g2.addColorStop(1, s.kumTon || "rgba(10,60,98,.42)");
    c.fillStyle = g2; c.beginPath(); c.moveTo(0, Y); for (let x = 0; x <= G; x += 3) c.lineTo(x, Math.max(d(x), s.ufuk)); c.lineTo(G, Y); c.fill();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x <= G; x += 3) x ? c.lineTo(x, d(x)) : c.moveTo(x, d(x)); c.stroke();
    for (let i = 0; i < 120; i++) { const x = RND(i) * G, y = d(x) + 4 + RND(i + 130) * (Y - d(x)); c.fillStyle = i % 3 ? "rgba(70,55,30,.16)" : "rgba(255,255,255,.22)"; c.beginPath(); c.arc(x, y, .5 + RND(i + 60) * .9, 0, TAU); c.fill(); }
  }
  function kaya(c, x, y, w, h, ton) {
    c.save(); c.translate(x, y);
    const P = []; for (let i = 0; i <= 9; i++) { const a = Math.PI - (Math.PI * i) / 9, r = .82 + .3 * RND(Math.round(x * 3 + i * 7)); P.push([Math.cos(a) * w * .5 * r, -Math.sin(a) * h * r]); }
    const g = c.createLinearGradient(0, -h, 0, 8); g.addColorStop(0, ton ? "#4C6272" : "#7C8F9B"); g.addColorStop(1, ton ? "#22343F" : "#3E5260");
    c.fillStyle = g; c.beginPath(); c.moveTo(-w * .5, 10); P.forEach((p) => c.lineTo(p[0], p[1])); c.lineTo(w * .5, 10); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.13)"; c.beginPath(); c.moveTo(P[2][0], P[2][1]); c.lineTo(P[4][0], P[4][1]); c.lineTo(P[5][0] * .6, P[5][1] * .55); c.lineTo(P[2][0] * .7, P[2][1] * .5); c.fill();
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.moveTo(P[6][0], P[6][1]); c.lineTo(P[9][0], P[9][1]); c.lineTo(P[7][0] * .4, 6); c.fill();
    c.restore();
  }

  /* ---------- hareketli parçalar ---------- */
  const dalgaY = (s, x, t) => s.ufuk + Math.sin(x * .045 - t * 1.7) * (s.dalga || 1.6) + Math.sin(x * .021 + t * 1.1) * (s.dalga || 1.6) * .7;
  function huzme(c, s, t) { // ışık huzmeleri
    const K = IK[s.isik || "gunduz"];
    const u = s.ufukArka || s.ufuk, hg = c.createLinearGradient(0, u, 0, Y - 26); hg.addColorStop(0, "rgba(255,255,255,.25)"); hg.addColorStop(.25, "#fff"); hg.addColorStop(1, "rgba(255,255,255,0)"); c.save(); c.globalAlpha = K.isik * 1.35; c.fillStyle = hg;
    for (let i = 0; i < 5; i++) { const x = 60 + i * 74 + Math.sin(t * .22 + i * 2) * 16, w = 13 + 7 * Math.sin(t * .5 + i); c.beginPath(); c.moveTo(x, u); c.lineTo(x + w, u); c.lineTo(x + w - 34, Y - 26); c.lineTo(x - 56, Y - 26); c.fill(); }
    c.restore();
  }
  function yuzey(c, s, t) {
    const K = IK[s.isik || "gunduz"], kiyi = s.dip ? (() => { let x = 0; while (x < G && s.dip(x) < s.ufuk) x += 4; return x; })() : 0; // kuru kumda su çizilmez
    // Su yüzü: gökyüzü rengi dalganın üstünde kalır
    c.fillStyle = K.gok[1]; c.beginPath(); c.moveTo(kiyi, s.ufuk - 5); for (let x = kiyi; x <= G; x += 6) c.lineTo(x, dalgaY(s, x, t)); c.lineTo(G, s.ufuk - 5); c.fill();
    c.strokeStyle = K.cizgi; c.globalAlpha = .85; c.lineWidth = 1.6; c.beginPath(); for (let x = kiyi; x <= G; x += 6) { const y = dalgaY(s, x, t); x > kiyi ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.globalAlpha = .28; c.lineWidth = 1; c.beginPath(); for (let x = kiyi; x <= G; x += 6) { const y = dalgaY(s, x + 40, t * .8) + 6; x > kiyi ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.globalAlpha = 1;
  }
  function parcacik(c, s, t) { // suda asılı küçük parçacıklar
    c.fillStyle = "#fff";
    for (let i = 0; i < 16; i++) { const x = (RND(i) * G + t * (2 + RND(i + 5) * 4)) % G, y = s.ufuk + 16 + ((RND(i + 30) * (Y - s.ufuk - 40) + Math.sin(t * .6 + i) * 5)); c.globalAlpha = .1 + .16 * RND(i + 70); c.beginPath(); c.arc(x, y, .6 + RND(i + 90) * .9, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  function ot(c, x, y, n, h, t, renk) {
    c.lineCap = "round";
    for (let i = 0; i < n; i++) { const X = x + (i - n / 2) * 4.2, H2 = h * (.65 + .5 * RND(Math.round(x) + i)), e = Math.sin(t * 1.1 + x * .06 + i * .5) * 7; c.strokeStyle = i % 2 ? (renk || "#2F7A55") : "#4C9A6A"; c.lineWidth = 2.3; c.beginPath(); c.moveTo(X, y + 3); c.quadraticCurveTo(X - e * .2, y - H2 * .55, X + e, y - H2); c.stroke(); }
  }
  function sicra(c, x, y, q) { // suya çarpma: halka ve damlalar
    if (q <= 0 || q >= 1) return;
    c.save(); c.globalAlpha = 1 - q; c.strokeStyle = "#fff"; c.lineWidth = 1.6;
    for (const m of [1, .55]) { c.beginPath(); c.ellipse(x, y, 4 + 26 * q * m, 1 + 5 * q * m, 0, 0, TAU); c.stroke(); }
    c.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { const a = -Math.PI * (.2 + .1 * i), v = 17 + 9 * RND(i + 3); c.beginPath(); c.arc(x + Math.cos(a) * v * q, y + Math.sin(a) * v * q * 1.5 + 34 * q * q, 1.5 * (1 - q * .5), 0, TAU); c.fill(); }
    c.restore();
  }
  function vurus(c, x, y, q) { // balığın yemi aldığı an
    if (q <= 0 || q >= 1) return;
    c.save(); c.translate(x, y); c.globalAlpha = 1 - q * q; c.strokeStyle = "#FFD7A0"; c.lineWidth = 2.4; c.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, r = 9 + 11 * Math.sqrt(q); c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + 6 * (1 - q)), Math.sin(a) * (r + 6 * (1 - q))); c.stroke(); }
    c.restore();
  }
  function kabarcik(c, x, y, t, n) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1; for (let i = 0; i < (n || 4); i++) { const q = (t * .5 + i / (n || 4)) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x + Math.sin(t * 3 + i * 2) * 3, y - q * 34, 1.3 + q * 1.8, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  // Misina: iki uç arasında sarkan ip; su altında kalan kısmı daha soluk
  function misina(c, a, b, sark, o) {
    o = o || {}; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + (sark || 0);
    c.strokeStyle = o.renk || "rgba(255,255,255,.92)"; c.lineWidth = o.w || 1.1; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(mx, my, b.x, b.y);
    if (!o.renk) { c.save(); c.strokeStyle = "rgba(6,38,63,.32)"; c.lineWidth = 2.1; c.stroke(); c.restore(); }
    c.stroke();
  }
  let KY = 0; // teknedeyken yerel koordinatın çerçevedeki yüksekliği
  // Kamışın ucu çerçevenin üstünden taşmasın diye açı gerektiğinde yatırılır
  function kamis(c, x, y, aci, egim, boy) {
    const L = (boy || 88) * .84, sn = Math.min(Math.sin(aci), (y + KY + 9) / L), dx = Math.sign(Math.cos(aci)) * Math.sqrt(1 - sn * sn), dy = -sn, uc = { x: x + dx * L + egim * 12, y: y + dy * L + egim * 30 };
    c.lineCap = "round"; c.strokeStyle = "#12283A"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - dx * 13, y - dy * 13); c.lineTo(x + dx * 8, y + dy * 8); c.stroke();
    c.strokeStyle = "#1F4B6B"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * L * .66, y + dy * L * .66, uc.x, uc.y); c.stroke();
    c.strokeStyle = "#D8402B"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(kar(x + dx * L * .66, uc.x, .84), kar(y + dy * L * .66, uc.y, .84)); c.lineTo(uc.x, uc.y); c.stroke();
    c.fillStyle = "#6E8796"; c.beginPath(); c.arc(x + dx * 3 + dy * -4, y + dy * 3 + 5, 3.6, 0, TAU); c.fill(); c.fillStyle = "#12283A"; c.beginPath(); c.arc(x + dx * 3 + dy * -4, y + dy * 3 + 5, 1.4, 0, TAU); c.fill();
    return uc;
  }
  // Balıkçı: ayak noktası x,y. Kamışın ucunu döndürür.
  function kisi(c, x, y, aci, egim, o) {
    o = o || {}; const el = { x: x + 15, y: y - 27 - Math.sin(aci) * 3 }, ot2 = o.otur;
    c.lineCap = "round"; c.lineJoin = "round";
    if (!ot2) { c.strokeStyle = "#26425A"; c.lineWidth = 6.4; c.beginPath(); c.moveTo(x - 1, y - 21); c.lineTo(x - 5, y - 3); c.moveTo(x + 1, y - 21); c.lineTo(x + 5, y - 3); c.stroke(); c.strokeStyle = "#0E1F2C"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 5, y - 2.5); c.lineTo(x - 2, y - 2.5); c.moveTo(x + 5, y - 2.5); c.lineTo(x + 9, y - 2.5); c.stroke(); }
    else { c.strokeStyle = "#26425A"; c.lineWidth = 6.4; c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x + 10, y - 17); c.lineTo(x + 11, y - 6); c.stroke(); }
    c.strokeStyle = "#D8402B"; c.lineWidth = 13; c.beginPath(); c.moveTo(x, y - 25); c.lineTo(x + 1, y - 36); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 6, y - 30); c.lineTo(x + 7, y - 30); c.stroke();
    c.fillStyle = "#E8B995"; c.beginPath(); c.arc(x + 3, y - 47, 5.8, 0, TAU); c.fill();
    c.fillStyle = "#0B4672"; c.beginPath(); c.arc(x + 2.6, y - 48.4, 6.3, Math.PI, 0); c.fill(); c.fillRect(x + 5, y - 49.6, 9, 2.4);
    const uc = o.kamissiz ? null : kamis(c, el.x, el.y, aci, egim, o.boy);
    c.strokeStyle = "#B53422"; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x + 2, y - 36); c.quadraticCurveTo(x + 4, y - 28, el.x - 1, el.y); c.stroke(); c.fillStyle = "#E8B995"; c.beginPath(); c.arc(el.x, el.y, 2.6, 0, TAU); c.fill();
    return uc;
  }
  function tekne(c, x, y, t, o) {
    o = o || {}; const a = Math.sin(t * 1.3) * .025, yy = y + Math.sin(t * 1.5) * 1.6; let uc = null;
    c.save(); c.translate(x, yy); c.rotate(a);
    KY = o.ky || y; if (o.kisi !== false) uc = kisi(c, o.kx == null ? 6 : o.kx, -2, o.aci == null ? .6 : o.aci, o.egim || 0, { otur: true, boy: o.boy || 62 }); KY = 0;
    c.fillStyle = "#F7FAFB"; c.beginPath(); c.moveTo(-46, -13); c.quadraticCurveTo(-42, 9, -30, 11); c.lineTo(30, 11); c.quadraticCurveTo(44, 7, 54, -17); c.quadraticCurveTo(6, -6, -46, -13); c.fill();
    c.fillStyle = "#14629A"; c.beginPath(); c.moveTo(-45, -9); c.quadraticCurveTo(6, -1, 52, -13); c.lineTo(50, -8); c.quadraticCurveTo(6, 4, -43.5, -4); c.fill();
    c.fillStyle = "#D8402B"; c.beginPath(); c.moveTo(-36, 6); c.quadraticCurveTo(-34, 11, -30, 11); c.lineTo(30, 11); c.quadraticCurveTo(37, 9, 41, 6); c.fill();
    c.strokeStyle = "#9A7B4F"; c.lineWidth = 2; c.beginPath(); c.moveTo(-46, -13); c.quadraticCurveTo(6, -6, 54, -17); c.stroke();
    c.restore();
    if (uc) { const ca = Math.cos(a), sa = Math.sin(a); uc = { x: x + uc.x * ca - uc.y * sa, y: yy + uc.x * sa + uc.y * ca }; }
    return uc;
  }
  function kopuk(c, x, y, t) { c.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 12; i++) { const q = (t * 1.2 + i / 12) % 1; c.globalAlpha = .8 * (1 - q); c.beginPath(); c.arc(x - q * 78, y + Math.sin(i * 5) * 2, 3.4 * (1 - q) + 1, 0, TAU); c.fill(); } c.globalAlpha = 1; }

  const TK = { // takım parçaları; ucu misinaya bağlanır (x,y)
    igne(c, x, y, r) { c.strokeStyle = "#DCE6EA"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + (r || 7)); c.arc(x - 3.2, y + (r || 7), 3.2, 0, Math.PI); c.stroke(); },
    yem(c, x, y, renk) { TK.igne(c, x, y); c.strokeStyle = renk || "#E79A6B"; c.lineWidth = 3.8; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 5, y + 9, x - 2, y + 12); c.stroke(); },
    kursun(c, x, y, r) { c.fillStyle = "#5A6B76"; c.beginPath(); c.moveTo(x, y - (r || 6)); c.quadraticCurveTo(x + (r || 6), y + 1, x + 3.5, y + (r || 6) * .8); c.lineTo(x - 3.5, y + (r || 6) * .8); c.quadraticCurveTo(x - (r || 6), y + 1, x, y - (r || 6)); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - 1.6, y + 1, 1.4, 0, TAU); c.fill(); },
    samandira(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a || 0); c.strokeStyle = "#12283A"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 13); c.stroke(); c.strokeStyle = "#D8402B"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, -9); c.stroke(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(0, 0, 5, 8.5, 0, 0, TAU); c.fill(); c.fillStyle = "#D8402B"; c.beginPath(); c.ellipse(0, 0, 5, 8.5, 0, Math.PI, 0); c.fill(); c.restore(); },
    maket(c, x, y, a, t) { c.save(); c.translate(x, y); c.rotate((a || 0) + Math.sin(t * 13) * .12); c.fillStyle = "#1F7FB5"; c.beginPath(); c.ellipse(9, 0, 11, 3.9, 0, 0, TAU); c.fill(); c.fillStyle = "#EFF6F8"; c.beginPath(); c.ellipse(9, 1.4, 9.8, 2.3, 0, 0, TAU); c.fill(); c.fillStyle = "#D8402B"; c.beginPath(); c.arc(1.6, .6, 2.4, 0, TAU); c.fill(); c.fillStyle = "#06263F"; c.beginPath(); c.arc(2.8, -1, 1.1, 0, TAU); c.fill(); c.strokeStyle = "#DCE6EA"; c.lineWidth = 1.2; for (const u of [6, 18]) { c.beginPath(); c.moveTo(u, 3); c.lineTo(u, 6); c.arc(u - 2, 6, 2, 0, Math.PI); c.moveTo(u, 6); c.arc(u + 2, 6, 2, Math.PI, 0, true); c.stroke(); } c.restore(); },
    silikon(c, x, y, a, t) { c.save(); c.translate(x, y); c.rotate(a || 0); c.fillStyle = "#D8402B"; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.strokeStyle = "#F0C35A"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(10, Math.sin(t * 9) * 2, 17, Math.sin(t * 9 - 1) * 5); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-1, -1, 1, 0, TAU); c.fill(); c.strokeStyle = "#DCE6EA"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(7, -1); c.lineTo(9, -7); c.stroke(); c.restore(); },
    zoka(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a || 0); const g = c.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, "#F6FBFC"); g.addColorStop(.5, "#9BB6C4"); g.addColorStop(1, "#3E86B5"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6.500, 8, 3, 21); c.lineTo(0, 25); c.lineTo(-3, 21); c.quadraticCurveTo(-5, 8, 0, 0); c.fill(); c.fillStyle = "#06263F"; c.beginPath(); c.arc(0, 5, 1.2, 0, TAU); c.fill(); c.strokeStyle = "#DCE6EA"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(5, 7); c.arc(2.6, 8, 2.6, 0, Math.PI); c.stroke(); c.restore(); },
    egi(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a || 0); c.fillStyle = "#F08A4B"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -7, 24, 0); c.quadraticCurveTo(10, 6, 0, 0); c.fill(); c.strokeStyle = "#B2431E"; c.lineWidth = 1; for (const u of [8, 12, 16]) { c.beginPath(); c.moveTo(u, -4); c.lineTo(u - 1, 3); c.stroke(); } c.fillStyle = "#5A6B76"; c.beginPath(); c.arc(5, 3.4, 2.6, 0, TAU); c.fill(); c.fillStyle = "#06263F"; c.beginPath(); c.arc(3.6, -1, 1.2, 0, TAU); c.fill(); c.strokeStyle = "#E9F1F4"; c.lineWidth = 1; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(24, 0); c.lineTo(29, i * 2.2); c.stroke(); } c.restore(); },
    tuy(c, x, y, t, i) { TK.igne(c, x, y, 4); c.strokeStyle = ["#F4F8F8", "#F5C04E", "#E86A57"][i % 3]; c.lineWidth = 1.6; c.lineCap = "round"; const e = Math.sin(t * 6 + i) * 2.4; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 2, y + 4, x + k * 3 + e, y + 9); c.stroke(); } },
    sepet(c, x, y, q) { c.save(); c.translate(x, y); c.fillStyle = "#C79A5A"; c.fillRect(-5, -6, 10, 12 * (1 - (q || 0) * .55)); c.strokeStyle = "#2F6A54"; c.lineWidth = 1.5; c.strokeRect(-5.5, -7, 11, 14); c.beginPath(); c.moveTo(-5.5, -2.5); c.lineTo(5.500, -2.5); c.moveTo(-5.5, 2.5); c.lineTo(5.5, 2.5); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); c.fillStyle = "#5A6B76"; c.fillRect(-6, 6, 12, 3); c.restore(); },
  };
  const B = (c, id, x, y, en, t, o) => window.BR_CIZIM && BR_CIZIM.yuz(c, id, x, y, en, t, o);
  // Ağzı (x,y) noktasında olacak biçimde balık. Balık sola bakar; ağız çizimin solunda.
  const agizda = (c, id, x, y, en, t, o) => { const a = (o && o.aci) || 0, d = en * .39, s = o && o.yon === 1 ? -1 : 1; return B(c, id, x + Math.cos(a) * d * s, y + Math.sin(a) * d * s, en, t, o); };

  /* ---------- sahneler ---------- */
  const kumsal = (x) => 66 + 128 * yum(ara(x, 46, 250)) + Math.sin(x * .05) * 2.4;
  const iskeleCiz = (c) => { c.fillStyle = "#8C6B45"; c.fillRect(0, 62, 74, 7); c.fillStyle = "#A98558"; c.fillRect(0, 60, 76, 4); c.fillStyle = "#6E5335"; for (const x of [16, 56]) c.fillRect(x, 68, 7, 170); c.fillStyle = "rgba(255,255,255,.13)"; for (const x of [16, 56]) c.fillRect(x, 68, 2, 170); };
  const kayalikCiz = (c) => { kaya(c, 20, 206, 120, 122); kaya(c, 74, 214, 74, 72, 1); kaya(c, -6, 212, 90, 146); };
  const atis = (t, a, b, uc, hedef, tepe) => { const q = ara(t, a, b); return { x: kar(uc.x, hedef.x, q), y: kar(uc.y, hedef.y, q) - Math.sin(q * Math.PI) * tepe }; };

  const S = {
    spin: { ad: "Spin", alt: "Sahte yemi at, dur kalk sar", y: ["kiyi", "tekne"], tur: "levrek", isik: "sabah", ufuk: 82, dip: (x) => 196 + Math.sin(x * .03) * 6,
      sabit: (c) => { kayalikCiz(c); kaya(c, 214, 204, 44, 22, 1); }, otlar: [[176, 14, 24], [290, 10, 30]],
      faz: [[1.8, "Akıntıya ya da köpüklü suya çapraz at."], [1.6, "Yem biraz batsın, misinanın boşunu al."], [3.6, "Değişken hızda sar, ara ara dur. Yem canlı balık gibi sallanır."], [1.5, "Balık çoğu zaman duraksamada vurur."], [2.6, "Sert asılma. Kamışı dik tut, sabit sararak getir."]],
      ciz(c, t) {
        const aci = kf(t, [[0, 2.2], [.5, 2.2], [.95, .75], [3.4, .62], [8.4, .55], [8.7, 1.05], [11.1, 1.1]])[0], eg = kf(t, [[0, 0], [8.3, 0], [8.7, 1], [9.6, .8], [10.3, 1.05], [11.1, .7]])[0], uc = kisi(c, 40, 76, aci, eg);
        const p = t < .7 ? { x: uc.x, y: uc.y + 9 } : t < 1.8 ? atis(t, .7, 1.8, uc, { x: 322, y: 82 }, 52) : (([x, y]) => ({ x, y }))(kf(t, [[1.8, 322, 82], [3.4, 312, 122], [4.4, 268, 118], [5, 262, 126], [5.900, 222, 120], [6.5, 217, 128], [7, 196, 124], [8.3, 192, 131], [8.7, 194, 130], [9.6, 164, 112], [11.1, 118, 90]]));
        misina(c, uc, p, t < 1.8 ? -14 : t < 3.4 ? kar(20, 2, ara(t, 1.8, 3.4)) : 0);
        const f = kf(t, [[2.6, 420, 158], [5, 330, 146], [7, 258, 142], [8.2, 222, 133], [8.5, 192, 131]]);
        if (t < 8.4) { if (t > 2.6) B(c, "levrek", f[0] + 24, f[1], 92, t, { hiz: 6, aci: .06 }); TK.maket(c, p.x, p.y, 0, t < 1.8 || (t > 7 && t < 8.3) ? 0 : t); }
        else { agizda(c, "levrek", p.x, p.y, 92, t, { hiz: 13, genlik: 1.9, aci: .24 }); TK.maket(c, p.x - 5, p.y, 0, 0); }
        sicra(c, 322, 82, ara(t, 1.8, 2.7)); vurus(c, p.x + 5, p.y, ara(t, 8.35, 9)); if (t > 10.2) sicra(c, p.x, 82, ara(t, 10.2, 11.1));
      } },
    surf: { ad: "Surfcasting", alt: "Kumsaldan uzağa, oluğa", y: ["kiyi"], tur: "cipura", ufuk: 82, dalga: 2.6, dip: (x) => 66 + 96 * yum(ara(x, 70, 190)) - 30 * Math.exp(-Math.pow((x - 208) / 24, 2)) + 40 * yum(ara(x, 210, 330)),
      faz: [[2, "Yemi dalganın kırıldığı setin arkasına at."], [2, "Kamışı ayaklığa koy, misinayı gerdir."], [3.4, "Uçtaki hareketi izle. Yemi 15–20 dakikada bir kontrol et."], [1.4, "Uç eğildi: vuruş."], [3, "Gerginliği bozma, balığı dalgayla birlikte kıyıya kaydır."]],
      ciz(c, t, T) {
        // set üzerinde kırılan dalga
        const q = (T * .28) % 1, dx = 300 - q * 190, b = Math.exp(-Math.pow((dx - 200) / 34, 2)); c.fillStyle = "#fff"; if (b > .05) for (let i = 0; i < 11; i++) { c.globalAlpha = b * .85; c.beginPath(); c.arc(dx + i * 5 - 14, 82 - 6 * b + Math.sin(i * 2.2 + T * 7) * 2, 2 + 2.4 * RND(i), 0, TAU); c.fill(); } c.globalAlpha = 1;
        const elde = t < 2.4 || t > 8.7; let uc;
        const ucT = t > 7.4 && t < 8.8 ? .55 + .5 * Math.abs(Math.sin(t * 11)) : t >= 8.8 ? 1 : .1 + .05 * Math.sin(t * 3);
        if (elde) uc = kisi(c, 44, 69, kf(t, [[0, 2.3], [.6, 2.3], [1.05, .8], [2.4, 1.1], [8.7, 1.1], [9.2, 1.3], [11.8, 1.15]])[0], t > 8.7 ? ucT : 0, { boy: 98 });
        else { kisi(c, 34, 69, 0, 0, { kamissiz: 1 }); c.strokeStyle = "#5A6B76"; c.lineWidth = 3; c.beginPath(); c.moveTo(62, 72); c.lineTo(62, 47); c.stroke(); uc = kamis(c, 62, 50, 1.12, ucT, 98); }
        const H = { x: 268, y: 156 }, p = t < .85 ? { x: uc.x, y: uc.y + 12 } : t < 2 ? atis(t, .85, 2, uc, { x: 262, y: 82 }, 40) : t < 2.9 ? { x: kar(262, H.x, ara(t, 2, 2.9)), y: kar(82, H.y, yum(ara(t, 2, 2.9))) } : t < 8.9 ? H : (([x, y]) => ({ x, y }))(kf(t, [[8.9, H.x, H.y], [10.3, 190, 112], [11.8, 118, 88]]));
        misina(c, uc, p, t < 2 ? -10 : t < 4 ? kar(24, 0, ara(t, 2, 4)) : 0);
        const y2 = { x: p.x + 25, y: p.y + (t > 2.9 && t < 7.6 ? 0 : 3) }; misina(c, p, y2, t > 2.9 && t < 7.4 ? 2 : 0); TK.kursun(c, p.x, p.y);
        if (t < 7.5) { TK.yem(c, y2.x, y2.y - 5); if (t > 4) { const f = kf(t, [[4, 400, 138], [5.6, 336, 144], [6.6, 318, 148], [7.5, 296, 155]]); agizda(c, "cipura", f[0], f[1], 80, t, { hiz: 5 }); } }
        else agizda(c, "cipura", y2.x, y2.y, 80, t, { hiz: 12, genlik: 1.7, aci: t > 8.9 ? .18 : 0 });
        sicra(c, 262, 82, ara(t, 2, 2.9)); vurus(c, y2.x, y2.y, ara(t, 7.45, 8.2));
      } },
    dip: { ad: "Yemli dip", alt: "Kayar kurşunla dipte bekle", y: ["kiyi", "tekne"], tur: "mirmir", ufuk: 80, dip: (x) => 192 + Math.sin(x * .025 + 1) * 5,
      sabit: (c) => { iskeleCiz(c); kaya(c, 330, 206, 80, 46, 1); }, otlar: [[352, 9, 34]],
      faz: [[2, "Yemi kumla taşın birleştiği sınıra bırak."], [3, "Misinayı hafif gergin tut."], [2.6, "Kurşun yerinde kalır, misina içinden kayar. Balık ağırlığı hissetmez."], [1.2, "Tıklamalar netleşince tek, kısa bir kaldırışla iğnele."], [2.6, "Gerginliği bozmadan sar."]],
      ciz(c, t) {
        const vur = t > 7.6, uc = kisi(c, 48, 61, kf(t, [[0, 1.2], [1.2, .55], [7.6, .5], [7.9, 1.15], [11.4, 1.1]])[0], vur ? .95 : t > 5.8 ? .1 + .12 * Math.abs(Math.sin(t * 9)) : .06);
        const k = (([x, y]) => ({ x, y }))(kf(t, [[0, uc.x, uc.y + 12], [.6, uc.x + 30, 70], [1.9, 248, 188], [8.2, 248, 188], [9.4, 196, 150], [11.4, 142, 100]]));
        misina(c, uc, k, t < 2 ? 6 : 0);
        const cek = kf(t, [[5.4, 0], [7.4, 20], [7.6, 20], [8.2, 0]])[0], y2 = { x: k.x + 26 + cek, y: k.y + (t > 2 && t < 7.6 ? 1 : 5) }; misina(c, k, y2, 1.5); TK.kursun(c, k.x, k.y);
        const f = kf(t, [[2.2, 420, 176], [4.2, 324, 182], [5.4, 278, 187]]);
        if (t < 5.4) { TK.yem(c, y2.x, y2.y - 5, "#D77B5A"); if (t > 2.2) agizda(c, "mirmir", f[0], f[1], 78, t, { hiz: 4.4, aci: -.16 }); }
        else agizda(c, "mirmir", y2.x, y2.y, 78, t, { hiz: vur ? 13 : 5, genlik: vur ? 1.8 : 1, aci: vur ? .3 : -.1 });
        sicra(c, uc.x + 60, 80, ara(t, .8, 1.5)); vurus(c, y2.x, y2.y, ara(t, 7.6, 8.3));
      } },
    samandira: { ad: "Şamandıralı", alt: "Yem orta suda asılı", y: ["kiyi"], tur: "kefal", ufuk: 82, dip: (x) => 200 + Math.sin(x * .03) * 5,
      sabit: (c) => { iskeleCiz(c); kaya(c, 300, 212, 58, 30, 1); }, otlar: [[150, 12, 30], [346, 10, 38]],
      faz: [[2, "Stoperi balığın beslendiği derinliğe göre ayarla, takımı bırak."], [3, "Az ve sık yemle. Kırıntılar balığı toplar."], [3, "Yem akıntıyla doğal salınır."], [1.4, "Şamandıra battı ya da yana kaydı: kısa ve yumuşak kaldır."], [2.4, "Ağzı yumuşak balığı zorlamadan getir."]],
      ciz(c, t, T, s) {
        const vur = t > 8.2, bat = kf(t, [[7.7, 0], [8, 6], [8.2, 0], [8.5, 26], [9.2, 24], [11.8, 8]])[0], X = kf(t, [[0, 104], [.9, 150], [1.4, 196], [8.2, 214], [9.4, 200], [11.8, 146]])[0], uc = kisi(c, 48, 61, kf(t, [[0, 1.9], [.7, .9], [8.3, .62], [8.800, 1.15], [11.8, 1.1]])[0], vur ? .8 : .04, { boy: 100 });
        const sy = dalgaY(s, X, T) - 2 + bat, F = t < 1.4 ? { x: X, y: kar(uc.y + 16, sy, yum(ara(t, .4, 1.4))) } : { x: X, y: sy };
        misina(c, uc, { x: F.x, y: F.y - 8 }, vur ? 0 : 16);
        for (let i = 0; i < 16; i++) { const q = t - 2.4 - i * .16; if (q > 0 && q < 5) { c.fillStyle = "#F6E7C2"; c.globalAlpha = 1 - q / 5; c.beginPath(); c.arc(190 + RND(i) * 58 + Math.sin(q * 2 + i) * 4, 84 + q * 21, 1.5, 0, TAU); c.fill(); } } c.globalAlpha = 1;
        const d = 62 * yum(ara(t, 1.2, 2.6)) + 6, H = { x: F.x + Math.sin(T * 1.2) * (vur ? 0 : 5) + (vur ? 14 : 0), y: F.y + d }; misina(c, { x: F.x, y: F.y + 11 }, H, 0); c.fillStyle = "#5A6B76"; for (const u of [.55, .7]) { c.beginPath(); c.arc(kar(F.x, H.x, u), kar(F.y + 11, H.y, u), 1.8, 0, TAU); c.fill(); }
        const f = kf(t, [[3, 420, 168], [5, 306, 146], [6.6, 262, 150], [8.2, H.x, H.y + 5]]);
        if (t > 3.4) B(c, "kefal", 330 - Math.sin(T * .5) * 26, 176, 58, T + 2, { hiz: 5, alfa: .75 });
        if (t < 8.2) { TK.igne(c, H.x, H.y); c.fillStyle = "#F6E7C2"; c.beginPath(); c.arc(H.x - 2, H.y + 7, 3.6, 0, TAU); c.fill(); if (t > 3) agizda(c, "kefal", f[0], f[1], 84, t, { hiz: 5 }); }
        else agizda(c, "kefal", H.x, H.y + 5, 84, t, { hiz: 12, genlik: 1.7, aci: .25 });
        TK.samandira(c, F.x, F.y, vur ? .3 : Math.sin(T * 1.7) * .06); sicra(c, 196, 82, ara(t, 1.4, 2.1)); vurus(c, H.x, H.y + 5, ara(t, 8.2, 8.9));
      } },
    capari: { ad: "Çapari", alt: "Tüylü iğnelerle sürüye", y: ["kiyi", "tekne"], tur: "istavrit", acik: 1, ufuk: 74, dip: (x) => 205 + Math.sin(x * .04) * 3,
      faz: [[2, "Çapariyi dibe ya da sürünün derinliğine indir."], [3.4, "Kamışı yavaşça kaldırıp bırak, tüyler oynasın."], [2.6, "İlk vuruşta sarma. Birkaç saniye bekle, başka balıklar da takılsın."], [3, "Hepsini birlikte yukarı al."]],
      ciz(c, t, T) {
        const oy = t > 2 && t < 5.4 ? Math.sin((t - 2) * 3.7) * .22 : 0, uc = tekne(c, 104, 74, T, { aci: .5 + oy, egim: kf(t, [[5.4, .1], [6, .5], [8, .8], [11, .9]])[0], boy: 70 });
        const by = kf(t, [[0, 96], [1.8, 194], [8, 194], [11, 128]])[0] - (t > 2 && t < 8 ? oy * 40 : 0), n = 6, X = uc.x + 1; misina(c, uc, { x: X, y: by }, 0);
        for (let k = 0; k < 9; k++) { const a = k * .7, r = kf(t, [[1.6, 150], [4, 62], [11, 74]])[0]; B(c, "istavrit", X + 34 + r * .8 + Math.sin(T * .7 + a) * 34, 124 + k * 9.5 + Math.cos(T + a) * 5, 42, T + k, { hiz: 8, alfa: .62 }); }
        for (let i = 0; i < n; i++) { const y = by - 14 - i * 15; if (y < 82) continue; const tak = [5.500, 6.4, 5.8, 99, 7.2, 6.8][i], x = X + 11; misina(c, { x: X, y: y - 3 }, { x, y }, 1); if (t < tak) TK.tuy(c, x, y, T, i); else { agizda(c, "istavrit", x, y + 3, 46, T + i, { hiz: 14, genlik: 1.7, aci: .35 }); vurus(c, x, y + 3, ara(t, tak, tak + .6)); } }
        TK.kursun(c, X, by, 8);
      } },
    lrf: { ad: "LRF", alt: "Küçük silikon, küçük zıplatma", y: ["kiyi", "tekne"], tur: "iskorpit", isik: "gece", ufuk: 78, kumTon: "rgba(6,30,50,.5)", dip: (x) => 192 + Math.sin(x * .05) * 4,
      sabit: (c) => { iskeleCiz(c); kaya(c, 292, 206, 92, 44, 1); kaya(c, 236, 206, 30, 14, 1); c.fillStyle = "#33485A"; c.fillRect(66, 18, 3, 44); c.fillStyle = "#FFE9B0"; c.beginPath(); c.arc(76, 20, 4, 0, TAU); c.fill(); const g = c.createRadialGradient(76, 20, 2, 96, 120, 128); g.addColorStop(0, "rgba(255,233,176,.5)"); g.addColorStop(1, "rgba(255,233,176,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(76, 20); c.lineTo(20, 210); c.lineTo(196, 210); c.fill(); },
      faz: [[1.8, "Işık altına, iskele dibine ya da kayaya yakın at."], [1.6, "Dibe değmesini bekle."], [3.8, "Küçük zıplatmalarla ya da çok yavaş sararak getir."], [1.2, "Küçük tıklamayı hisset, hafifçe kaldır."], [2.6, "İnce takım: freni açık tut, acele etme."]],
      ciz(c, t, T) {
        const uc = kisi(c, 40, 61, kf(t, [[0, 2], [.5, 2], [.9, .7], [7.2, .55], [7.5, 1], [11, 1.1]])[0] + (t > 3.4 && t < 7.2 ? Math.max(0, Math.sin((t - 3.4) * 5)) * .16 : 0), t > 7.2 ? 1.1 : 0, { boy: 70 });
        let p; if (t < .7) p = { x: uc.x, y: uc.y + 8 }; else if (t < 1.6) p = atis(t, .7, 1.6, uc, { x: 276, y: 78 }, 34); else if (t < 3.2) p = { x: kar(276, 262, ara(t, 1.6, 3.2)), y: kar(78, 160, yum(ara(t, 1.6, 3.2))) }; else if (t < 7.2) { const q = t - 3.2, z = Math.abs(Math.sin(q * 2.5)); p = { x: 262 - q * 15, y: kar(161, 187, ara(t, 3.2, 4.2)) - z * 17 }; } else p = (([x, y]) => ({ x, y }))(kf(t, [[7.2, 202, 180], [8.4, 176, 150], [11, 116, 92]]));
        misina(c, uc, p, t < 1.6 ? -8 : 3); B(c, "istavrit", 170 + Math.sin(T * .6) * 40, 122 + Math.sin(T) * 6, 40, T, { hiz: 7, alfa: .7 }); B(c, "istavrit", 190 + Math.sin(T * .6 + .5) * 40, 134, 38, T + 1, { hiz: 7, alfa: .6 });
        const f = kf(t, [[4.6, 282, 186], [6.4, 240, 186], [7.2, 204, 182]]);
        if (t < 7.2) { agizda(c, "iskorpit", f[0], f[1] - 3, 62, t < 4.6 ? 0 : t, { hiz: 7, genlik: t < 4.6 ? .2 : 1 }); TK.silikon(c, p.x, p.y, t > 3.2 ? -.2 : 0, T); } else { agizda(c, "iskorpit", p.x, p.y, 62, t, { hiz: 12, genlik: 1.6, aci: .3 }); TK.silikon(c, p.x - 2, p.y, 0, 0); }
        sicra(c, 276, 78, ara(t, 1.6, 2.3)); vurus(c, p.x, p.y, ara(t, 7.2, 7.8));
      } },
    kaya_dip: { ad: "Kaya dibi", alt: "Kısa takım, hızlı kaldırış", y: ["kiyi"], tur: "karagoz", ufuk: 80, dip: (x) => 206 + Math.sin(x * .05) * 3,
      sabit: (c) => { kayalikCiz(c); kaya(c, 214, 214, 74, 60, 1); kaya(c, 300, 216, 110, 96, 1); kaya(c, 262, 214, 60, 34); }, otlar: [[178, 9, 22]],
      faz: [[2, "Yemi kayanın dibine, oyuklara yakın indir."], [3, "Misina gergin dursun, takım kısa olsun."], [2.4, "Balık oyuktan çıkar, yemi yoklar."], [1, "Vurunca hemen kaldır."], [3, "Kayanın içine kaçmasına izin verme."]],
      ciz(c, t, T) {
        const uc = kisi(c, 34, 72, kf(t, [[0, 1.2], [1.4, .42], [7.4, .4], [7.7, 1.05], [11.4, 1.15]])[0], t > 7.4 ? 1.2 : .06, { boy: 104 });
        const p = (([x, y]) => ({ x, y }))(kf(t, [[0, uc.x, uc.y + 16], [2, 172, 178], [7.4, 172, 178], [8.6, 160, 134], [11.4, 140, 94]])); if (t > 2 && t < 7.4) p.x += Math.sin(T * 1.4) * 2;
        misina(c, uc, p, 0); TK.kursun(c, p.x, p.y - 16, 5); const f = kf(t, [[3.4, 262, 178], [5, 214, 172], [6, 196, 182], [6.6, 206, 178], [7.4, 174, 184]]);
        if (t < 7.4) { TK.yem(c, p.x, p.y - 2, "#E3A27E"); if (t > 3.4) agizda(c, "karagoz", f[0], f[1], 66, t, { hiz: 5, alfa: ara(t, 3.4, 4.2) }); } else agizda(c, "karagoz", p.x, p.y + 4, 66, t, { hiz: 13, genlik: 1.7, aci: .5 });
        B(c, "karagoz", 316 + Math.sin(T * .5) * 8, 112 + Math.sin(T * .8) * 5, 44, T, { alfa: .55 }); vurus(c, p.x, p.y + 4, ara(t, 7.4, 8));
      } },
    yemli_sirti: { ad: "Canlı yem", alt: "Yem balığı serbest yüzsün", y: ["kiyi", "tekne"], tur: "akya", ufuk: 78, dip: (x) => 205 + Math.sin(x * .03) * 4,
      sabit: (c) => { kayalikCiz(c); },
      faz: [[2, "Yem balığını sırtından, omurgaya değmeden tak."], [3.4, "Akıntıya sal, serbestçe yüzsün."], [2.6, "Avcı yaklaşınca yem huzursuzlanır."], [1.8, "Aldığında birkaç saniye kaçmasına izin ver."], [2.6, "Sonra sertçe iğnele, frenle yor."]],
      ciz(c, t, T, s) {
        const uc = kisi(c, 40, 74, kf(t, [[0, 1.2], [1.4, .6], [9.8, .5], [10.1, 1.1], [12.4, 1]])[0], kf(t, [[8, .05], [9.6, .3], [10, 1.3], [12.4, 1]])[0]);
        const kac = t > 6 && t < 8 ? Math.sin(t * 16) * 4 : 0, X = kf(t, [[0, 130], [2, 176], [5.4, 212], [8, 206], [9.8, 262], [10.4, 244], [12.4, 170]])[0], Yy = kf(t, [[0, 96], [2, 118], [5.4, 128], [8, 122], [9.8, 146], [12.4, 112]])[0] + kac, sx = kar(uc.x, X, .72), sy = dalgaY(s, sx, T) + (t > 8 ? 9 : 0);
        misina(c, uc, { x: sx, y: sy - 6 }, t > 9.8 ? 0 : 12); misina(c, { x: sx, y: sy + 7 }, { x: X, y: Yy }, 0); TK.samandira(c, sx, sy, t > 8 ? .6 : Math.sin(T * 1.6) * .08);
        const f = kf(t, [[4.6, 460, 176], [6.4, 320, 158], [7.4, 262, 134], [8, X, Yy]]);
        if (t < 8) { B(c, "istavrit", X + 5, Yy + 4, 42, T, { hiz: t > 6 ? 17 : 8, genlik: t > 6 ? 1.7 : 1 }); TK.igne(c, X, Yy, 3); if (t > 4.6) agizda(c, "akya", f[0], f[1], 142, t, { hiz: 5 }); } else agizda(c, "akya", X - 2, Yy + 3, 142, t, { hiz: t > 9.8 ? 12 : 7, genlik: t > 9.8 ? 1.6 : 1, aci: t > 9.8 ? .16 : -.1 });
        vurus(c, X, Yy, ara(t, 8, 8.7));
      } },
    trolling: { ad: "Sırtı", alt: "Yemi teknenin arkasında çek", y: ["tekne"], tur: "palamut", acik: 1, ufuk: 80, dalga: 2.2, dip: null,
      faz: [[3, "3–6 knot hızla sür, yemi 30–60 metre geride tut."], [3.6, "Farklı derinliklerde çek, kuşları ve kaynayan suyu izle."], [1.6, "Sürünün içinden değil, kenarından geç."], [3, "Vuruşta yavaşla ama durma, misina gergin kalsın."]],
      ciz(c, t, T, s) {
        const v = t < 8.2 ? T * 60 : T * 60; c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const x = ((RND(i) * 420 + v * (.6 + RND(i + 3))) % 420) - 30, y = 104 + RND(i + 20) * 106; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y); c.stroke(); }
        for (let i = 0; i < 4; i++) { const x = 250 + Math.sin(T * .9 + i * 1.7) * 44, y = 36 + Math.sin(T * 1.6 + i) * 11 + i * 3, k = Math.sin(T * 9 + i) * 4; c.strokeStyle = "#4C6675"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 7, y - k); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - k); c.stroke(); }
        kopuk(c, 130, 84, T); c.save(); c.translate(160, 0); c.scale(-1, 1); const u0 = tekne(c, 70, 80, T * 1.6, { aci: 2.45, egim: t > 8.2 ? .7 : .12, kx: -8, boy: 58 }); c.restore(); const uc = { x: 160 - u0.x, y: u0.y };
        for (let i = 0; i < 6; i++) B(c, "palamut", 262 + Math.sin(T * .8 + i) * 22 + i * 18, 172 + (i % 3) * 13, 54, T + i, { hiz: 10, alfa: .55 });
        const p = { x: kf(t, [[0, 236], [8.2, 236], [9, 252], [11.2, 214]])[0], y: kf(t, [[0, 118], [3, 124], [4.8, 142], [6.6, 128], [8.2, 132], [11.2, 112]])[0] }; misina(c, uc, p, 5);
        if (t < 8.2) { TK.maket(c, p.x, p.y, 0, T); const f = kf(t, [[6, 330, 168], [7.6, 268, 142], [8.2, p.x + 6, p.y]]); if (t > 6) agizda(c, "palamut", f[0], f[1], 84, t, { hiz: 11, aci: .16 }); } else agizda(c, "palamut", p.x, p.y, 84, t, { hiz: 15, genlik: 1.6, aci: .14 }); vurus(c, p.x, p.y, ara(t, 8.2, 8.9));
      } },
    jig: { ad: "Zoka ve slow jig", alt: "Tekneden dikey, düşüşte vurur", y: ["tekne"], tur: "sinarit", acik: 1, ufuk: 58, dip: (x) => 208 - 26 * Math.exp(-Math.pow((x - 250) / 50, 2)) + Math.sin(x * .06) * 2,
      sabit: (c) => { kaya(c, 238, 200, 60, 34, 1); kaya(c, 284, 212, 74, 40, 1); },
      faz: [[2, "Zokayı dibe indir, birkaç tur sar."], [4.2, "Kaldırıp bırak. Serbest düşerken yaprak gibi sallanır."], [1.6, "Vuruşların çoğu düşüşte gelir."], [3, "Misina dikey kalsın, dipten hemen uzaklaştır."]],
      ciz(c, t, T) {
        const s1 = t > 2 && t < 6.2 ? (t - 2) % 1.4 / 1.4 : 0, kal = t > 2 && t < 6.2 ? (s1 < .35 ? yum(s1 / .35) : 1 - (s1 - .35) / .65) : 0, uc = tekne(c, 108, 58, T, { aci: .35 + kal * .5, egim: t > 6.6 ? 1 : .15 + (s1 < .35 ? s1 : 0), boy: 58 });
        const y = kf(t, [[0, 72], [2, 182], [6.2, 182], [6.6, 172], [7.8, 160], [10.8, 98]])[0] - kal * 44, X = uc.x + (t > 2 && t < 6.2 && s1 > .35 ? Math.sin(t * 12) * 5 : 0), p = { x: X, y }; misina(c, uc, p, t > 2 && t < 6.2 && s1 > .35 ? 0 : 0);
        for (let i = 0; i < 5; i++) B(c, "kupes", 292 + Math.sin(T * .6 + i) * 20, 112 + i * 10, 34, T + i, { hiz: 8, alfa: .6 });
        const f = kf(t, [[2.6, 330, 180], [4.6, 262, 176], [6.2, 208, 168], [6.6, X, y + 16]]);
        if (t < 6.6) { TK.zoka(c, p.x, p.y, s1 > .35 ? Math.sin(t * 12) * .8 : 0); if (t > 2.6) agizda(c, "sinarit", f[0], f[1], 92, t, { hiz: 5 }); } else { TK.zoka(c, p.x, p.y - 8, 0); agizda(c, "sinarit", p.x, p.y + 13, 92, t, { hiz: 12, genlik: 1.7, aci: .6 }); }
        vurus(c, p.x, p.y + 14, ara(t, 6.6, 7.3));
      } },
    egi: { ad: "Kalamar zokası", alt: "Sıçrat, sonra süzülsün", y: ["kiyi", "tekne"], tur: "kalamar", isik: "gece", ufuk: 78, kumTon: "rgba(6,30,50,.5)", dip: (x) => 204 + Math.sin(x * .04) * 4,
      sabit: (c) => { iskeleCiz(c); }, otlar: [[210, 16, 30], [300, 14, 36]],
      faz: [[2, "Zokayı at, dibe yaklaşmasını bekle."], [2, "İki üç sert kaldırma: zoka yukarı sıçrar."], [3, "Bırak, burnu aşağıda yavaşça süzülsün."], [1.4, "Kalamar süzülürken sarılır. Ağırlık hissedersin."], [3, "Yavaş ve sabit sar, hiç gevşetme."]],
      ciz(c, t, T) {
        const sic = t > 2.2 && t < 4 ? Math.max(0, Math.sin((t - 2.2) * 7)) : 0, uc = kisi(c, 44, 61, kf(t, [[0, 2], [.5, 2], [.9, .6], [2.2, .5], [7, .55], [8.4, .8], [11.4, .9]])[0] + sic * .5, t > 7 ? .8 : sic * .4, { boy: 80 });
        const p = t < .7 ? { x: uc.x, y: uc.y + 8 } : t < 1.4 ? atis(t, .7, 1.4, uc, { x: 268, y: 78 }, 30) : (([x, y]) => ({ x, y }))(kf(t, [[1.4, 268, 78], [2.2, 262, 176], [2.6, 248, 152], [2.9, 246, 158], [3.4, 230, 130], [3.7, 228, 134], [4.1, 216, 112], [7, 204, 160], [8.4, 194, 154], [11.4, 132, 96]]));
        misina(c, uc, p, t < 1.4 ? -6 : sic ? 0 : 5); const a = t < 1.4 ? 0 : t > 4.1 && t < 7 ? -.42 : sic ? .5 : -.2, f = kf(t, [[3.6, 400, 150], [5.4, 296, 152], [7, p.x + 25, p.y - 9]]);
        TK.egi(c, p.x, p.y, a); if (t > 3.6 && t < 7) agizda(c, "kalamar", f[0], f[1], 86, t, { hiz: 3, genlik: .5 }); if (t >= 7) agizda(c, "kalamar", p.x + 18, p.y, 86, t, { hiz: 5, genlik: .8, aci: .12 });
        sicra(c, 268, 78, ara(t, 1.4, 2.1)); vurus(c, p.x + 20, p.y, ara(t, 7, 7.6));
      } },
    ahtapot_zoka: { ad: "Ahtapot zokası", alt: "Taşlık dipte yavaşça sürükle", y: ["kiyi", "tekne"], tur: "ahtapot", ufuk: 74, dip: (x) => 204 + Math.sin(x * .05) * 3,
      sabit: (c) => { kayalikCiz(c); kaya(c, 286, 214, 96, 58, 1); kaya(c, 226, 212, 40, 16); kaya(c, 176, 212, 30, 12, 1); }, otlar: [[336, 9, 26]],
      faz: [[2, "Zokayı kayalık ve taşlık dibe indir."], [4, "Dipten ayırmadan yavaşça sürükle."], [1.8, "Ağırlık hissedince misinayı gevşetme."], [3.2, "Taşa yapışırsa biraz bekle, sonra yavaş ama sürekli çek."]],
      ciz(c, t) {
        const uc = kisi(c, 38, 72, kf(t, [[0, 1], [2, .5], [7.8, .5], [8.6, .95], [11, 1]])[0], kf(t, [[5.8, .1], [7, .7], [8.2, 1.2], [11, .9]])[0]), p = (([x, y]) => ({ x, y }))(kf(t, [[0, uc.x + 40, 84], [1.8, 250, 194], [6, 190, 196], [7.8, 184, 194], [9, 172, 162], [11, 132, 100]]));
        misina(c, uc, p, 2); c.save(); c.translate(p.x, p.y); c.fillStyle = "#F08A4B"; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.strokeStyle = "#D8402B"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(9, (i - 2.5) * 3, 15, (i - 2.5) * 3 + Math.sin(t * 6 + i) * 2); c.stroke(); } c.restore();
        const f = kf(t, [[2, 290, 166], [4, 268, 180], [6, 210, 186], [7.8, p.x + 9, p.y - 5]]); B(c, "ahtapot", t > 7.8 ? p.x + 9 : f[0], t > 7.8 ? p.y - 4 : f[1], 66, t); vurus(c, p.x + 6, p.y, ara(t, 6, 6.7));
      } },
    paraketa: { ad: "Paraketa", alt: "Dibe serilen çok iğneli takım", y: ["tekne"], tur: "mezgit", acik: 1, ufuk: 62, dip: (x) => 206 + Math.sin(x * .03) * 4,
      faz: [[2.6, "İğnelere yem tak, takımı tekneden dibe ser."], [2.4, "İki ucunu şamandırayla işaretle."], [3.4, "Dipte bekler. Kaç iğneye izin var, tebliğden kontrol et."], [3, "Birkaç saat sonra bir uçtan toplamaya başla."]],
      ciz(c, t, T, s) {
        const q = yum(ara(t, 0, 2.6)), bx = kf(t, [[0, 76], [2.6, 284], [5, 330], [8.4, 330], [9.6, 96]])[0], ky = kf(t, [[8.8, 0], [11.4, 74]])[0]; tekne(c, bx, 62, T, { kisi: true, aci: 1.2, boy: 30 });
        const y = (x) => s.dip(x) - 13 - ky * Math.exp(-Math.pow((x - 84) / 70, 2)), son = kar(84, 316, q); c.strokeStyle = "#F4F8F8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(66, 60); c.lineTo(70, 190 - ky); for (let x = 74; x <= son; x += 6) c.lineTo(x, y(x)); if (q < 1) c.quadraticCurveTo(son + 10, 130, bx, 64); else c.lineTo(322, 60); c.stroke();
        c.fillStyle = "#D8402B"; for (const x of q < 1 ? [66] : [66, 322]) { const sy = dalgaY(s, x, T) - 3; c.beginPath(); c.arc(x, sy, 5, 0, TAU); c.fill(); c.strokeStyle = "#12283A"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, sy - 4); c.lineTo(x, sy - 19); c.stroke(); c.beginPath(); c.moveTo(x, sy - 19); c.lineTo(x + 9, sy - 16); c.lineTo(x, sy - 13); c.fill(); }
        for (let i = 0; i < 8; i++) { const x = 100 + i * 28; if (x > son) break; const h = { x: x + 3, y: y(x) + 9 }, tak = [6.2, 99, 7.4, 99, 6.8, 99, 7.9, 99][i]; misina(c, { x, y: y(x) }, h, 0); if (t < tak) TK.yem(c, h.x, h.y - 4); else agizda(c, "mezgit", h.x, h.y, 44, T + i, { hiz: 8, aci: -.1 }); vurus(c, h.x, h.y, ara(t, tak, tak + .6)); }
        for (let i = 0; i < 3; i++) B(c, "mezgit", 240 + Math.sin(T * .5 + i * 2) * 60, 142 + i * 13, 44, T + i, { alfa: .55 });
      } },
    feeder: { ad: "Feeder", alt: "Yem sepetiyle nokta kur", y: ["kiyi"], tatli: 1, tur: "capak", isik: "gol", ufuk: 82, kumTon: "rgba(12,62,66,.4)", dip: (x) => 196 + Math.sin(x * .03) * 4,
      sabit: (c) => { c.fillStyle = "#7E9A5E"; c.beginPath(); c.moveTo(0, 70); c.quadraticCurveTo(60, 66, 84, 84); c.lineTo(104, 200); c.lineTo(0, 230); c.fill(); c.fillStyle = "#6A5A3E"; c.beginPath(); c.moveTo(0, 82); c.quadraticCurveTo(62, 78, 82, 92); c.lineTo(106, 206); c.lineTo(0, 230); c.fill(); }, otlar: [[128, 10, 62], [350, 12, 80]],
      faz: [[2, "Sepeti yemle doldur, hep aynı noktaya at."], [3, "Yem sepetten dökülür, dipte beslenme noktası kurulur."], [3, "Hassas uçtaki küçük vuruşları izle."], [1.2, "Uç net çekildi: iğnele."], [2.6, "Sabit sararak getir."]],
      ciz(c, t, T) {
        const uc = kisi(c, 42, 73, kf(t, [[0, 2], [.5, 2], [.95, .7], [2.4, .5], [8, .5], [8.3, 1.05], [11.8, 1.1]])[0], t > 8 ? 1 : t > 6 ? .1 + .16 * Math.abs(Math.sin(t * 8)) : .08, { boy: 100 });
        const p = t < .7 ? { x: uc.x, y: uc.y + 12 } : t < 1.7 ? atis(t, .7, 1.7, uc, { x: 250, y: 82 }, 40) : (([x, y]) => ({ x, y }))(kf(t, [[1.7, 250, 82], [2.8, 246, 190], [8, 246, 190], [9.2, 206, 150], [11.8, 146, 100]])); misina(c, uc, p, t < 1.7 ? -8 : 2);
        const doku = ara(t, 2.8, 6); for (let i = 0; i < 40; i++) { const q = t - 2.8 - i * .06; if (q > 0 && t < 11) { c.fillStyle = i % 3 ? "#E3BE7E" : "#F6E7C2"; c.globalAlpha = .9; const r = Math.min(1, q); c.beginPath(); c.arc(246 + (RND(i) - .35) * 74 * r, Math.min(197, 188 - Math.sin(r * 3) * 14 * RND(i + 9) + r * 9), 1.4, 0, TAU); c.fill(); } } c.globalAlpha = 1;
        const y2 = { x: p.x + 24, y: p.y + 3 }; misina(c, p, y2, 1); TK.sepet(c, p.x, p.y - 2, doku);
        for (let i = 0; i < 2; i++) { const f2 = kf(t, [[4 + i, 420, 170], [6 + i, 312 + i * 22, 178 - i * 22]]); if (t > 4 + i) B(c, "capak", f2[0] + 20, f2[1] - 6, 66, T + i, { hiz: 4, alfa: .75, aci: -.1 }); }
        const f = kf(t, [[3.6, 420, 172], [6, 306, 178], [8, y2.x, y2.y]]); if (t < 8) { TK.igne(c, y2.x, y2.y - 6, 5); c.fillStyle = "#F0C24A"; c.beginPath(); c.arc(y2.x - 2, y2.y, 2.6, 0, TAU); c.fill(); if (t > 3.6) agizda(c, "capak", f[0], f[1], 86, t, { hiz: 4, aci: -.18 }); } else agizda(c, "capak", y2.x, y2.y, 86, t, { hiz: 11, genlik: 1.6, aci: .2 });
        sicra(c, 250, 82, ara(t, 1.7, 2.5)); vurus(c, y2.x, y2.y, ara(t, 8, 8.6));
      } },
    karpcilik: { ad: "Sazancılık", alt: "Saç takımı, alarm ve sabır", y: ["kiyi"], tatli: 1, tur: "sazan", isik: "gol", ufuk: 82, kumTon: "rgba(12,62,66,.4)", dip: (x) => 196 + Math.sin(x * .03 + 2) * 4,
      sabit: (c) => S.feeder.sabit(c), otlar: [[132, 10, 70], [340, 16, 92]],
      faz: [[2.4, "Yemi saç takımına geçir, yemlediğin noktaya at."], [3, "Misinayı gerip alarmı kur, bekle."], [3, "Sazan yemi içine çeker. İğne yemin dışında, serbest durur."], [1.4, "Alarm uzun öttü: tek, uzun bir çekiş."], [2.6, "Freni açık tut, balığı sazlıktan uzaklaştır."]],
      ciz(c, t, T) {
        const vur = t > 8.4, elde = t > 9.2; let uc; const H = { x: 252, y: 190 };
        if (elde) uc = kisi(c, 40, 73, 1.1, 1.1, { boy: 100 }); else { kisi(c, 26, 74, 0, 0, { kamissiz: 1 }); c.strokeStyle = "#33485A"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(60, 80); c.lineTo(60, 60); c.moveTo(82, 86); c.lineTo(82, 54); c.stroke(); uc = kamis(c, 62, 58, .22, vur ? .5 + .3 * Math.sin(t * 20) : 0, 84); c.fillStyle = vur && Math.sin(t * 24) > 0 ? "#FF5A48" : "#1F7A55"; c.beginPath(); c.arc(82, 53, 4, 0, TAU); c.fill(); if (vur) { c.strokeStyle = "#FF5A48"; c.lineWidth = 1.6; for (const r of [8, 13]) { c.globalAlpha = .9 - ((t * 3) % 1) * .6; c.beginPath(); c.arc(82, 53, r, -2.4, -.7); c.stroke(); } c.globalAlpha = 1; } }
        const p = t < 2.4 ? (([x, y]) => ({ x, y }))(kf(t, [[0, uc.x, uc.y + 10], [1.2, 230, 60], [1.5, 252, 82], [2.4, H.x, H.y]])) : (([x, y]) => ({ x, y }))(kf(t, [[9.2, H.x, H.y], [10.4, 230, 156], [12.4, 160, 106]])); misina(c, uc, p, t < 2.4 ? 0 : t < 3.4 ? 8 : 0);
        for (let i = 0; i < 16; i++) { c.fillStyle = "#E8B84A"; c.beginPath(); c.arc(214 + RND(i) * 104, 196 + RND(i + 8) * 5, 2, 0, TAU); c.fill(); }
        const y2 = { x: p.x + 26 + kf(t, [[8.4, 0], [9.2, 16], [10, 0]])[0], y: p.y + 2 }, f = kf(t, [[3.4, 440, 168], [6, 320, 180], [7.6, 292, 186], [8.4, y2.x, y2.y]]), em = t > 7 && t < 8.4 ? Math.sin(t * 9) * 2 : 0; misina(c, p, y2, 1); TK.kursun(c, p.x, p.y, 7);
        if (t < 8.4) { TK.igne(c, y2.x - em, y2.y - 6, 5); c.strokeStyle = "#fff"; c.lineWidth = .8; c.beginPath(); c.moveTo(y2.x, y2.y - 1); c.lineTo(y2.x + 9 + em, y2.y - 2); c.stroke(); c.fillStyle = "#C9763A"; c.beginPath(); c.arc(y2.x + 10 + em, y2.y - 2, 4, 0, TAU); c.fill(); if (t > 3.4) agizda(c, "sazan", f[0] + (t > 7.4 ? 6 : 0), f[1], 112, t, { hiz: 3.6, aci: -.2 }); } else agizda(c, "sazan", y2.x, y2.y, 112, t, { hiz: 10, genlik: 1.6, aci: .1 });
        if (t > 6 && t < 8.4) kabarcik(c, 316, 170, T, 3); sicra(c, 252, 82, ara(t, 1.5, 2.2)); vurus(c, y2.x, y2.y, ara(t, 8.4, 9));
      } },
    fly: { ad: "Sinek avı", alt: "Sinek akıntıyla doğal süzülür", y: ["kiyi"], tatli: 1, tur: "derealabalik", isik: "gol", ufuk: 92, kumTon: "rgba(12,62,66,.35)", dip: (x) => 198 + Math.sin(x * .06) * 4,
      sabit: (c) => { c.fillStyle = "#7E9A5E"; c.beginPath(); c.moveTo(0, 76); c.quadraticCurveTo(50, 72, 76, 94); c.lineTo(90, 210); c.lineTo(0, 230); c.fill(); kaya(c, 214, 204, 64, 104); kaya(c, 262, 206, 40, 30, 1); for (let i = 0; i < 16; i++) kaya(c, 100 + i * 18, 204 + (i % 3) * 4, 16 + RND(i) * 12, 6 + RND(i + 4) * 7, i % 2); },
      faz: [[3, "İpi havada açarak akıntının yukarısına at."], [3.2, "Sineği sürüklemeden, akıntının hızında aşağı süzdür."], [1.8, "Alabalık taşın arkasındaki durgun suda bekler."], [1.2, "Yüzeye kalkıp sineği aldı: kamışı hafifçe kaldır."], [2.6, "İnce uç ipi: yormadan zorlama."]],
      ciz(c, t, T, s) {
        c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.3; for (let i = 0; i < 10; i++) { const x = 380 - ((RND(i) * 400 + T * (46 + 20 * RND(i + 2))) % 400), y = 102 + RND(i + 11) * 84; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y); c.stroke(); }
        const sal = t < 2.4 ? Math.cos(t * 3.9) : 0, aci = t < 2.4 ? 1.35 + sal * .55 : kf(t, [[2.4, .85], [8, .6], [8.3, 1.2], [11.8, 1.15]])[0], uc = kisi(c, 40, 76, aci, t > 8 ? 1.1 : 0, { boy: 84 });
        const F = t < 2.4 ? { x: uc.x + 120 * Math.sin(t * 3.9 - .9) * -1 + 40, y: 30 + 14 * Math.cos(t * 7.8) } : (([x, y]) => ({ x, y }))(kf(t, [[2.4, 250, 40], [3, 330, 92], [8, 180, 92], [9, 168, 108], [11.8, 122, 98]])); if (t > 3 && t < 8) F.y = dalgaY(s, F.x, T) - 2;
        c.strokeStyle = "#F0C24A"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(uc.x, uc.y); if (t < 2.4) c.bezierCurveTo(uc.x + sal * 60, uc.y - 26, F.x + sal * 60, F.y - 26, F.x, F.y); else c.quadraticCurveTo((uc.x + F.x) / 2, Math.max(uc.y, F.y) - (t > 8 ? 20 : 4), F.x, F.y); c.stroke();
        c.fillStyle = "#7A4A24"; c.beginPath(); c.ellipse(F.x, F.y - 1, 4, 2, 0, 0, TAU); c.fill(); c.strokeStyle = "#F4F8F8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(F.x, F.y - 2); c.lineTo(F.x - 3, F.y - 7); c.moveTo(F.x, F.y - 2); c.lineTo(F.x + 3, F.y - 7); c.stroke();
        const f = kf(t, [[6.4, 152, 164], [7.6, 170, 120], [8, F.x, F.y + 4]]); if (t < 8) agizda(c, "derealabalik", f[0], f[1] + Math.sin(T * 2) * 1.5, 80, t, { yon: 1, hiz: 6, aci: t > 6.4 ? -.5 * ara(t, 6.4, 7.4) : 0 }); else agizda(c, "derealabalik", F.x, F.y + 5, 80, t, { hiz: 13, genlik: 1.7, aci: .35 });
        sicra(c, 180, 92, ara(t, 7.9, 8.8)); vurus(c, F.x, F.y + 5, ara(t, 8, 8.6));
      } },
    yayin_dip: { ad: "Yayın takımı", alt: "Derin çukur, güçlü takım", y: ["kiyi", "tekne"], tatli: 1, tur: "yayin", isik: "golgece", ufuk: 78, kumTon: "rgba(6,34,40,.5)", dip: (x) => 178 + 28 * Math.exp(-Math.pow((x - 236) / 70, 2)),
      sabit: (c) => { c.fillStyle = "#26402F"; c.beginPath(); c.moveTo(0, 70); c.quadraticCurveTo(60, 66, 84, 80); c.lineTo(104, 200); c.lineTo(0, 230); c.fill(); c.strokeStyle = "#4A3A28"; c.lineCap = "round"; c.lineWidth = 15; c.beginPath(); c.moveTo(372, 146); c.lineTo(286, 194); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(330, 168); c.lineTo(318, 134); c.moveTo(306, 182); c.lineTo(284, 160); c.stroke(); },
      faz: [[2.2, "Yemi derin çukura, devrik ağacın yakınına bırak."], [3.4, "Gece ve bulanık suda daha hareketlidir."], [2.4, "Bıyıklarıyla yemi bulur."], [1, "Vuruşta hemen, sertçe iğnele."], [3, "Engelin içine sokmadan uzaklaştır."]],
      ciz(c, t, T) {
        const uc = kisi(c, 42, 73, kf(t, [[0, 1.6], [1, .6], [8, .5], [8.2, 1.1], [12, 1]])[0], t > 8 ? 1.4 : .05), p = (([x, y]) => ({ x, y }))(kf(t, [[0, uc.x, uc.y + 12], [1, 206, 78], [2.2, 216, 198], [8, 216, 198], [9.6, 184, 158], [12, 140, 112]])); misina(c, uc, p, t < 1 ? -6 : 0, { w: 1.6 });
        const y2 = { x: p.x + 20, y: p.y - 2 }; misina(c, p, y2, 0); TK.kursun(c, p.x, p.y, 7); const f = kf(t, [[2.6, 420, 176], [5.6, 316, 190], [8, y2.x, y2.y]]);
        if (t < 8) { for (let i = 0; i < 4; i++) { c.strokeStyle = "#C9796B"; c.lineWidth = 2; c.beginPath(); c.moveTo(y2.x, y2.y); c.quadraticCurveTo(y2.x + 4 + i, y2.y + 4 - i * 3, y2.x + 9, y2.y + 5 - i * 4 + Math.sin(T * 5 + i) * 2); c.stroke(); } if (t > 2.6) agizda(c, "yayin", f[0], f[1], 170, t, { hiz: 3, genlik: 1.2 }); } else agizda(c, "yayin", y2.x, y2.y, 170, t, { hiz: 8, genlik: 1.8, aci: .22 });
        sicra(c, 206, 78, ara(t, 1, 1.8)); vurus(c, y2.x, y2.y, ara(t, 8, 8.7));
      } },
    derin_gece: { ad: "Derin su gece avı", alt: "Işıklı çubukla 300–600 metre", y: ["tekne"], tur: "kilic", isik: "derin", acik: 1, ufuk: 40, ay: 0, dip: null,
      faz: [[3, "Gece, yemi ışıklı çubukla 300–600 metreye indir."], [3.4, "Dipten yukarıda, akıntıyla birlikte sürüklensin."], [1.6, "Işığa ve kokuya gelir."], [3.4, "Uzun ve sabırlı bir mücadele başlar. Boy, kota ve dönem kuralını önceden kontrol et."]],
      ciz(c, t, T) {
        c.save(); c.translate(150, 40); c.scale(.62, .62); const tu = tekne(c, 0, 0, T, { aci: .5, egim: t > 8 ? 1 : .1, boy: 62, ky: 64 }); c.restore(); const u = { x: 150 + tu.x * .62, y: 40 + tu.y * .62 }, d = kf(t, [[0, 50], [3, 150], [8, 156], [9, 176], [11.4, 140]])[0], X = 186 + Math.sin(T * .5) * 7; misina(c, u, { x: X, y: d }, 0);
        c.fillStyle = "rgba(205,230,240,.55)"; c.font = "600 9px Archivo,system-ui,sans-serif"; for (let i = 1; i < 6; i++) { const y = 40 + i * 31; c.fillRect(0, y, 7, 1); c.fillText(i * 100 + " m", 11, y + 3); }
        const g = c.createRadialGradient(X, d - 22, 1, X, d - 22, 34); g.addColorStop(0, "rgba(150,255,205,.95)"); g.addColorStop(.25, "rgba(90,230,180,.4)"); g.addColorStop(1, "rgba(90,230,180,0)"); c.fillStyle = g; c.beginPath(); c.arc(X, d - 22, 34, 0, TAU); c.fill();
        const f = kf(t, [[3, 470, 200], [6, 330, 172], [8, X, d + 5]]); if (t < 8) { B(c, "kalamar", X + 9, d + 6, 28, T, { hiz: 4 }); if (t > 3) agizda(c, "kilic", f[0] + 6, f[1], 150, t, { hiz: 5 }); } else agizda(c, "kilic", X, d + 5, 150, t, { hiz: 9, genlik: 1.6, aci: .3 * Math.sin(t) }); vurus(c, X, d + 5, ara(t, 8, 8.7)); parcacik(c, this, T * 2);
      } },
    yengec_sepet: { ad: "Yengeç sepeti", alt: "Yemli sepeti dibe bırak", y: ["kiyi", "tekne"], tur: "mavi_yengec", ufuk: 80, dip: (x) => 198 + Math.sin(x * .04) * 3, sabit: (c) => { iskeleCiz(c); }, otlar: [[300, 12, 30], [340, 9, 24]],
      faz: [[2.2, "Sepete balık başı koy, sığ ve çamurlu dibe bırak."], [4.4, "15–30 dakika bekle. Yengeç kokuya gelir."], [2.8, "Yavaşça ve sarsmadan yukarı çek."], [1.8, "Kıskaçlarının arkasından tutarak al."]],
      ciz(c, t, T) { sepetCiz(c, t, T, "mavi_yengec", 52); } },
    kerevit_sepet: { ad: "Kerevit sepeti", alt: "Akşam bırak, sabah topla", y: ["kiyi", "tekne"], tatli: 1, tur: "kerevit", isik: "golgece", ufuk: 80, kumTon: "rgba(6,34,40,.5)", dip: (x) => 198 + Math.sin(x * .04) * 3, sabit: (c) => { iskeleCiz(c); kaya(c, 262, 206, 40, 16, 1); kaya(c, 312, 206, 54, 26, 1); }, otlar: [[336, 14, 70]],
      faz: [[2.2, "Önce izin durumunu öğren. Sepeti akşamüstü taşlı kıyıya bırak."], [4.4, "Kerevit gece beslenir, yeme gelir."], [2.8, "Ertesi sabah yavaşça topla."], [1.8, "Boyu tutmayanı ve yumurtalı dişiyi hemen bırak."]],
      ciz(c, t, T) { sepetCiz(c, t, T, "kerevit", 46); } },
  };
  function sepetCiz(c, t, T, id, en) {
    const y = kf(t, [[0, 86], [2, 196], [6.6, 196], [9.4, 84], [11.2, 82]])[0], X = 132; kisi(c, 46, 61, 0, 0, { kamissiz: 1 }); misina(c, { x: 62, y: 33 }, { x: X, y: 58 }, -4, { w: 1.8 }); misina(c, { x: X, y: 58 }, { x: X, y: y - 32 }, 0, { w: 1.8 });
    const yer = (i, a, b, s) => { const f = kf(t, [[1.6 + i * .8, 400 + i * 30], [5 + i * .5, a]]); const ic = t > 6.4; return { x: ic ? X + b : f[0], y: (ic ? y : 196) - 9 }; };
    const L = [yer(0, X + 6, 6), yer(1, X - 14, -14)]; L.forEach((p, i) => { if (t > 1.6 + i * .8) B(c, id, p.x, p.y + (t < 6 ? Math.abs(Math.sin(T * 7 + i)) * -1.5 : 0), en, T + i, { yon: i ? 1 : -1 }); });
    c.fillStyle = "#C98A72"; c.beginPath(); c.ellipse(X, y - 5, 7, 4, 0, 0, TAU); c.fill(); c.strokeStyle = "#E9F1F4"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, y, 34, 6, 0, 0, TAU); c.stroke(); c.globalAlpha = .75; c.lineWidth = .9; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(X + i * 10, y + 4); c.lineTo(X + i * 7, y - 22); } c.stroke(); c.globalAlpha = 1; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, y - 22, 23, 4.5, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(X - 23, y - 22); c.lineTo(X, y - 34); c.lineTo(X + 23, y - 22); c.stroke();
  }

  /* ---------- deniz okuma ---------- */
  // Kıyı solda, açık deniz sağda. Dalga açıktan gelir; dip sığlaştıkça dikleşir ve setin üstünde kırılır.
  const KD = (x) => 60 + 96 * yum(ara(x, 62, 168)) - 47 * Math.exp(-Math.pow((x - 224) / 27, 2)) + 48 * yum(ara(x, 232, 330)) + Math.sin(x * .09) * .8;
  const KU = 84;
  let KF = null;
  function kumsalFaz() { if (KF) return KF; KF = [0]; for (let x = 1; x <= G; x++) { const d = Math.max(5, KD(x) - KU); KF[x] = KF[x - 1] + .55 / Math.sqrt(d); } return KF; }
  S.kumsal = { ad: "Kumsal ve deniz okuma", ufuk: KU, ufukArka: KU + 12, kay: 14, dip: KD, gizli: 1, dongu: 12, otlar: [[330, 12, 22]],
    ciz(c, t, T, s, o) {
      const F = kumsalFaz(), b = o.dalga == null ? 1 : o.dalga, A0 = [2.6, 6, 9.5][b], K = IK.gunduz;
      // Küçük dalga setten kırılmadan geçer, büyüğü setin üstünde kırılır
      const setK = [0, 1, 1][b], gen = (x) => { const once = A0 * (1 + .55 * Math.exp(-Math.pow((x - 232) / 26, 2))), sonra = A0 * (setK ? .5 : .95), q = yum(ara(x, 176, 226)), k = yum(ara(x, 78, 112)); return kar(sonra * (1 + .5 * Math.exp(-Math.pow((x - 116) / 16, 2))), once, q) * k; };
      const su = [], fz = (x) => F[Math.round(kis(x, 0, G))] + T * 1.7;
      for (let x = 60; x <= G; x += 3) { const v = Math.pow((1 + Math.cos(fz(x) * 2.1)) / 2, 2.2); su.push([x, KU - gen(x) * (v * 1.5 - .5)]); }
      c.save(); c.beginPath(); c.moveTo(0, -20); c.lineTo(G, -20); for (let x = G; x >= 0; x -= 3) c.lineTo(x, KD(x)); c.closePath(); c.clip(); // su yalnız kumun üstünde
      const sg = c.createLinearGradient(0, KU - 14, 0, KU + 16); sg.addColorStop(0, "#CDEAF1"); sg.addColorStop(1, K.su[0]); c.fillStyle = sg; c.beginPath(); c.moveTo(60, KU + 14); su.forEach((p) => c.lineTo(p[0], p[1])); c.lineTo(G, KU + 14); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 1.8; c.beginPath(); su.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
      // köpük: tepe kırılma bölgesindeyken
      c.fillStyle = "#fff"; const kop = (x0, x1, g, n) => { for (let i = 0; i < n; i++) { const x = kar(x0, x1, (i + .5) / n), v = Math.pow((1 + Math.cos(fz(x) * 2.1)) / 2, 3), z = Math.sin((x - x0) / (x1 - x0) * Math.PI); c.globalAlpha = Math.min(1, v * z * 1.5); if (c.globalAlpha > .04) { c.beginPath(); c.arc(x + Math.sin(T * 6 + i) * 1.6, KU - gen(x) * (v * 1.5 - .5) - 1 + Math.sin(i * 3.1 + T * 5) * 1.8, g * (.6 + .7 * RND(i)), 0, TAU); c.fill(); } } c.globalAlpha = 1; };
      if (setK) { kop(180, 240, b === 2 ? 4.4 : 3.2, 34); c.globalAlpha = .3; for (let i = 0; i < 14; i++) { const q = (T * .5 + RND(i)) % 1; c.beginPath(); c.arc(190 + RND(i + 7) * 44 - q * 8, KU + 3 + q * 13, 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      kop(84, 124, b ? 3 : 2, 24); c.restore();
      const dm = c.createLinearGradient(66, 0, 100, 0); dm.addColorStop(0, "rgba(140,108,60,0)"); dm.addColorStop(1, "rgba(140,108,60,.5)"); c.strokeStyle = dm; c.lineWidth = 4; c.beginPath(); for (let x = 66; x <= 100; x += 2) x > 66 ? c.lineTo(x, KD(x) + 2) : c.moveTo(x, KD(x) + 2); c.stroke(); // ıslak kum
      // oluktaki akıntı ve balıklar
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4; c.lineCap = "round"; for (let i = 0; i < 4; i++) { const q = (T * .22 + i / 4) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .8; c.beginPath(); c.moveTo(188 - q * 34, 126 + i * 5); c.quadraticCurveTo(180 - q * 34, 123 + i * 5, 172 - q * 34, 126 + i * 5); c.stroke(); } c.globalAlpha = 1;
      const X = 172 + Math.sin(T * .55) * 14, yon = Math.cos(T * .55) > 0 ? 1 : -1; B(c, "levrek", X, 122 + Math.sin(T * .9) * 3, 56, T, { yon, hiz: 6 }); B(c, "mirmir", 190 - Math.sin(T * .4) * 12, 141, 38, T + 2, { yon: Math.cos(T * .4) > 0 ? -1 : 1, hiz: 5, aci: 0 });
      for (let i = 0; i < 3; i++) B(c, "kefal", 296 + Math.sin(T * .35 + i * .5) * 30, 116 + i * 13, 40, T + i, { hiz: 6, alfa: .85, yon: Math.cos(T * .35 + i * .5) > 0 ? 1 : -1 });
      kisi(c, 34, 62, .72, .05, { boy: 74 });
      const v = o.sec; if (v != null) { const N = NOK[v]; c.strokeStyle = "#fff"; c.lineWidth = 2; const r = 7 + 2.5 * Math.sin(T * 4); c.beginPath(); c.arc(N.x, N.y, r + 3, 0, TAU); c.stroke(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(N.x, N.y, r, 0, TAU); c.fill(); }
    } };
  const NOK = [
    { ad: "Kıyı kırılması", x: 104, y: 84, m: "Dalga kıyıda son kez kırılır, kumu karıştırır. Hemen önündeki küçük çukur, yemin toplandığı yerdir. Uzağa atmadan önce burayı dene." },
    { ad: "Oluk", x: 168, y: 134, m: "Kıyı ile set arasındaki kıyıya paralel çukur. Köpüksüz ve daha koyu görünür. Balık yem ararken oluk boyunca gidip gelir; yengeç ve kum canlıları burada birikir." },
    { ad: "Kum seti", x: 224, y: 98, m: "Kıyıya paralel sığ kum sırtı. Açıkta tek başına duran beyaz köpük çizgisi seti gösterir. Köpük nerede kesiliyorsa set orada bitiyor demektir." },
    { ad: "Setin arkası", x: 294, y: 128, m: "Setten sonra dip yeniden derinleşir. Yemi setin üstüne değil, hemen önüne ya da arkasına bırak: takım orada durur, köpükte sürüklenmez." },
  ];
  // Üstten görünüş: köpük çizgisindeki boşluk, suyun açığa döndüğü kanaldır
  S.kanal = { ad: "Üstten kanal", ufuk: 0, gizli: 1, dongu: 12, dip: null,
    hazir(c) {
      const g = c.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, "#0E5E8C"); g.addColorStop(.42, "#348DB3"); g.addColorStop(.62, "#6DB9D1"); g.addColorStop(.8, "#A9DAE4"); c.fillStyle = g; c.fillRect(0, 0, G, Y);
      c.fillStyle = "rgba(205,226,215,.5)"; for (const [x, w] of [[74, 104], [292, 100]]) { c.beginPath(); c.ellipse(x, 92, w, 17, 0, 0, TAU); c.fill(); }
      const k = c.createLinearGradient(0, 40, 0, 190); k.addColorStop(0, "rgba(8,60,98,0)"); k.addColorStop(.4, "rgba(8,60,98,.55)"); k.addColorStop(1, "rgba(8,60,98,.3)"); c.fillStyle = k; c.beginPath(); c.moveTo(150, 176); c.quadraticCurveTo(170, 120, 158, 40); c.lineTo(212, 40); c.quadraticCurveTo(200, 120, 222, 176); c.fill();
      c.fillStyle = "#EADFC6"; c.beginPath(); c.moveTo(0, 230); c.lineTo(0, 192); for (let x = 0; x <= G; x += 6) c.lineTo(x, 190 + Math.sin(x * .03) * 5 - 10 * Math.exp(-Math.pow((x - 186) / 40, 2))); c.lineTo(G, 230); c.fill(); for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? "rgba(120,95,50,.25)" : "rgba(255,255,255,.4)"; c.beginPath(); c.arc(RND(i) * G, 204 + RND(i + 50) * 26, .8, 0, TAU); c.fill(); }
    },
    ciz(c, t, T) {
      c.lineCap = "round"; const bos = (x) => 1 - Math.exp(-Math.pow((x - 186) / 34, 2) * 1.2) > .55;
      for (let k = 0; k < 5; k++) { const q = (T * .11 + k / 5) % 1, y = 14 + q * 170, seti = Math.exp(-Math.pow((y - 94) / 22, 2)), ky = Math.exp(-Math.pow((y - 176) / 12, 2)); c.strokeStyle = "#fff"; c.globalAlpha = .24 * (1 - q * .4); c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= G; x += 8) { const yy = y + Math.sin(x * .04 + k) * 3; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
        c.fillStyle = "#fff"; for (let i = 0; i < 74; i++) { const x = i * 4.95; const a = Math.max(bos(x) ? seti : 0, ky * (bos(x) ? 1 : .5)); if (a < .06) continue; c.globalAlpha = a * .9; c.beginPath(); c.arc(x + RND(i + k * 9) * 4, y + Math.sin(x * .04 + k) * 3 + (RND(i + 31 + k) - .5) * 9, 1.6 + RND(i + 3) * 2.8, 0, TAU); c.fill(); } }
      // geri dönen su: yanlardan toplanır, kanaldan açığa çıkar
      const yol = (q, s) => (q < .45 ? { x: 186 + s * kar(130, 14, q / .45), y: 166 - 4 * Math.sin(q * 7) } : { x: 186 + s * kar(14, 6, (q - .45) / .55), y: kar(166, 34, (q - .45) / .55) }); c.globalAlpha = 1;
      for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const q = (T * .13 + i / 12) % 1, a = yol(q, s), b = yol(Math.min(1, q + .035), s); c.globalAlpha = Math.sin(q * Math.PI); c.strokeStyle = "#06263F"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); const an = Math.atan2(b.y - a.y, b.x - a.x); c.beginPath(); c.moveTo(b.x - Math.cos(an - .6) * 5, b.y - Math.sin(an - .6) * 5); c.lineTo(b.x, b.y); c.lineTo(b.x - Math.cos(an + .6) * 5, b.y - Math.sin(an + .6) * 5); c.stroke(); } c.globalAlpha = 1;
    } };
  // Dip yapısı: dört zemin
  const dipSahne = (o) => Object.assign({ gizli: 1, dongu: 14, ufuk: 34, acik: 1 }, o);
  S.dip_kum = dipSahne({ ad: "Kum", dip: (x) => 178 + Math.sin(x * .17) * 1.6, ciz(c, t, T) { c.strokeStyle = "rgba(120,95,50,.35)"; c.lineWidth = 1.3; for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= G; x += 6) { const y = 188 + k * 10 + Math.sin(x * .1 + k) * 2; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } B(c, "mirmir", 118 + Math.sin(T * .4) * 30, 160, 84, T, { hiz: 5, aci: -.12, yon: Math.cos(T * .4) > 0 ? 1 : -1 }); B(c, "barbun", 252 + Math.sin(T * .3) * 22, 166, 72, T + 1, { hiz: 5, yon: Math.cos(T * .3) > 0 ? 1 : -1 }); B(c, "dil", 200, 188, 58, T * .4, { genlik: .25, alfa: .9 }); kabarcik(c, 128, 172, T, 3); } });
  S.dip_kaya = dipSahne({ ad: "Kayalık", dip: (x) => 204, sabit: (c) => { kaya(c, 60, 214, 150, 112, 1); kaya(c, 178, 216, 110, 60); kaya(c, 306, 216, 150, 132, 1); kaya(c, 240, 216, 60, 40, 1); }, otlar: [[176, 9, 20], [250, 7, 18]], ciz(c, t, T) { B(c, "sargoz", 166 + Math.sin(T * .5) * 26, 112, 78, T, { yon: Math.cos(T * .5) > 0 ? 1 : -1 }); B(c, "karagoz", 210 + Math.sin(T * .4 + 2) * 26, 146, 64, T + 1, { yon: Math.cos(T * .4 + 2) > 0 ? 1 : -1 }); B(c, "iskorpit", 122, 168, 54, T * .3, { genlik: .2 }); B(c, "muren", 262, 182, 66, T * .5, { genlik: .5 }); } });
  S.dip_cayir = dipSahne({ ad: "Deniz çayırı", dip: (x) => 198, otlar: [[24, 16, 66], [84, 16, 74], [142, 16, 62], [200, 16, 76], [258, 16, 66], [318, 18, 78]], ciz(c, t, T) { B(c, "isparoz", 120 + Math.sin(T * .4) * 34, 106, 76, T, { yon: Math.cos(T * .4) > 0 ? 1 : -1 }); B(c, "isparoz", 150 + Math.sin(T * .4 - .2) * 34, 126, 66, T + 1, { yon: Math.cos(T * .4 - .2) > 0 ? 1 : -1 }); B(c, "subye", 262 + Math.sin(T * .3) * 14, 124, 72, T, { hiz: 2, genlik: .4 }); } });
  S.dip_sinir = dipSahne({ ad: "Kum ve kaya sınırı", dip: (x) => 192 + Math.sin(x * .06) * 2, sabit: (c) => { kaya(c, 296, 206, 160, 104, 1); kaya(c, 212, 206, 70, 42); kaya(c, 172, 204, 30, 14, 1); }, otlar: [[210, 8, 18], [352, 8, 26]], ciz(c, t, T) { B(c, "cipura", 118 + Math.sin(T * .4) * 24, 160, 92, T, { aci: -.14 * Math.sign(-Math.cos(T * .4)), yon: Math.cos(T * .4) > 0 ? 1 : -1 }); B(c, "mercan", 206 + Math.sin(T * .35 + 1) * 24, 122, 66, T + 1, { yon: Math.cos(T * .35 + 1) > 0 ? 1 : -1 }); c.setLineDash([5, 5]); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(160, 70); c.lineTo(160, 206); c.stroke(); c.setLineDash([]); } });

  /* ---------- oynatıcı ---------- */
  const durgun = matchMedia("(prefers-reduced-motion: reduce)");
  const acik = new Set(); let kareNo = 0, son = 0;
  const izle = new IntersectionObserver((L) => L.forEach((e) => { const o = e.target.__s; if (!o) return; o.gor = e.isIntersecting; if (o.gor) { o.kirli = true; basla(); } }), { rootMargin: "40px" });
  function basla() { if (!kareNo) { son = 0; kareNo = requestAnimationFrame(tur); } }
  function tur(su) {
    kareNo = 0; const dt = son ? Math.min(.05, (su - son) / 1000) : 0; son = su; let sur = false; const pen = document.querySelector("dialog[open]"); // pencere açıkken arkadaki sahne bekler
    for (const o of acik) { if (!o.cv.isConnected) { izle.unobserve(o.cv); acik.delete(o); continue; } if (!o.gor || (pen && !pen.contains(o.cv))) continue; const oynar = !o.dur && !durgun.matches; if (oynar) { o.t = (o.t + dt) % o.top; o.T += dt; } if (oynar || o.kirli) { o.kirli = false; o.kare(); } if (oynar) sur = true; }
    if (sur) kareNo = requestAnimationFrame(tur);
  }
  if (window.document) document.addEventListener("close", basla, true);
  function kur(cv, id, o) {
    const s = S[id]; if (!s) return null;
    if (!s.ciz) return null;
    const bas = [0]; (s.faz || []).forEach((f) => bas.push(bas[bas.length - 1] + f[0]));
    const st = { cv, gor: false, kirli: true, dur: false, T: 3, t: 0, top: s.faz ? bas[bas.length - 1] : s.dongu, ek: Object.assign({}, o), kare };
    const c = cv.getContext("2d"); const kay = s.kay != null ? s.kay : s.gizli ? 0 : 14; let arkaT = null, onT = null, en = 0, sonF = -1; // kay: üstte kamışa yer açar
    function kare() {
      const w = cv.clientWidth; if (!w) return;
      const r = Math.min(window.devicePixelRatio || 1, st.ek.net || (st.ek.tek ? 2 : 2.5)), gW = Math.round(w * r), gH = Math.round(gW * Y / G);
      if (en !== gW) { en = gW; cv.width = gW; cv.height = gH; const yap = (f) => { const t = document.createElement("canvas"); t.width = gW; t.height = gH; const a = t.getContext("2d"); a.setTransform(gW / G, 0, 0, gW / G, 0, kay * gW / G); f(a); return t; }; arkaT = yap((a) => (s.hazir ? s.hazir(a) : arka(a, s))); onT = s.hazir ? null : yap((a) => { dipCiz(a, s); if (s.sabit) s.sabit(a); }); }
      const olcek = () => c.setTransform(gW / G, 0, 0, gW / G, 0, kay * gW / G); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(arkaT, 0, 0); olcek(); c.lineCap = "round";
      if (!s.hazir) { huzme(c, s, st.T); parcacik(c, s, st.T); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(onT, 0, 0); olcek(); if (id !== "kumsal") yuzey(c, s, st.T); (s.otlar || []).forEach((k) => ot(c, k[0], s.dip ? s.dip(k[0]) : Y, k[1], k[2], st.T, /gece/.test(s.isik || "") ? "#235B4A" : "")); }
      c.save(); s.ciz(c, st.t, st.T, s, st.ek); c.restore();
      if (st.ek.tek) { en = 0; arkaT = onT = null; } // tek kare: katmanlar bellekte kalmasın
      if (s.faz && st.ek.faz) { let f = 0; while (f < s.faz.length - 1 && st.t >= bas[f + 1]) f++; st.ek.ilerle && st.ek.ilerle(f, ara(st.t, bas[f], bas[f + 1])); if (f !== sonF) { sonF = f; st.ek.faz(f, s.faz[f][1]); } }
    }
    cv.__s = st; acik.add(st); izle.observe(cv);
    // Çizimler hazır olunca durgun kare de yenilensin
    if (window.BR_CIZIM) [s.tur, ...(s.turler || ["istavrit", "kefal", "levrek", "mirmir", "barbun", "dil", "sargoz", "karagoz", "iskorpit", "muren", "isparoz", "subye", "cipura", "mercan", "kupes", "palamut", "kalamar"].filter((x) => String(s.ciz).includes('"' + x + '"')))].forEach((x) => { const r = x && BR_CIZIM.yukle(x); if (r) r.soz.then(() => { st.kirli = true; basla(); }); });
    basla();
    return { git(f) { st.t = durgun.matches || st.dur ? kar(bas[f], bas[f + 1], .72) : bas[f] + .01; st.kirli = true; basla(); }, dur(v) { st.dur = v; st.kirli = true; basla(); }, get duruyor() { return st.dur; }, ayar(k, v) { st.ek[k] = v; st.kirli = true; basla(); }, birak() { acik.delete(st); izle.unobserve(cv); }, sahne: s };
  }
  durgun.addEventListener && durgun.addEventListener("change", () => { acik.forEach((o) => (o.kirli = true)); basla(); });

  const LISTE = Object.keys(S).filter((k) => !S[k].gizli);
  window.BR_STIL = { S, LISTE, NOK, kur, durgun, C: { kaya, ot, kisi, tekne, kamis, sicra, vurus, TK } };
})();
