// Kaynaklı avlaklar. Bir yerin buraya girmesi için iki ayrı kaynak gerekir:
//   kaynak: orada olta ile balık tutulduğunu yazan haber, yayın veya resmî belge (forum, ilan ve yorum sayılmaz)
//           ya da kamu kurumunun amatör avcılığa ayırdığı alan listesi (resmi: true)
//   konum:  yerin kendisi (OpenStreetMap; haritada bulunması tek başına avlak kanıtı değildir)
// Kaynakta yazmayan hiçbir alan doldurulmaz. tur yalnızca kaynakta adı geçen türleri taşır.
// hassas: "yakin" 250 m içinde; "bolge" km yarıçaplı alan. Sahada görülmediği için "nokta" kullanılmaz.
// yasal.donem: koşulun geçerli olduğu [ay-gün, ay-gün] aralıkları. Aralık dışında bilinen bir yasak yoktur.
(function () {
  "use strict";
  const KONTROL = "25 Aralık 2026";
  const OSM = { ad: "OpenStreetMap, 16 Aralık 2026 verisi", url: "https://www.openstreetmap.org/copyright" };
  const TEBLIG = { ad: "Amatör Tebliğ 2024/21, madde 16 ve 17", url: "https://www.lexpera.com.tr/resmi-gazete/metin/6-2-numarali-amator-amacli-su-urunleri-avciliginin-duzenlenmesi-hakkinda-teblig-no-2024-21-32629" };
  const KUMSAL = { ad: "Yeni Kemer, 2026: gece girişi yasak kumsallar", url: "https://www.yenikemer.com/gundem/21-plajda-gece-giris-yasagi-basladi-1907" };
  const YOK = { d: `Kayıtlı yasak yok (${KONTROL} kontrolü)`, kaynak: TEBLIG };
  const YUZME = "1 Nisan–15 Kasım arasında şamandırayla çevrili yüzme alanında av yasak";
  const PLAJ = { d: `Koşullu: ${YUZME}`, kaynak: TEBLIG, donem: [["04-01", "11-15"]] };
  // Deniz kaplumbağası kumsalları: Demre (Kale), Kumluca, Belek
  const YUVA = { d: `Koşullu: ${YUZME}; 1 Mayıs–30 Eylül arasında 20.00–08.00 kumsala giriş yasak`, kaynak: TEBLIG, donem: [["04-01", "11-15"]] };
  const GECE = { d: "1 Mayıs–30 Eylül arasında kaplumbağa yuvaları için 20.00–08.00 kumsala giriş yasak", kaynak: KUMSAL };
  const k = (ad, url) => ({ ad, url });
  const b = (d, kaynak) => ({ d, kaynak });

  const FINIKE = k("DHA, Milliyet, 17 Nisan 2023", "https://www.milliyet.com.tr/yerel-haberler/antalya/finike/oltayla-27-kiloluk-lica-baligi-avladi-6933534");
  const CAYAGZI = k("DHA, Milliyet, 17 Kasım 2020", "https://www.milliyet.com.tr/yerel-haberler/antalya/demre/kiyilar-amator-balikcilara-kaldi-6356649");
  const TASDIBI = k("DHA, Hürriyet, 28 Aralık 2021", "https://www.hurriyet.com.tr/yerel-haberler/antalya/demre/amator-balikcilar-sahile-hucum-etti-41969945");
  const TASDIBI_YER = k("Kemer Royal, Taşdibi Plajı", "https://kemerroyal.com/tasdibi-plaji/");
  const SULUADA = k("AA, Haberler.com, 19 Eylül 2026", "https://www.haberler.com/guncel/antalya-kumluca-da-297-amator-balikci-99-tekneyle-20252307-haberi/");
  const ADRASAN = k("DHA, Antalya Körfez, 3 Ekim 2025", "https://www.antalyakorfez.com/kumlucada-amator-balikcilar-iyilige-olta-attilar");
  const BARINAK = k("Antalya Haberal, 25 Şubat 2026", "https://www.antalyahaberal.com/balik-tutmak-icin-gittigi-dalga-kiranda-duserek-mahsur-kaldi-99931h.htm");
  const KONYAALTI = k("Antalya Körfez, 13 Kasım 2024", "https://www.antalyakorfez.com/antalyada-amator-balikcilar-rotayi-oraya-cevirdi-atilan-oltalar-bos-cikmiyor");
  const BOGACAYI = k("Antalya Körfez, 9 Nisan 2026", "https://www.antalyakorfez.com/bogacayinda-gizli-tehlike-balik-tutan-hastaneye-kosuyor");
  const LARA = k("Akdeniz Gerçek, 20 Ocak 2026", "https://www.akdenizgercek.com.tr/muratpasa/antalyada-surf-casting-turnuvasi-heyecani/371190");
  const KUMKOY = k("İHA, Milliyet, 27 Kasım 2025", "https://www.milliyet.com.tr/gundem/antalya-sahilinde-sok-manzara-oltaya-kopek-baligi-takildi-avinin-pesinden-gelmis-7491372");
  const KUMKOY2 = k("Antalya Hakkında, 13 Ekim 2026", "https://www.antalyahakkinda.com/antalyada-amator-balikcidan-5i-bir-yerde");
  const BOGAZKENT = k("AA, Haberler.com, 1 Mart 2020", "https://www.haberler.com/antalya-da-4-bati-akdeniz-surf-casting-turnuvasi-12969542-haberi/");
  const BOGAZKENT2 = k("İHA, Tourism Journal, 27 Şubat 2024", "https://www.tourismjournal.com.tr/turizm/balik-avi-tutkunlari-en-cok-baligi-tutmak-icin-yaristi-1028248");
  const SORGUN = k("Antalya Haberal, 17 Kasım 2026", "https://www.antalyahaberal.com/sorgun-bogaz-sahilinde-oltaya-balon-baligi-takildi-114172h.htm");
  const ALARA = k("DHA, Milliyet, 7 Nisan 2022", "https://www.milliyet.com.tr/gundem/kopek-baligini-lutfen-bir-daha-gelme-diyerek-denize-biraktilar-6733400");
  const KLEOPATRA = k("İHA, Habertürk, 9 Aralık 2026", "https://yerel-haberler.haberturk.com/antalya-haberleri/alanyada-kis-sezonu-basladi-kleopatra-plaji-amator-balikcilara-kaldi-119546802");
  const KALE = k("AA, 13 Kasım 2023", "https://www.aa.com.tr/tr/yasam/alanyada-amator-balikci-olta-ile-1-metre-60-santimetre-uzunlugunda-akya-tuttu/3052373");

  // Marmara, Karadeniz, Akdeniz'in doğusu ve iç sular (25 Aralık 2026 taraması)
  const GALATA = k("İHA, Haberler.com, 31 Aralık 2025", "https://www.haberler.com/yerel/yilin-son-gununde-galata-koprusu-nde-balikcilar-nese-sacti-19412182-haberi/");
  const SARIYER = k("İHA, Timeturk, 20 Ağustos 2026", "https://www.timeturk.com/sariyerde-palamut-akini-olta-atan-eli-bos-donmuyor");
  const KIRECBURNU = k("DHA, 17 Ekim 2021", "https://www.dha.com.tr/gundem/istanbul-bogazinda-kiyiya-yakin-avlanilan-tekneler-olta-balikcilarini-isyan-ettirdi-1854578");
  const EMIRGAN = k("AA, A Haber, 8 Nisan 2024", "https://www.ahaber.com.tr/yasam/2024/04/08/olta-balikcilarinin-yuzu-bayram-tatilinde-guldu");
  const BEBEK = k("AA, NTV, 1 Ocak 2018", "https://www.ntv.com.tr/turkiye/bogazda-istavrit-bollugu-t9o-FeTTOUmQ6PGFGERuRA");
  const RUMELI = k("Gazete Vatan, 20 Eylül 2026", "https://www.gazetevatan.com/galeri/tekirdagda-iskelede-yasaniyor-oltasini-kapan-geldi-2409425");
  const CUNDA = k("Politika (Balıkesir), 24 Aralık 2020", "https://www.politikam.com/ayvalikta-olta-balikcilarina-mesafe-ayari");
  const DAVULTEPE = k("ANKA, Haberler.com, 11 Ekim 2023", "https://www.haberler.com/mersin-de-oltalar-6-altin-kanca-surfcasting-de-bir-16417812-haberi/");
  const GOKTEPE = k("İHA, Haber Kenti, 21 Aralık 2026", "https://www.haberkenti.com/erdemlide-2-master-cupta-52-balikla-bozkurt-ve-akkoyun-sampiyon");
  const DORTYOL = k("Yeni Birlik, 22 Nisan 2026", "https://www.gazetebirlik.com/spor/akdenizde-dev-rekabet-12-farkli-noktadan-gelen-oltalar-sampiyonluk-icin-atildi/977190");
  const CIDE = k("İHA, Ensonhaber, 16 Ağustos 2026", "https://www.ensonhaber.com/karadenizde-balik-bereketi-oltasini-alan-sahile-kostu-h1558022");
  const ALAPLI = k("AA, İstiklal, 16 Mayıs 2026", "https://www.istiklal.com.tr/genel/zonguldakta-olta-balikcilari-bol-miktarda-istavrit-avladi-1093889h");
  const DERBENT = k("İHA, İstiklal, 21 Aralık 2025", "https://www.istiklal.com.tr/genel/derbent-baraji-alabalik-yarisi-1078164h");
  const YAMULA = k("AA, Bengütürk, 8 Eylül 2024", "https://www.benguturk.com/kayseride-olta-balikcilari-en-buyuk-ve-en-cok-baligi-yakalamak-icin-yaristi");
  const CERKESLI = k("AA, Haberler.com, 15 Ekim 2023", "https://www.haberler.com/osmaneli-de-sazan-baligi-tutma-yarismasi-duzenlend-16431997-haberi/");
  const SAPANCA = k("İHA, NTV, 23 Ağustos 2025", "https://www.ntv.com.tr/turkiye/13-kilo-sazan-yakaladi-opup-suya-geri-saldi,LTcaSkPJEkatWYMXU8S2-w");
  const TEPETARLA = k("İHA, Yeni Şafak, 6 Ağustos 2026", "https://www.yenisafak.com/gundem/oltaya-78-kiloluk-dev-balik-takildi-yanina-yatinca-boy-farkina-sok-oldu-4846076");
  const KOMURHAN = k("İHA, Haber7, 21 Temmuz 2025", "https://www.haber7.com/ulkede-bugun/haber/3548910-oltasina-takilan-baligi-gorunce-sevincten-havalara-uctu");
  const AMASRA = k("Bartın Halk Gazetesi, 7 Haziran 2026", "https://www.bartinhalkgazetesi.com.tr/mendirekte-oltalar-atildi/53934");
  const TRABZON = k("İHA, Hürriyet, 19 Temmuz 2015", "https://www.hurriyet.com.tr/oltasini-alan-sahile-kostu-37144523");
  const ORDU = k("İHA, Haberler.com, 13 Kasım 2024", "https://www.haberler.com/yerel/amator-balikcilar-gunesli-havada-rihtimda-balik-tutmanin-keyfini-cikariyor-18042401-haberi/");
  const COBANLI = k("Milliyet, 24 Ekim 2016", "https://www.milliyet.com.tr/yerel-haberler/samsun/oltacilarin-yeni-gozdesi-cobanli-halk-iskelesi-11610969");
  const SINOP = k("İHA, Son Dakika, 25 Ekim 2023", "https://www.sondakika.com/haber/haber-sinop-ta-olta-balikcilari-bos-vakitlerini-degerlendiriyor-16463749/");
  const BANDIRMA = k("İHA, Nefes, 12 Ekim 2026", "https://www.nefes.com.tr/oltasi-kapan-sahile-kostu-kovalarini-tika-basa-balikla-doldurdu-157267");
  const ILICA = k("BYZHA, Deniz Ticaret Gazetesi, 17 Ekim 2023", "https://www.denizticaretgazetesi.org/haber/4-surfcasting-balik-turnuvasinda-oduller-sahiplerini-buldu-19298");
  const ZEYTINBELI = k("AA, Haberler.com, 5 Aralık 2021", "https://www.haberler.com/kultur-sanat/adana-da-surf-casting-balik-tutma-yarismasi-14577958-haberi/");
  const YUZBASILAR = k("Ray Haber, 1 Kasım 2021", "https://rayhaber.com/2021/11/uluslararasi-balik-yakalama-yarismasinda-1-240-balik-oltayla-yakalandi/");
  const MARMARIS = k("DHA, Hürriyet, 11 Kasım 2020", "https://www.hurriyet.com.tr/seyahat/marmaris-plajlarindan-turistler-cekildi-yerini-olta-balikcilari-aldi-41659684");
  const YUZBASILAR2 = k("Gölcük Postası, 30 Haziran 2025", "https://golcukpostasi.com/haber/gundem/olta-balikcilari-golcukte-yaristi/128703.html");
  const SULOGLU2 = k("AA, TRT Haber, 7 Temmuz 2021", "https://www.trthaber.com/haber/guncel/edirnede-suloglu-barajinda-kayiktan-dusen-amator-balikci-hayatini-kaybetti-594010.html");
  const SULOGLU = k("Edirne TV, 14 Mayıs 2024", "https://www.edirnetv.com/edirne/sudak-baligi-yakalama-yarismasi-duzenledi/");
  // Kapalı iç sular (Ek-4, Ek-5) ve bölge yasakları elimizdeki metinde resim olarak duruyor, okunamadı.
  const ICSU = { d: "Kontrol edilemedi. Kapalı iç sular listesi ve bölgeye göre zaman yasağı için il müdürlüğüne sor", kaynak: { ad: "Amatör Tebliğ 2024/21, madde 11 ve 12", url: TEBLIG.url } };

  const kiyi = (d) => b(d, OSM), kiyidan = (q) => b("Evet", q), tekneden = (q) => b("Evet", q);
  window.BR_KAYNAKLI = [
    {
      id: "cayagzi", reg: "ant_demre", yer: "Demre, Antalya", ad: "Çayağzı plajı ve mendireği", lat: 36.2243, lon: 29.9422, tip: "mendirek", hassas: "yakin",
      kaynak: CAYAGZI, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Liman ağzı ve plaj"), kiyidan: kiyidan(CAYAGZI), rapor: b("Kasım 2020: Amatör balıkçılar plajı ve mendireği doldurdu.", CAYAGZI) },
    },
    {
      id: "tasdibi", reg: "ant_demre", yer: "Demre, Antalya", ad: "Taşdibi plajı", lat: 36.2212, lon: 29.987, tip: "kumsal", hassas: "yakin",
      kaynak: TASDIBI, konum: TASDIBI_YER, tur: [], yasal: YUVA,
      bilgi: {
        kiyi: b("Kum ve çakıl", TASDIBI_YER), derinlik: b("Kıyıdan 10–12 adım sonra derinleşiyor", TASDIBI_YER), kiyidan: kiyidan(TASDIBI), vakit: GECE,
        rapor: b("Aralık 2021: Yaklaşık 200 oltacı burada ve komşu Kömürlük plajında mendik tuttu.", TASDIBI),
      },
    },
    {
      id: "finike", reg: "ant_finike", yer: "Finike, Antalya", ad: "Finike limanı mendireği", lat: 36.293, lon: 30.1521, tip: "mendirek", hassas: "yakin",
      kaynak: FINIKE, tur: ["akya"], turKaynak: FINIKE, yasal: YOK,
      bilgi: { kiyi: kiyi("Mendirek"), kiyidan: kiyidan(FINIKE), rapor: b("Nisan 2023: Kıyıdan atılan oltayla 27 kiloluk akya.", FINIKE) },
    },
    {
      id: "suluada", reg: "ant_finike", yer: "Kumluca, Antalya", ad: "Suluada çevresi", lat: 36.2362, lon: 30.4744, tip: "tekne", yon: "tekne", hassas: "bolge", km: 1.5,
      kaynak: SULUADA, tur: [], yasal: { d: "Koşullu: Adaya çıkarak avlanmak yasak. Tekneden olta için kayıtlı yasak yok", kaynak: TEBLIG },
      bilgi: { kiyi: kiyi("Ada"), tekneden: tekneden(SULUADA), rapor: b("Eylül 2026: 99 teknenin katıldığı olta yarışmasının av alanlarından biri.", SULUADA) },
    },
    {
      id: "adrasan", reg: "ant_finike", yer: "Kumluca, Antalya", ad: "Adrasan Koyu", lat: 36.302, lon: 30.476, tip: "tekne", yon: "tekne", hassas: "bolge", km: 1,
      kaynak: ADRASAN, tur: ["akya"], turKaynak: ADRASAN, yasal: YOK,
      bilgi: { kiyi: kiyi("Koy, iç kıyısı kumsal"), tekneden: tekneden(ADRASAN), rapor: b("Ekim 2025: Tekneden oltayla 60 kiloluk akya.", ADRASAN) },
    },
    {
      id: "barinak", reg: "ant", yer: "Konyaaltı, Antalya", ad: "Antalya Balıkçı Barınağı mendireği", lat: 36.8002, lon: 30.581, tip: "mendirek", hassas: "bolge", km: 0.4,
      kaynak: BARINAK, tur: [], yasal: YOK,
      bilgi: {
        kiyi: kiyi("Mendirek"), kiyidan: kiyidan(BARINAK),
        tehlike: b("Şubat 2026'da bir balıkçı kaygan beton bloklardan düşüp kayaların arasına sıkıştı. Giriş izni bilinmiyor.", BARINAK),
      },
    },
    {
      id: "konyaalti", reg: "ant", yer: "Konyaaltı, Antalya", ad: "Konyaaltı Sahili", lat: 36.8626, lon: 30.6464, tip: "kumsal", hassas: "bolge", km: 3.8,
      kaynak: KONYAALTI, tur: ["levrek", "cipura", "mirmir", "istavrit"], turKaynak: KONYAALTI, yasal: PLAJ,
      bilgi: {
        kiyi: kiyi("Plaj"), kiyidan: kiyidan(KONYAALTI), rapor: b("Kasım 2024: Özellikle akşamları amatör balıkçılar sahilde.", KONYAALTI),
        tehlike: b("Boğaçayı'nda tuttuğu balığı yiyenler mide bulantısı ve kusmayla sağlık kuruluşuna başvurdu; nedeni henüz bilinmiyor. Çayda ve ağzında tuttuğunu yeme.", BOGACAYI),
      },
    },
    {
      id: "larasahil", reg: "ant_lara", yer: "Muratpaşa, Antalya", ad: "Lara sahili, Sera Otel yanı", lat: 36.8472, lon: 30.8095, tip: "kumsal", hassas: "yakin",
      kaynak: LARA, tur: [], yasal: PLAJ,
      bilgi: {
        kiyi: kiyi("Plaj"), kiyidan: kiyidan(LARA), yontem: b("Surf casting", LARA), tesis: b("İşletmeli plaj (Haylaz Beach); giriş koşulu bilinmiyor", LARA),
        rapor: b("Ocak 2026: İki günlük surf casting turnuvası burada yapıldı.", LARA),
      },
    },
    {
      id: "kumkoy", reg: "ant_serik", yer: "Aksu, Antalya", ad: "Kumköy sahili", lat: 36.8546, lon: 30.9334, tip: "kumsal", hassas: "bolge", km: 1,
      kaynak: KUMKOY, tur: ["kefal"], turKaynak: KUMKOY2, yasal: YUVA,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(KUMKOY), vakit: GECE, rapor: b("Ekim 2026: Bir oltada 5 kefal.", KUMKOY2) },
    },
    {
      id: "bogazkent", reg: "ant_serik", yer: "Serik, Antalya", ad: "Boğazkent sahili", lat: 36.8326, lon: 31.1477, tip: "kumsal", hassas: "bolge", km: 2.2,
      kaynak: BOGAZKENT2, tur: ["levrek"], turKaynak: BOGAZKENT, yasal: YUVA,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(BOGAZKENT2), yontem: b("Surf casting", BOGAZKENT2), vakit: GECE, rapor: b("Mart 2020 turnuvası: 96 balık, en büyüğü 33 cm levrek.", BOGAZKENT) },
    },
    {
      id: "sorgunbogaz", reg: "ant_manavgat", yer: "Manavgat, Antalya", ad: "Sorgun Boğaz Sahili", lat: 36.7472, lon: 31.4665, tip: "kumsal", hassas: "bolge", km: 0.6,
      kaynak: SORGUN, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(SORGUN), rapor: b("Kasım 2026: Kıyıdan atılan oltaya balon balığı takıldı. Balon balığı zehirlidir, yenmez.", SORGUN) },
    },
    {
      id: "alara", reg: "ant_manavgat", yer: "Manavgat ve Alanya sınırı", ad: "Alara Çayı ağzı", lat: 36.6646, lon: 31.6471, tip: "agiz", hassas: "yakin",
      kaynak: ALARA, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Çay ağzı, iki yanı kumsal"), kiyidan: kiyidan(ALARA), rapor: b("Nisan 2022: Oltaya köpek balığı takıldı, denize bırakıldı.", ALARA) },
    },
    {
      id: "kleopatra", reg: "aln", yer: "Alanya, Antalya", ad: "Kleopatra Plajı", lat: 36.5481, lon: 31.9788, tip: "kumsal", hassas: "bolge", km: 1.2,
      kaynak: KLEOPATRA, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(KLEOPATRA), rapor: b("Aralık 2026: Sezon bitince plaj sabahları amatör balıkçılara kaldı.", KLEOPATRA) },
    },
    {
      id: "damlatas", reg: "aln", yer: "Alanya, Antalya", ad: "Damlataş plajı", lat: 36.5417, lon: 31.9883, tip: "kumsal", hassas: "yakin",
      kaynak: KLEOPATRA, tur: ["kefal"], turKaynak: KLEOPATRA, yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal, güneyi falez"), kiyidan: kiyidan(KLEOPATRA), vakit: b("Bir balıkçıya göre gündüzleri kefal çıkıyor", KLEOPATRA) },
    },
    {
      id: "alanyakalesi", reg: "aln", yer: "Alanya, Antalya", ad: "Alanya Kalesi açıkları", lat: 36.523, lon: 31.99, tip: "tekne", yon: "tekne", hassas: "bolge", km: 2,
      kaynak: KALE, tur: ["akya"], turKaynak: KALE, yasal: YOK,
      bilgi: { tekneden: tekneden(KALE), rapor: b("Kasım 2023: Tekneden oltayla 1,60 metrelik akya. Kıyıya uzaklığı yazmıyor.", KALE) },
    },
    {
      id: "galata", reg: "ist", yer: "Eminönü ve Karaköy, İstanbul", ad: "Galata Köprüsü", lat: 41.0201, lon: 28.9732, tip: "iskele", hassas: "yakin",
      kaynak: GALATA, tur: ["istavrit", "lufer"], turKaynak: GALATA, yasal: YOK,
      bilgi: { kiyi: kiyi("Köprü"), kiyidan: kiyidan(GALATA), rapor: b("Aralık 2025: Köprüden oltayla en çok istavrit ve çinekop (küçük lüfer).", GALATA) },
    },
    {
      id: "sariyer", reg: "ist", yer: "Sarıyer, İstanbul", ad: "Sarıyer sahili", lat: 41.1664, lon: 29.0585, tip: "rihtim", hassas: "bolge", km: 1.5,
      kaynak: SARIYER, tur: ["palamut"], turKaynak: SARIYER, yasal: YOK,
      bilgi: { kiyidan: kiyidan(SARIYER), yontem: b("Çapari ve kurşun arkası", SARIYER), rapor: b("Ağustos 2026: Sahilden oltayla palamut; bir balıkçı 5 saatte 8 tane tutmuş.", SARIYER) },
    },
    {
      id: "kirecburnu", reg: "ist", yer: "Sarıyer, İstanbul", ad: "Kireçburnu sahili", lat: 41.1478, lon: 29.0475, tip: "rihtim", hassas: "bolge", km: 0.6,
      kaynak: KIRECBURNU, tur: [], yasal: YOK,
      bilgi: { kiyidan: kiyidan(KIRECBURNU), rapor: b("Ekim 2021: Sahildeki olta balıkçıları kıyıya yakın avlanan teknelerden yakındı.", KIRECBURNU) },
    },
    {
      id: "emirgan", reg: "ist", yer: "Sarıyer, İstanbul", ad: "Emirgan sahili", lat: 41.103, lon: 29.056, tip: "rihtim", hassas: "bolge", km: 0.6,
      kaynak: EMIRGAN, tur: ["istavrit"], turKaynak: EMIRGAN, yasal: YOK,
      bilgi: { kiyidan: kiyidan(EMIRGAN), rapor: b("Nisan 2024: Oltayla bol istavrit.", EMIRGAN) },
    },
    {
      id: "bebek", reg: "ist", yer: "Beşiktaş, İstanbul", ad: "Bebek sahili", lat: 41.0768, lon: 29.0442, tip: "rihtim", hassas: "bolge", km: 0.6,
      kaynak: BEBEK, tur: ["istavrit"], turKaynak: BEBEK, yasal: YOK,
      bilgi: { kiyidan: kiyidan(BEBEK), rapor: b("Ocak 2018: Kıyıdan oltayla kovalar dolusu istavrit.", BEBEK) },
    },
    {
      id: "rumeliiskelesi", reg: "tek", yer: "Süleymanpaşa, Tekirdağ", ad: "Rumeli İskelesi", lat: 40.974, lon: 27.5168, tip: "iskele", hassas: "yakin",
      kaynak: RUMELI, tur: [], yasal: YOK,
      bilgi: { kiyi: kiyi("İskele"), kiyidan: kiyidan(RUMELI), rapor: b("Eylül 2026: Akşam saatlerinde iskele olta atanlarla doluyor.", RUMELI) },
    },
    {
      id: "cundakopru", reg: "ayv", yer: "Ayvalık, Balıkesir", ad: "Cunda yolu köprüleri", lat: 39.3431, lon: 26.692, tip: "iskele", hassas: "bolge", km: 0.9,
      kaynak: CUNDA, tur: [], yasal: YOK,
      bilgi: { kiyi: kiyi("Köprü ve dolgu yol"), kiyidan: kiyidan(CUNDA), rapor: b("Aralık 2020: Belediye köprülerde olta balıkçıları için yer işaretledi.", CUNDA) },
    },
    {
      id: "davultepe", reg: "mer", yer: "Mezitli, Mersin", ad: "Davultepe sahili", lat: 36.7123, lon: 34.4793, tip: "kumsal", hassas: "bolge", km: 1,
      kaynak: DAVULTEPE, tur: ["sariagiz"], turKaynak: DAVULTEPE, yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(DAVULTEPE), yontem: b("Surf casting", DAVULTEPE), rapor: b("Ekim 2023 turnuvası: 193 balık; ödül alanlardan biri 31 cm granyöz.", DAVULTEPE) },
    },
    {
      id: "goktepe", reg: "mer_erdemli", yer: "Erdemli, Mersin", ad: "Talat Göktepe Tabiat Parkı sahili", lat: 36.5909, lon: 34.288, tip: "kumsal", hassas: "bolge", km: 0.9,
      kaynak: GOKTEPE, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(GOKTEPE), yontem: b("Surf casting", GOKTEPE), rapor: b("Aralık 2026 turnuvası: Kıyıdan 52 balık.", GOKTEPE) },
    },
    {
      id: "dortyol", reg: "hat", yer: "Dörtyol, Hatay", ad: "Dörtyol sahili", lat: 36.8116, lon: 36.1829, tip: "kumsal", hassas: "bolge", km: 2.5,
      kaynak: DORTYOL, tur: [], yasal: PLAJ,
      bilgi: { kiyidan: kiyidan(DORTYOL), rapor: b("Nisan 2026: Olta turnuvası burada yapıldı; tutulan türler yazmıyor.", DORTYOL) },
    },
    {
      id: "cide", reg: "kas_cide", yer: "Cide, Kastamonu", ad: "Cide sahili", lat: 41.8877, lon: 32.9613, tip: "kumsal", hassas: "bolge", km: 2.5,
      kaynak: CIDE, tur: ["istavrit"], turKaynak: CIDE, yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(CIDE), rapor: b("Ağustos 2026: Kıyıdan oltayla kovalar dolusu istavrit.", CIDE) },
    },
    {
      id: "bandirma", reg: "bal_bandirma", yer: "Bandırma, Balıkesir", ad: "Bandırma sahili", lat: 40.3574, lon: 27.9697, tip: "rihtim", hassas: "bolge", km: 0.5,
      kaynak: BANDIRMA, tur: ["tirsi"], turKaynak: BANDIRMA, yasal: YOK,
      bilgi: { kiyi: kiyi("Sahil parkı"), kiyidan: kiyidan(BANDIRMA), rapor: b("Ekim 2026: Sahilden oltayla bol tirsi.", BANDIRMA) },
    },
    {
      id: "yuzbasilar", reg: "koc_izmit", yer: "Gölcük, Kocaeli", ad: "Değirmendere, Yüzbaşılar sahili", lat: 40.7223, lon: 29.7923, tip: "rihtim", hassas: "bolge", km: 0.6,
      kaynak: YUZBASILAR2, tur: ["izmarit", "lapina", "hani", "istavrit", "isparoz", "kirlangic", "oksuz", "dil", "gelincik", "barbun", "eskina", "mezgit", "iskorpit"], turKaynak: YUZBASILAR, yasal: YOK,
      bilgi: { kiyidan: kiyidan(YUZBASILAR2), rapor: b("Haziran 2025: Kıyıdan yapılan yarışmada 7 türden 177 balık.", YUZBASILAR2) },
    },
    {
      id: "amasramendirek", reg: "brt_amasra", yer: "Amasra, Bartın", ad: "Amasra mendireği", lat: 41.7457, lon: 32.392, tip: "mendirek", hassas: "bolge", km: 0.6,
      kaynak: AMASRA, tur: [], yasal: YOK,
      bilgi: { kiyi: kiyi("Mendirek"), kiyidan: kiyidan(AMASRA), rapor: b("Haziran 2026: Mendirekte olta atanlar.", AMASRA) },
    },
    {
      id: "sinopiskele", reg: "sin", yer: "Sinop", ad: "Sinop İskelesi", lat: 42.0219, lon: 35.1516, tip: "iskele", hassas: "bolge", km: 0.3,
      kaynak: SINOP, tur: ["istavrit", "zargana", "izmarit"], turKaynak: SINOP, yasal: YOK,
      bilgi: { kiyi: kiyi("İskele"), kiyidan: kiyidan(SINOP), rapor: b("Ekim 2023: İskelede olta ile istavrit, zargana ve izmarit.", SINOP) },
    },
    {
      id: "cobanli", reg: "sam", yer: "Atakum, Samsun", ad: "Çobanlı İskelesi", lat: 41.3443, lon: 36.2619, tip: "iskele", hassas: "yakin",
      kaynak: COBANLI, tur: ["istavrit", "kefal", "lufer"], turKaynak: COBANLI, yasal: YOK,
      bilgi: { kiyi: kiyi("İskele"), kiyidan: kiyidan(COBANLI), rapor: b("Ekim 2016: Oltacıların yeni gözdesi olarak yazıldı.", COBANLI) },
    },
    {
      id: "ordurihtim", reg: "ord", yer: "Altınordu, Ordu", ad: "Ordu rıhtımı ve sahili", lat: 40.991, lon: 37.878, tip: "rihtim", hassas: "bolge", km: 1,
      kaynak: ORDU, tur: ["istavrit", "lufer", "zargana"], turKaynak: ORDU, yasal: YOK,
      bilgi: { kiyi: kiyi("Rıhtım"), kiyidan: kiyidan(ORDU), rapor: b("Kasım 2024: Rıhtımdan istavrit, çinekop ve zargana.", ORDU) },
    },
    {
      id: "trabzonsahil", reg: "trb", yer: "Ortahisar, Trabzon", ad: "Kemerkaya–Beşirli sahili", lat: 41.003, lon: 39.695, tip: "rihtim", hassas: "bolge", km: 3.4,
      kaynak: TRABZON, tur: ["kefal", "istavrit"], turKaynak: TRABZON, yasal: YOK,
      bilgi: { kiyidan: kiyidan(TRABZON), rapor: b("Temmuz 2015: Sahil boyunca kefal ve istavrit.", TRABZON) },
    },
    {
      id: "ilica", reg: "izm_cesme", yer: "Çeşme, İzmir", ad: "Ilıca Plajı", lat: 38.3092, lon: 26.3772, tip: "kumsal", hassas: "bolge", km: 0.9,
      kaynak: ILICA, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(ILICA), yontem: b("Surf casting", ILICA), rapor: b("Ekim 2023: Surf casting turnuvası burada yapıldı.", ILICA) },
    },
    {
      id: "marmarisplaj", reg: "mug_marmaris", yer: "Marmaris, Muğla", ad: "Marmaris plajları, merkezden İçmeler'e", lat: 36.827, lon: 28.25, tip: "kumsal", hassas: "bolge", km: 3.3,
      kaynak: MARMARIS, tur: ["kefal", "levrek", "cipura"], turKaynak: MARMARIS, yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(MARMARIS), rapor: b("Kasım 2020: Sezon sonunda plajlardan kefal, levrek ve çipura.", MARMARIS) },
    },
    {
      id: "zeytinbeli", reg: "ada_yumurtalik", yer: "Yumurtalık, Adana", ad: "Zeytinbeli Plajı", lat: 36.7689, lon: 35.744, tip: "kumsal", hassas: "bolge", km: 1.6,
      kaynak: ZEYTINBELI, tur: [], yasal: PLAJ,
      bilgi: { kiyi: kiyi("Kumsal"), kiyidan: kiyidan(ZEYTINBELI), yontem: b("Surf casting", ZEYTINBELI), rapor: b("Aralık 2021: Surf casting yarışması burada yapıldı.", ZEYTINBELI) },
    },
    {
      id: "suloglu", reg: "edi_suloglu", yer: "Süloğlu, Edirne", ad: "Süloğlu Barajı", lat: 41.8207, lon: 26.9297, tip: "baraj", hassas: "bolge", km: 3.6,
      kaynak: SULOGLU, tur: ["sudak"], turKaynak: SULOGLU, yasal: ICSU,
      bilgi: { tekneden: tekneden(SULOGLU2), tehlike: b("Temmuz 2021: Kayıktan suya düşen amatör balıkçı boğuldu.", SULOGLU2), rapor: b("Mayıs 2024: Sudak yakalama yarışması. Barajın hangi kıyısı olduğu yazmıyor.", SULOGLU) },
    },
    {
      id: "alapli", reg: "zon", yer: "Alaplı, Zonguldak", ad: "Alaplı Balıkçı Barınağı ve sahili", lat: 41.187, lon: 31.384, tip: "liman", hassas: "bolge", km: 1.5,
      kaynak: ALAPLI, tur: ["istavrit"], turKaynak: ALAPLI, yasal: YOK,
      bilgi: { kiyidan: kiyidan(ALAPLI), tekneden: tekneden(ALAPLI), rapor: b("Mayıs 2026: Liman kayalıklarından ve küçük teknelerden bol istavrit.", ALAPLI) },
    },
    {
      id: "derbent", reg: "sam_derbent", yer: "Bafra, Samsun", ad: "Derbent Barajı", lat: 41.4127, lon: 35.816, tip: "baraj", hassas: "bolge", km: 6.2,
      kaynak: DERBENT, tur: [], yasal: ICSU,
      bilgi: { kiyidan: kiyidan(DERBENT), rapor: b("Aralık 2025 yarışması: Oltayla 35 cm gökkuşağı alabalığı. Barajın hangi kıyısı olduğu yazmıyor.", DERBENT) },
    },
    {
      id: "kuscumarina", reg: "kay", yer: "Kocasinan, Kayseri", ad: "Yamula Barajı, Kuşçu Marina", lat: 38.9579, lon: 35.4869, tip: "baraj", hassas: "bolge", km: 0.6,
      kaynak: YAMULA, tur: ["sudak", "sazan"], turKaynak: YAMULA, yasal: ICSU,
      bilgi: { kiyidan: kiyidan(YAMULA), rapor: b("Eylül 2024: Sekizincisi yapılan olta yarışmasında perch, sudak ve sazan ödüllendirildi.", YAMULA) },
    },
    {
      id: "cerkesli", reg: "bil", yer: "Osmaneli, Bilecik", ad: "Çerkeşli Göleti", lat: 40.4407, lon: 29.9767, tip: "gol", hassas: "bolge", km: 0.8,
      kaynak: CERKESLI, tur: ["sazan", "yayin"], turKaynak: CERKESLI, yasal: ICSU,
      bilgi: { kiyidan: kiyidan(CERKESLI), rapor: b("Ekim 2023: Sazan tutma yarışmasında yayın da çıktı.", CERKESLI) },
    },
    {
      id: "sapanca", reg: "sap", yer: "Sakarya ve Kocaeli", ad: "Sapanca Gölü", lat: 40.7172, lon: 30.242, tip: "gol", hassas: "bolge", km: 7.8,
      kaynak: SAPANCA, tur: ["sazan"], turKaynak: SAPANCA, yasal: ICSU,
      bilgi: { kiyidan: kiyidan(SAPANCA), rapor: b("Ağustos 2025: Göl kenarında kamp kuran sportif balıkçı 17 sazan tuttu. Gölün hangi kıyısı olduğu yazmıyor.", SAPANCA) },
    },
    {
      id: "tepetarla", reg: "sak_karasu", yer: "Karasu, Sakarya", ad: "Sakarya Nehri, Tepetarla", lat: 41.0241, lon: 30.608, tip: "akarsu", hassas: "bolge", km: 1.5,
      kaynak: TEPETARLA, tur: ["yayin"], turKaynak: TEPETARLA, yasal: ICSU,
      bilgi: { kiyidan: kiyidan(TEPETARLA), rapor: b("Ağustos 2026: Oltayla 78 kiloluk yayın.", TEPETARLA) },
    },
  ].map((a) => ({ km: 0.25, konum: OSM, ...a, not: "", durum: "kaynakli" }));

  // Elazığ: İl Tarım ve Orman Müdürlüğü'nün amatör avcılığa ayırdığı alanlar. Köşe koordinatları belgede yazar;
  // merkez ve yarıçap bu köşelerden hesaplandı, her alanın gölle örtüştüğü OpenStreetMap su verisiyle kontrol edildi.
  // [id, ad, enlem, boylam, yarıçap km, yer]
  const ELAZIG = k("Elazığ İl Tarım ve Orman Müdürlüğü, amatör avcılık alanları, 15 Kasım 2024", "https://elazig.tarimorman.gov.tr/Lists/KutuMenu/Attachments/17/Amat%c3%b6r%20Avc%c4%b1l%c4%b1k%20Alanlar%c4%b1.pdf");
  const AYRILMIS = { d: "Koşullu: Amatör avcılığa ayrılmış resmî alan (Kasım 2024 kararı). Tür, boy ve zaman yasakları burada da geçerli; kararın sürdüğünü il müdürlüğüne sor", kaynak: ELAZIG };
  const EK = {
    komurhan: { tur: ["turna"], turKaynak: KOMURHAN, bilgi: { tekneden: tekneden(KOMURHAN), rapor: b("Temmuz 2025: Köprü mevkiinde bottan oltayla büyük bir turna.", KOMURHAN) } },
  };
  window.BR_KAYNAKLI.push(...[
    ["agin_iskele", "Keban Barajı, Ağın eski feribot iskelesi", 38.9047, 38.666, 0.5, "Ağın, Elazığ"],
    ["yedipayam", "Keban Barajı, Yedipayam köyü", 38.9372, 38.6494, 1.1, "Ağın, Elazığ"],
    ["hursitkus", "Keban Barajı, Hurşit Kuş Hatıra Ormanı", 38.9128, 38.7213, 0.9, "Ağın, Elazığ"],
    ["bademadasi", "Keban Barajı, Ağın Badem Adası", 38.9287, 38.7379, 0.5, "Ağın, Elazığ"],
    ["sevketuzun", "Keban Barajı, Şehit Mehmet Şevket Uzun Parkı", 38.9923, 38.7725, 1.1, "Ağın, Elazığ"],
    ["buklumlu1", "Keban Barajı, Büklümlü köyü 1", 38.8501, 38.7818, 1.3, "Keban, Elazığ"],
    ["buklumlu2", "Keban Barajı, Büklümlü köyü 2", 38.8534, 38.8131, 0.6, "Keban, Elazığ"],
    ["yahyali", "Keban Barajı, Yahyalı mezrası", 38.8305, 38.7577, 1.1, "Keban, Elazığ"],
    ["durumlu", "Keban Barajı, Dürümlü mevkii", 38.8805, 38.7422, 0.7, "Keban, Elazığ"],
    ["muratcik", "Keban Barajı, Muratcık", 38.869, 38.9584, 1.2, "Elazığ"],
    ["dambuyuk", "Keban Barajı, Dambüyük köyü", 38.8669, 38.9973, 0.8, "Elazığ"],
    ["esenkent", "Keban Barajı, Esenkent", 38.8502, 39.0846, 1.6, "Elazığ"],
    ["aydincikkoy", "Keban Barajı, Aydıncık köyü", 38.8452, 39.1952, 1.1, "Elazığ"],
    ["kurtdere", "Keban Barajı, Kurtdere köyü", 38.8072, 39.3229, 0.8, "Elazığ"],
    ["guzelyali", "Keban Barajı, Güzelyalı iskelesi", 38.6811, 39.4787, 1.2, "Elazığ"],
    ["guzelyalikarsi", "Keban Barajı, Güzelyalı karşı kıyısı", 38.6896, 39.5303, 0.4, "Elazığ"],
    ["kockale", "Keban Barajı, Koçkale köyü", 38.6008, 39.4429, 1.2, "Elazığ"],
    ["asagiicme", "Keban Barajı, Aşağı İçme köyü", 38.6315, 39.5229, 1.7, "Elazığ"],
    ["asagibag", "Keban Barajı, Aşağıbağ köyü", 38.6418, 39.5635, 0.5, "Elazığ"],
    ["uzunovakarsi", "Keban Barajı, Uzunova karşı mevkii", 38.6756, 39.5509, 0.6, "Elazığ"],
    ["sihhaci", "Keban Barajı, Şıhhacı köyü", 38.6453, 39.5796, 0.8, "Elazığ"],
    ["uzunova", "Keban Barajı, Uzunova köyü karşısı", 38.6498, 39.6281, 0.7, "Elazığ"],
    ["yolustu", "Keban Barajı, Yolüstü köyü", 38.6559, 39.6787, 0.6, "Elazığ"],
    ["kopruyani", "Keban Barajı, Köprü yanı mevkii", 38.6493, 39.7158, 0.6, "Elazığ"],
    ["fabrikaonu", "Keban Barajı, Fabrika önü mevkii", 38.6443, 39.7784, 1.3, "Elazığ"],
    ["orencik", "Keban Barajı, Örencik köyü yanı", 38.6248, 39.7512, 0.3, "Elazığ"],
    ["yurtbasi", "Keban Barajı, Yurtbaşı mevkii", 38.6258, 39.3968, 1.9, "Elazığ"],
    ["yenikapielz", "Keban Barajı, Yenikapı mevkii", 38.6021, 39.3996, 0.5, "Elazığ"],
    ["komurhan", "Karakaya Barajı, Kömürhan Köprüsü", 38.4447, 38.8152, 0.7, "Baskil, Elazığ"],
    ["kadikoyelz", "Karakaya Barajı, Kadıköy", 38.4278, 38.7011, 1.3, "Baskil, Elazığ"],
    ["demiryolu", "Karakaya Barajı, Demiryolu Köprüsü", 38.4535, 38.5979, 0.5, "Baskil, Elazığ"],
    ["baskilferibot", "Karakaya Barajı, Feribot iskelesi", 38.5065, 38.4502, 1.4, "Baskil, Elazığ"],
    ["kumlutarla", "Karakaya Barajı, Kumlutarla köyü", 38.7323, 38.4803, 2.5, "Baskil, Elazığ"],
    ["bilalusagi", "Karakaya Barajı, Bilaluşağı köyü", 38.5817, 38.3657, 1.4, "Baskil, Elazığ"],
    ["kebankopru", "Karakaya Barajı, Keban Köprüsü", 38.7829, 38.7137, 2.7, "Keban, Elazığ"],
    ["dumbu", "Karakaya Barajı, Dumbu mevkii", 38.7715, 38.6559, 1.4, "Keban, Elazığ"],
    ["sinikli", "Karakaya Barajı, Sinikli mevkii", 38.7536, 38.6051, 0.4, "Keban, Elazığ"],
    ["ozluce", "Özlüce Barajı bent mevkii", 39.1471, 40.103, 0.7, "Karakoçan, Elazığ"],
    ["demirtaselz", "Özlüce Barajı, Demirtaş köyü", 39.1656, 40.1548, 0.6, "Karakoçan, Elazığ"],
    ["galaksi", "Hazar Gölü, Galaksi Tatil Köyü", 38.4715, 39.3033, 0.6, "Sivrice, Elazığ"],
    ["hazarkamp", "Hazar Gölü, Diyarbakır yolu kampları", 38.5046, 39.4114, 4.3, "Sivrice, Elazığ"],
    ["surekyolu", "Hazar Gölü, Sürek yolu", 38.4638, 39.3676, 5.1, "Sivrice, Elazığ"],
    ["gezin", "Hazar Gölü, Gezin mevkii", 38.5145, 39.5015, 1.0, "Elazığ"],
    ["gokdere", "Beyhan Barajı, Gökdere köyü", 38.7396, 40.2283, 0.6, "Palu, Elazığ"],
    ["kalecik", "Kalecik Barajı, Kalecik sosyal tesisleri", 38.9602, 40.0608, 0.4, "Karakoçan, Elazığ"],
  ].map(([id, ad, lat, lon, km, yer]) => ({
    id, reg: "kbn", yer, ad, lat, lon, km, tip: ad.startsWith("Hazar") ? "gol" : "baraj", hassas: "bolge", resmi: true,
    kaynak: ELAZIG, konum: OSM, tur: [], yasal: AYRILMIS, bilgi: {}, not: "", durum: "kaynakli", ...EK[id],
  })));
})();
