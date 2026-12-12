// Düğümler: adım adım çizimli anlatım. Her adımın kendi çizimi var (240x120).
// Renkler: ana misina lacivert, uç (serbest uç) açık mavi, iğne gri, hareket oku turuncu.
(function () {
  "use strict";

  const C = { ana: "#0B3D6E", uc: "#4F8FCB", igne: "#8E8E93", ok: "#E8890C", alt: "#9DB7D3" };

  const yol = (d, renk, w) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${w || 3.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ana = (d) => yol(d, C.ana);
  const uc = (d) => yol(d, C.uc);
  const ince = (d, renk) => yol(d, renk || C.ana, 1.8);
  const ok = (d) => `<path d="${d}" fill="none" stroke="${C.ok}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" marker-end="url(#kok)"/>`;
  const makas = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="${C.igne}" stroke-width="1.6" stroke-linecap="round"><circle cx="-5" cy="9" r="3.2"/><circle cx="5" cy="9" r="3.2"/><path d="M-3 6.5 4 -8M3 6.5 -4 -8"/></g>`;

  // İğne: göz (x,y), sap sola uzanır, kanca aşağı kıvrılır.
  const igne = (x, y) => `<g fill="none" stroke="${C.igne}" stroke-width="3.4" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="7"/><path d="M${x - 7} ${y} H${x - 36} a14 14 0 0 0 0 28 h8 l6 -8"/></g>`;

  // Sarım: x0'dan başlayarak n tur, y hattı çevresinde
  function sarim(x0, n, y, aralik, renk) {
    const w = aralik || 9, h = 10;
    let on = "", arka = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w;
      on += `M${x} ${y + h} L${x + w * 0.8} ${y - h} `;
      arka += `M${x + w * 0.8} ${y - h} Q${x + w * 1.05} ${y} ${x + w} ${y + h} `;
    }
    return yol(arka, C.alt, 2.2) + yol(on, renk || C.uc, 3);
  }
  // Sıkılmış düğüm bloğu
  function blok(x, y, w, renk) {
    let d = "";
    for (let i = 0; i <= w; i += 4) d += `M${x + i} ${y + 7} L${x + i + 3} ${y - 7} `;
    return yol(d, renk || C.uc, 2.6);
  }

  const D = [
    {
      id: "clinch", ad: "Geliştirilmiş clinch", misina: "Monofilament", guc: "%90–95", zor: 1,
      ne: "İğne, fırdöndü ve suni yemi misinaya bağlar. En çok kullanılan düğüm.",
      ip: "Örgü (PE) ipte kayar; PE için palomar kullan.",
      adim: [
        { t: "Misinayı iğne gözünden geçir, 12–15 cm uç bırak.", s: igne(56, 56) + ana("M232 56 H56") + uc("M56 56 c-2 -14 12 -16 22 -16 H150") + ok("M200 40 H160") },
        { t: "Ucu ana misinanın etrafında 5–7 tur sar.", s: igne(56, 56) + ana("M232 56 H56") + uc("M56 56 c0 -12 10 -14 16 -8") + sarim(74, 6, 56) + uc("M128 46 l14 -18") + ok("M150 22 c10 6 14 14 12 24") },
        { t: "Ucu, gözün hemen yanında oluşan ilk halkadan geçir.", s: igne(56, 56) + ana("M232 56 H56") + uc("M56 56 c0 -12 10 -14 16 -8") + sarim(74, 6, 56) + uc("M128 46 c8 -24 -40 -34 -58 -2") + ok("M100 18 c-18 2 -28 14 -30 28") },
        { t: "Oluşan büyük halkadan da geri geçir. Bu adım düğümü 'geliştirilmiş' yapar.", s: igne(56, 56) + ana("M232 56 H56") + uc("M56 56 c0 -12 10 -14 16 -8") + sarim(74, 6, 56) + uc("M128 46 c8 -24 -40 -34 -58 -2 c-2 8 6 10 14 2 c10 -10 30 -24 46 -22") + ok("M84 40 c10 -14 30 -20 46 -20") },
        { t: "Islat, ana misinadan yavaşça çekerek sık. Ucu 2–3 mm bırakıp kes.", s: igne(56, 56) + ana("M232 56 H64") + blok(64, 56, 22) + uc("M90 50 l6 -8") + makas(108, 30) + ok("M170 72 H220") },
      ],
    },
    {
      id: "palomar", ad: "Palomar", misina: "PE ve mono", guc: "%95", zor: 1,
      ne: "En sağlam iğne düğümlerinden. Örgü ipte de kaymaz.",
      ip: "Büyük suni yemlerde halka yemden geçmeli; yeterince uzun katla.",
      adim: [
        { t: "Misinayı 15 cm katla, katlı ucu iğne gözünden geçir.", s: igne(70, 60) + ana("M232 54 H70 M232 66 H70") + ana("M70 54 c-30 -6 -40 6 -40 6 c0 0 10 12 40 6") + ok("M150 40 H100") },
        { t: "Katlı misinayla gevşek bir basit düğüm at; iğne halkada kalsın.", s: igne(70, 84) + ana("M232 54 H150 M232 66 H150") + ana("M150 54 c-26 -2 -30 26 -8 30 c16 2 18 -22 -4 -26 M150 66 c-20 2 -28 22 -8 24") + ana("M136 76 c-30 0 -60 -6 -66 8") + ok("M118 30 c-14 4 -20 14 -18 24") },
        { t: "İğneyi, katlı ucun oluşturduğu halkanın içinden geçir.", s: igne(150, 60) + ana("M232 54 H170 M232 66 H170") + ana("M170 54 c-10 0 -12 12 0 12") + ana("M160 56 c-40 -40 -120 -20 -110 10 c6 18 60 10 96 -2") + ok("M70 92 c20 18 60 14 80 -8") },
        { t: "Islat, iki ucu birlikte çekerek sık; fazlasını kes.", s: igne(56, 60) + ana("M232 60 H64") + blok(64, 60, 16) + uc("M84 54 l6 -8") + makas(104, 34) + ok("M170 78 H220") },
      ],
    },
    {
      id: "uni", ad: "Çift uni", misina: "Mono, PE, florokarbon", guc: "%85–90", zor: 2,
      ne: "İki misinayı birbirine ekler. Farklı kalınlıkları da birleştirir.",
      ip: "İnce misinada tur sayısını artır (6–8), kalında azalt (4).",
      adim: [
        { t: "İki ucu ters yönde 15–20 cm üst üste koy.", s: ana("M8 54 H170") + uc("M232 66 H70") + ok("M40 30 H90") + ok("M200 90 H150") },
        { t: "Soldaki uçla halka yap ve iki misinanın etrafında 4–6 tur sar. Sık.", s: ana("M8 54 H130") + ana("M130 54 c20 -30 -40 -36 -40 0") + sarim(94, 5, 60, 8, C.ana) + uc("M232 66 H70") + ok("M150 28 c-10 -10 -30 -10 -40 0") },
        { t: "Sağdaki uçla aynısını karşı tarafta yap.", s: ana("M8 54 H90") + blok(94, 60, 26, C.ana) + uc("M232 66 H150") + uc("M150 66 c-20 30 40 36 40 0") + sarim(150, 5, 60, 8) + ok("M120 96 c10 10 30 10 40 0") },
        { t: "Ana misinaları çekerek iki düğümü birbirine kaydır; uçları kes.", s: ana("M8 60 H110") + blok(110, 60, 14, C.ana) + blok(126, 60, 14) + uc("M144 60 H232") + makas(118, 32) + ok("M50 84 H90") + ok("M190 84 H150") },
      ],
    },
    {
      id: "fg", ad: "FG düğümü", misina: "PE + florokarbon lider", guc: "%95+", zor: 3,
      ne: "Örgü ana ipi florokarbon lidere bağlar. İnce olduğu için kamış halkalarından takılmadan geçer.",
      ip: "PE'yi sürekli gergin tut; gevşerse sarım kayar. Dişle ya da kamışa sarıp ger.",
      adim: [
        { t: "PE'yi gergin tut. Lideri PE'nin üzerine çapraz koy.", s: ince("M8 60 H232", C.ana) + uc("M70 100 L170 20") + ok("M30 36 H8") + ok("M210 36 H232") },
        { t: "Lideri PE üzerinde zikzak şekilde 15–20 kez sar (bir üstten bir alttan).", s: ince("M8 60 H232", C.ana) + uc("M40 60 l6 -12 8 24 8 -24 8 24 8 -24 8 24 8 -24 8 24 8 -24 8 24 8 -24 8 24 8 -24 8 24 8 -12 H232") + ok("M40 96 H140") },
        { t: "Sarımı sabitlemek için PE ile lider üzerine iki yarım düğüm at, sık.", s: ince("M8 60 H232", C.ana) + blok(40, 60, 70, C.uc) + uc("M114 60 H232") + ince("M114 60 c6 -16 18 -16 16 0 c-2 14 10 14 14 0", C.ana) + ok("M130 30 H170") },
        { t: "Lideri kes. PE ile 4–6 yarım düğüm daha at, ucu kesip çakmakla hafifçe erit.", s: ince("M8 60 H232", C.ana) + blok(60, 60, 60, C.uc) + uc("M124 60 H148") + ince("M118 60 c4 -10 10 -10 10 0 M128 60 c4 -10 10 -10 10 0 M138 60 c4 -10 10 -10 10 0", C.ana) + makas(164, 34) },
      ],
    },
    {
      id: "dropper", ad: "Köstek halkası (dropper)", misina: "Monofilament", guc: "%80–85", zor: 2,
      ne: "Ana misinanın ortasına dik duran bir halka çıkarır. Dip ve çapari takımlarında köstek bağlanır.",
      ip: "Halkanın dik durması için iki yandaki sarım sayısı eşit olsun.",
      adim: [
        { t: "Misinada 5–6 cm'lik bir halka yap.", s: ana("M8 70 H96 c0 -40 48 -40 48 0 H232") + ok("M120 20 v14") },
        { t: "Halkanın iki yanını birbirine 6–8 kez sar; ortada küçük bir boşluk kalır.", s: ana("M8 70 H70") + sarim(70, 4, 70, 7, C.ana) + ana("M100 66 c-4 -44 44 -44 40 0") + sarim(140, 4, 70, 7, C.ana) + ana("M170 70 H232") + ok("M60 100 c10 8 30 8 40 0") },
        { t: "Ortadaki boşluğu parmakla aç; halkayı içinden geçir.", s: ana("M8 70 H70") + sarim(70, 4, 70, 7, C.ana) + ana("M100 66 c-10 -30 -6 -40 12 -40 c18 0 22 10 12 40") + `<circle cx="120" cy="70" r="5" fill="none" stroke="${C.ok}" stroke-width="2"/>` + sarim(140, 4, 70, 7, C.ana) + ana("M170 70 H232") + ok("M120 26 v38") },
        { t: "Halkayı tutup iki uçtan yavaşça çek; halka misinaya dik dursun.", s: ana("M8 70 H104") + blok(104, 70, 30, C.ana) + ana("M136 70 H232") + ana("M116 64 c-12 -16 -12 -44 4 -44 c16 0 16 28 4 44") + ok("M60 96 H20") + ok("M180 96 H220") },
      ],
    },
    {
      id: "snell", ad: "Snell (iğne bağı)", misina: "Mono ve florokarbon", guc: "%95", zor: 2,
      ne: "Saplı iğneyi düz çeker; yemli dip ve şamandıra takımlarında tutuş oranını artırır.",
      ip: "Sarımlar iğne sapının üzerinde yan yana dizilmeli, üst üste binmemeli.",
      adim: [
        { t: "Misinayı gözden geçirip sap boyunca yatır; uçla sap boyunca bir halka bırak.", s: igne(170, 60) + ana("M232 60 H170") + ana("M170 60 H90 c-20 0 -20 -24 0 -24 H160") + ok("M130 96 H90") },
        { t: "Halkayla sapı ve misinayı gözden kancaya doğru 7–10 kez sar.", s: igne(170, 60) + ana("M232 60 H170") + sarim(120, 6, 60, 8, C.uc) + uc("M120 60 c-26 0 -26 -24 0 -24") + ok("M110 96 H160") },
        { t: "Sarımları parmakla tut, ana misinadan çekerek sarımları göze doğru sık.", s: igne(170, 60) + ana("M232 60 H170") + blok(126, 60, 34) + uc("M126 56 l-10 -12") + makas(100, 30) + ok("M190 84 H226") },
      ],
    },
  ];

  const MARK = `<defs><marker id="kok" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.ok}"/></marker></defs>`;
  const svg = (s) => `<svg viewBox="0 0 240 120" role="img" aria-hidden="true">${MARK}${s}</svg>`;

  window.BR_DUGUM = { D, svg, C };
})();
