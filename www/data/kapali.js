// Avcılığa kapalı alanlar. Yalnızca sınır koordinatları resmî metinden okunan alanlar buraya girer.
// Liste eksiktir: 2024/21 sayılı ana tebliğdeki Kaş (Bohça İskelesi, Ufakdere, İnceburun, Çondur Burnu,
// Bucak Denizi) yasakları kıyıya bağlı hatlarla, Beymelek Lagünü yasağı koordinatsız verildiği için henüz çizilmedi.
// Muğla'daki yasaklar (Fethiye, Köyceğiz, Hisarönü, Gökova, Güllük), Gökçeada ve Anamur da çizilmeyi bekliyor.
// 2026/26 sayılı değişiklik, 17. maddede yalnız k ve ş bentlerine dokundu; ötekiler 2024/21'deki hâliyle geçerli.
(function () {
  "use strict";
  const d = (g, m, s) => g + m / 60 + s / 3600;
  const KAYNAK = {
    ad: "Resmî Gazete, 16 Eylül 2026, sayı 33372 (Tebliğ 2026/26, madde 7)",
    url: "https://www.resmigazete.gov.tr/eskiler/2026/09/20260916-5.pdf",
    kontrol: "25 Aralık 2026",
  };
  const ANA = {
    ad: "Resmî Gazete, 11 Ağustos 2024, sayı 32629 (Tebliğ 2024/21), Lexpera metni",
    url: "https://www.lexpera.com.tr/resmi-gazete/metin/6-2-numarali-amator-amacli-su-urunleri-avciliginin-duzenlenmesi-hakkinda-teblig-no-2024-21-32629",
    kontrol: "25 Aralık 2026",
  };
  window.BR_KAPALI = [
    {
      id: "ucadalar", ad: "Üç Adalar", yer: "Kemer, Antalya", bent: "ş bendi, Harita 23", kaynak: KAYNAK,
      sinir: [
        [d(30, 32, 39), d(36, 27, 44)], [d(30, 32, 37), d(36, 27, 24)],
        [d(30, 33, 18), d(36, 27, 22)], [d(30, 33, 20), d(36, 27, 43)],
      ],
    },
    {
      id: "besadalar", ad: "Beşadalar", yer: "Kaş, Antalya", bent: "madde 17, ç bendi", kaynak: ANA,
      sinir: [
        [d(29, 37, 31), d(36, 10, 3)], [d(29, 36, 50), d(36, 9, 10)], [d(29, 36, 59), d(36, 8, 52)],
        [d(29, 38, 8), d(36, 9, 5)], [d(29, 38, 29), d(36, 9, 25)],
      ],
    },
    {
      id: "kopru1915", ad: "1915 Çanakkale Köprüsü çevresi", yer: "Gelibolu ve Lapseki, Çanakkale", bent: "k bendi, Harita 15", kaynak: KAYNAK,
      sinir: [
        [d(26, 39, 33.24), d(40, 19, 49.81)], [d(26, 39, 11.62), d(40, 19, 42.26)],
        [d(26, 37, 0.13), d(40, 20, 49.23)], [d(26, 37, 16.03), d(40, 21, 1.88)],
      ],
    },
    {
      id: "odtu", ad: "ODTÜ Deniz Bilimleri Enstitüsü", yer: "Erdemli, Mersin", bent: "madde 17, b bendi", kaynak: ANA,
      sinir: [[d(34, 14, 57.54), d(36, 33, 35.94)], [d(34, 15, 16.56), d(36, 33, 29.82)], [d(34, 15, 52.5), d(36, 34, 4.14)], [d(34, 15, 32.7), d(36, 34, 12.96)]],
    },
    {
      id: "aliagalng", ad: "Aliağa LNG Terminali", yer: "Aliağa, İzmir", bent: "madde 17, h bendi", kaynak: ANA,
      sinir: [[d(26, 54, 42.18), d(38, 49, 2.82)], [d(26, 54, 26.7), d(38, 49, 8.22)], [d(26, 54, 46.02), d(38, 49, 42.3)], [d(26, 55, 18.42), d(38, 49, 31.08)]],
    },
    {
      id: "edremitresif", ad: "Edremit yapay resifi", yer: "Edremit, Balıkesir", bent: "madde 17, i bendi", kaynak: ANA,
      sinir: [[d(26, 40, 22.26), d(39, 33, 17.64)], [d(26, 41, 31.98), d(39, 33, 13.44)], [d(26, 42, 18.6), d(39, 33, 29.28)], [d(26, 42, 21.54), d(39, 33, 21.48)], [d(26, 41, 34.86), d(39, 33, 1.44)], [d(26, 40, 18.72), d(39, 33, 6.18)]],
    },
    {
      id: "yalovaido", ad: "Yalova İDO İskelesi önü", yer: "Yalova", bent: "madde 17, l bendi", kaynak: ANA,
      sinir: [[d(29, 16, 43.24), d(40, 39, 42.41)], [d(29, 16, 43.93), d(40, 39, 46.16)], [d(29, 16, 49.46), d(40, 39, 45.69)], [d(29, 16, 47.06), d(40, 39, 36.87)]],
    },
    {
      id: "osmangazi", ad: "Osmangazi Köprüsü çevresi", yer: "Dilovası, Kocaeli ve Altınova, Yalova", bent: "madde 17, m bendi", kaynak: ANA,
      sinir: [[d(29, 30, 59.22), d(40, 44, 12.7)], [d(29, 31, 22.69), d(40, 46, 8.11)], [d(29, 30, 46.15), d(40, 46, 11.03)], [d(29, 30, 30.06), d(40, 43, 55.02)]],
    },
    {
      id: "samsunsantral", ad: "Samsun doğal gaz santrali önü", yer: "Samsun", bent: "madde 17, n bendi", kaynak: ANA,
      sinir: [[d(37, 9, 5.85), d(41, 9, 24.81)], [d(37, 9, 41.43), d(41, 9, 24.53)], [d(37, 9, 41.05), d(41, 8, 52.42)], [d(37, 9, 5.23), d(41, 8, 53.97)]],
    },
    {
      id: "tekkekoy", ad: "Tekkeköy", yer: "Tekkeköy, Samsun", bent: "madde 17, o bendi", kaynak: ANA,
      sinir: [[d(36, 25, 36.49), d(41, 14, 44.43)], [d(36, 25, 38.03), d(41, 15, 24.85)], [d(36, 27, 40.08), d(41, 15, 25.78)], [d(36, 27, 43.33), d(41, 14, 44.32)]],
    },
    {
      id: "ordugiresun", ad: "Ordu-Giresun Havalimanı çevresi", yer: "Gülyalı, Ordu", bent: "madde 17, ö bendi", kaynak: ANA,
      sinir: [[d(38, 3, 19.92), d(40, 58, 6.24)], [d(38, 3, 20.64), d(40, 58, 33.54)], [d(38, 4, 26.16), d(40, 58, 33.96)], [d(38, 7, 8.34), d(40, 58, 6.18)], [d(38, 7, 8.16), d(40, 57, 26.1)]],
    },
    {
      id: "rizeartvin", ad: "Rize-Artvin Havalimanı çevresi", yer: "Pazar, Rize", bent: "madde 17, p bendi", kaynak: ANA,
      sinir: [[d(40, 49, 28.6), d(41, 10, 3.13)], [d(40, 49, 9.6), d(41, 10, 43.13)], [d(40, 52, 26.16), d(41, 11, 34.19)], [d(40, 52, 38.83), d(41, 10, 58.26)]],
    },
    {
      // Resmî metin yalnız batıdaki hattı verir (İnciraltı Kent Ormanı ile Şemikler Balıkçı Barınağı arası); doğusu kapalıdır. Kıyı çizgisi OpenStreetMap'ten.
      id: "izmirkorfez", ad: "İzmir iç körfezi", yer: "İzmir", bent: "madde 17, ı bendi", kaynak: ANA, kiyi: true,
      sinir: [[27.06, 38.4151], [27.0792, 38.4662], [27.0972, 38.4523], [27.099, 38.4534], [27.1119, 38.4488], [27.1203, 38.4553], [27.1245, 38.4556], [27.1333, 38.4648], [27.1478, 38.4643], [27.1589, 38.4671], [27.1712, 38.4471], [27.1671, 38.4476], [27.1686, 38.4445], [27.1664, 38.4399], [27.1627, 38.4417], [27.1629, 38.4457], [27.1593, 38.4418], [27.1572, 38.4426], [27.1585, 38.4457], [27.1551, 38.4472], [27.1514, 38.4427], [27.143, 38.4425], [27.1402, 38.4369], [27.1339, 38.4306], [27.1304, 38.4228], [27.1228, 38.417], [27.1195, 38.4112], [27.102, 38.4077], [27.0901, 38.3998], [27.0859, 38.3986], [27.0758, 38.4013], [27.0699, 38.4045], [27.0703, 38.4063], [27.0666, 38.4072]],
    },
  ];
})();
