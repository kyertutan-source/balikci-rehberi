// "Olta sende" provasının kuralları: atış, yemin suda davranışı, balığın ilgisi, vuruş, tasma, mücadele.
// Çizim ve ekran prova.js içinde. Burada zaman dışarıdan verilir; aynı kurallar testte ve kendi oynayan örnekte çalışır.
// Doğru hareket teknikler.js metnindeki öğüttür. Süreler, balığın yeri ve gücü temsilîdir, ölçüm değildir.
// Uzunluk birimi çizim birimidir: x kıyıdan açığa, d su yüzünden aşağı.
(function () {
  "use strict";
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), kar = (a, b, q) => a + (b - a) * q, can = (x, m, g) => Math.exp(-Math.pow((x - m) / g, 2));
  const yum = (q) => { q = kis(q, 0, 1); return q * q * (3 - 2 * q); };
  // Dip derinliği
  const DIP = {
    samandira: (x) => 215 + 14 * Math.sin(x * .02),
    spin: (x) => 90 + 160 * yum((x - 70) / 330) + 8 * Math.sin(x * .05),
    dip: (x) => 30 + 215 * yum((x - 60) / 470) + 62 * can(x, 330, 46) - 34 * can(x, 442, 34),
    jig: (x) => 285 + 9 * Math.sin(x * .03),
  };
  const OLUK = [285, 375], UC = { samandira: 118, spin: 112, dip: 112, jig: 196 }, KURSUN = [30, 60, 100];
  // Dalga ve rüzgâra göre yerinde duracak kurşun (temsilî)
  const gerekli = (o) => 18 + (o.dalga || 0) * 48 + (o.ruzgar || 0) * .7;

  function yeni(o) {
    const r = o.rnd || Math.random, tek = o.tek, dip = DIP[tek], ruz = Math.min(45, o.ruzgar || 0);
    const s = { tek, dip, evre: "at", t: 0, q: 0, guc: 0, yem: { x: UC[tek], d: -60 }, hx: 0, x0: 0, kat: 0, balik: { x: 700, d: 100, yon: -1 }, ilgi: 0, ger: 0, kalan: 1, kac: false, uc: 0, titre: 0, olay: [], sonuc: null, kursun: o.kursun || 60, kayma: 0, ipucu: "", dal: false, dipte: false };
    let tDur = 0, tSar = 0, tDip = 0, tBos = 0, tKac = 1.6, sonTik = 0, T1 = 0, PEN = 0, hareket = 0, onceki = 0, takili = 0, tepki = 0, tut = 0, bekle = 0, x1 = 0, d1 = 0;
    const ol = (ad) => s.olay.push(ad);
    function bitir(tuttu, neden) { s.evre = "son"; s.t = 0; s.dal = false; s.sonuc = { tuttu, neden, tepki: tepki ? Math.round(tepki * 100) / 100 : null, boy: tuttu && o.boyMin ? Math.max(5, Math.round(o.boyMin * (.72 + r() * .75))) : null }; ol(tuttu ? "tuttu" : "kacti"); }
    function yerlestir() { // her atışta balığın yeri değişir
      const D = dip(s.hx); s.kat = tek === "dip" ? 1 : tek === "jig" ? .84 : tek === "spin" ? .4 + r() * .3 : .28 + r() * .5;
      s.balik = { x: s.hx + 150 + r() * 60, d: D * s.kat - 8, yon: -1 }; s.ilgi = 0; s.ipucu = ""; tDur = tSar = tDip = hareket = takili = bekle = 0; s.t = 0; s.dal = false; s.dipte = false;
    }
    function at(guc) {
      if (s.evre !== "at") return; s.guc = kis(guc, .12, 1); s.q = 0; s.x0 = s.yem.x; const ag = tek === "dip" ? kar(1, .9, (s.kursun - 30) / 70) : 1;
      s.hx = tek === "jig" ? UC.jig : 170 + 400 * s.guc * ag; s.evre = tek === "jig" ? "av" : "ucus"; yerlestir(); if (tek === "jig") { s.yem = { x: UC.jig, d: 4 }; s.hx = UC.jig; ol("sicra"); } else ol("atis");
    }
    function vur() { s.evre = "vurus"; s.t = 0; s.dal = false; sonTik = 0; tut = 0; const yavas = tek === "samandira" || tek === "dip"; T1 = yavas ? 1 + r() * 1.5 : 0; PEN = yavas ? 1.6 : tek === "spin" ? 1.25 : 1.1; if (!yavas) { s.dal = true; ol("dal"); } }
    function kanca(sure) { tepki = Math.max(.05, sure); s.evre = "mucadele"; s.t = 0; s.kalan = 1; s.ger = .4; s.kac = false; tKac = 1 + r(); tBos = 0; x1 = s.yem.x; d1 = s.yem.d; ol("kanca"); }
    function tasma() {
      if (s.evre === "av") { s.ilgi = Math.max(0, s.ilgi - .35); s.uc = 1; ol("bos"); }
      else if (s.evre === "vurus") { if (!s.dal) bitir(false, "erken"); else if (tek === "spin") bitir(false, "sert"); else kanca(s.t - T1); }
    }
    function adim(dt, g) {
      g = g || {}; const Y = s.yem, D = dip(Y.x); s.t += dt; s.titre = Math.max(0, s.titre - dt * 4); let ucH = .06;
      if (s.evre === "ucus") {
        s.q += dt / (.65 + s.guc * .5); const q = Math.min(1, s.q); Y.x = kar(s.x0, s.hx, q); Y.d = kar(-60, 0, q) - Math.sin(q * Math.PI) * (40 + 60 * s.guc);
        if (q >= 1) { s.evre = "av"; s.t = 0; Y.d = 2; ol("sicra"); }
      } else if (s.evre === "av") {
        const sar = !!g.bas && tek !== "jig"; let uygun = false;
        if (sar) Y.x -= (tek === "spin" ? 74 : 120) * dt;
        if (tek === "samandira") {
          Y.x = Math.min(600, Y.x + ruz * .18 * dt); const h = 20 + kis(g.derinlik == null ? .3 : g.derinlik, 0, 1) * (D - 30); Y.d += kis(h - Y.d, -110 * dt, 62 * dt);
          const f = Math.abs(Y.d - D * s.kat); s.ilgi += sar ? -dt : f < 24 ? dt / 2.4 : f < 46 ? dt / 9 : -dt / 5; uygun = true; if (s.t > 6 && f > 40) s.ipucu = Y.d < D * s.kat ? "derin" : "yuzey"; else if (f <= 40) s.ipucu = "";
        } else if (tek === "spin") {
          if (takili > 0) { takili -= dt; ucH = .8; if (takili <= 0) { Y.d -= 26; s.ilgi = 0; tDip = 0; } }
          else {
            if (sar) { Y.d = Math.max(12, Y.d - 30 * dt); tSar += dt; ucH = .28; } else { Y.d = Math.min(D - 2, Y.d + 36 * dt); tDur += dt; }
            if (sar && onceki === 0) { tSar = 0; } if (!sar && onceki === 1) { tDur = 0; }
            if (Y.d > D - 4) { tDip += dt; if (tDip > 1.1) { takili = 1.3; ol("takildi"); } } else tDip = 0;
            const f = Math.abs(Y.d - D * s.kat); s.ilgi += f < 52 ? (sar ? (tSar < 2.2 ? dt / 2.6 : dt / 11) : tDur < 1.3 ? dt / 3 : -dt / 5) : -dt / 9;
            uygun = (!sar && tDur > .2 && tDur < 1.3) || (sar && tSar < .5) || (s.ilgi >= 1 && (bekle += dt) > 4);
            s.ipucu = sar && tSar > 3 ? "duraksa" : !sar && tDur > 2 ? "sar" : f > 60 && s.t > 3 ? (Y.d < D * s.kat ? "batir" : "kaldir") : "";
          }
          onceki = sar ? 1 : 0;
        } else if (tek === "dip") {
          const ind = 70 + s.kursun; if (!s.dipte) { Y.d += ind * dt; if (Y.d >= D - 2) { Y.d = D - 2; s.dipte = true; ol("dibe"); } }
          if (s.dipte) {
            s.kayma = Math.max(0, gerekli(o) - s.kursun) * .7; Y.x -= s.kayma * dt; Y.d = dip(Y.x) - 2; const oluk = Y.x > OLUK[0] && Y.x < OLUK[1];
            s.ilgi += sar ? -dt : (dt / (oluk ? 3 : 7.5)) * (s.kayma > 5 ? .2 : 1); uygun = true; s.ipucu = s.kayma > 5 ? "agir" : !oluk && s.t > 5 ? "oluk" : "";
          }
        } else { // zoka: kamışın ucu parmağı izler
          const k = kis(g.kaldir || 0, 0, 1), h = D - 6 - k * 100, v = h < Y.d ? -Math.min(300 * dt, Y.d - h) : Math.min(96 * dt, h - Y.d);
          Y.d += v; if (v < -1e-3) { hareket = Math.min(1.4, hareket - v / 60); ucH = .5; } const duser = v > .2 * dt; if (Y.d > D * .6) { if (duser) { s.ilgi += (dt / 1.5) * Math.min(1, hareket); hareket = Math.max(0, hareket - dt * .55); } else if (Math.abs(v) < 1e-3) s.ilgi -= dt / 6; }
          s.dipte = Y.d > D - 10; uygun = duser; s.ipucu = s.dipte && s.t > 4 && hareket < .1 ? "oynat" : "";
        }
        s.ilgi = kis(s.ilgi, 0, 1.05);
        const B = s.balik, hx = s.ilgi > .15 ? Y.x + kar(120, 26, yum(s.ilgi)) : Y.x + 130 + 40 * Math.sin(s.t * .5), hd = s.ilgi > .3 ? kar(D * s.kat - 8, Y.d, yum(s.ilgi)) : D * s.kat - 8 + 6 * Math.sin(s.t * .8), e = B.x;
        B.x += kis(hx - B.x, -95 * dt, 95 * dt); B.d += kis(Math.min(hd, dip(B.x) - 9) - B.d, -70 * dt, 70 * dt); if (Math.abs(B.x - e) > .15) B.yon = B.x > e && s.ilgi < .3 ? 1 : -1;
        if (s.ilgi >= 1 && uygun && Math.abs(B.x - Y.x) < 48) vur();
        else if (tek !== "jig" && Y.x < 138) { s.evre = "at"; s.t = 0; s.yem = { x: UC[tek], d: -60 }; ol("kiyida"); }
      } else if (s.evre === "vurus") {
        s.balik.x += (Y.x + 6 - s.balik.x) * Math.min(1, dt * 9); s.balik.d += (Y.d - s.balik.d) * Math.min(1, dt * 9); s.balik.yon = -1;
        if (!s.dal) { if (s.t > sonTik) { s.titre = 1; sonTik = s.t + .24 + r() * .4; ol("tik"); } if (s.t >= T1) { s.dal = true; ol("dal"); } }
        else {
          ucH = 1; if (tek === "samandira") { Y.d += 26 * dt; Y.x += 16 * dt; } if (tek === "spin") { tut = g.bas ? tut + dt : 0; if (tut > .22) { kanca(s.t - T1); } }
          if (s.evre === "vurus" && s.t > T1 + PEN) bitir(false, "gec");
        }
      } else if (s.evre === "mucadele") {
        tKac -= dt; if (tKac <= 0) { s.kac = !s.kac; tKac = s.kac ? .8 + r() * .9 : 1.3 + r() * 1.4; if (s.kac) ol("kacis"); }
        const h = g.bas ? (s.kac ? 1.18 : .56) : s.kac ? .5 : .04; s.ger += (h - s.ger) * (1 - Math.exp(-1.9 * dt)); ucH = kis(s.ger, 0, 1); if (s.kac) s.titre = Math.max(s.titre, .5);
        s.kalan = kis(s.kalan + (g.bas ? (s.kac ? -.015 : -.115) : s.kac ? .05 : 0) * dt, 0, 1.15);
        const ex = tek === "jig" ? UC.jig : 135, q = kis(s.kalan, 0, 1); Y.x = kar(ex, x1, q) + (tek === "jig" ? 14 * Math.sin(s.t * 2) * q : 0); Y.d = kis(kar(6, d1, Math.pow(q, .8)) + (s.kac ? 10 : 0) * Math.sin(s.t * 5), 5, dip(Y.x) - 8); s.balik.x = Y.x; s.balik.d = Y.d; s.balik.yon = -1;
        tBos = s.ger < .14 ? tBos + dt : 0;
        if (s.ger >= 1) bitir(false, "koptu"); else if (tBos > 1.3) bitir(false, "bosluk"); else if (s.kalan <= 0) bitir(true, "");
      }
      s.uc += (ucH - s.uc) * Math.min(1, dt * 10);
    }
    return { s, at, tasma, adim, sifirla() { s.evre = "at"; s.t = 0; s.sonuc = null; s.ilgi = 0; s.ger = 0; s.uc = 0; s.yem = { x: UC[tek], d: -60 }; tepki = 0; } };
  }

  // Kendi oynayan: giriş kartındaki örnek ve testler bunu kullanır. Doğru hareketi yapar.
  function bot(m) {
    const s = m.s, h = bot.h.get(m) || { d: .3, t: 0, tep: .3 }; bot.h.set(m, h);
    return (dt) => {
      h.t += dt; const g = { bas: false, derinlik: h.d, kaldir: 0 }, D = s.dip(s.yem.x);
      if (s.evre === "at" && s.t > .8) m.at(s.tek === "dip" ? .42 : .6);
      else if (s.evre === "av") {
        if (s.tek === "samandira") { h.d += Math.max(-.12 * dt, Math.min(.12 * dt, (s.kat * D - 20) / (D - 30) - h.d)); }
        else if (s.tek === "spin") g.bas = s.yem.d > D * s.kat + 14 || (s.yem.d > D * s.kat - 34 && h.t % 2.3 < 1.4);
        else if (s.tek === "jig") g.kaldir = s.t > 3.2 && h.t % 2.2 < .7 ? 1 : 0;
      } else if (s.evre === "vurus") { if (s.dal) { h.v = (h.v || 0) + dt; if (h.v > h.tep) { if (s.tek === "spin") g.bas = true; else m.tasma(); } } }
      else if (s.evre === "mucadele") { h.v = 0; g.bas = !s.kac && s.ger < .8; }
      if (s.evre !== "vurus") h.v = 0; return g;
    };
  }
  bot.h = new WeakMap();
  window.BR_PROVA_MOTOR = { yeni, bot, DIP, UC, KURSUN, OLUK, gerekli, TEK: ["samandira", "spin", "dip", "jig"] };
})();
