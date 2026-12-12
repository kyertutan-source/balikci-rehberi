// Tarifler: her tür için birden çok pişirme yöntemi.
// Yöntem şablonları ortak; hangi türe hangi yöntemin uyduğu TUR tablosunda.
// Türün kendi kartındaki imza tarifi (SP[].tarif) listenin başına eklenir.
(function () {
  "use strict";

  // Görünen kısa adlar (başlıklarda kullanılır)
  const KISA = {
    barbun: "Barbun", berlam: "Berlam", sariagiz: "Sarıağız", mavi_yengec: "Mavi yengeç",
    derealabalik: "Alabalık", gokalabalik: "Alabalık", tatlisukefali: "Tatlısu kefali",
    tatlisulevregi: "Tatlısu levreği", aslan: "Aslan balığı", dil: "Dil balığı", havuz: "Havuz balığı",
  };

  // m: malzeme, a: adımlar, s: süre, k: kişi, z: zorluk, i: ipucu
  const Y = {
    izgara: (n) => ({
      ad: n + " ızgara", s: "25 dk", k: "2", z: "Kolay",
      m: ["2 orta boy " + n.toLocaleLowerCase("tr") + " (temizlenmiş)", "2 yemek kaşığı zeytinyağı", "Tuz, karabiber, kekik", "1 limon", "Roka ve kırmızı soğan"],
      a: ["Balığın pullarını al, içini temizle, iki yanına 2–3 çizik at.", "Tuz, karabiber, kekik ve zeytinyağıyla ov; 10 dakika beklet.", "Izgarayı iyice ısıt ve yağla, balığı koy.", "Her yüzünü balığın kalınlığına göre 5–7 dakika pişir; yalnızca bir kez çevir.", "Limon, roka ve soğan salatasıyla hemen servis et."],
      i: "Izgara yeterince sıcak değilse balık yapışır. Çevirmeden önce kendiliğinden kalkmasını bekle.",
    }),
    tava: (n) => ({
      ad: n + " tava", s: "20 dk", k: "2–3", z: "Kolay",
      m: ["600 g " + n.toLocaleLowerCase("tr") + " (bütün küçük ya da fileto)", "1 su bardağı mısır unu (ya da yarı un yarı mısır unu)", "Tuz", "Kızartmalık ayçiçek ya da fındık yağı", "Limon, roka"],
      a: ["Balığı temizle, yıka ve kâğıt havluyla iyice kurula.", "Tuzla, mısır ununa bula; fazla ununu silkele.", "Yağı derin tavada iyice kızdır (yaklaşık 180°C).", "Balıkları tavaya kalabalık etmeden diz, iki yüzü de kızarana kadar pişir.", "Kâğıt havluya alıp yağını süzdür, limon ve rokayla servis et."],
      i: "Tavayı kalabalık edersen yağ soğur, balık yağ çeker. Azar azar kızart.",
    }),
    bugulama: (n) => ({
      ad: n + " buğulama", s: "35 dk", k: "3–4", z: "Kolay",
      m: ["1 kg " + n.toLocaleLowerCase("tr") + " (dilim ya da bütün)", "2 soğan (halka)", "2 domates (dilim)", "2 sivri biber", "4 diş sarımsak", "1 limon, 2 defne yaprağı", "1/2 su bardağı su ya da beyaz şarap", "3 yemek kaşığı zeytinyağı, tuz, karabiber"],
      a: ["Geniş tencerenin dibine soğan halkalarını yay.", "Balığı tuzlayıp soğanların üstüne yerleştir.", "Üstüne domates, biber, sarımsak, limon dilimleri ve defneyi diz.", "Zeytinyağı ve suyu (ya da şarabı) gezdir, kapağı kapat.", "Kısık ateşte 20–25 dakika buğula; balık çatalla kolayca ayrılınca hazırdır.", "Üzerine maydanoz serpip suyuyla birlikte servis et."],
      i: "Kapağı sık açma; buhar balığı pişirir.",
    }),
    firin: (n) => ({
      ad: "Fırında " + n.toLocaleLowerCase("tr"), s: "45 dk", k: "3–4", z: "Kolay",
      m: ["1 kg " + n.toLocaleLowerCase("tr"), "3 patates (ince dilim)", "1 soğan, 1 domates, 2 biber", "4 diş sarımsak", "4 yemek kaşığı zeytinyağı", "Tuz, karabiber, pul biber, kekik", "1 limon"],
      a: ["Fırını 200°C'ye ısıt.", "Patatesleri tepsiye yay, tuz ve yağla harmanla, 15 dakika ön pişir.", "Balığı tuz, baharat ve limonla ovala, patateslerin üstüne koy.", "Soğan, domates, biber ve sarımsağı etrafına diz, zeytinyağı gezdir.", "Balığın büyüklüğüne göre 20–25 dakika pişir.", "Fırından çıkınca 5 dakika dinlendirip servis et."],
      i: "Bütün balıkta kılçığa yakın et beyazlaşıp kolay ayrılıyorsa pişmiştir.",
    }),
    tuzda: (n) => ({
      ad: "Tuzda " + n.toLocaleLowerCase("tr"), s: "45 dk", k: "2–3", z: "Orta",
      m: ["1 bütün " + n.toLocaleLowerCase("tr") + " (1–1,5 kg, pulları alınmamış)", "1,5–2 kg kaya tuzu", "2 yumurta akı", "Defne, limon, rezene sapı"],
      a: ["Fırını 220°C'ye ısıt.", "Balığın içini temizle; pullarını bırak, nemi korur.", "Karnına defne, limon ve rezene koy.", "Tuzu yumurta akıyla nemli kum kıvamında karıştır.", "Tepsiye bir kat tuz yay, balığı koy ve tamamen tuzla kapla.", "Kilo başına yaklaşık 25 dakika pişir.", "Tuz kabuğunu masada kır, derisini soy, filetoları çıkar; zeytinyağı ve limonla servis et."],
      i: "Tuz kabuğu kırılınca balık tuzlu olmaz; deri tuzu tutar.",
    }),
    kagit: (n) => ({
      ad: "Kâğıtta " + n.toLocaleLowerCase("tr"), s: "35 dk", k: "2", z: "Kolay",
      m: ["2 porsiyon " + n.toLocaleLowerCase("tr") + " (fileto ya da küçük bütün)", "1 havuç, 1 kabak (jülyen)", "1 domates, 2 diş sarımsak", "Dereotu, limon", "2 yemek kaşığı tereyağı ya da zeytinyağı", "Yağlı kâğıt"],
      a: ["Fırını 200°C'ye ısıt.", "Her porsiyon için bir yağlı kâğıt kes, ortasına sebzeleri yay.", "Balığı koy, tuz, karabiber, dereotu ve limon dilimi ekle; yağı üstüne koy.", "Kâğıdı kenarlarından katlayarak paket yap.", "20 dakika pişir, paketi tabakta aç."],
      i: "Paket kendi buharında pişirir; balık kurumaz.",
    }),
    kiremit: (n) => ({
      ad: "Kiremitte " + n.toLocaleLowerCase("tr"), s: "40 dk", k: "2–3", z: "Kolay",
      m: ["700 g " + n.toLocaleLowerCase("tr") + " (dilim ya da fileto)", "1 soğan, 2 domates, 2 sivri biber", "100 g kaşar (isteğe bağlı)", "3 diş sarımsak", "Zeytinyağı, tuz, kekik, pul biber"],
      a: ["Fırını 200°C'ye ısıt, kiremit kabı fırına soğukken koy ki çatlamasın.", "Kabın dibine soğan ve biber yay.", "Balığı tuzlayıp üstüne diz, domates ve sarımsağı ekle.", "Zeytinyağı gezdir, baharatları serp.", "25 dakika pişir; isteyen son 5 dakikada kaşar serper."],
      i: "Kiremit ısıyı uzun tutar; fırından aldıktan sonra da pişmeye devam eder.",
    }),
    corba: (n) => ({
      ad: n + " çorbası", s: "50 dk", k: "4", z: "Orta",
      m: ["600 g " + n.toLocaleLowerCase("tr") + " (baş ve kılçıklar dahil)", "1 soğan, 1 havuç, 1 patates, 1 kereviz sapı", "2 yemek kaşığı un ya da 1/2 su bardağı pirinç", "1 yumurta sarısı, 1 limon", "Defne, karabiber, tuz, maydanoz"],
      a: ["Balığı baş ve kılçıklarıyla 6 su bardağı suda defne, yarım soğan ve tuzla 20 dakika haşla.", "Suyu süz; eti kılçıklarından ayıkla.", "Kalan soğan, havuç, patates ve kerevizi küp doğra, süzülmüş suda yumuşayana kadar pişir.", "Unu az suyla açıp çorbaya ekle ya da pirinci ekle, 10 dakika kaynat.", "Balık etini ekle.", "Yumurta sarısını limonla çırp, bir kepçe sıcak çorbayla ılıştırıp tencereye ekle; kaynatmadan servis et."],
      i: "Terbiyeyi ekledikten sonra kaynatırsan yumurta keser.",
    }),
    pilaki: (n) => ({
      ad: n + " pilakisi", s: "45 dk", k: "4", z: "Kolay",
      m: ["800 g " + n.toLocaleLowerCase("tr") + " (dilim)", "2 patates, 2 havuç, 1 kereviz kökü (küp)", "1 soğan, 6 diş sarımsak", "1 yemek kaşığı salça ya da 2 rendelenmiş domates", "1/2 su bardağı zeytinyağı", "Limon, maydanoz, tuz"],
      a: ["Zeytinyağında soğan ve sarımsağı kavur.", "Havuç, patates ve kerevizi ekle, birkaç dakika çevir.", "Salçayı ya da domatesi ekle, 1 su bardağı sıcak su koy, sebzeler yarı pişene kadar kaynat.", "Balık dilimlerini sebzelerin üstüne yerleştir, limon dilimleri koy.", "Kapağı kapalı, kısık ateşte 15–20 dakika pişir.", "Ilık ya da soğuk, maydanozla servis et."],
      i: "Zeytinyağlı olduğu için ertesi gün soğuk daha lezzetlidir.",
    }),
    sis: (n) => ({
      ad: n + " şiş", s: "30 dk + 1 saat marine", k: "3–4", z: "Kolay",
      m: ["800 g " + n.toLocaleLowerCase("tr") + " (iri küp)", "1 kırmızı soğan, 2 renkli biber", "Defne yaprağı", "Marine: 4 yemek kaşığı zeytinyağı, 1 limon suyu, 2 diş sarımsak, kekik, pul biber, tuz"],
      a: ["Marine malzemelerini karıştır, balık küplerini 1 saat buzdolabında beklet.", "Şişlere balık, soğan, biber ve defneyi sırayla diz.", "Kızgın ızgarada ya da mangalda çevirerek 8–10 dakika pişir.", "Kalan marine sosunu kaynatıp üstüne gezdir."],
      i: "Tahta şiş kullanıyorsan önceden 30 dakika suda beklet, yanmaz.",
    }),
    guvec: (n) => ({
      ad: "Güveçte " + n.toLocaleLowerCase("tr"), s: "50 dk", k: "4", z: "Kolay",
      m: ["800 g " + n.toLocaleLowerCase("tr") + " (dilim)", "1 patlıcan ya da 2 kabak", "2 domates, 2 biber, 1 soğan", "100 g mantar", "4 diş sarımsak", "Zeytinyağı, kekik, tuz, karabiber"],
      a: ["Fırını 190°C'ye ısıt.", "Sebzeleri doğra, zeytinyağı ve tuzla harmanla, güvece yay.", "Balığı baharatla ovup sebzelerin arasına yerleştir.", "Üstünü folyoyla kapat, 30 dakika pişir.", "Folyoyu aç, 10 dakika daha kızart."],
      i: "Sebzeler balıktan uzun pişer; iri doğra ki dağılmasın.",
    }),
    kofte: (n) => ({
      ad: n + " köftesi", s: "40 dk", k: "4", z: "Orta",
      m: ["700 g " + n.toLocaleLowerCase("tr") + " (kılçıksız fileto)", "1 soğan (rendelenmiş, suyu sıkılmış)", "1 dilim bayat ekmek içi ya da 4 yemek kaşığı galeta unu", "1 yumurta", "Maydanoz, dereotu, kimyon, karabiber, tuz", "Kızartmak için yağ"],
      a: ["Fileto balığı bıçakla çok ince kıy ya da robottan kısa kısa geçir.", "Soğan, ekmek içi, yumurta, yeşillik ve baharatla yoğur.", "Yarım saat buzdolabında dinlendir.", "Islak elle küçük köfteler yap.", "Az yağda iki yüzünü kızart ya da 200°C fırında 20 dakika pişir.", "Yoğurtlu sos ya da tarator ile servis et."],
      i: "Kılçıkları cımbızla ayıklamak köftenin en önemli işidir.",
    }),
    ekmek: (n) => ({
      ad: n + " ekmek", s: "20 dk", k: "2", z: "Kolay",
      m: ["2 " + n.toLocaleLowerCase("tr") + " fileto", "2 yarım ekmek", "1 kırmızı soğan, maydanoz, sumak", "Marul ya da roka", "Limon, tuz, pul biber"],
      a: ["Soğanı piyazlık doğra, sumak, maydanoz ve tuzla ov.", "Filetoları tuzla, sıcak tavada ya da ızgarada derisi tarafından başlayarak pişir.", "Ekmekleri tavada ısıt.", "Ekmeğe marul, balık ve soğan koy, limon sık, pul biber serp."],
      i: "Eminönü usulü: balığı derisi çıtırlaşana kadar ters çevirme.",
    }),
    marine: (n) => ({
      ad: "Marine " + n.toLocaleLowerCase("tr"), s: "20 dk + 1 gün bekleme", k: "4", z: "Orta",
      m: ["500 g çok taze " + n.toLocaleLowerCase("tr") + " (fileto)", "Kaba tuz", "1 su bardağı elma ya da üzüm sirkesi", "1 limon suyu", "Zeytinyağı, sarımsak, dereotu, karabiber"],
      a: ["Balığın başını ve kılçığını ayıkla, kelebek aç ya da fileto çıkar.", "Kaba tuzla katlar halinde 2–3 saat beklet, yıka.", "Sirke ve limon suyunda filetolar beyazlayana kadar (birkaç saat) beklet.", "Süzüp kavanoza diz, sarımsak ve dereotu ekleyip zeytinyağıyla kapat.", "Buzdolabında 1 gün dinlendir, 3–4 gün içinde tüket."],
      i: "Çiğ balıkta parazit riski için balığı önce en az 24 saat −20°C'de dondur.",
    }),
    tutsu: (n) => ({
      ad: "Tütsülenmiş " + n.toLocaleLowerCase("tr"), s: "1 saat + 6 saat salamura", k: "4", z: "Zor",
      m: ["4 " + n.toLocaleLowerCase("tr") + " (temizlenmiş)", "Salamura: 1 litre su, 60 g tuz, 1 yemek kaşığı şeker, defne", "Kayın, meşe ya da meyve ağacı talaşı", "Kapaklı derin tencere ve tel ızgara (ya da tütsüleme kabı)"],
      a: ["Balığı salamurada 4–6 saat buzdolabında beklet, yıka ve kurula.", "Rüzgarlı serin bir yerde yüzeyi kuruyana kadar 1 saat beklet.", "Tencerenin dibine alüminyum folyo, üstüne bir avuç talaş koy, üzerine tel ızgarayı yerleştir.", "Balıkları ızgaraya diz, kapağı kapat, orta ateşte 20–30 dakika tütsüle.", "Ilık ya da soğuk servis et; buzdolabında 4–5 gün dayanır."],
      i: "Bunu açık havada ya da güçlü aspiratör altında yap; ev duman alarmını tetikleyebilir.",
    }),
    tarator: (n) => ({
      ad: "Taratorlu " + n.toLocaleLowerCase("tr"), s: "30 dk", k: "3–4", z: "Kolay",
      m: ["700 g " + n.toLocaleLowerCase("tr") + " (tava için)", "Tarator: 1 su bardağı ceviz, 2 dilim bayat ekmek içi, 3 diş sarımsak, 3 yemek kaşığı zeytinyağı, 1 yemek kaşığı sirke ya da limon, tuz"],
      a: ["Ekmek içini ıslatıp sık.", "Ceviz, ekmek, sarımsak, yağ, sirke ve tuzu robotta krem kıvamına gelene kadar çek; gerekirse soğuk su ekle.", "Balığı una bulayıp kızart.", "Sıcak balığı taratorla servis et."],
      i: "Tarator ertesi gün daha oturur; önceden hazırlayabilirsin.",
    }),
    // Yumuşakçalar ve kabuklular
    haslama_ahtapot: () => ({
      ad: "Ahtapot ızgara", s: "1,5 saat", k: "4", z: "Orta",
      m: ["1 ahtapot (1–1,5 kg, önceden dondurulup çözülmüş)", "Defne, karabiber tanesi", "Zeytinyağı, limon, kekik, tuz"],
      a: ["Ahtapotu su eklemeden kapaklı tencerede kısık ateşte kendi suyunda 45–60 dakika pişir; çatal kolay batınca hazırdır.", "Kollarını ayır, soğumaya bırak.", "Zeytinyağı, limon ve kekikle 15 dakika marine et.", "Çok kızgın ızgarada her yüzünü 2–3 dakika kızart.", "Limon ve zeytinyağıyla servis et."],
      i: "Dondurup çözmek lifleri yumuşatır; dövmeye gerek kalmaz.",
    }),
    guvec_ahtapot: () => ({
      ad: "Ahtapot güveç", s: "1,5 saat", k: "4", z: "Orta",
      m: ["1 ahtapot (haşlanmış, doğranmış)", "1 soğan, 3 diş sarımsak", "2 domates (rendelenmiş), 1 yemek kaşığı salça", "1/2 su bardağı kırmızı şarap ya da haşlama suyu", "100 g kaşar", "Zeytinyağı, kekik, pul biber"],
      a: ["Soğan ve sarımsağı zeytinyağında kavur.", "Salça ve domatesi ekle, 5 dakika pişir.", "Ahtapotu ve şarabı ekle, sos koyulaşana kadar 10 dakika pişir.", "Güveç kaplarına paylaştır, kaşar serp.", "220°C fırında kaşar kızarana kadar 10 dakika pişir."],
    }),
    pilav_ahtapot: () => ({
      ad: "Ahtapotlu pilav", s: "1 saat", k: "4", z: "Orta",
      m: ["300 g haşlanmış ahtapot (küçük doğranmış)", "1,5 su bardağı baldo pirinç", "2,5 su bardağı ahtapot haşlama suyu", "1 soğan, 2 diş sarımsak, 1 domates", "Zeytinyağı, dereotu, karabiber"],
      a: ["Pirinci ılık tuzlu suda 20 dakika beklet, süz.", "Soğan ve sarımsağı kavur, domatesi ekle.", "Ahtapotu ve pirinci ekleyip 2 dakika çevir.", "Sıcak haşlama suyunu ekle, kısık ateşte suyunu çekene kadar pişir.", "Dereotunu serp, 10 dakika demlendir."],
    }),
    salata_kalamar: () => ({
      ad: "Kalamar salatası", s: "20 dk", k: "3", z: "Kolay",
      m: ["500 g kalamar (halka ve dokunaçlar)", "Kırmızı soğan, maydanoz, roka", "Zeytinyağı, limon, sarımsak, pul biber"],
      a: ["Kalamarı kaynar tuzlu suda en fazla 1–2 dakika haşla, soğuk suya al.", "Soğan, maydanoz ve rokayla karıştır.", "Zeytinyağı, limon ve sarımsakla soslayıp servis et."],
      i: "Kalamar ya çok kısa ya çok uzun (40 dk+) pişer; arası lastik gibi olur.",
    }),
    izgara_kalamar: () => ({
      ad: "Kalamar ızgara", s: "20 dk", k: "2", z: "Kolay",
      m: ["4 bütün kalamar", "Zeytinyağı, sarımsak, limon, kekik, tuz"],
      a: ["Kalamarı temizle, gövdesine çapraz çizikler at.", "Zeytinyağı, sarımsak ve limonla 15 dakika marine et.", "Çok kızgın ızgarada her yüzünü 1–2 dakika pişir.", "Halka doğrayıp limonla servis et."],
    }),
    dolma_kalamar: () => ({
      ad: "Kalamar dolması", s: "1 saat", k: "4", z: "Orta",
      m: ["8 orta boy kalamar gövdesi (dokunaçları ayrı)", "1 su bardağı pirinç", "1 soğan, dereotu, nane, kuş üzümü, dolmalık fıstık", "Zeytinyağı, tuz, karabiber, yenibahar", "Kürdan"],
      a: ["Dokunaçları doğra, soğanla zeytinyağında kavur.", "Pirinç, fıstık, üzüm ve baharatları ekle, 1 su bardağı su koyup yarı pişir.", "Dereotu ve naneyi ekleyip soğut.", "Gövdeleri 3/4'üne kadar doldur, ağzını kürdanla tuttur.", "Tencereye diz, yarısına kadar sıcak su ve zeytinyağı ekle, kısık ateşte 30 dakika pişir."],
      i: "Pirinç şişer; gövdeyi tam doldurursan patlar.",
    }),
    haslama_yengec: (n) => ({
      ad: n + " haşlama", s: "25 dk", k: "2–3", z: "Kolay",
      m: ["1 kg canlı " + n.toLocaleLowerCase("tr"), "Defne, karabiber tanesi, 1 limon, bol tuz", "Sos: tereyağı, sarımsak, limon"],
      a: ["Büyük tencerede tuzlu suyu defne ve limonla kaynat.", "Canlıları kaynar suya at; su yeniden kaynadıktan sonra küçükler 6–8, iriler 10–12 dakika pişsin.", "Süz, buzlu suya almadan sıcak servis et.", "Eritilmiş sarımsaklı tereyağı ve limonla ye."],
      i: "Kabuk kırmızıya dönünce pişmiştir; fazla haşlama eti kurutur.",
    }),
    sote_yengec: (n) => ({
      ad: "Soslu " + n.toLocaleLowerCase("tr"), s: "40 dk", k: "3", z: "Orta",
      m: ["1 kg " + n.toLocaleLowerCase("tr") + " (haşlanmış, ikiye bölünmüş)", "4 diş sarımsak, 1 kırmızı biber, 2 domates", "1 çay bardağı beyaz şarap ya da limonlu su", "Tereyağı, zeytinyağı, maydanoz, pul biber"],
      a: ["Sarımsak ve biberi yağda kavur.", "Rendelenmiş domatesi ekle, 5 dakika pişir.", "Yengeçleri ve şarabı ekle, kapağı kapalı 10 dakika pişir.", "Tereyağı ve maydanozu ekleyip sosa bula, ekmekle servis et."],
    }),
    corba_yengec: (n) => ({
      ad: n + " çorbası", s: "1 saat", k: "4", z: "Orta",
      m: ["1 kg " + n.toLocaleLowerCase("tr") + " (haşlanmış)", "1 soğan, 1 havuç, 1 sap kereviz", "2 yemek kaşığı tereyağı, 2 yemek kaşığı un", "1 su bardağı süt ya da krema", "Tuz, karabiber, pul biber"],
      a: ["Etleri kabuklardan ayıkla; kabukları 5 su bardağı suda 20 dakika kaynatıp süz.", "Tereyağında sebzeleri kavur, unu ekleyip 1 dakika çevir.", "Kabuk suyunu ekle, sebzeler yumuşayana kadar pişir, blenderdan geçir.", "Süt ya da kremayı ve ayıklanmış eti ekle, kaynatmadan ısıt."],
    }),
    salata_kerevit: () => ({
      ad: "Kerevit salatası", s: "30 dk", k: "3", z: "Kolay",
      m: ["1 kg kerevit (haşlanmış, ayıklanmış)", "Marul, roka, kırmızı soğan, salatalık", "Zeytinyağı, limon, hardal, dereotu"],
      a: ["Kerevit kuyruklarını ayıkla, arkasındaki siyah bağırsağı çıkar.", "Yeşillikleri doğra.", "Zeytinyağı, limon ve bir çay kaşığı hardalla sos yap.", "Hepsini karıştırıp dereotuyla servis et."],
    }),
    tuzlama: (n) => ({
      ad: n + " tuzlaması", s: "30 dk + 1 hafta", k: "Çok", z: "Orta",
      m: ["2 kg taze " + n.toLocaleLowerCase("tr"), "1 kg kaya tuzu", "Kapaklı kap ya da kavanoz"],
      a: ["Balıkları yıka, başlarını ve içlerini temizle.", "Kabın dibine tuz serp, üstüne bir kat balık, sonra yine tuz koy; katlar halinde doldur.", "Üstüne ağırlık koyup serin yerde 7–10 gün beklet.", "Tüketmeden önce birkaç saat suda tuzunu al; soğan ve zeytinyağıyla ye."],
      i: "Van yöresinde inci kefali böyle saklanır. Kurutmalık için tuzdan sonra gölgede iple asılır.",
    }),
    marine_aslan: () => ({
      ad: "Limonda aslan balığı", s: "20 dk + 30 dk bekleme", k: "2", z: "Orta",
      m: ["4 aslan balığı filetosu", "3 limon suyu", "1 kırmızı soğan, 1 domates, kişniş ya da maydanoz", "Zeytinyağı, tuz, pul biber"],
      a: ["Balığı kalın eldivenle tut, zehirli dikenlerini makasla kes, fileto çıkar.", "Filetoyu küçük küp doğra, limon suyunda 30 dakika (beyazlayana kadar) beklet.", "Süz, doğranmış soğan, domates ve yeşillikle karıştır.", "Zeytinyağı ve tuzla soslayıp hemen ye."],
      i: "Zehir yalnızca dikenlerdedir; eti güvenle yenir. Dondurulmamış çiğ balık yerine önce 24 saat dondur.",
    }),
  };

  // Türe uyan yöntemler (imza tarifi ayrıca eklenir)
  const TUR = {
    lufer: ["izgara", "bugulama", "firin", "tava", "ekmek", "kagit"],
    levrek: ["izgara", "bugulama", "firin", "kagit", "corba", "kiremit"],
    cipura: ["tuzda", "bugulama", "firin", "kagit", "kiremit"],
    istavrit: ["izgara", "bugulama", "kofte", "ekmek", "marine"],
    palamut: ["izgara", "sis", "tava", "ekmek", "bugulama", "marine"],
    kefal: ["izgara", "firin", "tava", "corba", "kiremit"],
    barbun: ["izgara", "kagit", "bugulama", "firin"],
    mezgit: ["izgara", "bugulama", "kofte", "corba", "tarator"],
    kalkan: ["izgara", "firin", "bugulama", "corba"],
    hamsi: ["kofte", "firin", "bugulama", "marine", "izgara"],
    kolyoz: ["izgara", "tava", "firin", "ekmek"],
    sargoz: ["tava", "bugulama", "firin", "kagit", "corba"],
    karagoz: ["izgara", "bugulama", "firin", "kagit"],
    mercan: ["izgara", "tuzda", "firin", "kagit", "corba"],
    akya: ["izgara", "firin", "bugulama", "kiremit"],
    eskina: ["izgara", "firin", "corba", "kiremit"],
    kirlangic: ["corba", "firin", "pilaki", "guvec"],
    ahtapot: ["haslama_ahtapot", "guvec_ahtapot", "pilav_ahtapot"],
    kalamar: ["izgara_kalamar", "dolma_kalamar", "salata_kalamar"],
    sinarit: ["izgara", "tuzda", "firin", "bugulama", "corba"],
    zargana: ["izgara", "firin", "bugulama"],
    sardalya: ["izgara", "firin", "marine", "bugulama"],
    iskorpit: ["bugulama", "firin", "guvec"],
    aslan: ["tava", "marine_aslan", "izgara", "kagit"],
    sazan: ["kiremit", "tava", "pilaki", "kofte", "firin"],
    turna: ["firin", "tava", "kofte", "bugulama"],
    sudak: ["tava", "firin", "bugulama", "kagit", "corba"],
    yayin: ["sis", "tava", "bugulama", "tutsu", "guvec"],
    derealabalik: ["izgara", "kagit", "firin", "bugulama", "tutsu"],
    gokalabalik: ["izgara", "kagit", "firin", "bugulama", "tutsu"],
    tatlisukefali: ["tava", "firin", "kofte", "pilaki"],
    kadife: ["tava", "firin", "bugulama", "kiremit"],
    tatlisulevregi: ["tava", "firin", "kagit", "corba"],
    incikefali: ["tava", "tuzlama", "firin"],
    uskumru: ["izgara", "firin", "ekmek", "tutsu", "marine"],
    orkinos: ["izgara", "sis", "firin", "marine"],
    kilic: ["izgara", "firin", "bugulama", "kiremit"],
    lahos: ["izgara", "bugulama", "firin", "corba", "kiremit"],
    dil: ["izgara", "firin", "kagit", "bugulama"],
    fangri: ["izgara", "tuzda", "firin", "corba"],
    isparoz: ["izgara", "firin", "corba"],
    melanurya: ["tava", "firin", "bugulama"],
    izmarit: ["izgara", "marine", "firin"],
    sarpa: ["izgara", "firin", "bugulama"],
    berlam: ["firin", "bugulama", "kofte", "corba", "tarator"],
    mavi_yengec: ["haslama_yengec", "sote_yengec", "corba_yengec"],
    lambuka: ["izgara", "sis", "firin", "bugulama"],
    minekop: ["izgara", "firin", "bugulama", "corba"],
    sariagiz: ["izgara", "firin", "bugulama", "corba"],
    kupes: ["izgara", "firin", "bugulama"],
    karabalik: ["sis", "firin", "tava", "guvec"],
    siraz: ["tava", "firin", "kofte"],
    kerevit: ["haslama_yengec", "salata_kerevit", "sote_yengec"],
    sabut: ["izgara", "firin", "bugulama", "kiremit"],
    havuz: ["tava", "firin", "kofte"],
  };

  // Türe özel ek notlar (adım sonuna eklenir)
  const NOT = {
    iskorpit: "İskorpitin sırt ve yüzgeç dikenleri zehirlidir; temizlerken kalın eldiven kullan.",
    aslan: "Aslan balığının dikenleri zehirlidir; temizlerken kalın eldiven kullan, dikenleri makasla kes.",
    yayin: "Yayın derisi kaygandır; derisini yüzerek pişirirsen çamur tadı azalır.",
    sazan: "Sazanın çamur kokusunu azaltmak için dilimleri 30 dakika sirkeli ya da sütlü suda beklet.",
    karabalik: "Karabalığın derisini yüz; çamur tadı deride yoğunlaşır.",
    havuz: "Havuz balığı kılçıklıdır; dilimlere sık çizik atarsan ince kılçıklar kızartmada erir.",
    siraz: "Sirazın yumurtası zehirlidir, asla yeme; temizlerken tamamen çıkar.",
    mavi_yengec: "Mavi yengeç istilacıdır; avlanması teşvik edilir.",
  };

  function forSp(sp) {
    const n = KISA[sp.id] || sp.ad;
    const out = [];
    if (sp.tarif && sp.tarif.ad) out.push({ ad: sp.tarif.ad, a: sp.tarif.m || [], imza: true });
    for (const k of TUR[sp.id] || []) {
      const f = Y[k];
      if (!f) continue;
      const r = f(n);
      if (out.some((x) => x.ad.toLocaleLowerCase("tr") === r.ad.toLocaleLowerCase("tr"))) continue;
      out.push(r);
    }
    const not = NOT[sp.id];
    if (not) out.forEach((r) => { r.uyari = not; });
    return out;
  }

  window.BR_TARIF = { forSp, YONTEM: Y, TUR, KISA };
})();
