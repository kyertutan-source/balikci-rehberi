// Avcılığa kapalı alanlar. Yalnızca sınır koordinatları resmî metinden okunan alanlar buraya girer.
// Liste eksiktir: 2024/21 sayılı ana tebliğdeki diğer yer yasaklarının koordinatları henüz işlenmedi.
(function () {
  "use strict";
  const d = (g, m, s) => g + m / 60 + s / 3600;
  const KAYNAK = {
    ad: "Resmî Gazete, 16 Eylül 2026, sayı 33372 (Tebliğ 2026/26, madde 7)",
    url: "https://www.resmigazete.gov.tr/eskiler/2026/09/20260916-5.pdf",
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
      id: "kopru1915", ad: "1915 Çanakkale Köprüsü çevresi", yer: "Gelibolu ve Lapseki, Çanakkale", bent: "k bendi, Harita 15", kaynak: KAYNAK,
      sinir: [
        [d(26, 39, 33.24), d(40, 19, 49.81)], [d(26, 39, 11.62), d(40, 19, 42.26)],
        [d(26, 37, 0.13), d(40, 20, 49.23)], [d(26, 37, 16.03), d(40, 21, 1.88)],
      ],
    },
  ];
})();
