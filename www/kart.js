// Paylaşım kartı: telefonda, 1080×1350 bir resim olarak çizilir. Yeniden çizildiği için fotoğraftaki konum bilgisi taşınmaz.
// Yer, bölge, not ve saat buraya hiç verilmez; kart yalnız "bilgi" içindekileri yazar.
(function () {
  "use strict";
  const W = 1080, H = 1350, F = "Archivo, system-ui, sans-serif";
  const R = { murekkep: "#06263F", soluk: "#456074", mavi: "#0B4672", cizgi: "#06263F", beyaz: "#FFFFFF" };

  function resim(src) {
    return new Promise((tamam, hata) => { const i = new Image(); i.onload = () => tamam(i); i.onerror = () => hata(new Error("resim")); i.src = src; });
  }
  const yaz = (c, s, x, y, boyut, kalin, renk, hiza) => {
    c.font = `${kalin} ${boyut}px ${F}`; c.fillStyle = renk; c.textAlign = hiza || "left"; c.fillText(s, x, y);
  };
  // Metni verilen genişliğe sığana kadar küçültür, yine sığmazsa kısaltır
  function sigdir(c, s, en, boyut, kalin, enAz) {
    for (; boyut > enAz; boyut -= 2) { c.font = `${kalin} ${boyut}px ${F}`; if (c.measureText(s).width <= en) return [s, boyut]; }
    c.font = `${kalin} ${enAz}px ${F}`;
    if (c.measureText(s).width <= en) return [s, enAz];
    while (s && c.measureText(s + "…").width > en) s = s.slice(0, -1);
    return [s.trimEnd() + "…", enAz];
  }
  function logo(c, x, y, k) {
    const L = window.BR_LOGO; if (!L) return;
    c.save(); c.translate(x, y); c.scale(k, k);
    // Uygulama simgesiyle aynı: yuvarlatılmış lacivert kare içinde balık
    const z = c.createLinearGradient(0, 0, 0, 512); z.addColorStop(0, L.zemin[0]); z.addColorStop(1, L.zemin[1]);
    c.fillStyle = z; c.beginPath(); c.roundRect(0, 0, 512, 512, 116); c.fill();
    const g = c.createLinearGradient(...L.yon); L.sedef.forEach(([o, r]) => g.addColorStop(o, r));
    c.fillStyle = g; c.fill(new Path2D(L.balik));
    c.fillStyle = L.gozRenk; c.beginPath(); c.arc(...L.goz, 0, 7); c.fill();
    c.restore();
  }
  // Fotoğraf yoksa: logodaki derinlik halkaları, ortasında türün çizimi
  // Kaydın deniz izi varsa logo halkaları yerine o çizilir (saat noktası olmadan); dalga ve rüzgârdan çıkar, yer göstermez
  function halkalar(c, y1, iz) {
    const L = window.BR_LOGO;
    if (iz && window.BR_IZC) { c.fillStyle = "#EDF5F8"; c.fillRect(0, 0, W, y1); c.save(); c.translate(W / 2, y1 / 2); window.BR_IZC.ciz(c, iz, 640, { renk: ["#E0EEF3", "#CFE5EC", "#B9D9E4", "#9FCBDA", "#83BBCF", "#6FAFC6"] }); c.restore(); return; }
    c.fillStyle = L ? L.halkaRenk[0] : "#E3F0F4"; c.fillRect(0, 0, W, y1);
    if (!L) return;
    c.save(); c.translate(-30, -92); c.scale(2.2, 2.2);
    L.halka.forEach((d, i) => { c.fillStyle = L.halkaRenk[i]; c.fill(new Path2D(d)); });
    c.restore();
  }

  // bilgi: { ad, degerler: [[etiket, değer]], alt, rozetler: [], foto?: adres, cizim?: svg metni, iz?: yalnız dalga, rüzgâr, basınç ve su değerleri } → Blob (JPEG)
  async function ciz(bilgi) {
    if (document.fonts) await Promise.all([400, 600, 700].map((k) => document.fonts.load(`${k} 40px Archivo`, "Aşğİı"))).catch(() => {});
    const foto = bilgi.foto ? await resim(bilgi.foto).catch(() => null) : null;
    const t = document.createElement("canvas"); t.width = W; t.height = H;
    const c = t.getContext("2d"); c.textBaseline = "alphabetic";
    c.fillStyle = R.beyaz; c.fillRect(0, 0, W, H);
    const y1 = 800, X = 64, EN = W - 2 * X;
    c.save(); c.beginPath(); c.rect(0, 0, W, y1); c.clip();
    if (foto) {
      const w = foto.naturalWidth, h = foto.naturalHeight, k = Math.max(W / w, y1 / h);
      c.drawImage(foto, (W - w * k) / 2, (y1 - h * k) / 2, w * k, h * k);
    } else {
      halkalar(c, y1, bilgi.iz);
      const s = bilgi.cizim ? await resim("data:image/svg+xml;charset=utf-8," + encodeURIComponent(bilgi.cizim)).catch(() => null) : null;
      if (s) c.drawImage(s, 72, y1 / 2 - 225, 936, 450);
    }
    c.restore();

    // Rozetler resmin sol alt köşesinde
    let rx = X;
    for (const r of bilgi.rozetler || []) {
      c.font = `600 34px ${F}`; const w = c.measureText(r).width + 48;
      c.fillStyle = R.mavi; c.beginPath(); c.roundRect(rx, y1 - 96, w, 64, 12); c.fill();
      yaz(c, r, rx + 24, y1 - 52, 34, 600, R.beyaz); rx += w + 14;
    }

    const [ad, b] = sigdir(c, bilgi.ad, EN, 112, 700, 56);
    c.letterSpacing = "-3px"; yaz(c, ad, X - 3, y1 + 128, b, 700, R.murekkep); c.letterSpacing = "0px";

    const D = bilgi.degerler || [];
    c.fillStyle = R.cizgi; c.fillRect(X, y1 + 172, EN, 4);
    if (D.length) {
      const en = EN / D.length;
      D.forEach(([etiket, deger], i) => {
        const x = X + i * en;
        const [d, db] = sigdir(c, deger, en - 24, 64, 700, 34);
        yaz(c, d, x, y1 + 256, db, 700, R.murekkep);
        yaz(c, etiket, x, y1 + 302, 30, 400, R.soluk);
      });
    }
    if (bilgi.alt) { const [a, ab] = sigdir(c, bilgi.alt, EN, 36, 400, 28); yaz(c, a, X, y1 + (D.length ? 372 : 240), ab, 400, R.murekkep); }

    logo(c, X - 12, H - 126, 0.21);
    yaz(c, "Balıkçının Rehberi", X + 92, H - 58, 36, 700, R.murekkep);
    return new Promise((tamam, hata) => t.toBlob((x) => (x ? tamam(x) : hata(new Error("kart"))), "image/jpeg", 0.92));
  }
  window.BRKart = { ciz };
})();
