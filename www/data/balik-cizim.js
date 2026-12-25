// Tür çizimleri: her tür kendi gövde oranı, yüzgeç dizilişi, kuyruk biçimi ve deseniyle çizilir.
// Çizimlerin tamamı bu uygulama için kodla üretilir; dışarıdan görsel kullanılmaz.
// TUR tablosunda olmayan türler için çizim yoktur (ciz null döner), eski sade simge gösterilir.
// Balık sola bakar, tuval 300 x 150. Boy oranları türün gövde biçimini gösterir, ölçüm değildir.
(function () {
  "use strict";

  const W = 300, H = 150, X0 = 26, X1 = 234, MY = 74, L = X1 - X0;
  const n1 = (v) => Math.round(v * 10) / 10;
  const kis = (v, a, b) => Math.max(a, Math.min(b, v));

  // Gövde kenarı: [u, yarım yükseklik] noktalarından yumuşak eğri (monoton kübik).
  function egri(P) {
    const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    return (u) => {
      let i = 0; while (i < n - 2 && u > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0], t = kis((u - P[i][0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
    };
  }
  // Baş biçimleri: gövde yüksekliğine oranla üst ve alt kenar
  const BAS = {
    sivri: [[0, .05], [.04, .24], [.12, .52], [.22, .8]],
    orta: [[0, .08], [.035, .32], [.1, .6], [.2, .86]],
    kut: [[0, .2], [.025, .5], [.08, .76], [.18, .94]],
    dik: [[0, .14], [.03, .42], [.09, .78], [.17, .97]],
    duz: [[0, .1], [.04, .2], [.14, .36], [.26, .62]],
  };
  function govde(o) {
    const yh = (o.h * L) / 2, tepe = o.tepe || .38, pd = o.pd || .24;
    const kur = (bas, oran, son) => {
      const B = BAS[bas].filter((p) => p[0] < tepe - .06), P = [...B, [tepe, 1], [tepe + (1 - tepe) * .45, son], [.93, pd * 1.04 / oran], [1, pd / oran]];
      const f = egri(P); return (u) => f(kis(u, 0, 1)) * yh * oran;
    };
    const uo = o.ust || 1;
    return { ust: kur(o.bas || "orta", uo, o.arka || .78), alt: kur(o.cene || o.bas || "orta", 2 - uo, o.arkaAlt || o.arka || .74) };
  }

  function balik(id, o) {
    const G = govde(o), x = (u) => X0 + u * L, k = "b" + id;
    const yU = (u) => MY - G.ust(u), yA = (u) => MY + G.alt(u);
    const R = o.renk, yz = R.yuzgec || R.yan, cizgi = R.cizgi || "#1C3441";
    const N = 44, ust = [], alt = [];
    for (let i = 0; i <= N; i++) { const u = i / N; ust.push([x(u), yU(u)]); alt.push([x(u), yA(u)]); }
    const nok = (a) => a.map((p) => n1(p[0]) + " " + n1(p[1])).join("L");
    const gov = "M" + nok(ust) + "L" + nok(alt.slice().reverse()) + "z";

    // Yüzgeç: taban gövde kenarında, uç yüksekliği b(t); ışınlar ayrı çizgi
    const BIC = {
      dik: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * .82 + .16)), .7) * (1 - .25 * t), // dikenli ön sırt
      yum: (t) => .55 + .45 * Math.sin(Math.PI * (t * .7 + .12)), // yumuşak ışınlı
      esit: (t) => .8 + .2 * Math.sin(Math.PI * t),
      orak: (t) => .16 + .84 * Math.pow(1 - t, 3.2), // önü uzun, arkası kısa
      ucgen: (t) => Math.pow(1 - t, .85) * .92 + .08,
    };
    function yuz(y, yon) {
      const kenar = yon < 0 ? yU : yA, f = BIC[y.b || "yum"], n = Math.max(4, Math.round((y.s - y.a) * L / 5)), lean = y.yat == null ? .5 : y.yat;
      const T = [], U = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, u = y.a + (y.s - y.a) * t, h = f(t) * y.h * L;
        const kok = [x(u), kenar(u) - yon * 1.5];
        const testere = y.b === "dik" ? (i % 2 ? .97 : 1) : 1;
        T.push(kok); U.push([kok[0] + h * lean, kok[1] + yon * (h * testere + 1.5)]);
      }
      let uc = "";
      if (y.b === "dik") for (let i = 0; i < U.length; i++) { // dikenlerin arası içe çöker
        uc += (i ? `Q${n1((U[i - 1][0] + U[i][0]) / 2)} ${n1((U[i - 1][1] + U[i][1]) / 2 - yon * 3.4)} ` : "L") + `${n1(U[i][0])} ${n1(U[i][1])}`;
      } else uc = "L" + nok(U);
      const d = `M${n1(T[0][0])} ${n1(T[0][1])}${uc}L${n1(T[n][0])} ${n1(T[n][1])}z`;
      const isin = T.map((p, i) => `M${n1(p[0])} ${n1(p[1])}L${n1(U[i][0])} ${n1(U[i][1])}`).join("");
      return `<path d="${d}" fill="${y.renk || yz}" fill-opacity="${y.op || .82}"/><path d="${isin}" stroke="${y.isin || cizgi}" stroke-opacity=".38" stroke-width="${y.b === "dik" ? 1 : .7}" fill="none"/>`
        + (y.kenar ? `<path d="M${uc.slice(1)}" fill="none" stroke="${y.kenar}" stroke-width="1.8" stroke-opacity=".8"/>` : "");
    }

    // Kuyruk: boy (yarım açıklık), çatal (iç girinti)
    const q = o.kuyruk || {}, qb = (q.boy || .16) * L, qu = (q.uz || .18) * L, qp = [x(1), yU(1), yA(1)];
    const ic = { catal: .42, hilal: .68, hafif: .8, duz: .97, yuv: 1.12 }[q.b || "catal"], xs = x(1) + qu;
    let kd;
    if (q.b === "yuv") kd = `M${n1(qp[0] - 4)} ${n1(qp[1])}Q${n1(xs - 12)} ${n1(MY - qb * 1.05)} ${n1(xs - 3)} ${n1(MY - qb * .55)}Q${n1(xs + 4)} ${MY} ${n1(xs - 3)} ${n1(MY + qb * .55)}Q${n1(xs - 12)} ${n1(MY + qb * 1.05)} ${n1(qp[0] - 4)} ${n1(qp[2])}z`;
    else if (q.b === "hilal") kd = `M${n1(qp[0] - 4)} ${n1(qp[1])}Q${n1(x(1) + qu * .35)} ${n1(MY - qb * .45)} ${n1(xs)} ${n1(MY - qb)}Q${n1(x(1) + qu * .42)} ${n1(MY - qb * .3)} ${n1(x(1) + qu * .36)} ${MY}Q${n1(x(1) + qu * .42)} ${n1(MY + qb * .3)} ${n1(xs)} ${n1(MY + qb)}Q${n1(x(1) + qu * .35)} ${n1(MY + qb * .45)} ${n1(qp[0] - 4)} ${n1(qp[2])}z`;
    else kd = `M${n1(qp[0] - 4)} ${n1(qp[1])}Q${n1(x(1) + qu * .45)} ${n1(MY - qb * .6)} ${n1(xs)} ${n1(MY - qb)}Q${n1(x(1) + qu * (ic + .1))} ${n1(MY - qb * .42)} ${n1(x(1) + qu * ic)} ${MY}Q${n1(x(1) + qu * (ic + .1))} ${n1(MY + qb * .42)} ${n1(xs)} ${n1(MY + qb)}Q${n1(x(1) + qu * .45)} ${n1(MY + qb * .6)} ${n1(qp[0] - 4)} ${n1(qp[2])}z`;
    let kis1 = "";
    for (let i = -5; i <= 5; i++) { const t = i / 5.6, ri = q.b === "hilal" ? .34 : q.b === "yuv" ? .78 : ic; kis1 += `M${n1(x(1) - 1)} ${n1(MY + t * (qp[2] - qp[1]) * .42)}L${n1(x(1) + qu * (ri + ((q.b === "yuv" ? .72 : 1) - ri) * Math.pow(Math.abs(t), q.b === "hilal" ? 1.6 : 1)) * .93)} ${n1(MY + t * qb * .9)}`; }

    const goz = o.goz || {}, gx = x(goz.u || .1), gy = MY - (goz.y == null ? .3 : goz.y) * G.ust(goz.u || .1), gr = goz.r || 5;
    const agiz = o.agiz || {}, ay = MY + (agiz.y || 0) * G.alt(.04), au = agiz.uz || .055;
    const su = o.solungac || .235, sy1 = MY - G.ust(su) * .62, sy2 = MY + G.alt(su) * .72, sx = x(su);
    const pul = o.pul === 0 ? "" : `<pattern id="${k}p" width="${o.pul || 6}" height="${(o.pul || 6) * .86}" patternUnits="userSpaceOnUse"><path d="M0 0Q${(o.pul || 6) * .75} ${(o.pul || 6) * .43} 0 ${(o.pul || 6) * .86}" fill="none" stroke="${cizgi}" stroke-width=".7"/></pattern>`;
    const yc = [], p = { x, yU, yA, MY, L, G, n1, cizgi };
    for (let i = 5; i <= 24; i++) { const u = i / 24 * (1 - .235) + .235 - .235 * 5 / 24; if (u <= 1) yc.push([x(u), MY - G.ust(u) * (o.yancizgi == null ? .3 : o.yancizgi) * (1 - .8 * Math.max(0, u - .35))]); }
    const gog = o.gogus || {}, gu = gog.u || su + .02, gl = (gog.uz || .13) * L, gya = MY + (gog.y == null ? .3 : gog.y) * G.alt(gu), gg = gog.gen || .34;
    const kar = o.karin === null ? null : o.karin || {}, kx = kar && (kar.u || .32), kl = kar && (kar.uz || .11) * L;

    return `<defs><linearGradient id="${k}g" x1="0" y1="${n1(MY - o.h * L * .5 * (o.ust || 1))}" x2="0" y2="${n1(MY + o.h * L * .5 * (2 - (o.ust || 1)))}" gradientUnits="userSpaceOnUse">`
      + `<stop offset="0" stop-color="${R.sirt}"/><stop offset="${R.g1 || .3}" stop-color="${R.orta || R.sirt}"/><stop offset="${R.g2 || .52}" stop-color="${R.yan}"/><stop offset="1" stop-color="${R.karin}"/></linearGradient>`
      + `<linearGradient id="${k}b" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${cizgi}" stop-opacity=".2"/><stop offset=".3" stop-color="${cizgi}" stop-opacity="0"/><stop offset=".8" stop-color="${cizgi}" stop-opacity="0"/><stop offset="1" stop-color="${cizgi}" stop-opacity=".18"/></linearGradient>${pul}<clipPath id="${k}c"><path d="${gov}"/></clipPath></defs>`
      + `<path d="${kd}" fill="${q.renk || yz}" fill-opacity="${q.op || .92}"/><path d="${kis1}" stroke="${cizgi}" stroke-opacity=".3" stroke-width=".7"/>` + (q.ek ? q.ek(p, xs, qb) : "")
      + (o.sirt || []).map((y) => yuz(y, -1)).join("") + (o.anal || []).map((y) => yuz(y, 1)).join("")
      + (o.pinik ? pinik(o.pinik, p, yz) : "")
      + (kar ? `<path d="M${n1(x(kx))} ${n1(yA(kx) - 3)}q${n1(kl * .15)} ${n1(kl * .75)} ${n1(kl * .85)} ${n1(kl * .72)}q${n1(-kl * .1)} ${n1(-kl * .45)} ${n1(-kl * .1)} ${n1(-kl * .72)}z" fill="${kar.renk || yz}" fill-opacity=".85" stroke="${cizgi}" stroke-opacity=".25" stroke-width=".7"/>` : "")
      + (o.arkada ? o.arkada(p) : "")
      + `<path d="${gov}" fill="url(#${k}g)"/><g clip-path="url(#${k}c)">`
      + (pul ? `<rect x="${n1(x(o.pulBas || .2))}" y="0" width="${W}" height="${H}" fill="url(#${k}p)" opacity="${o.pulOp || .2}"/>` : "")
      + (o.desen ? o.desen(p) : "")
      + `<path d="M${nok(ust.map((a, i) => [a[0], MY - G.ust(i / N) * .5]))}L${nok(ust.map((a, i) => [a[0], MY - G.ust(i / N) * .3]).reverse())}z" fill="#fff" opacity="${o.parlak == null ? .22 : o.parlak}"/>`
      + `<path d="M${nok(alt.map((a, i) => [a[0], MY + G.alt(i / N) * .82]))}L${X1} ${H}L${X0} ${H}z" fill="${cizgi}" opacity=".1"/><rect x="${X0}" y="0" width="${L}" height="${H}" fill="url(#${k}b)"/></g>`
      + (o.yancizgi === null ? "" : `<path d="M${nok(yc)}" fill="none" stroke="${cizgi}" stroke-opacity="${o.yanOp || .42}" stroke-width="1.1"/>`)
      + `<path d="M${n1(sx - 3)} ${n1(sy1)}Q${n1(sx + 9)} ${n1((sy1 + sy2) / 2)} ${n1(sx - 7)} ${n1(sy2)}" fill="none" stroke="${cizgi}" stroke-opacity=".6" stroke-width="1.4"/><path d="M${n1(sx - 15)} ${n1(sy1 + 6)}Q${n1(sx - 7)} ${n1((sy1 + sy2) / 2)} ${n1(sx - 18)} ${n1(sy2 - 3)}" fill="none" stroke="${cizgi}" stroke-opacity=".28" stroke-width="1"/>`
      + `<path d="M${nok(ust)}M${nok(alt)}" fill="none" stroke="${cizgi}" stroke-opacity=".5" stroke-width="1"/>`
      + `<path d="M${X0} ${n1(ay)}Q${n1(X0 + au * L * .6)} ${n1(ay + 1)} ${n1(X0 + au * L)} ${n1(ay + (agiz.eg == null ? 4 : agiz.eg))}" fill="none" stroke="${cizgi}" stroke-width="1.5" stroke-opacity=".8" stroke-linecap="round"/>`
      + (o.onde ? o.onde(p) : "")
      + `<circle cx="${n1(gx)}" cy="${n1(gy)}" r="${gr + 1}" fill="${cizgi}" fill-opacity=".35"/><circle cx="${n1(gx)}" cy="${n1(gy)}" r="${gr}" fill="${goz.renk || "#E9DDB4"}"/><circle cx="${n1(gx)}" cy="${n1(gy)}" r="${n1(gr * .58)}" fill="#0B1820"/><circle cx="${n1(gx - gr * .2)}" cy="${n1(gy - gr * .24)}" r="${n1(gr * .2)}" fill="#fff"/>`
      + `<path d="M${n1(x(gu))} ${n1(gya - 3)}Q${n1(x(gu) + gl * .6)} ${n1(gya - gl * gg * .7)} ${n1(x(gu) + gl)} ${n1(gya + gl * .1)}Q${n1(x(gu) + gl * .55)} ${n1(gya + gl * gg)} ${n1(x(gu))} ${n1(gya + 3)}z" fill="${gog.renk || yz}" fill-opacity=".88" stroke="${cizgi}" stroke-opacity=".35" stroke-width=".8"/>`
      + `<path d="M${n1(x(gu) + 2)} ${n1(gya)}L${n1(x(gu) + gl * .85)} ${n1(gya + gl * .06)}M${n1(x(gu) + 2)} ${n1(gya + 1)}L${n1(x(gu) + gl * .65)} ${n1(gya + gl * .16)}M${n1(x(gu) + 2)} ${n1(gya - 1)}L${n1(x(gu) + gl * .65)} ${n1(gya - gl * .12)}" stroke="${cizgi}" stroke-opacity=".28" stroke-width=".7"/>`
      + (o.ust2 ? o.ust2(p) : "");
  }
  // Uskumrugillerin kuyruk önündeki küçük yüzgeççikleri
  function pinik(n, p, renk) {
    let s = "";
    for (let i = 0; i < n.n; i++) for (const y of [-1, 1]) {
      const u = n.a + (.97 - n.a) * (i / n.n), yy = y < 0 ? p.yU(u) : p.yA(u);
      s += `<path d="M${p.n1(p.x(u))} ${p.n1(yy - y)}l8 ${y * 5} l-1 ${-y * 6}z" fill="${n.renk || renk}"/>`;
    }
    return s;
  }

  // Desenler
  const D = {
    bant: (p, L2, renk, op, eg) => L2.map(([u, g]) => `<path d="M${p.n1(p.x(u))} 0L${p.n1(p.x(u) + (eg || 0))} 150L${p.n1(p.x(u + g) + (eg || 0))} 150L${p.n1(p.x(u + g))} 0z" fill="${renk}" opacity="${op}"/>`).join(""),
    // Kenarı yumuşak, yalnız sırttan yarıya inen bant
    yari: (p, L2, renk, op, alt) => L2.map(([u, g]) => { const a = p.x(u), b = p.x(u + g), y = p.MY + p.G.alt(u) * (alt == null ? .2 : alt); return `<path d="M${p.n1(a)} 0L${p.n1(a + 1)} ${p.n1(y - 8)}Q${p.n1((a + b) / 2)} ${p.n1(y + 10)} ${p.n1(b - 1)} ${p.n1(y - 8)}L${p.n1(b)} 0z" fill="${renk}" opacity="${op}"/>`; }).join(""),
    // Boyuna çizgiler: gövde yüksekliğine göre konum (-1 sırt, 1 karın)
    boyuna: (p, Y, renk, op, w) => Y.map((v) => { let d = ""; for (let i = 0; i <= 20; i++) { const u = .2 + .8 * i / 20; d += (i ? "L" : "M") + p.n1(p.x(u)) + " " + p.n1(p.MY + (v < 0 ? p.G.ust(u) : p.G.alt(u)) * v); } return `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${w || 2}" opacity="${op}"/>`; }).join(""),
    leke: (p, u, v, rx, ry, renk, op) => `<ellipse cx="${p.n1(p.x(u))}" cy="${p.n1(p.MY + (v < 0 ? p.G.ust(u) : p.G.alt(u)) * v)}" rx="${rx}" ry="${ry}" fill="${renk}" opacity="${op == null ? .85 : op}"/>`,
    // Rastgele görünen ama her seferinde aynı olan benekler
    benek: (p, n, r, renk, op, a, b, v1, v2, halka) => {
      let s = "", t = 7;
      const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647;
      rnd(); rnd();
      for (let i = 0; i < n; i++) { const u = a + (b - a) * ((i + rnd() * .9) / n), v = v1 + (v2 - v1) * rnd(), y = p.MY + (v < 0 ? p.G.ust(u) : p.G.alt(u)) * v, rr = r * (.6 + rnd() * .7);
        s += (halka ? `<circle cx="${p.n1(p.x(u))}" cy="${p.n1(y)}" r="${p.n1(rr + 1.6)}" fill="${halka}" opacity=".6"/>` : "") + `<circle cx="${p.n1(p.x(u))}" cy="${p.n1(y)}" r="${p.n1(rr)}" fill="${renk}" opacity="${op}"/>`; }
      return s;
    },
    // Uskumru ve palamut sırtındaki dalgalı ya da verev çizgiler
    dalga: (p, n, renk, op, a, b, v1, v2, w, eg) => { let s = ""; for (let i = 0; i < n; i++) { const u = a + (b - a) * i / (n - 1), X = p.x(u), y1 = p.MY + p.G.ust(u) * v1, y2 = p.MY + (v2 < 0 ? p.G.ust(u) : p.G.alt(u)) * v2, m = (y1 + y2) / 2;
      s += `<path d="M${p.n1(X)} ${p.n1(y1)}q${4 + (eg || 0) / 4} ${p.n1((m - y1) / 2)} ${(eg || 0) / 2} ${p.n1(m - y1)}t${(eg || 0) / 2} ${p.n1(y2 - m)}" fill="none" stroke="${renk}" stroke-width="${w || 2.4}" opacity="${op}" stroke-linecap="round"/>`; } return s; },
    biyik: (p, L2, renk) => L2.map(([u, v, dx, dy]) => `<path d="M${p.n1(p.x(u))} ${p.n1(p.MY + p.G.alt(u) * v)}q${dx * .2} ${dy * .8} ${dx} ${dy}" fill="none" stroke="${renk}" stroke-width="1.9" stroke-linecap="round"/>`).join(""),
  };

  // Sık kullanılan yüzgeç dizilişleri
  const Y = {
    tek: (h, renk, a, s) => [{ a: a || .3, s: .62, h, b: "dik", renk }, { a: .6, s: s || .88, h: h * .78, b: "yum", renk }],
    iki: (h, a, renk) => [{ a: a || .32, s: (a || .32) + .2, h, b: "dik", renk }, { a: (a || .32) + .25, s: .85, h: h * .8, b: "ucgen", renk }],
    anal: (h, a, renk) => [{ a: a || .62, s: .86, h, b: "yum", renk }],
  };
  const GUMUS = (sirt, orta, ek) => Object.assign({ sirt, orta, yan: "#C9D6DB", karin: "#F7FAFA", yuzgec: "#8FA3AC" }, ek);
  const isik = "#F4F8F8";

  // İzmaritgil / mercan gövdesi (çipura, sargoz, karagöz, mercan ...)
  const mercan = (o) => Object.assign({ h: .4, tepe: .34, ust: 1.14, bas: "dik", cene: "orta", pd: .2, goz: { u: .125, y: .42, r: 6 }, sirt: Y.tek(.095), anal: Y.anal(.07, .62), gogus: { uz: .23, y: .22, gen: .24 }, kuyruk: { b: "catal", boy: .15 }, pul: 6 }, o);
  const uskumru = (o) => Object.assign({ h: .2, tepe: .4, bas: "sivri", pd: .09, goz: { u: .1, y: .2, r: 5 }, sirt: [{ a: .3, s: .46, h: .09, b: "ucgen" }, { a: .6, s: .72, h: .06, b: "orak" }], anal: [{ a: .64, s: .74, h: .055, b: "orak" }], pinik: { n: 5, a: .75 }, gogus: { uz: .1, y: 0 }, karin: { u: .3, uz: .07 }, kuyruk: { b: "hilal", boy: .14, uz: .15 }, pul: 0, yancizgi: .2 }, o);
  const sazan = (o) => Object.assign({ h: .3, tepe: .38, ust: 1.1, bas: "orta", pd: .3, goz: { u: .1, y: .3, r: 4.6 }, sirt: [{ a: .42, s: .6, h: .12, b: "ucgen" }], anal: [{ a: .68, s: .8, h: .085, b: "ucgen" }], karin: { u: .44, uz: .11 }, gogus: { uz: .12, y: .7 }, kuyruk: { b: "catal", boy: .15 }, pul: 8, pulOp: .3, yancizgi: -.05, agiz: { y: .1, uz: .04 } }, o);
  const gumusB = (o) => Object.assign({ h: .19, tepe: .4, bas: "sivri", pd: .2, goz: { u: .09, y: .2, r: 5 }, sirt: [{ a: .43, s: .55, h: .08, b: "ucgen" }], anal: [{ a: .7, s: .86, h: .035, b: "esit" }], karin: { u: .5, uz: .06 }, gogus: { uz: .1, y: .55 }, kuyruk: { b: "catal", boy: .12, uz: .15 }, pul: 6, yancizgi: null }, o);
  const hani = (o) => Object.assign({ h: .3, tepe: .36, bas: "sivri", pd: .3, goz: { u: .16, y: .5, r: 5.6 }, agiz: { y: .1, uz: .12, eg: 6 }, solungac: .3, sirt: Y.tek(.09, null, .32), anal: Y.anal(.08), gogus: { uz: .15, y: .35 }, kuyruk: { b: "duz", boy: .12, uz: .16 }, pul: 5 }, o);
  const barbun = (o) => Object.assign({ h: .24, tepe: .3, ust: 1.16, bas: "kut", cene: "duz", pd: .26, goz: { u: .13, y: .55, r: 5 }, agiz: { y: .5, uz: .05, eg: 1 }, sirt: [{ a: .32, s: .48, h: .1, b: "ucgen" }, { a: .62, s: .78, h: .075, b: "ucgen" }], anal: [{ a: .64, s: .78, h: .065, b: "ucgen" }], gogus: { uz: .13, y: .4 }, kuyruk: { b: "catal", boy: .13 }, pul: 7, pulOp: .28, onde: (p) => D.biyik(p, [[.05, .95, 30, 17], [.065, .95, 34, 11]], "#E9C9B4") }, o);
  const kirlangic = (o) => Object.assign({ h: .2, tepe: .22, ust: 1.1, bas: "dik", cene: "orta", pd: .2, goz: { u: .11, y: .7, r: 5 }, solungac: .25, agiz: { y: .4, uz: .07 }, sirt: [{ a: .27, s: .42, h: .1, b: "dik" }, { a: .46, s: .92, h: .06, b: "yum" }], anal: [{ a: .46, s: .92, h: .05, b: "yum" }], kuyruk: { b: "hafif", boy: .11, uz: .14 }, pul: 0, yancizgi: .35 }, o);

  const T = {
    lufer: () => balik("lufer", { h: .27, tepe: .38, bas: "orta", pd: .26, renk: GUMUS("#2E5C66", "#5F8F97", { yuzgec: "#6E8F92" }), goz: { u: .1, y: .3, r: 4.8 }, agiz: { y: .05, uz: .1, eg: 7 }, sirt: [{ a: .33, s: .5, h: .045, b: "dik" }, { a: .53, s: .88, h: .1, b: "orak" }], anal: [{ a: .56, s: .88, h: .085, b: "orak" }], gogus: { uz: .12, y: .1 }, kuyruk: { b: "catal", boy: .17 }, pul: 5, desen: (p) => D.leke(p, .27, .06, 7, 5, "#23404A", .55) }),
    levrek: () => balik("levrek", { h: .24, tepe: .4, bas: "sivri", pd: .32, renk: GUMUS("#4E626C", "#8296A0"), goz: { u: .11, y: .34, r: 4.6 }, agiz: { y: .1, uz: .1, eg: 7 }, sirt: Y.iki(.095), anal: Y.anal(.075, .63), kuyruk: { b: "catal", boy: .14 }, pul: 5, desen: (p) => D.leke(p, .222, -.32, 6, 5, "#1E2E37", .75) }),
    beneklilevrek: () => balik("beneklilevrek", { h: .25, tepe: .4, bas: "sivri", pd: .32, renk: GUMUS("#4A5F68", "#8296A0"), goz: { u: .11, y: .34, r: 5 }, agiz: { y: .1, uz: .1, eg: 7 }, sirt: Y.iki(.095), anal: Y.anal(.075, .63), kuyruk: { b: "catal", boy: .14 }, pul: 5, desen: (p) => D.leke(p, .222, -.32, 6, 5, "#1E2E37", .75) + D.benek(p, 34, 1.7, "#1D2C34", .7, .24, .95, -.85, .1) }),
    cipura: () => balik("cipura", mercan({ h: .42, renk: GUMUS("#5D727C", "#9FB0B6", { yuzgec: "#8799A1" }), desen: (p) => D.leke(p, .245, -.42, 11, 10, "#26323A", .8) + D.leke(p, .222, .1, 5, 8, "#C2674E", .5), onde: (p) => `<path d="M${p.x(.055)} ${p.n1(p.yU(.055) + 4)}Q${p.x(.085)} ${p.n1(p.yU(.085) - 1)} ${p.x(.125)} ${p.n1(p.yU(.125) + 3)}Q${p.x(.095)} ${p.n1(p.yU(.09) + 11)} ${p.x(.055)} ${p.n1(p.yU(.055) + 4)}z" fill="#E8B62C" stroke="#8E6A10" stroke-width=".6"/>` })),
    sargoz: () => balik("sargoz", mercan({ h: .48, renk: GUMUS("#6B7D86", "#AAB8BD", { yuzgec: "#5E6E76" }), desen: (p) => D.yari(p, [[.27, .045], [.38, .045], [.49, .045], [.6, .045], [.71, .045]], "#2A363D", .4, .45) + D.leke(p, .955, 0, 8, 22, "#161E23", .85) })),
    karagoz: () => balik("karagoz", mercan({ h: .45, renk: GUMUS("#7C8468", "#B4B99C", { yuzgec: "#6F7664" }), desen: (p) => `<path d="M${p.x(.2)} 20Q${p.x(.265)} 50 ${p.x(.225)} 84L${p.x(.285)} 84Q${p.x(.32)} 50 ${p.x(.29)} 20z" fill="#161E23" opacity=".85"/>` + D.leke(p, .9, 0, 13, 26, "#161E23", .85) + D.boyuna(p, [-.6, -.4, -.2, .02, .22], "#C9A23B", .5, 1.3) })),
    sivriburun: () => balik("sivriburun", mercan({ h: .45, bas: "sivri", cene: "sivri", tepe: .38, goz: { u: .15, y: .5, r: 5.6 }, agiz: { y: .1, uz: .04 }, renk: GUMUS("#6F808A", "#AAB8BE", { yuzgec: "#66757D" }), desen: (p) => D.yari(p, [[.28, .03], [.36, .045], [.45, .03], [.53, .045], [.62, .03], [.7, .045]], "#26323A", .5, .5) + D.leke(p, .95, 0, 9, 20, "#161E23", .85) })),
    isparoz: () => balik("isparoz", mercan({ h: .44, goz: { u: .13, y: .4, r: 7 }, renk: GUMUS("#8D9270", "#C3C6A8", { yuzgec: "#C9A945" }), karin: { u: .3, renk: "#E3B93A" }, desen: (p) => D.leke(p, .955, -.1, 8, 14, "#161E23", .9) + D.yari(p, [[.3, .02], [.42, .02], [.54, .02], [.66, .02], [.78, .02]], "#4A5140", .28, .3) })),
    melanurya: () => balik("melanurya", mercan({ h: .36, bas: "orta", tepe: .38, goz: { u: .11, y: .3, r: 7.4 }, renk: GUMUS("#4C626E", "#96A7AF"), kuyruk: { b: "catal", boy: .17 }, desen: (p) => D.boyuna(p, [-.7, -.5, -.3, -.1, .1, .3], "#3C5561", .28, 1.2) + D.leke(p, .955, 0, 11, 17, "#fff", .95) + D.leke(p, .955, -.05, 7.5, 13, "#10181D", .95) })),
    mercan: () => balik("mercan", mercan({ h: .39, bas: "orta", tepe: .33, goz: { u: .135, y: .5, r: 5.4 }, renk: { sirt: "#D7705F", orta: "#E89A88", yan: "#F4C8BC", karin: "#FCF3EF", yuzgec: "#E79A89", cizgi: "#7A332A" }, desen: (p) => D.benek(p, 26, 1.1, "#3E7FC4", .7, .28, .8, -.8, 0) + D.leke(p, .215, -.35, 2.4, 9, "#A83A30", .5) })),
    kirmamercan: () => balik("kirmamercan", mercan({ h: .35, bas: "orta", tepe: .34, goz: { u: .13, y: .42, r: 6.6 }, renk: { sirt: "#C98377", orta: "#E4B1A5", yan: "#F0DAD4", karin: "#FBF7F5", yuzgec: "#E3AA9E", cizgi: "#6F3B34" }, desen: (p) => D.leke(p, .285, .16, 6, 6, "#8C2F2A", .75) })),
    mandagoz: () => balik("mandagoz", mercan({ h: .4, bas: "kut", tepe: .34, goz: { u: .135, y: .3, r: 9.6 }, renk: { sirt: "#B06055", orta: "#D49588", yan: "#EBCDC5", karin: "#FAF3F0", yuzgec: "#D9887A", cizgi: "#63302A" }, desen: (p) => D.leke(p, .28, -.42, 8, 8, "#2A1C1A", .75) })),
    fangri: () => balik("fangri", mercan({ h: .42, renk: { sirt: "#D2705F", orta: "#E59685", yan: "#F1C1B4", karin: "#FBEFEA", yuzgec: "#E2836F", cizgi: "#74352B" }, kuyruk: { b: "catal", boy: .15, ek: (p, xs, qb) => [-1, 1].map((s) => `<path d="M${p.n1(xs)} ${p.n1(p.MY + s * qb)}l-9 ${-s * 7} l1 ${s * 3}z" fill="#fff"/>`).join("") } })),
    mavifangri: () => balik("mavifangri", mercan({ h: .42, renk: { sirt: "#D27A6C", orta: "#E7A294", yan: "#F2C9BE", karin: "#FBF1ED", yuzgec: "#E08A78", cizgi: "#74352B" }, desen: (p) => D.benek(p, 38, 1.9, "#2C62B8", .75, .24, .92, -.85, .5) })),
    sinarit: () => balik("sinarit", mercan({ h: .37, tepe: .32, bas: "kut", cene: "kut", goz: { u: .13, y: .46, r: 4.6 }, agiz: { y: .25, uz: .1, eg: 5 }, renk: { sirt: "#4F7590", orta: "#8FA9B8", yan: "#CDCFD3", karin: "#F3ECEA", yuzgec: "#B98D88", cizgi: "#2B3E4B" }, desen: (p) => D.benek(p, 34, 1.4, "#1E3B52", .7, .24, .9, -.9, -.1) + D.yari(p, [[.3, .05], [.45, .05], [.6, .05], [.74, .05]], "#33566E", .16, .1), onde: (p) => `<path d="M${p.x(.02)} ${p.MY + 7}l3 -4 2 5 3 -5 2 5" fill="none" stroke="#fff" stroke-width="1.4"/>` })),
    tranca: () => balik("tranca", mercan({ h: .42, tepe: .3, bas: "kut", cene: "orta", ust: 1.2, goz: { u: .14, y: .45, r: 5 }, agiz: { y: .2, uz: .08 }, renk: { sirt: "#C9685D", orta: "#E08E80", yan: "#EFBDB2", karin: "#FAEFEB", yuzgec: "#D67868", cizgi: "#6E2F28" }, sirt: [{ a: .29, s: .6, h: .09, b: "dik" }, { a: .58, s: .87, h: .07 }], ust2: (p) => [.335, .355].map((u, i) => `<path d="M${p.x(u)} ${p.n1(p.yU(u) - 10)}q${16 + i * 6} ${-20 + i * 4} ${36 + i * 8} -18" fill="none" stroke="#C9685D" stroke-width="1.4"/>`).join(""), desen: (p) => D.leke(p, .85, -.95, 7, 5, "#2B1815", .7) })),
    sarigoz: () => balik("sarigoz", mercan({ h: .42, bas: "orta", tepe: .4, goz: { u: .12, y: .4, r: 5.6 }, renk: GUMUS("#4F6470", "#8C9EA7", { yuzgec: "#6E818B" }), desen: (p) => D.boyuna(p, [-.75, -.55, -.35, -.15, .06, .27, .48], "#C79A2E", .5, 1.3) })),
    mirmir: () => balik("mirmir", mercan({ h: .33, bas: "sivri", cene: "duz", tepe: .36, ust: 1.2, goz: { u: .16, y: .6, r: 5 }, agiz: { y: .35, uz: .06, eg: 1 }, renk: GUMUS("#85948F", "#BAC4BD"), desen: (p) => D.yari(p, [[.25, .028], [.31, .016], [.37, .028], [.43, .016], [.49, .028], [.55, .016], [.61, .028], [.67, .016], [.73, .028], [.79, .016], [.86, .028]], "#2A363D", .6, .4) })),
    izmarit: () => balik("izmarit", mercan({ h: .3, bas: "sivri", tepe: .36, ust: 1.06, goz: { u: .12, y: .36, r: 6 }, renk: GUMUS("#6A7F86", "#A8B7B9"), desen: (p) => `<rect x="${p.x(.42)}" y="${p.MY - 12}" width="13" height="16" rx="3" fill="#18222A" opacity=".8"/>` + D.boyuna(p, [-.6, .15, .4], "#4F86B8", .4, 1.2) })),
    kupes: () => balik("kupes", mercan({ h: .23, bas: "orta", tepe: .4, ust: 1, goz: { u: .09, y: .16, r: 6.4 }, renk: GUMUS("#6D8077", "#B0BDAE"), sirt: Y.tek(.055), anal: Y.anal(.04, .64), gogus: { uz: .13, y: .3, gen: .24 }, desen: (p) => D.boyuna(p, [-.5, -.22, .06, .3], "#C6A238", .65, 1.6) })),
    sarpa: () => balik("sarpa", mercan({ h: .33, bas: "kut", tepe: .38, ust: 1.04, goz: { u: .1, y: .28, r: 5, renk: "#EFCB45" }, renk: GUMUS("#6F8177", "#B4C0B2"), desen: (p) => D.boyuna(p, [-.82, -.64, -.46, -.28, -.1, .08, .26, .44, .62], "#D59F27", .85, 2) })),
    istavrit: () => balik("istavrit", { h: .22, tepe: .36, bas: "sivri", pd: .13, renk: GUMUS("#3E6B6E", "#7DA39D", { yuzgec: "#8AA0A0" }), goz: { u: .1, y: .2, r: 6.2 }, agiz: { y: 0, uz: .08, eg: 7 }, sirt: [{ a: .32, s: .46, h: .08, b: "ucgen" }, { a: .49, s: .93, h: .075, b: "orak" }], anal: [{ a: .55, s: .93, h: .06, b: "orak" }], gogus: { uz: .19, y: .1, gen: .2 }, kuyruk: { b: "catal", boy: .15 }, pul: 0, yancizgi: null, desen: (p) => D.leke(p, .232, -.18, 4.5, 4.5, "#16232A", .85), ust2: (p) => { let a = "", X = []; for (let i = 0; i <= 34; i++) { const u = .25 + .72 * i / 34, y = p.MY - p.G.ust(u) * (u < .5 ? .5 - (u - .25) * 1.6 : .1); X.push([p.x(u), y]); a += `M${p.n1(p.x(u))} ${p.n1(y - (u < .5 ? 2 : 3.4))}v${u < .5 ? 4 : 6.8}`; } return `<path d="${a}" stroke="#35525A" stroke-opacity=".6" stroke-width="1.6"/>`; } }),
    akya: () => balik("akya", { h: .33, tepe: .42, bas: "sivri", pd: .14, renk: GUMUS("#4B6872", "#93A9AF", { yuzgec: "#3F5862" }), goz: { u: .12, y: .3, r: 4.6 }, agiz: { y: .1, uz: .11, eg: 7 }, sirt: [{ a: .3, s: .44, h: .018, b: "esit" }, { a: .48, s: .92, h: .15, b: "orak" }], anal: [{ a: .5, s: .92, h: .14, b: "orak" }], gogus: { uz: .1, y: .2 }, kuyruk: { b: "hilal", boy: .21, uz: .2, renk: "#3F5862" }, pul: 0, yancizgi: null, ust2: (p) => `<path d="M${p.x(.25)} ${p.MY - 17}Q${p.x(.37)} ${p.MY - 22} ${p.x(.43)} ${p.MY + 3}Q${p.x(.5)} ${p.MY + 14} ${p.x(.62)} ${p.MY + 2}L${p.x(.98)} ${p.MY}" fill="none" stroke="#2C444E" stroke-width="1.5" stroke-opacity=".7"/>` }),
    yaladerma: () => balik("yaladerma", { h: .34, tepe: .42, bas: "kut", pd: .13, renk: GUMUS("#5F8791", "#A6BDC2", { yuzgec: "#9FB1B6" }), goz: { u: .09, y: .16, r: 5 }, agiz: { y: 0, uz: .06 }, sirt: [{ a: .33, s: .45, h: .015, b: "esit" }, { a: .5, s: .92, h: .13, b: "orak", kenar: "#27383F" }], anal: [{ a: .52, s: .92, h: .12, b: "orak", kenar: "#27383F" }], gogus: { uz: .1, y: .15 }, kuyruk: { b: "hilal", boy: .21, uz: .22, renk: "#4D636B" }, pul: 0, yancizgi: .1, desen: (p) => [.32, .42, .52, .62, .71].map((u) => D.leke(p, u, -.12, 3, 4.6, "#22333A", .7)).join("") }),
    sarikuyruk: () => balik("sarikuyruk", { h: .29, tepe: .38, bas: "orta", pd: .13, renk: { sirt: "#5C7486", orta: "#93A5AF", yan: "#D3D9D8", karin: "#F8F8F4", yuzgec: "#8A8F7C" }, goz: { u: .11, y: .24, r: 4.8 }, agiz: { y: .1, uz: .1, eg: 5 }, sirt: [{ a: .33, s: .45, h: .035, b: "dik" }, { a: .47, s: .93, h: .09, b: "orak" }], anal: [{ a: .6, s: .93, h: .06, b: "orak" }], kuyruk: { b: "hilal", boy: .19, uz: .2, renk: "#8C8A5E" }, pul: 0, yancizgi: .15, desen: (p) => D.boyuna(p, [-.1], "#D8AE3A", .75, 4) + `<path d="M${p.x(.06)} ${p.MY - 1}L${p.x(.2)} ${p.n1(p.yU(.24))}l12 0L${p.x(.12)} ${p.MY - 4}z" fill="#4A4A38" opacity=".55"/>` }),
    lambuka: () => balik("lambuka", { h: .24, tepe: .16, ust: 1.16, bas: "kut", cene: "orta", pd: .16, arka: .62, renk: { sirt: "#1F7F9A", orta: "#3FA58E", yan: "#D9C94B", karin: "#F3E9A8", yuzgec: "#2B7FA8", g1: .26, g2: .55, cizgi: "#143C46" }, goz: { u: .08, y: .12, r: 4.6 }, agiz: { y: .35, uz: .08 }, sirt: [{ a: .1, s: .93, h: .1, b: "yum", yat: .3 }], anal: [{ a: .5, s: .93, h: .05, b: "esit" }], solungac: .19, gogus: { uz: .12, y: .2, renk: "#D7CF7A" }, karin: { u: .2, uz: .12 }, kuyruk: { b: "hilal", boy: .22, uz: .22, renk: "#C9B93F" }, pul: 0, yancizgi: .25, desen: (p) => D.benek(p, 44, 1.6, "#1B6C9C", .75, .16, .96, -.75, .8) }),
    palamut: () => balik("palamut", uskumru({ h: .23, renk: GUMUS("#1F4E66", "#56839A", { yuzgec: "#5B7886" }), agiz: { y: .05, uz: .12, eg: 7 }, sirt: [{ a: .29, s: .6, h: .075, b: "ucgen" }, { a: .62, s: .73, h: .06, b: "orak" }], pinik: { n: 6, a: .74 }, desen: (p) => D.dalga(p, 9, "#12303F", .8, .42, .92, -.95, -.02, 2.2, -34) })),
    uskumru: () => balik("uskumru", uskumru({ renk: GUMUS("#1E6470", "#4C9593", { yuzgec: "#7F979E" }), sirt: [{ a: .3, s: .44, h: .08, b: "ucgen" }, { a: .62, s: .73, h: .05, b: "orak" }], desen: (p) => D.dalga(p, 19, "#0F2F3A", .85, .2, .95, -1, -.05, 2.6) })),
    kolyoz: () => balik("kolyoz", uskumru({ goz: { u: .1, y: .2, r: 6.6 }, renk: GUMUS("#2D6E78", "#6EA5A2", { yuzgec: "#8AA0A4" }), sirt: [{ a: .3, s: .44, h: .08, b: "ucgen" }, { a: .62, s: .73, h: .05, b: "orak" }], desen: (p) => D.dalga(p, 24, "#17414C", .7, .2, .95, -1, -.15, 1.6) + D.benek(p, 40, 2, "#6C868E", .55, .24, .92, .1, .8) })),
    tombik: () => balik("tombik", uskumru({ h: .24, bas: "orta", renk: GUMUS("#1E4663", "#4E7793", { yuzgec: "#5D7788" }), sirt: [{ a: .3, s: .4, h: .08, b: "ucgen" }, { a: .64, s: .73, h: .05, b: "orak" }], pinik: { n: 7, a: .74 }, desen: (p) => D.dalga(p, 12, "#0F2A3D", .75, .5, .95, -1, -.25, 3) })),
    yazilior: () => balik("yazilior", uskumru({ h: .26, bas: "orta", renk: GUMUS("#1F4A68", "#527A94", { yuzgec: "#56707F" }), sirt: [{ a: .29, s: .58, h: .1, b: "orak" }, { a: .62, s: .72, h: .06, b: "orak" }], pinik: { n: 7, a: .74 }, desen: (p) => D.dalga(p, 9, "#0F2A3D", .8, .54, .94, -.98, -.2, 2.6, -16) + [[.3, .3], [.34, .42], [.29, .52], [.35, .62]].map(([u, v]) => D.leke(p, u, v, 2.6, 2.6, "#1C2F3A", .8)).join("") })),
    orkinos: () => balik("orkinos", uskumru({ h: .3, tepe: .36, bas: "orta", pd: .06, renk: GUMUS("#17324F", "#3E617D", { yuzgec: "#38536A" }), goz: { u: .1, y: .1, r: 4.6 }, sirt: [{ a: .3, s: .54, h: .085, b: "orak" }, { a: .56, s: .66, h: .12, b: "orak", yat: .9 }], anal: [{ a: .6, s: .69, h: .12, b: "orak", yat: .9 }], pinik: { n: 8, a: .69, renk: "#E2B93B" }, gogus: { uz: .16, y: 0, gen: .22 }, kuyruk: { b: "hilal", boy: .23, uz: .15, renk: "#22405A" } })),
    tulina: () => balik("tulina", uskumru({ h: .29, tepe: .42, bas: "orta", pd: .06, renk: GUMUS("#17324F", "#41637E", { yuzgec: "#46627A" }), goz: { u: .1, y: .1, r: 6 }, sirt: [{ a: .3, s: .54, h: .085, b: "orak" }, { a: .57, s: .66, h: .07, b: "orak" }], anal: [{ a: .61, s: .69, h: .07, b: "orak" }], pinik: { n: 8, a: .69 }, gogus: { uz: .42, y: 0, gen: .11, renk: "#22405A" }, kuyruk: { b: "hilal", boy: .23, uz: .15, renk: "#22405A" } })),
    kilic: () => balik("kilic", uskumru({ h: .23, tepe: .28, bas: "orta", pd: .07, renk: GUMUS("#2B3E52", "#5D7488", { yuzgec: "#3D5265" }), goz: { u: .07, y: .1, r: 6.4 }, sirt: [{ a: .2, s: .36, h: .2, b: "orak", yat: .6 }], anal: [{ a: .62, s: .74, h: .09, b: "orak" }], pinik: null, karin: null, gogus: { uz: .17, y: .7, gen: .2 }, kuyruk: { b: "hilal", boy: .24, uz: .17, renk: "#3D5265" }, yancizgi: null, arkada: (p) => `<path d="M${p.x(.06)} ${p.MY - 7}L-34 ${p.MY - 1}L${p.x(.05)} ${p.MY + 4}z" fill="#4A6072" stroke="#1C3441" stroke-opacity=".5"/>` })),
    kefal: () => balik("kefal", { h: .22, tepe: .42, bas: "kut", cene: "orta", pd: .38, ust: .94, renk: GUMUS("#55686F", "#8E9FA3", { yuzgec: "#8B9A9C" }), goz: { u: .08, y: .14, r: 4.6 }, agiz: { y: .1, uz: .035, eg: 2 }, sirt: [{ a: .4, s: .5, h: .085, b: "dik" }, { a: .66, s: .78, h: .08, b: "ucgen" }], anal: [{ a: .64, s: .78, h: .07, b: "ucgen" }], karin: { u: .36, uz: .1 }, gogus: { uz: .13, y: -.1 }, kuyruk: { b: "catal", boy: .15 }, pul: 8, pulOp: .3, yancizgi: null, desen: (p) => D.boyuna(p, [-.72, -.5, -.28, -.06, .16, .38], "#3E525B", .3, 1.6) }),
    amuderya: () => balik("amuderya", { h: .21, tepe: .42, bas: "orta", pd: .38, ust: .94, renk: GUMUS("#5C6A5F", "#97A396", { yuzgec: "#8D9688" }), goz: { u: .08, y: .14, r: 4, renk: "#E08A3A" }, agiz: { y: .1, uz: .035, eg: 2 }, sirt: [{ a: .4, s: .5, h: .08, b: "dik" }, { a: .66, s: .78, h: .08, b: "ucgen" }], anal: [{ a: .64, s: .78, h: .07, b: "ucgen" }], karin: { u: .36, uz: .1 }, gogus: { uz: .13, y: -.1 }, kuyruk: { b: "hafif", boy: .14 }, pul: 8, pulOp: .34, yancizgi: null }),
    barbun: () => balik("barbun", barbun({ renk: { sirt: "#C4584A", orta: "#DB7F6C", yan: "#F0B7A6", karin: "#FCEDE7", yuzgec: "#E9BCAE", cizgi: "#6E2C24" } })),
    tekir: () => balik("tekir", barbun({ bas: "orta", tepe: .32, renk: { sirt: "#B9503F", orta: "#D67B5F", yan: "#EDB08F", karin: "#FBEDE2", yuzgec: "#E7B49A", cizgi: "#6E2C24" }, sirt: [{ a: .32, s: .48, h: .1, b: "ucgen", isin: "#6A2A20", kenar: "#7A2F23" }, { a: .62, s: .78, h: .075, b: "ucgen" }], desen: (p) => D.boyuna(p, [-.2], "#A8372B", .7, 4) + D.boyuna(p, [.12, .36, .6], "#E3A92F", .75, 2) })),
    pasabarbunu: () => balik("pasabarbunu", barbun({ bas: "orta", renk: { sirt: "#C7685E", orta: "#DE9184", yan: "#F1C9BE", karin: "#FCF4F0", yuzgec: "#E8BDB0", cizgi: "#6E2C24" }, desen: (p) => D.boyuna(p, [-.3], "#E8B62C", .95, 4), kuyruk: { b: "catal", boy: .13, ek: (p, xs, qb) => [.25, .5, .75].map((t) => `<path d="M${p.n1(p.x(1) + (xs - p.x(1)) * t)} ${p.n1(p.MY - qb * t * 1.02)}l8 ${p.n1(qb * .3)}" stroke="#B5483C" stroke-width="3"/>`).join("") } })),
    nilbarbunu: () => balik("nilbarbunu", barbun({ bas: "orta", renk: { sirt: "#A8685A", orta: "#CC9482", yan: "#EBCCC0", karin: "#FBF4F0", yuzgec: "#DDB9AB", cizgi: "#5E342A" }, desen: (p) => D.benek(p, 30, 2.6, "#8A4438", .4, .22, .95, -.8, 0), kuyruk: { b: "catal", boy: .13, ek: (p, xs, qb) => [-1, 1].map((s) => [.25, .5, .75].map((t) => `<path d="M${p.n1(p.x(1) + (xs - p.x(1)) * t)} ${p.n1(p.MY + s * qb * t * 1.02)}l7 ${p.n1(-s * qb * .3)}" stroke="#8A4438" stroke-width="2.6"/>`).join("")).join("") } })),
    mezgit: () => balik("mezgit", { h: .23, tepe: .3, bas: "sivri", cene: "orta", pd: .16, renk: GUMUS("#7E7355", "#B0A88B", { yuzgec: "#A59C80" }), goz: { u: .1, y: .36, r: 5.6 }, agiz: { y: .3, uz: .09, eg: 4 }, sirt: [{ a: .28, s: .42, h: .085, b: "ucgen" }, { a: .45, s: .66, h: .065, b: "ucgen" }, { a: .69, s: .9, h: .055, b: "ucgen" }], anal: [{ a: .38, s: .66, h: .06, b: "yum" }, { a: .69, s: .9, h: .05, b: "ucgen" }], karin: { u: .22, uz: .07 }, gogus: { uz: .12, y: -.1 }, kuyruk: { b: "duz", boy: .1, uz: .12 }, pul: 0, yancizgi: .42, desen: (p) => D.leke(p, .27, -.12, 4, 4, "#20262A", .85) }),
    berlam: () => balik("berlam", { h: .18, tepe: .3, bas: "sivri", pd: .2, renk: GUMUS("#5C6871", "#94A1A8", { yuzgec: "#7D8B93" }), goz: { u: .11, y: .4, r: 5 }, solungac: .27, agiz: { y: .1, uz: .13, eg: 4 }, sirt: [{ a: .3, s: .4, h: .08, b: "ucgen" }, { a: .43, s: .93, h: .06, b: "yum" }], anal: [{ a: .44, s: .93, h: .055, b: "yum" }], karin: { u: .25, uz: .09 }, gogus: { uz: .15, y: 0, gen: .22 }, kuyruk: { b: "duz", boy: .09, uz: .11 }, pul: 4 }),
    gelincik: () => balik("gelincik", { h: .23, tepe: .34, bas: "orta", pd: .14, renk: { sirt: "#6B4A35", orta: "#87634A", yan: "#B08E72", karin: "#E6D8C8", yuzgec: "#6B4A35", cizgi: "#35241A" }, goz: { u: .1, y: .45, r: 4.6 }, agiz: { y: .3, uz: .09 }, sirt: [{ a: .28, s: .37, h: .07, b: "yum" }, { a: .39, s: .95, h: .055, b: "esit", kenar: "#EDE3D6" }], anal: [{ a: .47, s: .95, h: .05, b: "esit", kenar: "#EDE3D6" }], karin: null, gogus: { uz: .13, y: .1 }, kuyruk: { b: "yuv", boy: .07, uz: .1 }, pul: 4, ust2: (p) => `<path d="M${p.x(.22)} ${p.n1(p.yA(.22) - 2)}q20 20 62 16M${p.x(.22)} ${p.n1(p.yA(.22) - 2)}q16 24 50 25" fill="none" stroke="#6B4A35" stroke-width="2"/>` + D.biyik(p, [[.05, .95, 6, 10]], "#6B4A35") }),
    kalkan: () => yassi("kalkan", { ry: 50, renk: "#7C7358", koyu: "#4D4734", acik: "#A79D7B", dugme: true }),
    pisi: () => yassi("pisi", { ry: 36, renk: "#857758", koyu: "#564B34", acik: "#C27A3A", benek: true }),
    dil: () => yassi("dil", { ry: 24, renk: "#83725A", koyu: "#4B3F2E", acik: "#A5947A", uzun: true }),
    hamsi: () => balik("hamsi", gumusB({ h: .17, bas: "kut", cene: "duz", goz: { u: .075, y: .14, r: 5.2 }, agiz: { y: .55, uz: .14, eg: 3 }, renk: GUMUS("#2D5F66", "#5E9293"), solungac: .24, desen: (p) => D.boyuna(p, [-.12], "#EDF4F5", .9, 6) })),
    sardalya: () => balik("sardalya", gumusB({ h: .2, renk: GUMUS("#2C5E78", "#5B94A8"), agiz: { y: -.1, uz: .06, eg: 5 }, desen: (p) => [.27, .35, .43, .51, .59, .67].map((u) => D.leke(p, u, -.3, 2.6, 2.6, "#1D3947", .6)).join(""), ust2: (p) => `<path d="M${p.x(.2)} ${p.MY + 1}l-9 8M${p.x(.21)} ${p.MY + 4}l-8 8M${p.x(.215)} ${p.MY + 7}l-6 7" stroke="#2F4C58" stroke-opacity=".5"/>` })),
    caca: () => balik("caca", gumusB({ h: .22, renk: GUMUS("#2F6470", "#6A9AA0"), agiz: { y: -.2, uz: .05, eg: 5 }, arkaAlt: .8, ust2: (p) => { let s = ""; for (let i = 0; i < 16; i++) { const u = .24 + i * .028; s += `M${p.n1(p.x(u))} ${p.n1(p.yA(u) - 1)}l3 3 2 -4`; } return `<path d="${s}" fill="none" stroke="#8FA3AC" stroke-width="1"/>`; } })),
    tirsi: () => balik("tirsi", gumusB({ h: .27, tepe: .4, renk: GUMUS("#33627A", "#6D99AB"), goz: { u: .1, y: .26, r: 5 }, agiz: { y: 0, uz: .08, eg: 7 }, kuyruk: { b: "catal", boy: .17 }, desen: (p) => [.27, .34, .41, .48, .55, .62].map((u, i) => D.leke(p, u, -.4, 3.8 - i * .3, 3.8 - i * .3, "#1C2F3A", .75)).join("") })),
    gumus: () => balik("gumus", gumusB({ h: .17, renk: { sirt: "#8D9B7C", orta: "#BBC6AC", yan: "#DDE4DA", karin: "#F7FAF8", yuzgec: "#C6CFC4" }, goz: { u: .085, y: .1, r: 6.4 }, agiz: { y: -.2, uz: .05, eg: 5 }, sirt: [{ a: .42, s: .51, h: .06, b: "ucgen" }, { a: .62, s: .74, h: .06, b: "ucgen" }], anal: [{ a: .6, s: .76, h: .055, b: "ucgen" }], karin: { u: .4, uz: .06 }, gogus: { uz: .1, y: -.1 }, desen: (p) => D.boyuna(p, [-.14], "#fff", .95, 5) + D.boyuna(p, [-.3], "#5D7E86", .5, 1.2) })),
    incikefali: () => balik("incikefali", sazan({ h: .21, bas: "sivri", renk: GUMUS("#5B6F6A", "#96A8A2", { yuzgec: "#AEB9B5" }), pul: 5, sirt: [{ a: .5, s: .62, h: .09, b: "ucgen" }], anal: [{ a: .68, s: .82, h: .06, b: "ucgen" }], pd: .24 })),
    zargana: () => ince("zargana", { gaga: 62, h: 8, renk: ["#1F7A6E", "#4FA596", "#DDE8E6", "#F8FBFA"], yesil: true }),
    migri: () => yilan("migri", { renk: ["#4E5B62", "#7D8A90", "#CDD4D5"], kenar: "#1B2428" }),
    muren: () => yilan("muren", { renk: ["#3B2A1E", "#5A4330", "#6B5139"], benek: "#E0B751", kenar: "#3B2A1E" }),
    iskarmoz: () => balik("iskarmoz", { h: .145, tepe: .42, bas: "duz", pd: .36, renk: GUMUS("#4F6B6C", "#87A09C", { yuzgec: "#7F9190" }), goz: { u: .19, y: .3, r: 5 }, solungac: .3, agiz: { y: 0, uz: .13, eg: 1 }, sirt: [{ a: .42, s: .5, h: .065, b: "ucgen" }, { a: .7, s: .8, h: .065, b: "ucgen" }], anal: [{ a: .71, s: .81, h: .06, b: "ucgen" }], karin: { u: .4, uz: .06 }, gogus: { uz: .08, y: .2, u: .33 }, kuyruk: { b: "catal", boy: .13 }, pul: 4, yancizgi: 0, desen: (p) => D.yari(p, Array.from({ length: 14 }, (_, i) => [.32 + i * .045, .018]), "#2C4446", .45, .1) }),
    eskina: () => balik("eskina", { h: .36, tepe: .32, ust: 1.24, bas: "orta", cene: "duz", pd: .26, renk: { sirt: "#4B3F37", orta: "#6B5B4C", yan: "#94836B", karin: "#C9BFA8", yuzgec: "#5A4B3D", cizgi: "#231B15" }, goz: { u: .12, y: .6, r: 5 }, agiz: { y: .5, uz: .06, eg: 2 }, sirt: [{ a: .3, s: .5, h: .11, b: "dik" }, { a: .52, s: .9, h: .085, b: "esit" }], anal: [{ a: .62, s: .74, h: .1, b: "ucgen", renk: "#2C221B", kenar: "#F1ECE2" }], karin: { u: .3, uz: .15, renk: "#2C221B" }, kuyruk: { b: "duz", boy: .12, uz: .15, renk: "#4B3F37" }, pul: 6, pulOp: .3, ust2: (p) => `<path d="M${p.x(.3)} ${p.n1(p.yA(.3) - 1)}q5 24 12 25" fill="none" stroke="#fff" stroke-width="1.8" opacity=".9"/>` }),
    minekop: () => balik("minekop", { h: .28, tepe: .34, ust: 1.18, bas: "orta", cene: "duz", pd: .28, renk: { sirt: "#6E7568", orta: "#9CA392", yan: "#CDCDB4", karin: "#F4F1E4", yuzgec: "#9A9470" }, goz: { u: .12, y: .55, r: 4.6 }, agiz: { y: .5, uz: .07, eg: 2 }, sirt: [{ a: .3, s: .47, h: .1, b: "dik" }, { a: .49, s: .92, h: .065, b: "esit" }], anal: [{ a: .64, s: .75, h: .08, b: "ucgen" }], kuyruk: { b: "duz", boy: .12, uz: .15 }, pul: 6, desen: (p) => D.dalga(p, 16, "#B08A35", .75, .26, .94, -.9, .25, 1.6, 26), ust2: (p) => D.biyik(p, [[.045, .95, 3, 8]], "#8C8468") }),
    sariagiz: () => balik("sariagiz", { h: .25, tepe: .34, ust: 1.08, bas: "orta", pd: .26, renk: GUMUS("#6A6E6D", "#A0A5A1", { yuzgec: "#A08A66" }), goz: { u: .11, y: .42, r: 4.4 }, agiz: { y: .25, uz: .1, eg: 5 }, sirt: [{ a: .31, s: .48, h: .095, b: "dik" }, { a: .5, s: .92, h: .06, b: "esit" }], anal: [{ a: .66, s: .76, h: .075, b: "ucgen" }], kuyruk: { b: "duz", boy: .12, uz: .15 }, pul: 6, desen: (p) => `<rect x="${p.x(.02)}" y="${p.MY + 4}" width="16" height="4" rx="2" fill="#E8B23A" opacity=".7"/>` + [.3, .38, .46, .54, .62, .7, .78].map((u) => D.leke(p, u, -.22, 1.8, 1.8, "#C9A24B", .8)).join("") }),
    kirlangic: () => balik("kirlangic", kirlangic({ renk: { sirt: "#B24A38", orta: "#CF7257", yan: "#EDB79B", karin: "#FBF1EA", yuzgec: "#D9886B", cizgi: "#5E261C" }, gogus: { uz: .31, y: .35, gen: .55, renk: "#2F62A8" }, ust2: (p) => { const X = p.x(.29), y = p.MY + 7; return `<path d="M${X + 6} ${y - 6}Q${X + 40} ${y - 17} ${X + 62} ${y + 5}Q${X + 36} ${y + 27} ${X + 4} ${y + 6}" fill="none" stroke="#53C2D8" stroke-width="3" opacity=".85"/>` + [[14, -5], [26, -8], [40, -5], [20, 6], [34, 9]].map(([a, b]) => `<circle cx="${X + a}" cy="${y + b}" r="1.8" fill="#8FE0EA"/>`).join("") + `<path d="M${p.x(.22)} ${p.n1(p.yA(.22) - 1)}q2 13 -9 18M${p.x(.235)} ${p.n1(p.yA(.235) - 1)}q5 13 -2 20M${p.x(.25)} ${p.n1(p.yA(.25) - 1)}q8 12 5 20" fill="none" stroke="#C46A50" stroke-width="2.2" stroke-linecap="round"/>`; } })),
    oksuz: () => balik("oksuz", kirlangic({ bas: "orta", renk: { sirt: "#7E7772", orta: "#A69C94", yan: "#D3CAC2", karin: "#F8F5F1", yuzgec: "#A8948A", cizgi: "#3A302B" }, gogus: { uz: .19, y: .35, gen: .45 }, desen: (p) => D.benek(p, 34, 1.3, "#fff", .85, .22, .95, -.8, -.05), ust2: (p) => `<path d="M${p.x(.22)} ${p.n1(p.yA(.22) - 1)}q2 13 -9 18M${p.x(.235)} ${p.n1(p.yA(.235) - 1)}q5 13 -2 20M${p.x(.25)} ${p.n1(p.yA(.25) - 1)}q8 12 5 20" fill="none" stroke="#9A857A" stroke-width="2.2" stroke-linecap="round"/>` })),
    iskorpit: () => dikenli("iskorpit", { sirt: "#5E4636", orta: "#8A6750", yan: "#B48E72", karin: "#E5CFBC", yuzgec: "#8E6A52", cizgi: "#2E2018" }, "#3E2B20"),
    lipsoz: () => dikenli("lipsoz", { sirt: "#B23E2C", orta: "#CF6248", yan: "#E39377", karin: "#F6D9CB", yuzgec: "#CC6248", cizgi: "#58190F" }, "#8C2A1C", true),
    aslan: () => balik("aslan", { h: .29, tepe: .36, bas: "orta", pd: .26, renk: { sirt: "#A3503A", orta: "#C07A60", yan: "#E3BBA6", karin: "#F7E9E0", yuzgec: "#B9674E", cizgi: "#4A1C12" }, goz: { u: .12, y: .5, r: 4.8 }, solungac: .27, agiz: { y: .1, uz: .08 }, sirt: [{ a: .72, s: .92, h: .13, b: "yum", op: .6 }], anal: [{ a: .7, s: .88, h: .12, b: "yum", op: .6 }], gogus: { uz: .06, y: .3 }, karin: null, kuyruk: { b: "yuv", boy: .13, uz: .19, op: .55 }, pul: 0, yancizgi: null,
      arkada: (p) => { let s = ""; for (let i = 0; i < 12; i++) { const u = .22 + i * .042, X = p.x(u), y = p.yU(u) + 3, h = 26 + 14 * Math.sin((i + 2) / 13 * Math.PI); s += `<path d="M${p.n1(X)} ${p.n1(y)}Q${p.n1(X + 6)} ${p.n1(y - h * .6)} ${p.n1(X + 11)} ${p.n1(Math.max(4, y - h))}" fill="none" stroke="#B9674E" stroke-width="3.4" stroke-linecap="round"/><path d="M${p.n1(X)} ${p.n1(y)}Q${p.n1(X + 6)} ${p.n1(y - h * .6)} ${p.n1(X + 11)} ${p.n1(Math.max(4, y - h))}" fill="none" stroke="#F6E6DC" stroke-width="3.4" stroke-dasharray="3 6"/>`; } return s; },
      desen: (p) => D.bant(p, [[.03, .02], [.09, .012], [.16, .025], [.21, .012], [.26, .03], [.31, .012], [.36, .035], [.42, .012], [.46, .035], [.52, .012], [.56, .035], [.62, .012], [.66, .035], [.73, .015], [.78, .035], [.85, .015], [.9, .035]], "#8A3422", .85, 5),
      ust2: (p) => { let s = ""; for (let i = 0; i < 9; i++) { const a = .25 + i * .15, l = 66 - Math.abs(i - 3) * 4, X = p.x(.28), Y0 = p.MY + 6, X2 = X + Math.cos(a) * l * 1.05, Y2 = Math.min(146, Y0 + Math.sin(a) * l * .95); const d = `M${p.n1(X)} ${p.n1(Y0)}Q${p.n1((X + X2) / 2 + 5)} ${p.n1((Y0 + Y2) / 2 - 7)} ${p.n1(X2)} ${p.n1(Y2)}`; s += `<path d="${d}" fill="none" stroke="#B9674E" stroke-width="3.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F6E6DC" stroke-width="3.2" stroke-dasharray="3 7"/>`; } return s; } }),
    hani: () => balik("hani", hani({ renk: { sirt: "#8A5B3B", orta: "#B07F55", yan: "#DDB98E", karin: "#F8EBD8", yuzgec: "#C99B6C", cizgi: "#40281A" }, desen: (p) => D.bant(p, [[.3, .045], [.39, .045], [.48, .045], [.57, .045], [.66, .045], [.75, .045], [.84, .045]], "#6E3F26", .42) + D.boyuna(p, [.12, .42], "#EFC65A", .75, 2.6) })),
    yazilihani: () => balik("yazilihani", hani({ h: .32, renk: { sirt: "#8C6A58", orta: "#B39382", yan: "#DCC9BC", karin: "#F7EEE6", yuzgec: "#D8AE57", cizgi: "#3C2820" }, desen: (p) => D.bant(p, [[.32, .055], [.44, .055], [.56, .055], [.68, .055], [.8, .055]], "#53362A", .55) + D.leke(p, .5, .72, 24, 11, "#7E8FD6", .6), onde: (p) => [0, 1, 2, 3].map((i) => `<path d="M${p.x(.05 + i * .035)} ${p.MY - 8 + i * 2}q6 5 0 10t2 9" fill="none" stroke="#B4552E" stroke-width="1.5"/>`).join("") })),
    lahos: () => balik("lahos", hani({ h: .33, renk: { sirt: "#6E6A5B", orta: "#948F7E", yan: "#BDB7A4", karin: "#EAE5D8", yuzgec: "#77705E", cizgi: "#2B281F" }, goz: { u: .15, y: .5, r: 4.6 }, desen: (p) => D.bant(p, [[.32, .06], [.45, .06], [.58, .06], [.71, .06], [.84, .05]], "#46412F", .3, -8), onde: (p) => [0, 1, 2].map((i) => `<path d="M${p.x(.12 + i * .012)} ${p.MY - 1 + i * 6}L${p.x(.24)} ${p.MY + 4 + i * 8}" stroke="#46412F" stroke-width="1.8" opacity=".6"/>`).join("") })),
    sincap: () => balik("sincap", hani({ h: .34, goz: { u: .13, y: .35, r: 8.4, renk: "#F2D6CC" }, agiz: { y: 0, uz: .07 }, renk: { sirt: "#B52B22", orta: "#D0483A", yan: "#E57F6C", karin: "#F6D6CC", yuzgec: "#D95B49", cizgi: "#5A120C" }, sirt: [{ a: .3, s: .64, h: .09, b: "dik" }, { a: .68, s: .82, h: .12, b: "ucgen" }], anal: [{ a: .68, s: .82, h: .1, b: "ucgen" }], kuyruk: { b: "catal", boy: .13 }, desen: (p) => D.boyuna(p, [-.72, -.48, -.24, .02, .28, .54], "#fff", .7, 2) })),
    iskaroz: () => balik("iskaroz", { h: .33, tepe: .38, bas: "kut", pd: .34, renk: { sirt: "#B8402F", orta: "#D05A40", yan: "#E07C58", karin: "#F0B590", yuzgec: "#D9593E", cizgi: "#551A10" }, goz: { u: .11, y: .4, r: 4.8, renk: "#F1C73F" }, agiz: { y: .1, uz: .035, eg: 1 }, sirt: [{ a: .27, s: .9, h: .065, b: "esit" }], anal: [{ a: .58, s: .9, h: .055, b: "esit" }], kuyruk: { b: "duz", boy: .12, uz: .15, renk: "#A53A2A" }, pul: 10, pulOp: .4, desen: (p) => `<path d="M${p.x(.2)} 0h34l-6 ${p.MY - 2}h-24z" fill="#8E98A2" opacity=".85"/>` + D.leke(p, .92, -.7, 8, 8, "#F1C73F", .95) }),
    lapina: () => balik("lapina", hani({ h: .31, goz: { u: .13, y: .45, r: 4.6 }, agiz: { y: .1, uz: .05, eg: 1 }, renk: { sirt: "#4F6A3E", orta: "#7A9458", yan: "#AFC082", karin: "#E9EDCB", yuzgec: "#93A862", cizgi: "#24331A" }, sirt: [{ a: .27, s: .89, h: .06, b: "esit" }], kuyruk: { b: "yuv", boy: .1, uz: .15 }, pul: 7, pulOp: .32, desen: (p) => D.benek(p, 26, 1.6, "#3F86B5", .6, .25, .95, -.7, .7) })),
    dulger: () => balik("dulger", { h: .52, tepe: .42, bas: "sivri", pd: .1, renk: { sirt: "#7B7550", orta: "#A09A6E", yan: "#C3BC90", karin: "#E3DEC0", yuzgec: "#8D8760", cizgi: "#38341F" }, goz: { u: .16, y: .55, r: 6 }, solungac: .3, agiz: { y: -.1, uz: .1, eg: 9 }, sirt: [{ a: .34, s: .6, h: .11, b: "dik", yat: .8 }, { a: .62, s: .92, h: .05, b: "esit" }], anal: [{ a: .6, s: .92, h: .05, b: "esit" }], karin: { u: .32, uz: .2 }, gogus: { uz: .09, y: .1 }, kuyruk: { b: "yuv", boy: .1, uz: .19 }, pul: 0, yancizgi: .4, desen: (p) => D.leke(p, .5, -.08, 17, 17, "#EDE7C4", .8) + D.leke(p, .5, -.08, 13.5, 13.5, "#1E1D14", .85) + D.boyuna(p, [-.6, -.3, .3, .6], "#7B7550", .3, 3), ust2: (p) => [0, 1, 2, 3, 4].map((i) => `<path d="M${p.n1(p.x(.36 + i * .04))} ${p.n1(p.yU(.4) - 16)}q18 -9 ${34 + i * 3} ${-6 + i * 2}" fill="none" stroke="#7B7550" stroke-width="1.2"/>`).join("") }),
    deve: () => balik("deve", { h: .5, tepe: .4, ust: 1.05, bas: "dik", cene: "orta", pd: .1, renk: GUMUS("#6D8D98", "#A9BEC3"), goz: { u: .12, y: .3, r: 5 }, agiz: { y: .3, uz: .06 }, sirt: [{ a: .46, s: .92, h: .24, b: "orak", yat: .85 }], anal: [{ a: .5, s: .92, h: .22, b: "orak", yat: .85 }], gogus: { uz: .23, y: .15, gen: .18 }, kuyruk: { b: "hilal", boy: .2, uz: .2 }, pul: 0, yancizgi: .35 }),
    sokar: () => balik("sokar", { h: .37, tepe: .42, bas: "orta", pd: .15, renk: { sirt: "#5F6A48", orta: "#8A9468", yan: "#B8BE93", karin: "#E5E6CC", yuzgec: "#7D865C", cizgi: "#2B301C" }, goz: { u: .12, y: .4, r: 5.4 }, agiz: { y: .1, uz: .035, eg: 1 }, sirt: [{ a: .24, s: .9, h: .075, b: "dik" }], anal: [{ a: .5, s: .9, h: .06, b: "dik" }], kuyruk: { b: "catal", boy: .14 }, pul: 0, yancizgi: .55, desen: (p) => D.boyuna(p, [.12, .32, .52, .72], "#D9B64A", .7, 1.4) }),
    balon: () => balik("balon", { h: .23, tepe: .34, bas: "kut", pd: .22, ust: .9, renk: { sirt: "#5F6A63", orta: "#8D9789", yan: "#D3D9D6", karin: "#FFFFFF", yuzgec: "#A2AA9A", g1: .28, g2: .42 }, goz: { u: .13, y: .45, r: 5.4 }, solungac: .25, agiz: { y: -.05, uz: .03, eg: 0 }, sirt: [{ a: .68, s: .77, h: .11, b: "orak" }], anal: [{ a: .7, s: .78, h: .1, b: "orak" }], karin: null, gogus: { uz: .09, y: -.1, gen: .7 }, kuyruk: { b: "hafif", boy: .13, uz: .16 }, pul: 0, yancizgi: null, desen: (p) => D.benek(p, 40, 1.7, "#262F2A", .8, .08, .96, -.92, -.35) + D.boyuna(p, [-.08], "#DCE8EE", .95, 5), onde: (p) => `<path d="M${X0 - 1} ${p.MY - 3}h7v5h-7z" fill="#fff" stroke="#38443F" stroke-width=".8"/>` }),
    trakonya: () => balik("trakonya", { h: .2, tepe: .3, ust: .84, bas: "kut", cene: "orta", pd: .24, renk: { sirt: "#6F6440", orta: "#9A8D61", yan: "#CDBF8C", karin: "#F4EED6", yuzgec: "#A79A6D", cizgi: "#322B17" }, goz: { u: .07, y: .62, r: 4.4 }, solungac: .24, agiz: { y: -.6, uz: .08, eg: 9 }, sirt: [{ a: .27, s: .36, h: .075, b: "dik", renk: "#1C1C1A", op: .95 }, { a: .38, s: .94, h: .045, b: "esit" }], anal: [{ a: .3, s: .94, h: .04, b: "esit" }], karin: { u: .18, uz: .07 }, gogus: { uz: .12, y: -.05 }, kuyruk: { b: "duz", boy: .09, uz: .12 }, pul: 0, yancizgi: .5, desen: (p) => D.dalga(p, 20, "#5D8FA8", .7, .26, .93, -.6, .75, 1.6, -20) + D.dalga(p, 20, "#D9A83A", .7, .275, .945, -.6, .75, 1.4, -20) }),
    kaya: () => balik("kaya", { h: .23, tepe: .28, bas: "kut", cene: "orta", pd: .42, renk: { sirt: "#5C5A42", orta: "#7F7B5C", yan: "#A59F7C", karin: "#DAD5BC", yuzgec: "#77735A", cizgi: "#27261A" }, goz: { u: .09, y: .68, r: 4.6 }, agiz: { y: .15, uz: .08, eg: 4 }, sirt: [{ a: .3, s: .47, h: .075, b: "dik" }, { a: .49, s: .87, h: .07, b: "esit" }], anal: [{ a: .55, s: .87, h: .06, b: "esit" }], karin: { u: .26, uz: .1 }, gogus: { uz: .13, y: .1, gen: .6 }, kuyruk: { b: "yuv", boy: .09, uz: .14 }, pul: 5, yancizgi: null, desen: (p) => D.benek(p, 50, 2.2, "#35331F", .5, .06, .98, -.9, .5) }),
    sazan: () => balik("sazan", sazan({ h: .33, renk: { sirt: "#5E5230", orta: "#8D7B45", yan: "#C2A85E", karin: "#F1E2B4", yuzgec: "#8C7043", cizgi: "#352B14" }, sirt: [{ a: .36, s: .82, h: .12, b: "orak" }], pul: 10, pulOp: .42, onde: (p) => D.biyik(p, [[.045, .5, 2, 9], [.06, .7, 5, 11]], "#7A6233") })),
    havuz: () => balik("havuz", sazan({ h: .39, bas: "orta", renk: { sirt: "#5B5A3A", orta: "#8D8A57", yan: "#BDB880", karin: "#EEE8C6", yuzgec: "#7F7A50", cizgi: "#2E2C18" }, sirt: [{ a: .36, s: .8, h: .11, b: "esit" }], pul: 10, pulOp: .4 })),
    kadife: () => balik("kadife", sazan({ h: .3, pd: .44, renk: { sirt: "#3D4524", orta: "#5F6A34", yan: "#8F9148", karin: "#D8C97E", yuzgec: "#3F4227", cizgi: "#1E2210" }, goz: { u: .1, y: .3, r: 4, renk: "#D8562F" }, sirt: [{ a: .44, s: .6, h: .13, b: "yum" }], anal: [{ a: .68, s: .8, h: .1, b: "yum" }], kuyruk: { b: "duz", boy: .13, uz: .16 }, pul: 4, pulOp: .25, onde: (p) => D.biyik(p, [[.05, .6, 3, 6]], "#5F6A34") })),
    kizilkanat: () => balik("kizilkanat", sazan({ h: .33, renk: { sirt: "#5F6B3E", orta: "#98A163", yan: "#D3CD90", karin: "#F7F2D6", yuzgec: "#D5452F", cizgi: "#33381D" }, goz: { u: .1, y: .3, r: 4.8, renk: "#E8B33A" }, sirt: [{ a: .5, s: .64, h: .12, b: "ucgen" }] })),
    kizilgoz: () => balik("kizilgoz", sazan({ h: .29, renk: GUMUS("#4F6A70", "#91A7A9", { yuzgec: "#C9785A" }), goz: { u: .1, y: .3, r: 5, renk: "#D8432B" }, sirt: [{ a: .44, s: .58, h: .12, b: "ucgen", renk: "#8D8F7F" }] })),
    capak: () => balik("capak", sazan({ h: .42, tepe: .4, ust: 1.16, renk: { sirt: "#59604E", orta: "#8D947A", yan: "#C3C1A0", karin: "#F0ECD8", yuzgec: "#5F6558", cizgi: "#2B2F22" }, pd: .22, sirt: [{ a: .47, s: .58, h: .15, b: "ucgen" }], anal: [{ a: .58, s: .92, h: .1, b: "orak" }], kuyruk: { b: "catal", boy: .19 }, pul: 7 })),
    egrez: () => balik("egrez", sazan({ h: .26, cene: "duz", renk: GUMUS("#4C5F68", "#8FA1A6", { yuzgec: "#C39A68" }), agiz: { y: .6, uz: .035, eg: 1 }, sirt: [{ a: .44, s: .55, h: .13, b: "ucgen", renk: "#6F7E83" }], anal: [{ a: .64, s: .86, h: .075, b: "orak" }], pul: 6 })),
    tatlisukefali: () => balik("tatlisukefali", sazan({ h: .25, bas: "kut", renk: GUMUS("#58624B", "#97A080", { yuzgec: "#C46A48" }), agiz: { y: .1, uz: .07, eg: 3 }, sirt: [{ a: .47, s: .59, h: .11, b: "ucgen", renk: "#6E7560" }], kuyruk: { b: "hafif", boy: .14, renk: "#5C6354" }, pul: 9, pulOp: .42 })),
    biyikli: () => balik("biyikli", sazan({ h: .22, bas: "sivri", cene: "duz", renk: { sirt: "#6A5C36", orta: "#96854F", yan: "#C7B67F", karin: "#F2EAD0", yuzgec: "#A8855A", cizgi: "#352C16" }, agiz: { y: .7, uz: .04, eg: 1 }, sirt: [{ a: .44, s: .56, h: .11, b: "ucgen" }], pul: 6, onde: (p) => D.biyik(p, [[.025, .9, -1, 9], [.065, .9, 5, 11]], "#A08A52"), desen: (p) => D.benek(p, 26, 1.8, "#4B3E1F", .4, .22, .95, -.85, .1) })),
    siraz: () => balik("siraz", sazan({ h: .25, bas: "orta", cene: "duz", renk: { sirt: "#5F5B3B", orta: "#8E875A", yan: "#C0B98A", karin: "#EFEAD2", yuzgec: "#A08D5F", cizgi: "#302C19" }, agiz: { y: .8, uz: .04, eg: 0 }, pul: 5 })),
    dicle_karabalik: () => balik("dicle_karabalik", sazan({ h: .25, cene: "duz", renk: { sirt: "#5F5A3A", orta: "#928A5A", yan: "#C6BE8C", karin: "#F0EBD3", yuzgec: "#A39264", cizgi: "#302C19" }, agiz: { y: .8, uz: .04, eg: 0 }, pul: 5, desen: (p) => D.benek(p, 44, 1.7, "#231F10", .75, .22, .96, -.9, .3) })),
    maya: () => balik("maya", sazan({ h: .25, bas: "sivri", renk: { sirt: "#6E6231", orta: "#A9964A", yan: "#DCC871", karin: "#F8EFC4", yuzgec: "#C39A45", cizgi: "#3B3113" }, pul: 9, pulOp: .4, onde: (p) => D.biyik(p, [[.045, .7, 2, 7], [.065, .8, 4, 8]], "#A08A40") })),
    firatturnasi: () => balik("firatturnasi", sazan({ h: .21, bas: "duz", tepe: .42, renk: GUMUS("#5E6656", "#9BA28E", { yuzgec: "#96917B" }), goz: { u: .13, y: .35, r: 4 }, solungac: .27, agiz: { y: .05, uz: .09, eg: 4 }, pul: 6, desen: (p) => D.benek(p, 24, 1.5, "#2B3024", .5, .26, .95, -.85, .1) })),
    otsazani: () => balik("otsazani", sazan({ h: .25, bas: "kut", renk: { sirt: "#5A5B40", orta: "#8F8F68", yan: "#C6C39C", karin: "#F3F0DE", yuzgec: "#7F7C5E", cizgi: "#2D2C1C" }, goz: { u: .09, y: .08, r: 4.4 }, sirt: [{ a: .44, s: .54, h: .11, b: "ucgen" }], anal: [{ a: .74, s: .83, h: .08, b: "ucgen" }], pul: 10, pulOp: .42 })),
    gumussazan: () => balik("gumussazan", sazan({ h: .3, bas: "orta", arkaAlt: .82, renk: GUMUS("#5B6E70", "#9DB0B0"), goz: { u: .09, y: -.35, r: 4.4 }, solungac: .27, agiz: { y: -.6, uz: .05, eg: 6 }, sirt: [{ a: .47, s: .56, h: .1, b: "ucgen" }], anal: [{ a: .62, s: .8, h: .08, b: "orak" }], pul: 4 })),
    kocaagiz: () => balik("kocaagiz", sazan({ h: .22, bas: "sivri", renk: GUMUS("#48616A", "#8DA2A7", { yuzgec: "#B5745C" }), agiz: { y: -.2, uz: .1, eg: 9 }, sirt: [{ a: .5, s: .6, h: .12, b: "ucgen", renk: "#6D7F84" }], anal: [{ a: .64, s: .82, h: .1, b: "orak" }], kuyruk: { b: "catal", boy: .17 }, pul: 5 })),
    karaburun: () => balik("karaburun", sazan({ h: .22, bas: "kut", cene: "duz", renk: GUMUS("#4B5B60", "#90A0A3", { yuzgec: "#B7A27A" }), agiz: { y: .85, uz: .035, eg: 0 }, pul: 6, desen: (p) => `<path d="M${X0 - 4} 40h16v34h-16z" fill="#22292C" opacity=".6"/>` })),
    sabut: () => balik("sabut", sazan({ h: .28, bas: "sivri", ust: 1.18, renk: GUMUS("#5E6B66", "#9EABA1", { yuzgec: "#8D9385" }), sirt: [{ a: .42, s: .56, h: .19, b: "ucgen" }], pul: 10, pulOp: .42 })),
    turna: () => balik("turna", { h: .185, tepe: .46, bas: "duz", pd: .4, arka: .9, renk: { sirt: "#46552C", orta: "#6E8042", yan: "#A8AF6A", karin: "#F2EFD2", yuzgec: "#A9793F", cizgi: "#222A13" }, goz: { u: .16, y: .55, r: 4.8 }, solungac: .3, agiz: { y: 0, uz: .14, eg: 2 }, sirt: [{ a: .76, s: .91, h: .1, b: "yum" }], anal: [{ a: .77, s: .91, h: .09, b: "yum" }], karin: { u: .52, uz: .09 }, gogus: { uz: .1, y: .7 }, kuyruk: { b: "catal", boy: .14 }, pul: 4, yancizgi: .1, desen: (p) => D.benek(p, 40, 3, "#EDE9AE", .8, .3, .98, -.7, .7) }),
    sudak: () => balik("sudak", { h: .2, tepe: .36, bas: "duz", pd: .32, renk: { sirt: "#5B6146", orta: "#8B9070", yan: "#C4C3A2", karin: "#F5F2E4", yuzgec: "#A09D7A", cizgi: "#2A2D1C" }, goz: { u: .14, y: .5, r: 5.4, renk: "#E6E2D0" }, solungac: .28, agiz: { y: 0, uz: .13, eg: 3 }, sirt: [{ a: .32, s: .56, h: .1, b: "dik", isin: "#22251A" }, { a: .59, s: .86, h: .08, b: "yum", isin: "#22251A" }], anal: [{ a: .64, s: .78, h: .075, b: "ucgen" }], kuyruk: { b: "catal", boy: .13 }, pul: 4, desen: (p) => D.yari(p, [[.31, .04], [.4, .04], [.49, .04], [.58, .04], [.67, .04], [.76, .04], [.85, .04]], "#3A3E28", .5, .1), onde: (p) => `<path d="M${p.x(.05)} ${p.MY + 1}l2 5 2 -5" fill="#fff"/>` }),
    tatlisulevregi: () => balik("tatlisulevregi", { h: .31, tepe: .36, ust: 1.14, bas: "sivri", pd: .24, renk: { sirt: "#4C5E2E", orta: "#7C8F48", yan: "#C3BE72", karin: "#F6F1D8", yuzgec: "#D9512F", cizgi: "#26300F" }, goz: { u: .12, y: .5, r: 5, renk: "#E8A33A" }, agiz: { y: .1, uz: .09 }, sirt: [{ a: .29, s: .56, h: .12, b: "dik", renk: "#8B9066", isin: "#2B3018" }, { a: .59, s: .82, h: .09, b: "ucgen", renk: "#A3A266" }], anal: [{ a: .64, s: .8, h: .085, b: "ucgen" }], gogus: { uz: .13, y: .35, renk: "#D7B36A" }, kuyruk: { b: "catal", boy: .13 }, pul: 5, desen: (p) => D.yari(p, [[.26, .05], [.37, .05], [.48, .055], [.59, .05], [.7, .05], [.81, .045]], "#28341A", .75, .55), ust2: (p) => `<circle cx="${p.x(.6)}" cy="${p.n1(p.yU(.55) - 6)}" r="4" fill="#1D2312" opacity=".85"/>` }),
    gunes: () => balik("gunes", mercan({ h: .5, bas: "orta", tepe: .4, renk: { sirt: "#4F6A3C", orta: "#7E9A4E", yan: "#C9AE4B", karin: "#E9A53B", yuzgec: "#9BA25A", cizgi: "#28361A" }, goz: { u: .13, y: .35, r: 5.6 }, kuyruk: { b: "hafif", boy: .13 }, gogus: { uz: .17, y: .3 }, desen: (p) => D.benek(p, 40, 2.3, "#D06A2C", .6, .3, .95, -.8, .7), onde: (p) => [0, 1, 2, 3].map((i) => `<path d="M${p.x(.05)} ${p.MY + 1 + i * 6}q18 -5 40 ${-2 - i}" fill="none" stroke="#3E9FC0" stroke-width="1.7"/>`).join("") + `<ellipse cx="${p.x(.25)}" cy="${p.MY - 6}" rx="8" ry="6" fill="#16201A"/><path d="M${p.x(.25) + 5} ${p.MY - 11}q6 5 0 10" fill="none" stroke="#D8432B" stroke-width="3"/>` })),
    tilapya: () => balik("tilapya", mercan({ h: .43, bas: "orta", tepe: .36, renk: { sirt: "#5D6350", orta: "#8B917A", yan: "#BDBFA6", karin: "#EAE8D8", yuzgec: "#7C8270", cizgi: "#2A2E22" }, kuyruk: { b: "duz", boy: .13, uz: .16 }, sirt: [{ a: .26, s: .6, h: .08, b: "dik" }, { a: .58, s: .88, h: .1, b: "orak", yat: .8 }], desen: (p) => D.yari(p, [[.3, .035], [.41, .035], [.52, .035], [.63, .035], [.74, .035], [.85, .035]], "#363B2C", .3, .5) })),
    derealabalik: () => alabalik("derealabalik", { sirt: "#5B5030", orta: "#8C7C46", yan: "#C6AC62", karin: "#F5E9BE", yuzgec: "#A88B4E", cizgi: "#332A13" }, (p) => D.benek(p, 30, 2.3, "#2A2310", .8, .1, .95, -.9, 0, "#E9DDB0") + D.benek(p, 12, 2.2, "#C8342A", .95, .28, .92, -.3, .35, "#EFE6D2"), "duz"),
    gokalabalik: () => alabalik("gokalabalik", { sirt: "#4D6A5A", orta: "#8AA091", yan: "#D0D7D0", karin: "#F8FAF7", yuzgec: "#8FA08F", cizgi: "#22342B" }, (p) => D.boyuna(p, [-.02], "#DB6A7C", .55, 13) + D.benek(p, 60, 1.5, "#1B2620", .85, .08, .98, -.95, .05), "hafif"),
    yayin: () => yayin("yayin", { sirt: "#33382E", orta: "#555B48", yan: "#8A8B72", karin: "#DAD6C3", yuzgec: "#454A3B", cizgi: "#171A12" }, .2, "#4A4F3F", 1, (p) => D.benek(p, 50, 5, "#22261C", .3, .2, .98, -.8, .4)),
    karabalik: () => yayin("karabalik", { sirt: "#2B2C2B", orta: "#444643", yan: "#6A6B66", karin: "#C7C5BC", yuzgec: "#343633", cizgi: "#101110" }, .17, "#2B2C2B", 2, null),
    tiryaki: () => balik("tiryaki", { h: .31, tepe: .26, ust: .92, bas: "kut", cene: "kut", pd: .26, arka: .66, renk: { sirt: "#5E4C34", orta: "#84704E", yan: "#AE9A74", karin: "#E9DFC6", yuzgec: "#8A7552", cizgi: "#2C2214" }, goz: { u: .1, y: .92, r: 3.6 }, solungac: .29, agiz: { y: -.75, uz: .05, eg: 17 }, sirt: [{ a: .34, s: .43, h: .07, b: "dik", renk: "#17130E", op: .95 }, { a: .46, s: .84, h: .085, b: "esit" }], anal: [{ a: .46, s: .86, h: .07, b: "esit" }], karin: { u: .17, uz: .1 }, gogus: { uz: .17, y: .25, gen: .6 }, kuyruk: { b: "duz", boy: .12, uz: .16 }, pul: 0, yancizgi: null, desen: (p) => D.benek(p, 46, 2.4, "#EADDB8", .55, .1, .96, -.9, .25) }),
    fener: () => fener(), ahtapot: () => ahtapot(), kalamar: () => kalamar(), subye: () => subye(),
    mavi_yengec: () => yengec(), istakoz: () => kabuklu("istakoz", { g: "#27456B", a: "#5C7FA6", k: "#13273F", kis: 1 }), kerevit: () => kabuklu("kerevit", { g: "#6A5636", a: "#A08A5A", k: "#33280F", kis: .72 }), bocek: () => kabuklu("bocek", { g: "#9A3F27", a: "#D3835A", k: "#4B190C", kis: 0 }),
  };

  function alabalik(id, renk, desen, kuyruk) {
    return balik(id, { h: .23, tepe: .4, bas: "orta", pd: .36, renk, goz: { u: .1, y: .3, r: 4.8 }, solungac: .23, agiz: { y: .1, uz: .11, eg: 5 }, sirt: [{ a: .44, s: .58, h: .095, b: "ucgen" }, { a: .82, s: .86, h: .045, b: "yum", yat: 1.1, op: 1 }], anal: [{ a: .7, s: .8, h: .085, b: "ucgen" }], karin: { u: .5, uz: .08 }, gogus: { uz: .12, y: .65 }, kuyruk: { b: kuyruk, boy: .13, uz: .15 }, pul: 3.4, pulOp: .16, yancizgi: .05, desen });
  }
  function dikenli(id, renk, koyu, sakal) {
    return balik(id, { h: .34, tepe: .33, ust: 1.1, bas: "orta", pd: .24, renk, goz: { u: .14, y: .72, r: 5.6, renk: "#E6B45A" }, solungac: .32, agiz: { y: .15, uz: .13, eg: 7 }, sirt: [{ a: .27, s: .64, h: .11, b: "dik" }, { a: .64, s: .87, h: .11, b: "yum" }], anal: [{ a: .64, s: .84, h: .1, b: "yum" }], karin: { u: .32, uz: .15 }, gogus: { uz: .2, y: .35, gen: .75 }, kuyruk: { b: "yuv", boy: .12, uz: .17 }, pul: 5, pulOp: .25,
      desen: (p) => D.benek(p, 46, 4, koyu, .4, .05, .97, -.9, .6) + D.yari(p, [[.34, .07], [.55, .07], [.76, .07]], koyu, .35, .3),
      ust2: (p) => `<path d="M${p.x(.13)} ${p.n1(p.yU(.13) + 2)}l-5 -11 9 7zM${p.x(.2)} ${p.n1(p.yU(.2) + 2)}l3 -9 5 8z" fill="${renk.sirt}"/><path d="M${p.x(.2)} ${p.MY}l9 -3M${p.x(.21)} ${p.MY + 7}l9 0M${p.x(.2)} ${p.MY + 13}l8 3" stroke="${renk.cizgi}" stroke-width="1.6" stroke-linecap="round"/>`
        + (sakal ? [.04, .08, .12].map((u) => `<path d="M${p.n1(p.x(u))} ${p.n1(p.yA(u) - 1)}q-2 5 1 8q3 -3 3 -8z" fill="${renk.orta}"/>`).join("") : "") });
  }
  function yayin(id, renk, h, biyikR, cift, desen) {
    return balik(id, { h, tepe: .2, bas: "kut", cene: "orta", ust: .92, pd: .2, arka: .7, renk, goz: { u: .1, y: .45, r: 3 }, solungac: .24, agiz: { y: -.05, uz: .1, eg: 2 },
      sirt: cift === 2 ? [{ a: .27, s: .95, h: .05, b: "esit" }] : [{ a: .28, s: .33, h: .075, b: "ucgen" }], anal: [{ a: .42, s: .97, h: .05, b: "esit" }], karin: { u: .36, uz: .07 }, gogus: { uz: .11, y: .6, gen: .5 }, kuyruk: { b: "yuv", boy: .08, uz: .11 }, pul: 0, yancizgi: .15, desen,
      ust2: (p) => (cift === 2 ? `<path d="M${p.x(.03)} ${p.MY - 6}q-20 -16 -44 -8M${p.x(.03)} ${p.MY - 2}q-20 6 -46 24M${p.x(.05)} ${p.MY + 8}q-14 12 -20 32M${p.x(.08)} ${p.MY + 11}q-6 14 -4 34"` : `<path d="M${p.x(.03)} ${p.MY - 4}q-34 -34 -52 -8M${p.x(.05)} ${p.MY + 7}q-10 14 -24 22M${p.x(.08)} ${p.MY + 11}q-6 14 -14 26"`) + ` fill="none" stroke="${biyikR}" stroke-width="2.4" stroke-linecap="round"/>` });
  }
  function yassi(id, o) {
    const cx = 138, rx = o.uzun ? 102 : 88, ry = o.ry, k = "b" + id; let isin = "", t = 11, b = "";
    const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647; rnd();
    const kn = (a, e) => [cx + Math.cos(a) * (rx + e), MY + Math.sin(a) * (ry + e)];
    for (let i = 0; i < 74; i++) { const a = .16 + i / 73 * (Math.PI * 2 - .32); if (Math.abs(a - Math.PI) < (o.uzun ? .12 : .3)) continue; const p = kn(a, -1), q = kn(a - .02, 11 + 2 * Math.sin(Math.abs(Math.sin(a)) * 1.5)); isin += `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`; }
    for (let i = 0; i < 40; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .86, x = cx + Math.cos(a) * rx * r, y = MY + Math.sin(a) * ry * r, s = 1.6 + rnd() * 3.4;
      b += o.dugme && i % 2 ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(1.6 + rnd())}" fill="${o.acik}" stroke="${o.koyu}" stroke-width=".7"/>` : `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(s)}" fill="${o.benek && i % 3 === 0 ? o.acik : o.koyu}" opacity="${o.benek && i % 3 === 0 ? .85 : .3}"/>`; }
    return `<defs><radialGradient id="${k}g" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${o.acik === "#C27A3A" ? "#A49672" : o.acik}"/><stop offset=".75" stop-color="${o.renk}"/><stop offset="1" stop-color="${o.koyu}"/></radialGradient></defs>`
      + `<path d="M${cx + rx - 8} ${MY - 8}L${cx + rx + 20} ${MY - 10}Q${cx + rx + 44} ${MY - 22} ${cx + rx + 50} ${MY - 17}Q${cx + rx + 56} ${MY} ${cx + rx + 50} ${MY + 17}Q${cx + rx + 44} ${MY + 22} ${cx + rx + 20} ${MY + 10}L${cx + rx - 8} ${MY + 8}z" fill="${o.renk}" stroke="${o.koyu}" stroke-opacity=".5"/>`
      + `<ellipse cx="${cx}" cy="${MY}" rx="${rx + 11}" ry="${ry + 11}" fill="${o.renk}" opacity=".6"/><path d="${isin}" stroke="${o.koyu}" stroke-width="1.3" opacity=".55"/>`
      + `<ellipse cx="${cx}" cy="${MY}" rx="${rx}" ry="${ry}" fill="url(#${k}g)" stroke="${o.koyu}" stroke-opacity=".55"/>${b}`
      + `<path d="M${cx + rx + 8} ${MY}H${cx - rx * .28}Q${cx - rx * .42} ${MY - (o.uzun ? 2 : 22)} ${cx - rx * .6} ${MY - 2}" fill="none" stroke="${o.koyu}" stroke-width="1.3" opacity=".6"/>`
      + `<path d="M${n1(cx - rx * .56)} ${n1(MY - ry * .6)}Q${n1(cx - rx * .38)} ${MY} ${n1(cx - rx * .56)} ${n1(MY + ry * .62)}" fill="none" stroke="${o.koyu}" stroke-width="1.5" opacity=".6"/>`
      + `<path d="M${cx - rx + 1} ${MY + 3}q9 3 14 ${o.uzun ? 6 : 13}" fill="none" stroke="${o.koyu}" stroke-width="2"/>`
      + [[-.74, -.3], [-.7, .12]].map(([a, c]) => `<circle cx="${n1(cx + rx * a)}" cy="${n1(MY + ry * c)}" r="6" fill="${o.koyu}"/><circle cx="${n1(cx + rx * a)}" cy="${n1(MY + ry * c)}" r="4.6" fill="#D9C58B"/><circle cx="${n1(cx + rx * a)}" cy="${n1(MY + ry * c)}" r="2.6" fill="#0B1820"/>`).join("")
      + `<path d="M${n1(cx - rx * .42)} ${MY + 4}q20 -5 30 4 q-12 10 -30 3z" fill="${o.renk}" stroke="${o.koyu}" stroke-opacity=".6"/>`;
  }
  function yilan(id, o) {
    const k = "b" + id, A = [], B = []; let ben = "", t = 5; const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647; rnd();
    const mer = (u) => MY + Math.sin(u * 5.6 + .5) * 15 * (.25 + u), ka = (u) => (u < .07 ? 7 + Math.sqrt(u / .07) * 7 : 14 * (1 - Math.pow(Math.max(0, u - .2) / .8, 2.4)) + .5);
    for (let i = 0; i <= 50; i++) { const u = i / 50, x = 18 + u * 264; A.push([x, mer(u) - ka(u)]); B.push([x, mer(u) + ka(u)]); }
    if (o.benek) for (let i = 0; i < 90; i++) { const u = .03 + rnd() * .92, v = (rnd() * 2 - 1) * .8; ben += `<circle cx="${n1(18 + u * 264)}" cy="${n1(mer(u) + ka(u) * v)}" r="${n1(.8 + rnd() * 2)}" fill="${o.benek}" opacity=".85"/>`; }
    const s = (a) => a.map((p) => n1(p[0]) + " " + n1(p[1])).join("L"), F = A.slice(9).map((p, i) => [p[0], p[1] - 8 * Math.min(1, i / 5) * (i > 37 ? (41 - i) / 4 : 1)]);
    return `<defs><linearGradient id="${k}g" x1="0" x2="0" y1="0" y2="1"><stop offset=".2" stop-color="${o.renk[0]}"/><stop offset=".55" stop-color="${o.renk[1]}"/><stop offset="1" stop-color="${o.renk[2]}"/></linearGradient></defs>`
      + `<path d="M${s(A.slice(9))}L${s(F.slice().reverse())}z" fill="${o.renk[1]}" stroke="${o.kenar}" stroke-width="1.2"/><path d="M${s(A)}L${s(B.slice().reverse())}z" fill="url(#${k}g)" stroke="${o.kenar}" stroke-opacity=".6"/>${ben}`
      + `<path d="M18 ${n1(mer(0) + 2)}q14 4 24 2" fill="none" stroke="${o.kenar}" stroke-width="1.6"/><circle cx="37" cy="${n1(mer(.07) - 5)}" r="4" fill="#E9DDB4"/><circle cx="37" cy="${n1(mer(.07) - 5)}" r="2.3" fill="#0B1820"/>`
      + (id === "migri" ? `<path d="M72 ${n1(mer(.2) + 1)}q14 -6 22 3q-10 6 -22 1z" fill="${o.renk[0]}"/>` : `<circle cx="66" cy="${n1(mer(.18))}" r="3" fill="#120B06"/>`);
  }
  function ince(id, o) {
    const k = "b" + id, h = o.h, g = X0 - 14 + o.gaga;
    return `<defs><linearGradient id="${k}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.renk[0]}"/><stop offset=".3" stop-color="${o.renk[1]}"/><stop offset=".5" stop-color="${o.renk[2]}"/><stop offset="1" stop-color="${o.renk[3]}"/></linearGradient></defs>`
      + `<path d="M250 ${MY - 2}Q262 ${MY - 10} 278 ${MY - 17}Q268 ${MY} 282 ${MY + 19}Q262 ${MY + 11} 250 ${MY + 2}z" fill="#5E9A90"/><path d="M204 ${MY - h + 2}l10 -13q8 9 28 10l-3 2zM200 ${MY + h - 2}l10 13q10 -9 32 -11l-3 -1z" fill="#7FB0A6"/>`
      + `<path d="M12 ${MY + 1}L${g} ${MY - 3.6}Q${g + 12} ${MY - h - 1} ${g + 34} ${MY - h - 1}Q190 ${MY - h - 3} 254 ${MY - 2.4}V${MY + 2.4}Q190 ${MY + h + 3} ${g + 34} ${MY + h + 1}Q${g + 10} ${MY + h} ${g} ${MY + 4}L8 ${MY + 2.4}z" fill="url(#${k}g)" stroke="#16453E" stroke-opacity=".55"/>`
      + `<path d="M12 ${MY + 1.6}L${g + 4} ${MY + 1}" stroke="#16453E" stroke-width="1"/><path d="M${g + 34} ${MY - 1}Q190 ${MY - 2} 252 ${MY}" stroke="#fff" stroke-width="3" opacity=".8" fill="none"/><path d="M${g + 27} ${MY - 7}q5 7 -1 14" fill="none" stroke="#16453E" stroke-opacity=".6"/><path d="M${g + 32} ${MY}q10 -3 18 2q-8 4 -18 1z" fill="#7FB0A6"/>`
      + `<circle cx="${g + 12}" cy="${MY - 2}" r="4.6" fill="#EEF2E4"/><circle cx="${g + 12}" cy="${MY - 2}" r="2.7" fill="#0B1820"/>`;
  }
  // Fener balığı dipte yassı yatar; üstten çizilir
  function fener() {
    let sac = "", dis = "", ben = "", t = 9; const rnd = () => (t = (t * 16807) % 2147483647) / 2147483647; rnd();
    for (let i = 0; i < 26; i++) { const a = .75 + i / 25 * 4.8, x = 92 - Math.cos(a) * -66, y = MY + Math.sin(a) * 54; if (x > 40 || Math.abs(y - MY) > 34) sac += `<path d="M${n1(x)} ${n1(y)}q${n1(Math.cos(a) * 5 - 2)} ${n1(Math.sin(a) * 6)} ${n1(Math.cos(a) * 9)} ${n1(Math.sin(a) * 7)}" stroke="#7A6442" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 13; i++) { const v = -1 + i / 6, y = MY + v * 34; dis += `M${n1(31 + v * v * 15)} ${n1(y)}l7 ${n1(-v * 2 + 1.5)} -6 2.500`; }
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * .85; ben += `<circle cx="${n1(98 + Math.cos(a) * 58 * r)}" cy="${n1(MY + Math.sin(a) * 48 * r)}" r="${n1(1.5 + rnd() * 3)}" fill="${i % 3 ? "#4B3B22" : "#C9B387"}" opacity=".45"/>`; }
    return `<defs><radialGradient id="bfeg" cx=".45" cy=".5" r=".6"><stop offset="0" stop-color="#A48C60"/><stop offset=".7" stop-color="#7E6942"/><stop offset="1" stop-color="#54432A"/></radialGradient></defs>${sac}`
      + `<path d="M132 ${MY - 34}q30 -26 40 -14q-4 20 -28 32zM132 ${MY + 34}q30 26 40 14q-4 -20 -28 -32z" fill="#7E6942" stroke="#33270F" stroke-opacity=".6"/><path d="M238 ${MY - 7}Q262 ${MY - 24} 278 ${MY - 18}Q284 ${MY} 278 ${MY + 18}Q262 ${MY + 24} 238 ${MY + 7}z" fill="#6B5735" stroke="#33270F" stroke-opacity=".6"/>`
      + `<path d="M30 ${MY}Q34 ${MY - 40} 70 ${MY - 53}Q112 ${MY - 60} 142 ${MY - 36}Q176 ${MY - 16} 244 ${MY - 7}V${MY + 7}Q176 ${MY + 16} 142 ${MY + 36}Q112 ${MY + 60} 70 ${MY + 53}Q34 ${MY + 40} 30 ${MY}z" fill="url(#bfeg)" stroke="#33270F" stroke-opacity=".7"/>${ben}`
      + `<path d="M46 ${MY - 38}Q18 ${MY} 46 ${MY + 38}Q36 ${MY} 46 ${MY - 38}z" fill="#2A1D10"/><path d="${dis}" fill="#fff" stroke="none"/><path d="M50 ${MY - 38}Q40 ${MY} 50 ${MY + 38}" fill="none" stroke="#33270F" stroke-width="2"/>`
      + `<path d="M60 ${MY}Q40 ${MY - 20} 12 ${MY - 24}" fill="none" stroke="#5E4B2C" stroke-width="1.8"/><path d="M12 ${MY - 24}q-10 -6 -12 2q4 8 12 -2z" fill="#D9C79A" stroke="#5E4B2C"/><path d="M160 ${MY}h70" stroke="#33270F" stroke-width="2" stroke-dasharray="2 5" opacity=".6"/>`
      + [-1, 1].map((y) => `<circle cx="74" cy="${MY + y * 18}" r="6.500" fill="#C9B387" stroke="#33270F"/><circle cx="74" cy="${MY + y * 18}" r="3.400" fill="#0B1820"/>`).join("");
  }
  function ahtapot() {
    let k = "", v = "";
    const kol = [["M118 78C92 96 70 88 44 104S16 128 30 134", 11], ["M126 84C108 108 92 104 74 122S50 142 66 140", 11], ["M138 88C130 112 118 116 108 132S104 146 116 140", 10], ["M152 88C154 112 146 122 146 134S158 144 162 136", 10], ["M164 86C176 106 180 114 194 124S216 138 206 142", 10], ["M172 82C194 98 208 98 226 112S254 132 242 138", 11], ["M178 76C204 86 226 78 248 90S280 108 272 118", 11]];
    kol.forEach(([d, w]) => { k += `<path d="${d}" fill="none" stroke="#6E3526" stroke-width="${w + 2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#B9674B" stroke-width="${w}" stroke-linecap="round"/>`; v += `<path d="${d}" fill="none" stroke="#F0CDB8" stroke-width="3.4" stroke-linecap="round" stroke-dasharray=".1 7.4" transform="translate(0 2.6)" opacity=".9"/>`; });
    return `<defs><radialGradient id="bahg" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#DE9B7C"/><stop offset=".6" stop-color="#B9674B"/><stop offset="1" stop-color="#8A4430"/></radialGradient></defs>${k}${v}`
      + `<path d="M112 78C106 60 96 48 104 30C112 10 146 4 170 14C194 24 196 46 184 62C180 70 184 80 178 88C160 98 126 96 112 78z" fill="url(#bahg)" stroke="#6E3526"/><g fill="#7A3A28" opacity=".35"><circle cx="150" cy="28" r="5"/><circle cx="168" cy="38" r="4"/><circle cx="132" cy="24" r="3"/><circle cx="160" cy="52" r="3"/><circle cx="144" cy="44" r="2.4"/><circle cx="176" cy="26" r="3"/></g>`
      + `<path d="M118 66q10 -11 22 -2q-10 9 -22 2z" fill="#F0D9A8" stroke="#5A2A1C"/><path d="M123 65.500h12" stroke="#0B1820" stroke-width="3.6" stroke-linecap="round"/><path d="M168 78q12 -4 14 8" fill="none" stroke="#6E3526" stroke-width="3"/>`;
  }
  function kalamar() {
    let k = "";
    for (let i = 0; i < 6; i++) k += `<path d="M92 ${66 + i * 3.4}Q${66 - i} ${54 + i * 8} ${40 + (i % 3) * 5} ${50 + i * 10}" fill="none" stroke="#C98374" stroke-width="5" stroke-linecap="round"/>`;
    return `<defs><linearGradient id="bkag" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C4655A"/><stop offset=".45" stop-color="#E7AFA0"/><stop offset="1" stop-color="#FAEAE3"/></linearGradient></defs>`
      + `<path d="M196 58C222 34 252 44 280 ${MY}C252 104 222 114 196 90z" fill="#E3A595" stroke="#8A3F36" stroke-opacity=".6"/><path d="M88 ${MY - 4}Q40 40 14 60q-8 6 -2 10q8 0 12 -6M88 ${MY + 8}Q46 104 16 92q-9 -4 -3 -9q8 -2 12 4" fill="none" stroke="#D9978A" stroke-width="3" stroke-linecap="round"/>${k}`
      + `<path d="M112 ${MY - 17}C160 48 214 56 284 ${MY}C214 92 160 100 112 ${MY + 17}Q106 ${MY} 112 ${MY - 17}z" fill="url(#bkag)" stroke="#8A3F36" stroke-opacity=".6"/><path d="M90 ${MY - 13}Q104 ${MY - 17} 114 ${MY - 13}V${MY + 13}Q104 ${MY + 17} 90 ${MY + 13}z" fill="#E7AFA0" stroke="#8A3F36" stroke-opacity=".6"/>`
      + `<g fill="#A83E38" opacity=".55">${[[130, 62, 2], [144, 60, 1.5], [156, 63, 2.2], [170, 62, 1.6], [184, 65, 2], [200, 66, 1.6], [214, 69, 2], [138, 70, 1.4], [163, 71, 1.6], [190, 73, 1.4], [230, 71, 1.5], [150, 78, 1.3], [178, 80, 1.3]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join("")}</g>`
      + `<circle cx="101" cy="${MY + 1}" r="7.600" fill="#CFE0E2" stroke="#5E2E28"/><circle cx="101" cy="${MY + 1}" r="4.4" fill="#0B1820"/><circle cx="99.500" cy="${MY - 1}" r="1.4" fill="#fff"/>`;
  }
  function subye() {
    let k = "", z = "";
    for (let i = 0; i < 5; i++) k += `<path d="M84 ${60 + i * 7}Q56 ${54 + i * 9} 32 ${64 + i * 6}" fill="none" stroke="#9A7B55" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 0; i < 12; i++) z += `<path d="M${122 + i * 12} ${46 + Math.abs(i - 5)}q7 9 0 18t1 16" fill="none" stroke="#5B4126" stroke-width="3" opacity=".5"/>`;
    return `<defs><linearGradient id="bsug" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8A6A44"/><stop offset=".55" stop-color="#C2A277"/><stop offset="1" stop-color="#F1E3CB"/></linearGradient></defs>`
      + `<path d="M110 52C150 20 232 22 282 ${MY}C232 126 150 128 110 98z" fill="#D9C7A8" opacity=".85" stroke="#5B4126" stroke-opacity=".35"/>${k}<path d="M112 50C156 32 226 36 272 ${MY}C226 112 156 116 112 100Q104 ${MY} 112 50z" fill="url(#bsug)" stroke="#5B4126" stroke-opacity=".6"/><g>${z}</g><path d="M78 56Q98 46 116 54V96Q98 104 78 94z" fill="#A98A60" stroke="#5B4126" stroke-opacity=".6"/>`
      + `<circle cx="96" cy="${MY - 4}" r="8" fill="#E9DDB4" stroke="#3A2917"/><path d="M89 ${MY - 5}q3.500 5 7 0t7 0" fill="none" stroke="#0B1820" stroke-width="3.4"/>`;
  }
  function yengec() {
    const bac = (s) => [0, 1, 2].map((i) => `<path d="M${150 + s * 44} ${80 + i * 8}Q${150 + s * (78 + i * 2)} ${62 + i * 18} ${150 + s * (98 - i * 10)} ${100 + i * 15}" fill="none" stroke="#2F6FA8" stroke-width="6" stroke-linecap="round"/>`).join("")
      + `<path d="M${150 + s * 40} 98Q${150 + s * 66} 112 ${150 + s * 78} 128" fill="none" stroke="#2F6FA8" stroke-width="6"/><ellipse cx="${150 + s * 84}" cy="133" rx="11" ry="7" transform="rotate(${s * 40} ${150 + s * 84} 133)" fill="#4B8CC4" stroke="#17395A"/>`
      + `<path d="M${150 + s * 46} 66Q${150 + s * 82} 64 ${150 + s * 92} 44" fill="none" stroke="#2F6FA8" stroke-width="9" stroke-linecap="round"/><path d="M${150 + s * 84} 46Q${150 + s * 106} 40 ${150 + s * 96} 20Q${150 + s * 78} 6 ${150 + s * 56} 10Q${150 + s * 70} 18 ${150 + s * 78} 27Q${150 + s * 64} 22 ${150 + s * 54} 24Q${150 + s * 66} 40 ${150 + s * 84} 46z" fill="#3E86C6" stroke="#17395A"/><path d="M${150 + s * 60} 11q${s * 12} 4 ${s * 17} 13M${150 + s * 58} 25q${s * 8} 0 ${s * 14} 5" stroke="#D9643F" stroke-width="2.6" fill="none"/>`;
    return `<defs><linearGradient id="byeg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6F7F55"/><stop offset=".6" stop-color="#5C7A6C"/><stop offset="1" stop-color="#8DB0B4"/></linearGradient></defs>${bac(-1)}${bac(1)}`
      + `<path d="M66 72L98 60Q124 50 150 50T202 60L234 72Q212 88 198 98Q176 112 150 112T102 98Q88 88 66 72z" fill="url(#byeg)" stroke="#223A2E"/><path d="M98 60l4 -6 5 4 5 -7 5 5 6 -6 5 5 6 -5 5 4M202 60l-4 -6 -5 4 -5 -7 -5 5 -6 -6 -5 5 -6 -5 -5 4" fill="none" stroke="#223A2E" stroke-width="2"/><path d="M124 78q26 10 52 0M132 94q18 6 36 0" fill="none" stroke="#223A2E" opacity=".4"/>`
      + [-1, 1].map((s) => `<path d="M${150 + s * 13} 54v-9" stroke="#223A2E" stroke-width="3"/><circle cx="${150 + s * 13}" cy="43" r="4" fill="#0B1820"/>`).join("");
  }
  function kabuklu(id, o) {
    let s = "", bac = "";
    for (let i = 0; i < 6; i++) s += `<path d="M${168 + i * 13} ${54 + i * 1.4}Q${178 + i * 13} ${MY} ${168 + i * 13} ${96 - i * 1.4}L${182 + i * 13} ${95 - i * 1.400}Q${191 + i * 13} ${MY} ${182 + i * 13} ${55 + i * 1.4}z" fill="${o.g}" stroke="${o.k}"/><path d="M${171 + i * 13} ${62 + i}Q${179 + i * 13} ${MY - 4} ${174 + i * 13} ${80}" fill="none" stroke="${o.a}" stroke-width="2.4" opacity=".7"/>`;
    for (let i = 0; i < 4; i++) for (const y of [-1, 1]) bac += `<path d="M${120 + i * 13} ${MY + y * 18}q${-6 + i * 5} ${y * 20} ${-16 + i * 12} ${y * 38}" fill="none" stroke="${o.a}" stroke-width="3.600" stroke-linecap="round"/>`;
    const kis = o.kis ? [-1, 1].map((y) => { const m = o.kis; return `<path d="M108 ${MY + y * 13}Q88 ${MY + y * 34} 74 ${MY + y * 28}" fill="none" stroke="${o.g}" stroke-width="9"/><g transform="translate(76 ${MY + y * 28}) scale(${m} ${m * y})"><path d="M6 -10C-16 -18 -46 -14 -62 2C-46 4 -36 5 -28 8C-38 10 -46 13 -52 18C-30 24 -4 20 6 10z" fill="${o.g}" stroke="${o.k}"/><path d="M-8 -6q-22 -4 -40 4" fill="none" stroke="${o.a}" stroke-width="3" opacity=".7"/></g>`; }).join("") : "";
    const anten = o.kis ? `<path d="M96 ${MY - 6}Q50 ${MY - 2} 8 ${MY - 24}M96 ${MY + 6}Q50 ${MY + 2} 8 ${MY + 24}" fill="none" stroke="${o.a}" stroke-width="1.8"/>` : `<path d="M98 ${MY - 9}Q60 ${MY - 44} 4 ${MY - 50}M98 ${MY + 9}Q60 ${MY + 44} 4 ${MY + 50}" fill="none" stroke="${o.a}" stroke-width="4.500" stroke-linecap="round"/><path d="M98 ${MY - 9}l-16 -13M98 ${MY + 9}l-16 13" stroke="${o.g}" stroke-width="8" stroke-linecap="round"/>`;
    return `<defs><linearGradient id="b${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.a}"/><stop offset=".5" stop-color="${o.g}"/><stop offset="1" stop-color="${o.k}"/></linearGradient></defs>${anten}${bac}${kis}`
      + `<path d="M246 ${MY - 9}Q272 ${MY - 34} 286 ${MY - 24}Q280 ${MY - 8} 254 ${MY - 1}zM246 ${MY + 9}Q272 ${MY + 34} 286 ${MY + 24}Q280 ${MY + 8} 254 ${MY + 1}z" fill="${o.a}" stroke="${o.k}"/><path d="M246 ${MY - 8}Q276 ${MY - 13} 294 ${MY}Q276 ${MY + 13} 246 ${MY + 8}z" fill="${o.g}" stroke="${o.k}"/>${s}`
      + `<path d="M86 ${MY}Q104 ${MY - 12} 118 ${MY - 21}Q150 ${MY - 30} 176 ${MY - 21}Q184 ${MY} 176 ${MY + 21}Q150 ${MY + 30} 118 ${MY + 21}Q104 ${MY + 12} 86 ${MY}z" fill="url(#b${id}g)" stroke="${o.k}"/><path d="M146 ${MY - 25}Q134 ${MY} 146 ${MY + 25}M146 ${MY}H174" fill="none" stroke="${o.k}" opacity=".6"/>`
      + (id === "bocek" ? [[118, -10], [128, 9], [138, -14], [156, 12], [160, -12]].map(([x, y]) => `<circle cx="${x}" cy="${MY + y}" r="2" fill="#F6DCC2"/>`).join("") : "")
      + [-1, 1].map((y) => `<circle cx="103" cy="${MY + y * 9}" r="3.600" fill="#0B1820"/><circle cx="102" cy="${MY + y * 9 - 1}" r="1" fill="#fff"/>`).join("");
  }

  const bellek = {};
  // Çok yüksek gövdeli ya da uzun yüzgeçli türler çerçeveye sığsın diye biraz küçültülür
  const KUCUK = new Set(["deve", "dulger", "capak", "gunes", "sargoz", "tranca", "sabut", "aslan", "kalkan", "lambuka"]);
  const ic = (id) => (id in bellek ? bellek[id] : (bellek[id] = T[id] ? (KUCUK.has(id) ? `<g transform="${id === "deve" ? "translate(36 20) scale(.73)" : "translate(22 13) scale(.84)"}">${T[id]()}</g>` : T[id]()) : null));
  // Aynı sayfada iki kez kullanılabilir: aynı türün degrade kimlikleri aynı içeriği gösterir.
  const svg = (id, sinif) => { const s = ic(id); return s && `<svg viewBox="-12 0 312 150" class="${sinif || "bcz"}" role="img" aria-hidden="true">${s}</svg>`; };

  // Tuvalde yüzdürme: çizim bir kez resme çevrilir, sonra dikey dilimler dalga gibi kaydırılır.
  const resim = {};
  function yukle(id, olcek) {
    const k = id + "@" + (olcek || 1.4);
    if (resim[k]) return resim[k];
    const s = ic(id); if (!s) return null;
    const r = resim[k] = { hazir: false, tuval: null, soz: null }, o = olcek || 1.4, im = new Image();
    r.soz = new Promise((tamam) => {
      im.onload = () => { const c = document.createElement("canvas"); c.width = 312 * o; c.height = 150 * o; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); r.tuval = c; r.hazir = true; tamam(r); };
      im.onerror = () => tamam(r);
    });
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 0 312 150" width="${312 * o}" height="${150 * o}">${s}</svg>`);
    return r;
  }
  const YUZMEZ = new Set(["ahtapot", "fener", "mavi_yengec", "istakoz", "kerevit", "bocek"]);
  // c: 2B bağlam; x,y: gövde ortası; en: çizim genişliği; t: saniye; o: {yon: 1 sağa, -1 sola; aci; hiz; genlik; alfa}
  function yuz(c, id, x, y, en, t, o) {
    const r = yukle(id); if (!r || !r.hazir) return false;
    o = o || {};
    const T2 = r.tuval, boy = en * 150 / 312, n = Math.max(10, Math.min(30, Math.round(en / 6))), dw = T2.width / n, w = en / n, hiz = o.hiz || 5, g = (o.genlik == null ? 1 : o.genlik) * en * .03;
    c.save(); c.translate(x, y); if (o.aci) c.rotate(o.aci); if (o.yon === 1) c.scale(-1, 1); if (o.alfa != null) c.globalAlpha *= o.alfa;
    if (YUZMEZ.has(id) || !g) c.drawImage(T2, -en / 2, -boy / 2 + (YUZMEZ.has(id) ? Math.sin(t * 1.6) * en * .008 : 0), en, boy);
    else for (let i = 0; i < n; i++) { const u = i / n; c.drawImage(T2, i * dw, 0, dw, T2.height, -en / 2 + i * w, -boy / 2 + Math.sin(t * hiz - u * 4.6) * g * (.12 + u * u * 1.35), w + .6, boy); }
    c.restore();
    return true;
  }

  window.BR_CIZIM = { var: (id) => !!T[id], svg, yukle, yuz, idler: Object.keys(T) };
})();
