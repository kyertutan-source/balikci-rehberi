// Düğümler: adım adım anlatım. Her adımın hareketli çizimi www/dugum-sahne.js içinde, aynı kimlikle.
(function () {
  "use strict";

  const D = [
    {
      id: "clinch", ad: "Geliştirilmiş clinch", misina: "Monofilament", guc: "%90–95", zor: 1,
      ne: "İğne, fırdöndü ve suni yemi misinaya bağlar. En çok kullanılan düğüm.",
      ip: "Örgü (PE) ipte kayar; PE için palomar kullan.",
      adim: [
        { t: "Misinayı iğne gözünden geçir, 12–15 cm uç bırak." },
        { t: "Ucu ana misinanın etrafında 5–7 tur sar." },
        { t: "Ucu, gözün hemen yanında oluşan ilk halkadan geçir." },
        { t: "Oluşan büyük halkadan da geri geçir. Bu adım düğümü 'geliştirilmiş' yapar." },
        { t: "Islat, ana misinadan yavaşça çekerek sık. Ucu 2–3 mm bırakıp kes." },
      ],
    },
    {
      id: "palomar", ad: "Palomar", misina: "PE ve mono", guc: "%95", zor: 1,
      ne: "En sağlam iğne düğümlerinden. Örgü ipte de kaymaz.",
      ip: "Büyük suni yemlerde halka yemden geçmeli; yeterince uzun katla.",
      adim: [
        { t: "Misinayı 15 cm katla, katlı ucu iğne gözünden geçir." },
        { t: "Katlı misinayla gevşek bir basit düğüm at; iğne halkada kalsın." },
        { t: "İğneyi, katlı ucun oluşturduğu halkanın içinden geçir." },
        { t: "Islat, iki ucu birlikte çekerek sık; fazlasını kes." },
      ],
    },
    {
      id: "uni", ad: "Çift uni", misina: "Mono, PE, florokarbon", guc: "%85–90", zor: 2,
      ne: "İki misinayı birbirine ekler. Farklı kalınlıkları da birleştirir.",
      ip: "İnce misinada tur sayısını artır (6–8), kalında azalt (4).",
      adim: [
        { t: "İki ucu ters yönde 15–20 cm üst üste koy." },
        { t: "Soldaki uçla halka yap ve iki misinanın etrafında 4–6 tur sar. Sık." },
        { t: "Sağdaki uçla aynısını karşı tarafta yap." },
        { t: "Ana misinaları çekerek iki düğümü birbirine kaydır; uçları kes." },
      ],
    },
    {
      id: "fg", ad: "FG düğümü", misina: "PE + florokarbon lider", guc: "%95+", zor: 3,
      ne: "Örgü ana ipi florokarbon lidere bağlar. İnce olduğu için kamış halkalarından takılmadan geçer.",
      ip: "PE'yi sürekli gergin tut; gevşerse sarım kayar. Dişle ya da kamışa sarıp ger.",
      adim: [
        { t: "PE'yi gergin tut. Lideri PE'nin üzerine çapraz koy." },
        { t: "Lideri bir üstten bir alttan geçirerek 15–20 kez sar. PE, liderin üzerinde sıkı bir çapraz örgü oluşturur." },
        { t: "Sarımı sabitlemek için PE ile lider üzerine iki yarım düğüm at, sık." },
        { t: "Lideri kes. PE ile 4–6 yarım düğüm daha at, ucu kesip çakmakla hafifçe erit." },
      ],
    },
    {
      id: "dropper", ad: "Köstek halkası (dropper)", misina: "Monofilament", guc: "%80–85", zor: 2,
      ne: "Ana misinanın ortasına dik duran bir halka çıkarır. Dip ve çapari takımlarında köstek bağlanır.",
      ip: "Halkanın dik durması için iki yandaki sarım sayısı eşit olsun.",
      adim: [
        { t: "Misinada 5–6 cm'lik bir halka yap." },
        { t: "Halkanın iki yanını birbirine 6–8 kez sar; ortada küçük bir boşluk kalır." },
        { t: "Ortadaki boşluğu parmakla aç; halkanın tepesini içinden geçir." },
        { t: "Halkayı tutup iki uçtan yavaşça çek; halka misinaya dik dursun." },
      ],
    },
    {
      id: "snell", ad: "Snell (iğne bağı)", misina: "Mono ve florokarbon", guc: "%95", zor: 2,
      ne: "Saplı iğneyi düz çeker; yemli dip ve şamandıra takımlarında tutuş oranını artırır.",
      ip: "Sarımlar iğne sapının üzerinde yan yana dizilmeli, üst üste binmemeli.",
      adim: [
        { t: "Misinayı gözden geçirip sap boyunca yatır; uçla sap boyunca bir halka bırak." },
        { t: "Halkayla sapı ve misinayı gözden kancaya doğru 7–10 kez sar." },
        { t: "Ucu kancaya yakın kalan halkadan geçir. Sarımları parmakla tut, ana misinadan çekerek göze doğru sık." },
      ],
    },
  ];

  window.BR_DUGUM = { D };
})();
