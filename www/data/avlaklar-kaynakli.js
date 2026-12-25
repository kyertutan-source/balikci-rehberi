// Kaynaklı avlaklar. Bir yerin buraya girmesi için iki ayrı kaynak gerekir:
//   kaynak: orada olta ile balık tutulduğunu yazan haber, yayın veya resmî belge (forum, ilan ve yorum sayılmaz)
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
  ].map((a) => ({ km: 0.25, konum: OSM, ...a, not: "", durum: "kaynakli" }));
})();
