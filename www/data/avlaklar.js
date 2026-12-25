// Avlaklar: Türkiye genelinde bilinen kıyı ve iç su av noktaları.
// Konumlar yaklaşıktır ve kaynağı kayıtlı değildir; bu yüzden hepsi "aday" durumundadır ve
// uygulamada "Yaklaşık konum, doğrulanmadı" etiketiyle gösterilir. Kaynağı bulunmadan durum değiştirilmez.
// Her nokta: [id, bölge id, ad, enlem, boylam, tip, [türler], not]
(function () {
  "use strict";
  const TIP = {
    mendirek: "Mendirek", iskele: "İskele", burun: "Burun ve kayalık", kumsal: "Kumsal",
    agiz: "Nehir ağzı", gol: "Göl kıyısı", baraj: "Baraj", akarsu: "Akarsu", sig: "Tekne: sığlık", liman: "Liman ve barınak",
  };
  const L = [
    // İstanbul ve Marmara
    ["rumelifeneri", "ist", "Rumeli Feneri mendireği", 41.234, 29.113, "mendirek", ["lufer", "levrek", "istavrit", "kolyoz", "palamut"], "Boğaz'ın Karadeniz ağzı; akıntı ve poyrazda lüfer ve levrek."],
    ["sariyer", "ist", "Sarıyer–Yeniköy sahili", 41.12, 29.06, "kumsal", ["lufer", "istavrit", "cipura", "kalamar"], "Akıntı döngülerinde lüfer; gece ışık altında kalamar."],
    ["galata", "ist", "Galata Köprüsü", 41.02, 28.973, "iskele", ["istavrit", "lufer", "zargana", "kefal"], "Çapariyle istavrit; sonbaharda lüfer."],
    ["sarayburnu", "ist", "Sarayburnu", 41.016, 28.985, "burun", ["lufer", "levrek", "palamut", "istavrit"], "Akıntının kırıldığı burun; sabah erken verimli."],
    ["moda", "ist_kadikoy", "Moda Burnu", 40.98, 29.026, "burun", ["levrek", "lufer", "istavrit", "kalamar", "subye"], "Kayalık burun; akşamüstü spin."],
    ["fenerbahce", "ist_kadikoy", "Fenerbahçe Feneri", 40.967, 29.04, "burun", ["levrek", "cipura", "kalamar", "istavrit"], "Kayalıkta levrek; gece egi."],
    ["sile", "ist_sile", "Şile mendireği", 41.178, 29.61, "mendirek", ["levrek", "lufer", "istavrit", "kalkan", "mezgit"], "Poyrazda dalgalı; levrek için klasik."],
    ["adalar", "ist_adalar", "Büyükada iskelesi çevresi", 40.876, 29.128, "iskele", ["istavrit", "kalamar", "sargoz", "cipura", "subye"], "Ada kayalıkları ve iskeleler; tekneyle çevresi."],
    ["silivri", "ist_silivri", "Silivri mendireği", 41.07, 28.25, "mendirek", ["levrek", "cipura", "istavrit", "kefal"], "Lodosta dalgalı kıyıda levrek."],
    ["tekirdag", "tek", "Tekirdağ limanı mendireği", 40.975, 27.515, "mendirek", ["levrek", "istavrit", "kefal", "cipura"], "Liman dışı kayalıklar."],
    ["sarkoy", "tek_sarkoy", "Şarköy sahili", 40.61, 27.11, "kumsal", ["cipura", "mirmir", "levrek", "kefal"], "Kumluk; surf ve dip takımı."],
    ["gelibolu", "cnk_gelibolu", "Gelibolu feneri", 40.41, 26.68, "burun", ["lufer", "palamut", "istavrit", "levrek"], "Çanakkale Boğazı girişi; göç yolunda."],
    ["kilitbahir", "cnk", "Kilitbahir", 40.15, 26.38, "burun", ["lufer", "palamut", "istavrit", "kolyoz"], "Boğaz'ın en dar yeri; güçlü akıntı."],
    ["erdek", "bal_erdek", "Erdek ve Kapıdağ kıyıları", 40.4, 27.79, "kumsal", ["cipura", "levrek", "kalamar", "barbun"], "Kapıdağ'ın kayalık koyları."],
    ["mudanya", "bur_mudanya", "Mudanya iskelesi", 40.378, 28.88, "iskele", ["istavrit", "kalamar", "levrek", "kefal"], "İskeleden çapari ve egi."],
    ["kerpe", "koc_kerpe", "Kerpe koyu", 41.16, 30.21, "burun", ["levrek", "lufer", "istavrit", "kalkan"], "Karadeniz kayalıkları; poyrazda dikkat."],
    ["saros", "edi_enez", "Saros Körfezi kıyıları", 40.62, 26.3, "kumsal", ["levrek", "cipura", "sargoz", "kalamar"], "Koruma alanı kurallarına uy."],
    // Ege
    ["bozcaada", "cnk_bozcaada", "Bozcaada kayalıkları", 39.83, 26.05, "burun", ["sargoz", "levrek", "akya", "kalamar"], "Rüzgarlı ada; kuytu tarafı seç."],
    ["assos", "cnk_assos", "Assos limanı", 39.49, 26.34, "liman", ["sargoz", "karagoz", "kalamar", "isparoz", "sarigoz", "tekir"], "Kayalık sığ; akşamüstü."],
    ["akcay", "bal_akcay", "Akçay sahili", 39.58, 26.92, "kumsal", ["cipura", "mirmir", "levrek", "kefal"], "Kumluk surf."],
    ["ayvalik", "ayv", "Ayvalık adaları ve Şeytan Sofrası altı", 39.29, 26.66, "burun", ["sargoz", "cipura", "kalamar", "akya", "subye"], "Adalar arası sığlıklar; tekneyle çok verimli."],
    ["dikili", "izm_dikili", "Dikili mendireği", 39.07, 26.885, "mendirek", ["levrek", "cipura", "kalamar", "istavrit"], "Gece ışıkta kalamar."],
    ["foca", "izm_foca", "Foça kayalıkları", 38.67, 26.75, "burun", ["sargoz", "karagoz", "kalamar", "sarigoz"], "Fok koruma bölgesi; yasak alanlara dikkat."],
    ["kordon", "izm", "Karşıyaka sahili", 38.46, 27.1, "kumsal", ["kefal", "cipura", "levrek"], "Körfez içi; kefal ve çipura."],
    ["urla", "izm_urla", "Urla iskelesi", 38.36, 26.77, "iskele", ["cipura", "kalamar", "sargoz", "subye"], "Sığ ve çayırlı; sübye ve kalamar."],
    ["cesme", "izm_cesme", "Çeşme ve Alaçatı kıyıları", 38.32, 26.3, "burun", ["sargoz", "akya", "levrek", "kalamar"], "Kuzey rüzgarında güney koyları."],
    ["sigacik", "izm_seferihisar", "Sığacık mendireği", 38.2, 26.78, "mendirek", ["cipura", "levrek", "sargoz", "kalamar"], "Liman ağzı."],
    ["kusadasi", "ayd_kusadasi", "Güvercinada", 37.86, 27.255, "burun", ["sargoz", "levrek", "kalamar", "istavrit"], "Kale çevresi kayalıklar."],
    ["didim", "ayd_didim", "Didim kıyıları", 37.37, 27.26, "kumsal", ["cipura", "levrek", "mirmir"], "Sığ kumluk; surf."],
    ["bodrum", "bod", "Bodrum yarımadası burunları", 37.03, 27.43, "burun", ["sargoz", "akya", "kalamar", "mercan", "tekir", "iskarmoz"], "Rüzgara kapalı koyları seç."],
    ["akyaka", "mug_akyaka", "Gökova (Akyaka)", 37.05, 28.33, "kumsal", ["cipura", "levrek", "kefal"], "Özel çevre koruma bölgesi; yasak alanlara uy."],
    ["datca", "mug_datca", "Datça kayalıkları", 36.73, 27.69, "burun", ["sargoz", "akya", "sarikuyruk", "kalamar", "tranca"], "Derin kayalık; açıkta avcı balıklar."],
    ["marmaris", "mug_marmaris", "Marmaris koyları", 36.85, 28.27, "liman", ["sargoz", "cipura", "kalamar"], "Koy içleri sakin."],
    ["dalyan", "mug_dalyan", "Dalyan kanalı ağzı", 36.79, 28.62, "agiz", ["levrek", "cipura", "kefal", "mavi_yengec"], "Koruma alanı; izinli noktalarda."],
    ["fethiye", "fet", "Fethiye ve Çalış kıyısı", 36.65, 29.1, "kumsal", ["cipura", "levrek", "kalamar", "sargoz"], "Körfez içi sakin."],
    // Akdeniz
    ["kas", "ant_kas", "Kaş kayalıkları", 36.2, 29.64, "burun", ["sargoz", "akya", "aslan", "sarikuyruk", "tekir", "sokar"], "Derin ve berrak; aslan balığı avla."],
    ["kekova", "ant_demre", "Kekova çevresi", 36.19, 29.86, "sig", ["sargoz", "akya", "aslan"], "Koruma alanı kurallarına uy."],
    ["finike", "ant_finike", "Finike limanı mendireği", 36.29, 30.15, "mendirek", ["levrek", "sargoz", "lambuka", "aslan"], "Mendirek dışı açık su."],
    ["kemer", "ant_kemer", "Kemer marina mendireği", 36.6, 30.57, "mendirek", ["levrek", "sargoz", "akya", "lambuka", "aslan", "iskarmoz"], "Akşamüstü spin; derin kıyı."],
    ["beldibi", "ant_kemer", "Beldibi kayalıkları", 36.71, 30.57, "burun", ["sargoz", "akya", "kalamar"], "Kayalık ve derin."],
    ["konyaalti", "ant", "Konyaaltı plajı ve Boğaçay ağzı", 36.86, 30.63, "agiz", ["levrek", "cipura", "akya", "lufer", "yaladerma"], "Çay ağzında yağmur sonrası levrek."],
    ["antalyaliman", "ant", "Antalya limanı dış mendirek", 36.835, 30.61, "mendirek", ["akya", "lambuka", "levrek", "sargoz"], "Akya ve lambuka için bilinen nokta."],
    ["lara", "ant_lara", "Lara falezleri", 36.85, 30.79, "burun", ["sargoz", "akya", "levrek"], "Yüksek kayalık; güvenli inişi seç."],
    ["aksu", "ant_serik", "Aksu Çayı ağzı", 36.83, 30.91, "agiz", ["levrek", "cipura", "kefal", "mavi_yengec"], "Bulanık su ve akıntı hattı."],
    ["kopru", "ant_serik", "Köprüçay ağzı (Belek)", 36.83, 31.17, "agiz", ["levrek", "kefal", "akya"], "Kumluk ve nehir ağzı."],
    ["manavgat", "ant_manavgat", "Manavgat Irmağı ağzı", 36.74, 31.48, "agiz", ["levrek", "kefal", "cipura", "mavi_yengec"], "Nehrin denize döküldüğü kum dili."],
    ["side", "ant_manavgat", "Side antik limanı", 36.767, 31.385, "burun", ["sargoz", "levrek", "kalamar"], "Kayalık yarımada ucu."],
    ["alanya", "aln", "Alanya iskele ve kale altı", 36.535, 32.0, "burun", ["sargoz", "akya", "lambuka", "aslan", "sokar", "balon"], "Kale kayalıkları derin."],
    ["gazipasa", "ant_gazipasa", "Gazipaşa kıyıları", 36.27, 32.3, "burun", ["sargoz", "akya", "levrek"], "Sakin kayalık."],
    ["anamur", "mer_anamur", "Anamur Burnu", 36.02, 32.8, "burun", ["sargoz", "akya", "lambuka", "sarikuyruk", "deve"], "Türkiye'nin en güney ucu; açık su."],
    ["tasucu", "mer_tasucu", "Taşucu ve Göksu deltası", 36.3, 33.97, "agiz", ["levrek", "cipura", "kefal", "mavi_yengec"], "Delta koruma alanı; izinli noktalar."],
    ["kizkalesi", "mer_erdemli", "Kızkalesi", 36.46, 34.15, "kumsal", ["sargoz", "levrek", "cipura", "sokar"], "Kumsal ve kayalık geçişi."],
    ["mersin", "mer", "Mersin sahili mendirekleri", 36.78, 34.62, "mendirek", ["levrek", "cipura", "kefal", "lufer", "pasabarbunu", "sokar"], "Şehir sahili; akşamüstü."],
    ["karatas", "ada_karatas", "Karataş limanı ve Seyhan ağzı", 36.56, 35.38, "agiz", ["levrek", "kefal", "mavi_yengec", "cipura", "nilbarbunu"], "Lagün ve nehir ağzı; mavi yengeç bol."],
    ["iskenderun", "hat", "İskenderun sahili", 36.59, 36.17, "mendirek", ["levrek", "kefal", "lufer", "sardalya", "pasabarbunu", "nilbarbunu"], "Körfez içi sakin."],
    ["arsuz", "hat_arsuz", "Arsuz kıyıları", 36.41, 35.88, "burun", ["sargoz", "levrek", "akya"], "Kayalık ve kum karışık."],
    ["samandag", "hat_samandag", "Samandağ ve Asi ağzı", 36.05, 35.95, "agiz", ["levrek", "cipura", "kefal"], "Asi Nehri'nin denize kavuştuğu yer."],
    // Karadeniz
    ["igneada", "krk_igneada", "İğneada limanı", 41.88, 27.99, "mendirek", ["levrek", "lufer", "istavrit", "kalkan"], "Longoz ormanları yakını; kumluk ve liman."],
    ["karasu", "sak_karasu", "Karasu ve Sakarya ağzı", 41.12, 30.64, "agiz", ["levrek", "kefal", "lufer", "tirsi"], "Nehir ağzında levrek."],
    ["akcakoca", "dzc_akcakoca", "Akçakoca mendireği", 41.09, 31.12, "mendirek", ["levrek", "istavrit", "mezgit", "kalkan"], "Kışın mezgit ve istavrit."],
    ["zonguldak", "zon", "Zonguldak limanı", 41.46, 31.78, "mendirek", ["istavrit", "levrek", "mezgit", "lufer"], "Liman dalgakıranı."],
    ["amasra", "brt_amasra", "Amasra adası ve köprü", 41.75, 32.39, "burun", ["levrek", "lufer", "istavrit", "mezgit", "kalkan"], "Adalar arası akıntı."],
    ["cide", "kas_cide", "Cide sahili", 41.89, 33.0, "kumsal", ["levrek", "kefal", "istavrit"], "Çakıllı sahil; surf."],
    ["inebolu", "kas_inebolu", "İnebolu mendireği", 41.98, 33.76, "mendirek", ["levrek", "istavrit", "mezgit"], "Poyrazda dalgalı."],
    ["sinop", "sin", "Sinop İnceburun ve liman", 42.02, 35.15, "burun", ["lufer", "levrek", "palamut", "istavrit", "kalkan"], "Yarımadanın iki yakası; rüzgara göre taraf seç."],
    ["kizilirmak", "sam_bafra", "Kızılırmak ağzı", 41.73, 35.96, "agiz", ["levrek", "kefal", "sazan", "tirsi"], "Delta ve lagünler."],
    ["samsun", "sam", "Samsun mendirekleri", 41.3, 36.34, "mendirek", ["istavrit", "levrek", "lufer", "mezgit"], "Şehir mendirekleri."],
    ["unye", "ord_unye", "Ünye kalesi altı", 41.13, 37.29, "burun", ["levrek", "istavrit", "barbun"], "Kayalık koylar."],
    ["ordu", "ord", "Ordu Boztepe altı sahil", 40.98, 37.88, "mendirek", ["istavrit", "hamsi", "levrek", "mezgit"], "Kışın hamsi ve istavrit."],
    ["giresun", "gir", "Giresun adası karşısı", 40.92, 38.39, "mendirek", ["istavrit", "levrek", "mezgit", "hamsi"], "Mendirek ve kayalık."],
    ["trabzon", "trb", "Trabzon Akçaabat–Moloz sahili", 41.0, 39.72, "mendirek", ["istavrit", "hamsi", "levrek", "mezgit", "kalkan"], "Kışın hamsi sürüleri."],
    ["rize", "riz", "Rize sahil dolgusu", 41.03, 40.52, "mendirek", ["istavrit", "hamsi", "mezgit", "levrek"], "Dalgakıran dışı."],
    ["hopa", "art_hopa", "Hopa limanı", 41.4, 41.42, "mendirek", ["istavrit", "hamsi", "levrek"], "Doğu Karadeniz'in son noktası."],
    // Göller, barajlar, akarsular
    ["meric", "edi", "Meriç Nehri", 41.68, 26.56, "akarsu", ["sazan", "yayin", "turna", "sudak"], "Sınır bölgesi kurallarına uy."],
    ["sapanca", "sap", "Sapanca Gölü kuzey kıyısı", 40.71, 30.26, "gol", ["sazan", "kizilkanat", "turna", "tatlisulevregi"], "Sazan ve kızılkanat."],
    ["iznik", "izn", "İznik Gölü", 40.43, 29.72, "gol", ["sazan", "sudak", "yayin", "kizilkanat"], "Geniş göl; rüzgarda dalgalanır."],
    ["uluabat", "ulu", "Uluabat Gölü (Gölyazı)", 40.17, 28.6, "gol", ["sazan", "turna", "sudak", "kizilgoz"], "Sazlık kenarlar."],
    ["bafa", "baf", "Bafa Gölü", 37.5, 27.47, "gol", ["kefal", "levrek", "sazan"], "Tuzlu-tatlı karışık göl."],
    ["koycegiz", "koy", "Köyceğiz Gölü", 36.95, 28.65, "gol", ["kefal", "levrek", "mavi_yengec"], "Koruma alanı; izinli noktalar."],
    ["hirfanli", "hirf", "Hirfanlı Barajı", 39.27, 33.52, "baraj", ["sudak", "sazan", "yayin", "capak"], "Sudak için bilinen baraj."],
    ["egirdir", "egi", "Eğirdir Gölü", 37.95, 30.86, "gol", ["sazan", "sudak", "kizilkanat"], "Sudak ve sazan."],
    ["beysehir", "bey", "Beyşehir Gölü", 37.75, 31.52, "gol", ["sazan", "sudak", "turna"], "Türkiye'nin en büyük tatlı su gölü."],
    ["seyhan", "sey", "Seyhan Barajı", 37.05, 35.3, "baraj", ["sazan", "yayin", "sudak", "tatlisukefali"], "Baraj kıyısı."],
    ["keban", "kbn", "Keban Barajı", 38.8, 39.2, "baraj", ["sazan", "sudak", "biyikli", "sabut"], "Fırat havzası."],
    ["ataturk", "ata", "Atatürk Barajı", 37.48, 38.55, "baraj", ["sazan", "sabut", "biyikli", "yayin"], "Büyük sazanlar."],
    ["munzur", "mun", "Munzur Çayı", 39.11, 39.55, "akarsu", ["derealabalik", "biyikli"], "Milli park kurallarına uy."],
    ["coruh", "cor", "Çoruh Nehri", 41.18, 41.82, "akarsu", ["derealabalik", "biyikli", "tatlisukefali"], "Hızlı akıntı; dikkatli ol."],
    ["vangolu", "van", "Van Gölü kıyıları ve dereler", 38.5, 43.38, "gol", ["incikefali"], "İnci kefali; üreme göçünde av yasak."],
  ];
  // Aday kayıt iğneyle değil, bu yarıçapta (km) alanla çizilir. Antalya'daki 14 kaydın denetiminde ölçülen
  // en büyük kayma 2,8 km (Aksu Çayı ağzı); gerçek yer alanın dışında da olabilir ve kart bunu söyler.
  const ADAY_KM = 3;
  // Kaynaklanan kayda eklenecek alanlar: durum "kaynakli" | "sahada", hassas "nokta" | "yakin" | "bolge",
  // kaynak {ad, url}, yasal {d, kaynak}, bilgi {kiyi|dip|derinlik|...: {d, kaynak}}, turKaynak {ad, url}.
  const A = L.map(([id, reg, ad, lat, lon, tip, tur, not]) => ({ id, reg, ad, lat, lon, tip, tur, not, durum: "aday", hassas: "bolge", km: ADAY_KM }));
  const DURUM = { aday: "Yaklaşık konum, doğrulanmadı" };
  window.BR_AVLAK = { L: A, TIP, DURUM };
})();
