// Avcılığa kapalı alanlar. Yalnızca sınır koordinatları resmî metinden okunan alanlar buraya girer.
// Liste eksiktir: 2024/21 sayılı ana tebliğdeki Kaş (Bohça İskelesi, Ufakdere, İnceburun, Çondur Burnu,
// Bucak Denizi) yasakları kıyıya bağlı hatlarla, Beymelek Lagünü yasağı koordinatsız verildiği için henüz çizilmedi.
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
  ];
})();
