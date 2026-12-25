// Gelgit verisi. Üç tür bilgi var ve ekranda ayrı gösterilir (üçüncüsü gelgit-model.js: uydu ölçümlerine dayanan model):
// 1) istasyon: ölçümden çıkarılmış harmonik sabitler; yüksek/alçak su saati hesaplanabilir.
// 2) aralik: yayımlanmış "ortalama büyük gelgit farkı" (cm); saat hesaplanamaz.
// Başka kıyılar için TICON-4'te de sabit var ama lisansı ticari kullanıma kapalı (CC BY-NC); buraya eklenmemeli.
(function () {
  "use strict";
  window.BR_GELGIT_VERI = {
    // gelgit-model.js sabitlerinin kaynağı
    model: { ad: "EOT20 (Hart-Davis ve diğerleri, 2021), CC BY 4.0", url: "https://doi.org/10.17882/79489" },
    istasyon: [{
      ad: "Antalya", il: "Antalya", lat: 36.8333, lon: 30.6167, donem: "1935–1948",
      kaynak: { ad: "TICON-4 (Hart-Davis, Dettmering, Seitz, 2025), CC BY 4.0", url: "https://doi.org/10.17882/109129" },
      // [bileşen, genlik cm, Greenwich fazı °]. Mevsimlik ve aylık bileşenler (SA, SSA, MM…) alınmadı: onlar hava ve mevsim etkisi.
      sabit: [["M2", 6.46, 240.5], ["S2", 3.78, 253], ["K1", 2.34, 291.2], ["O1", 1.55, 268.9], ["K2", 1.26, 251.8], ["N2", 1.09, 240.4],
        ["P1", 0.73, 293.7], ["Q1", 0.24, 248.1], ["2N2", 0.13, 248.2]],
    }],
    aralik: (() => {
      const TBS = { ad: "Alpar ve Yüce, 1997", url: "https://dergipark.org.tr/en/download/article-file/103910" };
      const KD = { ad: "Yüce, 1993", url: "https://journals.flvc.org/jcr/article/download/79149/76503/86114" };
      const KY = { ad: "Alpar ve diğerleri, 2000", url: "https://ejournals.epublishing.ekt.gr/index.php/hcmr-med-mar-sc/article/download/12257/12266" };
      const IZ = { ad: "Alpar, Yüce ve Doğan, 1996", url: "https://dergipark.org.tr/en/download/article-file/103927" };
      // [yer, cm, enlem, boylam, denizler, kaynak]; konum yalnız en yakın istasyonu bulmak içindir
      return [
        ["Karadeniz Ereğli", 3.3, 41.29, 31.41, ["Karadeniz"], TBS], ["Samsun", 3.2, 41.29, 36.33, ["Karadeniz"], KD], ["Trabzon", 7.2, 41.0, 39.72, ["Karadeniz"], KD],
        ["Anadolukavağı", 3.6, 41.17, 29.09, ["Karadeniz", "Marmara"], TBS], ["Fenerbahçe", 3.4, 40.97, 29.04, ["Marmara"], TBS], ["Tekirdağ", 7.7, 40.97, 27.51, ["Marmara"], TBS],
        ["Erdek", 3.9, 40.39, 27.85, ["Marmara"], TBS], ["Gelibolu", 6.9, 40.41, 26.67, ["Marmara"], TBS], ["Nara", 15.2, 40.2, 26.41, ["Marmara", "Ege"], TBS],
        ["Gökçeada", 23, 40.23, 25.9, ["Ege"], TBS], ["Bozcaada", 20.4, 39.84, 26.08, ["Ege"], TBS], ["Karşıyaka", 17.3, 38.46, 27.1, ["Ege"], IZ],
        ["Bodrum", 11.3, 37.03, 27.42, ["Ege", "Akdeniz"], KY], ["Antalya", 20.8, 36.83, 30.62, ["Akdeniz"], KY],
      ].map(([ad, cm, lat, lon, dz, kaynak]) => ({ ad, cm, lat, lon, dz, kaynak }));
    })(),
  };
})();
