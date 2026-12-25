// Düğümler: misina üç boyutlu bir yol olarak tanımlanır (x, y, z). z, neyin önden neyin arkadan geçtiğini belirler;
// bu yüzden her sarım gerçekten ipin çevresinden dolanır. Adım ilerledikçe uç yol boyunca yürür, son adımda düğüm sıkılır.
(function () {
  "use strict";
  const G = 360, Y = 200, TAU = Math.PI * 2, M = 100;
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), kar = (a, b, q) => a + (b - a) * q, yum = (q) => { q = kis(q, 0, 1); return q * q * (3 - 2 * q); };
  const RENK = { ana: ["#0B4672", "#2F7FB8"], uc: ["#1C86C0", "#7CC6EA"], ek: ["#0C7C6C", "#38BFA9"], lider: ["#8297A5", "#D3E0E7"] };

  // Catmull-Rom: verilen noktalardan geçen yumuşak yol, her aralık n örnek
  function egri(P, n) {
    const r = []; n = n || 14;
    for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c;
      for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; r.push([0, 1, 2].map((k) => .5 * (2 * (b[k] || 0) + ((c[k] || 0) - (a[k] || 0)) * t + (2 * (a[k] || 0) - 5 * (b[k] || 0) + 4 * (c[k] || 0) - (d[k] || 0)) * t2 + (3 * (b[k] || 0) - (a[k] || 0) - 3 * (c[k] || 0) + (d[k] || 0)) * t3))); } }
    r.push(P[P.length - 1].concat([0]).slice(0, 3)); return r;
  }
  // x0'dan x1'e, y hattı çevresinde n tur
  function sarim(x0, x1, y, r, n, faz) { const N = Math.max(8, Math.round(n * 22)), a = []; for (let i = 0; i <= N; i++) { const t = i / N, w = (faz || 0) + t * n * TAU; a.push([kar(x0, x1, t), y - r * Math.cos(w), r * Math.sin(w)]); } return a; }
  const duz = (a, b, n) => { const r = []; n = n || 16; for (let i = 0; i <= n; i++) r.push([0, 1, 2].map((k) => kar(a[k] || 0, b[k] || 0, i / n))); return r; };
  const kes = (P, q) => { const n = (P.length - 1) * kis(q, 0, 1), i = Math.floor(n); if (i >= P.length - 1) return P; const r = P.slice(0, i + 1), f = n - i; r.push([0, 1, 2].map((k) => kar(P[i][k], P[i + 1][k], f))); return r; };

  // İp: parçalar uzaklığa göre sıralanıp arkadan öne çizilir
  function ip(L, P, renk, w) {
    const A = 3;
    for (let i = 0; i < P.length - 1; i += A) { const s = P.slice(Math.max(0, i - 1), i + A + 1); let z = 0; s.forEach((p) => (z += p[2])); z /= s.length;
      L.push({ z, f(c) { const yol = (b) => { c.beginPath(); for (let j = b || 0; j < s.length; j++) j > (b || 0) ? c.lineTo(s[j][0], s[j][1]) : c.moveTo(s[j][0], s[j][1]); }, on = i ? 1 : 0; c.lineJoin = "round"; c.lineCap = "butt"; c.strokeStyle = "#EAF4F8"; c.lineWidth = w + 3; yol(on); c.stroke(); c.lineCap = "round"; c.strokeStyle = renk[0]; c.lineWidth = w; yol(on); c.stroke(); c.strokeStyle = renk[1]; c.lineWidth = w * .34; c.save(); c.translate(-w * .1, -w * .16); yol(); c.stroke(); c.restore(); } }); }
  }
  const halka = (L, x, y, r) => L.push({ z: 0, f(c) { c.strokeStyle = "#6F8390"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = "#C3D0D7"; c.lineWidth = 2; c.beginPath(); c.arc(x - .6, y - .8, r, 0, TAU); c.stroke(); } });
  // İğne: göz sağda, kanca solda aşağı kıvrılır
  function igne(L, x, y, sap, r) {
    halka(L, x, y, r || 9);
    L.push({ z: 0, f(c) { const yol = () => { c.beginPath(); c.moveTo(x - (r || 9), y); c.lineTo(x - sap, y); c.arc(x - sap, y + 25, 25, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x - sap + 13, y + 50); }; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#6F8390"; c.lineWidth = 6.500; yol(); c.stroke(); c.strokeStyle = "#C3D0D7"; c.lineWidth = 2; c.save(); c.translate(-.6, -1); yol(); c.stroke(); c.restore(); c.fillStyle = "#6F8390"; c.beginPath(); c.moveTo(x - sap + 24, y + 47); c.lineTo(x - sap + 8, y + 41); c.lineTo(x - sap + 11, y + 53); c.fill(); } });
  }
  const makasCiz = (L, x, y, q) => { if (q <= 0 || q >= 1) return; const a = .5 * Math.abs(Math.cos(q * Math.PI * 2)) + .06; L.push({ z: 99, f(c) { c.save(); c.translate(x, y); c.rotate(-2.2); c.globalAlpha = Math.min(1, (1 - q) * 4, q * 6); c.lineCap = "round"; for (const s of [-1, 1]) { c.save(); c.rotate(s * a); c.strokeStyle = "#8FA3AF"; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-15, 0); c.lineTo(20, 0); c.stroke(); c.strokeStyle = "#D8402B"; c.lineWidth = 4; c.beginPath(); c.ellipse(-22, -s * 3, 8, 5.500, 0, 0, TAU); c.stroke(); c.restore(); } c.restore(); } }); };
  const cekOk = (L, x, y, yon, q) => { if (q <= 0) return; L.push({ z: 98, f(c) { const k = (q * 2.6) % 1; c.globalAlpha = Math.sin(k * Math.PI); c.strokeStyle = "#D8402B"; c.lineWidth = 3.4; c.lineCap = "round"; c.lineJoin = "round"; const X = x + yon * k * 24; c.beginPath(); c.moveTo(X - yon * 20, y); c.lineTo(X, y); c.moveTo(X - yon * 7, y - 6); c.lineTo(X, y); c.lineTo(X - yon * 7, y + 6); c.stroke(); c.globalAlpha = 1; } }); };
  const ucNokta = (L, p, q) => { if (!p || q >= 1 || q <= 0) return; L.push({ z: 97, f(c) { c.strokeStyle = "#D8402B"; c.lineWidth = 2.4; c.beginPath(); c.arc(p[0], p[1], 8.5, 0, TAU); c.stroke(); c.fillStyle = "rgba(216,64,43,.16)"; c.fill(); } }); };
  // Islatma damlaları
  const damla = (L, x, y, q) => { if (q <= 0 || q >= 1) return; L.push({ z: 96, f(c) { c.fillStyle = "#62B8F0"; for (let i = 0; i < 6; i++) { const t = kis(q * 1.5 - i * .08, 0, 1); if (!t || t === 1) continue; const X = x + (i - 2.5) * 11, y0 = y - 60 + t * 52; c.globalAlpha = 1 - t * .5; c.beginPath(); c.moveTo(X, y0 - 7); c.quadraticCurveTo(X + 5, y0, X, y0 + 3); c.quadraticCurveTo(X - 5, y0, X, y0 - 7); c.fill(); } c.globalAlpha = 1; } }); };

  const W = 5.2;
  const K = {
    clinch(L, a, q) {
      const X = 112, k = a === 4 ? yum((q - .25) / .5) : 0, m = (u, v) => kar(u, v, k);
      igne(L, X, M, 62);
      ip(L, duz([366, M, 0], [X + 4, M, 0], 60).map((p) => (p[0] < X + 22 ? [p[0], p[1], 5] : p)), RENK.ana, W);
      const A = egri([[X + 4, M, 4], [X - 1, M + 1, -5], [X + 6, M - 9, -7], [X + m(16, 11), M - m(20, 9), -2], [X + m(30, 14), M - m(13, 8), 0]]);
      const B = sarim(X + m(30, 14), X + m(118, 46), M, m(13, 8), 5, 0);
      const C = egri([[X + m(118, 46), M - m(13, 8), 0], [X + m(134, 50), M - m(36, 11), 3], [X + m(104, 40), M - m(60, 14), 4], [X + m(52, 24), M - m(58, 14), 0], [X + m(22, 13), M - m(34, 13), -8], [X + m(20, 12), M - m(10, 5), 4], [X + m(28, 15), M - m(18, 10), 16]]);
      const D = egri([[X + m(28, 15), M - m(18, 10), 16], [X + m(48, 24), M - m(36, 15), 16], [X + m(84, 38), M - m(44, 17), 9], [X + m(112, 47), M - m(56, 17), -5], [X + m(142, 58), M - m(76, 27), -6]]);
      const P = [A, B, C, D], T = [];
      for (let i = 0; i < Math.min(4, a + 1); i++) T.push(...(i < a || a === 4 ? P[i] : kes(P[i], yum(q / .8))));
      const kisalt = a === 4 ? kis((q - .84) / .1, 0, 1) : 0; const son = kisalt ? T.slice(0, T.length - Math.round(26 * kisalt)) : T;
      ip(L, son, RENK.uc, W); if (a < 4) ucNokta(L, son[son.length - 1], q / .8); else { damla(L, X + 60, M - 20, q / .3); cekOk(L, 300, M + 24, 1, q > .25 && q < .78 ? (q - .25) : 0); makasCiz(L, X + 62, M - 26, (q - .76) / .2); }
    },
    palomar(L, a, q) {
      const X = 118, e = yum(q / .85), k = a === 3 ? yum((q - .25) / .5) : 0, m = (u, v) => kar(u, v, k); igne(L, X, M, 52, 11);
      const C1 = [...duz([366, M, 0], [X + 14, M, 6], 40), ...egri([[X + 14, M, 6], [X, M, 1], [X - 4, M - 2, -5], [X + 6, M - 16, -8], [X + 24, M - 30, -4]], 8)];
      const C2 = egri([[X + m(24, 12), M - m(30, 10), m(-4, -3)], [X + m(56, 20), M - m(38, 12), 0], [X + m(92, 30), M - m(28, 10), 6], [X + m(106, 34), M, 9], [X + m(92, 30), M + m(27, 10), 3], [X + m(66, 24), M + m(26, 11), -6], [X + m(54, 21), M, -9], [X + m(50, 20), M - m(20, 7), 4], [X + m(46, 18), M - m(38, 11), 10], [X + m(42, 17), M - m(56, 16), 10]], 8);
      let C = a === 0 ? kes(C1, e) : [...C1, ...(a === 1 ? kes(C2, e) : C2)];
      if (k) C = C.map((p, i) => (i > 44 && i < C1.length ? [kar(p[0], X + 10, k * .6), kar(p[1], M - 4, k * .5), p[2]] : p));
      const d = m(5.2, 3.6), sol = [], sag = [];
      C.forEach((p, i) => { const n = C[Math.min(C.length - 1, i + 1)], o = C[Math.max(0, i - 1)], vx = n[0] - o[0], vy = n[1] - o[1], l = Math.hypot(vx, vy) || 1; sol.push([p[0] - vy / l * d, p[1] + vx / l * d, p[2]]); sag.push([p[0] + vy / l * d, p[1] - vx / l * d, p[2]]); });
      const u = C[C.length - 1], v = C[C.length - 3] || u, al = Math.atan2(u[1] - v[1], u[0] - v[0]); let uc;
      if (a < 2) { uc = []; for (let i = 0; i <= 12; i++) { const t = al - Math.PI / 2 + Math.PI * (1 - i / 12); uc.push([u[0] + Math.cos(t) * d * 1.05, u[1] + Math.sin(t) * d * 1.4, u[2]]); } }
      else { // halka açılır, iğnenin üstünden geçer ve göze oturur
        const s = a === 2 ? yum(q / .9) : 1, H = [[X + 40, 34, 9, 9], [X - 8, 58, 40, 26], [X - 50, 118, 62, 46], [X + 6, 104, 34, 40], [X + 26, 100, 13, 32]], j = Math.min(3, Math.floor(s * 4)), f = yum(s * 4 - j), h = H[j].map((x, i) => kar(kar(x, H[j + 1][i], f), [X + 16, M, 6, 12][i], k));
        const b0 = Math.atan2((u[1] - h[1]) / h[3], (u[0] - h[0]) / h[2]); uc = [];
        for (let i = 0; i <= 54; i++) { const t = b0 + .22 + (TAU - .44) * (i / 54); uc.push([h[0] + Math.cos(t) * h[2], h[1] + Math.sin(t) * h[3], Math.cos(t) * 12 * (s > .1 ? 1 : 0) + (s < .15 ? 10 : 0)]); }
      }
      const A = [...sol], Z = [...sag].reverse(); const ilk = Math.hypot(uc[0][0] - A[A.length - 1][0], uc[0][1] - A[A.length - 1][1]) > Math.hypot(uc[uc.length - 1][0] - A[A.length - 1][0], uc[uc.length - 1][1] - A[A.length - 1][1]); if (ilk) uc.reverse();
      ip(L, A, RENK.ana, W - .8); ip(L, Z, RENK.ana, W - .8); ip(L, [A[A.length - 1], ...uc, Z[0]], RENK.uc, W - .8);
      if (a < 2) ucNokta(L, [u[0] + Math.cos(al) * 5, u[1] + Math.sin(al) * 5], e); if (a === 3) { damla(L, X + 40, M - 24, q / .3); cekOk(L, 300, M + 26, 1, q > .25 && q < .8 ? q - .25 : 0); }
    },
    uni(L, a, q) {
      const e = yum(q / .85);
      const tek = (gir, dolan, sik, kay, renk) => { // soldan gelen taraf, düğümünü karşı ipin üstünde atar; sağdaki 180 derece döndürülür
        const m = (u, v) => kar(u, v, sik), x0 = 192, x1 = 252, o = -kay, xa = m(x0, 200), xb = m(x1, 226), P0 = duz([-6, M - 4, 0], [m(268, 236) + o, M - 4, 0], 46), xE = m(268, 236) + o;
        const P1 = [...egri([[xE, M - 4, 0], [xE + m(16, 4), M - m(18, 11), 0], [xE + m(2, 0), M - m(46, 15), 4], [xE - m(46, 16), M - m(52, 16), 5], [xa + o + m(2, 0), M - m(46, 15), 6], [xa + o - m(14, 4), M - m(26, 13), 5], [xa + o, M - m(15, 9), 0]]), ...sarim(xa + o, xb + o, M, m(15, 9), 4, 0), ...egri([[xb + o, M - m(15, 9), 0], [xb + o + m(9, 6), M - m(24, 16), -6], [xb + o + m(18, 13), M - m(34, 24), -8]])];
        const r = kes(P0, gir); return dolan > 0 ? [...r, ...kes(P1, dolan)] : r;
      };
      const A = tek(a ? 1 : e, a === 1 ? yum(q / .62) : a > 1 ? 1 : 0, a === 1 ? yum((q - .7) / .26) : a > 1 ? 1 : 0, a === 3 ? 18 * e : 0), B0 = tek(a ? 1 : e, a === 2 ? yum(q / .62) : a > 2 ? 1 : 0, a === 2 ? yum((q - .7) / .26) : a > 2 ? 1 : 0, a === 3 ? 18 * e : 0);
      ip(L, A, RENK.ana, W); ip(L, B0.map((p) => [G - p[0], 2 * M - p[1], p[2]]), RENK.ek, W);
      if (a === 1) ucNokta(L, A[A.length - 1], q / .62); if (a === 2) { const p = B0[B0.length - 1]; ucNokta(L, [G - p[0], 2 * M - p[1]], q / .62); }
      if (a === 3) { cekOk(L, 52, M + 30, -1, q < .85 ? q : 0); cekOk(L, 308, M - 30, 1, q < .85 ? q : 0); }
    },
    fg(L, a, q) {
      const e = yum(q / .88), XS = 244, k = a >= 2 ? (a === 2 ? yum(q / .3) : 1) : 0, XL = kar(112, 146, k), N = 9, on = a === 0 ? 0 : a === 1 ? e : 1, xf = kar(XS, XL, on), n = N * on;
      const lid = a < 3 ? kar(a === 0 ? kar(300, 70, e) : 70, 112, k) : kar(112, XL - 4, yum(q / .2)); ip(L, duz([366, M, 0], [lid, M, 0], 60), RENK.lider, 7.6);
      const r = 8.6, yol = (s) => { const a2 = []; const NN = Math.max(2, Math.round(n * 18)); for (let i = 0; i <= NN; i++) { const t = i / NN, w = t * n * Math.PI; a2.push([kar(XS, xf, t), M - r * Math.sin(w) * s, r * Math.cos(w) * s]); } return a2; };
      const U = yol(1), V = yol(-1), p = U[U.length - 1], v = V[V.length - 1], ac = 1 - k; // ac: iki PE kolu henüz açık
      ip(L, [...U, ...egri([p, [xf - 26, M - 14 * ac - 2, p[2] * .4], [30, M - 26 * ac, 0], [-6, M - 26 * ac, 0]], 10)], RENK.ek, 3.6);
      const h = a === 2 ? yum((q - .3) / .6) : a === 3 ? 1 : 0, h2 = a === 3 ? yum((q - .25) / .5) : 0;
      if (!h) ip(L, [...V, ...egri([v, [xf - 26, M + 14 * ac + 2, v[2] * .4], [70, M + 30 * ac + 6, 0], [44, M + 34 * ac + 10, 0]], 10)], RENK.ek, 3.6);
      else { const S = [...V, ...egri([v, [XL - 4, M + 11, 4], [XL - 6, M - 10, 0]], 6), ...kes(sarim(XL - 6, XL - 22, M, 10, 2, 0), h)], S2 = h2 ? kes(sarim(XL - 24, XL - 56, M, 6, 5, 0), h2) : []; const T = [...S, ...S2], u = T[T.length - 1], kisa = a === 3 ? kis((q - .8) / .1, 0, 1) : 0; ip(L, [...T, ...egri([u, [u[0] - 8, u[1] + 20, 8], [u[0] - kar(26, 10, kisa), u[1] + kar(40, 14, kisa), 6]], 8)], RENK.ek, 3.6); }
      if (a === 1) ucNokta(L, [xf, M], e); if (a === 3) { makasCiz(L, XL - 2, M - 14, q / .24); makasCiz(L, XL - 62, M + 26, (q - .74) / .2); }
    },
    dropper(L, a, q) {
      const e = yum(q / .88), YY = 104, tw = a === 0 ? 0 : a === 1 ? e : 1, gec = a < 2 ? 0 : a === 2 ? e : 1, k = a === 3 ? e : 0, m = (u, v) => kar(u, v, k), xa = m(112, 146), xb = m(248, 214), or = m(17, 5), ac = kar(.25, 1, tw) * m(13, 8), n = 3;
      const bolge = (s) => { const r = []; for (let i = 0; i <= 90; i++) { const t = i / 90, x = kar(xa, xb, t), orta = kis(1 - Math.abs(x - 180) / or, 0, 1), w = (t < .5 ? t : t - 1) * 2 * n * TAU * tw; const g = m(6.500, 5), yy = -g * Math.cos(w), zz = g * Math.sin(w); r.push([x, YY + s * (yy * (1 - orta) - ac * orta), s * zz * (1 - orta)]); } return r; };
      const T1 = [[xb, 0, 0], [292, -36, 2], [262, -78, 2], [222, -88, 2], [198, -91, 2], [180, -92, 2], [162, -91, 2], [138, -88, 2], [98, -78, 2], [68, -36, 2], [xa, 0, 0]], T2 = [[xb, 0, 0], [m(268, 222), m(-22, -10), 6], [m(238, 208), m(-42, -14), 8], [m(196, 188), m(-26, -12), 12], [188, m(16, 12), -9], [m(204, 200), 46, -5], [180, m(74, 78), 0], [m(156, 160), 46, -5], [172, m(16, 12), -9], [m(164, 172), m(-26, -12), 12], [m(122, 152), m(-42, -14), 8], [m(92, 138), m(-22, -10), 6], [xa, 0, 0]];
      const ornek = (P) => { const E = egri(P.map((p) => [p[0], YY + p[1], p[2]]), 16), r = []; for (let i = 0; i <= 150; i++) { const t = i / 150 * (E.length - 1), j = Math.min(E.length - 2, Math.floor(t)); r.push([0, 1, 2].map((c) => kar(E[j][c], E[j + 1][c], t - j))); } return r; };
      const b1 = bolge(1), b2 = bolge(-1), O1 = ornek(T1), O2 = ornek(T2), ilm = O1.map((p, i) => p.map((v, j) => kar(v, O2[i][j], gec))); ilm[0] = b1[b1.length - 1]; ilm[150] = b2[0];
      const P = [...duz([-6, YY, 0], b1[0], 14), ...b1.slice(1), ...ilm.slice(1, 150), ...b2, ...duz(b2[b2.length - 1], [366, YY, 0], 14)];
      if (a === 0) { const s = kes(P, e); ip(L, s, RENK.ana, W); ucNokta(L, s[s.length - 1], e); } else { ip(L, P.slice(0, 104), RENK.ana, W); ip(L, P.slice(103, 256), RENK.uc, W); ip(L, P.slice(255), RENK.ana, W); }
      if (a === 2) ucNokta(L, ilm[75], e); if (a === 3) { cekOk(L, 50, YY - 28, -1, q < .85 ? q : 0); cekOk(L, 310, YY - 28, 1, q < .85 ? q : 0); }
    },
    snell(L, a, q) {
      const X = 262, YY = 92, k = a === 2 ? yum((q - .42) / .45) : 0, m = (u, v) => kar(u, v, k); igne(L, X, YY, 168);
      const A = [...duz([366, YY, 0], [X + 16, YY, 6], 14), ...egri([[X + 16, YY, 6], [X + 2, YY, 0], [X - 12, YY - 5, 6], [X - 40, YY - 5, 6], [X - m(120, 66), YY - 5, 6], [X - m(146, 72), YY - m(14, 8), 6], [X - m(146, 72), YY - m(36, 13), 5], [X - m(110, 60), YY - m(50, 15), 5], [X - m(50, 32), YY - m(48, 15), 5], [X - m(26, 20), YY - m(30, 13), 3], [X - m(24, 19), YY - m(15, 9), 0]])];
      const B = sarim(X - m(24, 19), X - m(116, 66), YY, m(15, 9), 7, 0), C = egri([[X - m(116, 66), YY - m(15, 9), 0], [X - m(124, 68), YY - m(26, 12), 12], [X - m(136, 71), YY - m(28, 12), 2], [X - m(156, 80), YY - m(34, 18), -6], [X - m(178, 92), YY - m(48, 28), -6]]);
      const T = a === 0 ? kes(A, yum(q / .88)) : a === 1 ? [...A, ...kes(B, yum(q / .88))] : [...A, ...B, ...kes(C, yum(q / .34))];
      ip(L, T.slice(0, 30), RENK.ana, W); if (T.length > 29) ip(L, T.slice(29), RENK.uc, W); ucNokta(L, T[T.length - 1], a === 2 ? q / .34 : q / .88); if (a === 2) cekOk(L, 316, YY + 28, 1, q > .42 && q < .88 ? q - .42 : 0);
    },
  };

  // Oynatıcı: adım içinde ilerleme 0..1
  const SURE = 3, BEKLE = 1.5, durgun = matchMedia("(prefers-reduced-motion: reduce)");
  function kur(cv, id, o) {
    let a = 0, t = 0, son = 0, no = 0, gor = true, dur = false, bitti = false; const n = o.adim;
    const c = cv.getContext("2d");
    function ciz() {
      const w = cv.clientWidth; if (!w) return; const r = Math.min(window.devicePixelRatio || 1, o.net || 2.5), gW = Math.round(w * r); if (cv.width !== gW) { cv.width = gW; cv.height = Math.round(gW * Y / G); }
      c.setTransform(gW / G, 0, 0, gW / G, 0, 0); c.fillStyle = "#EAF4F8"; c.fillRect(0, 0, G, Y); c.strokeStyle = "#DCECF2"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(180, 100, 46 + i * 42, 0, TAU); c.stroke(); }
      const L = []; K[id](L, a, durgun.matches ? 1 : kis(t / SURE, 0, 1)); L.map((x, i) => [x, i]).sort((x, y) => x[0].z - y[0].z || x[1] - y[1]).forEach(([x]) => x.f(c)); c.globalAlpha = 1;
      if (o.ilerle) o.ilerle(a, kis(t / SURE, 0, 1));
    }
    function kare(s) { no = 0; if (!cv.isConnected) return io.disconnect(); const pen = document.querySelector("dialog[open]"); if (!gor || (pen && !pen.contains(cv))) return; const dt = son ? Math.min(.05, (s - son) / 1000) : 0; son = s; if (!dur) { t += dt; if (t > SURE + BEKLE) { if (a < n - 1) { a++; t = 0; o.degis(a); } else if (t > SURE + BEKLE + 1.5) { a = 0; t = 0; o.degis(0); } } } ciz(); if (!dur && !durgun.matches) no = requestAnimationFrame(kare); }
    const basla = () => { if (!no) { son = 0; no = requestAnimationFrame(kare); } };
    const kapandi = () => { if (cv.isConnected) basla(); else document.removeEventListener("close", kapandi, true); };
    const io = new IntersectionObserver((E) => { gor = E[E.length - 1].isIntersecting; if (gor) basla(); }); io.observe(cv); basla(); document.addEventListener("close", kapandi, true);
    return { git(i) { a = kis(i, 0, n - 1); t = 0; o.degis(a); basla(); }, get adim() { return a; }, dur(v) { dur = v; basla(); }, get duruyor() { return dur; }, birak() { io.disconnect(); document.removeEventListener("close", kapandi, true); cancelAnimationFrame(no); no = 0; gor = false; }, _kare(i, q) { a = i; t = q * SURE; dur = true; ciz(); } };
  }
  window.BR_DUGUM_SAHNE = { K, kur };
})();
