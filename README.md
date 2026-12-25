# Balıkçının Rehberi (Android)

Türkiye denizleri, gölleri ve akarsuları için balıkçılık rehberi: 112 tür, yem ve takım, mevsim ve yasaklar, tarifler,
haritadan bölge seçimi, saatlik / 10 günlük hava ve dalga tahmini, ay takvimi, av günlüğü ve galeri,
fotoğraftan tür tanıma, güvenlik ve ilk yardım, kıyafet önerisi, düğümler ve ekipman listesi.

Uygulama [Capacitor](https://capacitorjs.com/) ile paketlenmiş bir web uygulamasıdır.

## Yapı

| Yol | Ne |
|---|---|
| `www/index.html` | Uygulamanın tamamı (arayüz, tür verisi `SP`, bölgeler `REG`, Pro kilitleri). Asıl kaynak budur. |
| `www/config.js` | RevenueCat SDK anahtarı, sunucu adresi, gizlilik politikası adresi (gizli değer yok) |
| `www/privacy.html` | Gizlilik politikası |
| `src/pro.js` | Abonelik (RevenueCat) ve iyi av günü bildirimleri, `www/pro.js` olarak paketlenir |
| `src/harita.js`, `src/harita-veri.js` | Avlak haritası (MapLibre GL JS), `www/harita.js` olarak paketlenir; harita ilk açıldığında yüklenir |
| `www/harita/*.pmtiles` | Harita altlığı: `turkiye` (bütün kıyılar, z0–10) ve `antalya` (ayrıntı, z10–14). Uygulamanın içindedir, internet istemez |
| `www/harita/uydu.pmtiles`, `derinlik*.pmtiles` | Uydu görüntüsü (bütün Türkiye kaba, Antalya kıyı şeridi 10 m) ve derinlik aralıkları. İlk açıldıklarında belleğe alınır, internet istemez |
| `src/ruzgar.js`, `src/ruzgar-veri.js` | Haritada akan rüzgâr; o saatin Open-Meteo tahmini yoksa oynamaz |
| `src/derinlik.js` | Dokunulan yerin ve avlak alanının yaklaşık derinlik aralığı |
| `scripts/harita/` | Altlığı (`indir.py`, sonra `hazirla.py`), uydu görüntüsünü (`uydu.py`) ve derinliği (`derinlik.py`) yeniden üreten betikler |
| `www/data/kapali.js` | Avcılığa kapalı alanlar; yalnız koordinatı resmî metinden okunanlar |
| `www/data/karar.js` | "Bugün gidilir mi" kararı: hava, dalga, yer yasağı, mevsim ve tür. Veri eksik ya da eskiyse karar vermez |
| `scripts/cihaz-testi.mjs` | Android emülatöründe uçak modunda harita ve eski günlüğün korunması testi |
| `src/claude.js` | Test modunda tür tanıma (kullanıcının kendi anahtarıyla), `www/claude.js` olarak paketlenir |
| `server/` | Cloudflare Worker: Pro abonelerin tür tanıma isteklerini Claude'a iletir, aylık kotayı tutar |
| `scripts/port.py` | İlk sürümü claude.ai artifact'inden üreten betik (artık kullanılmıyor) |
| `android/` | Capacitor'ın Android projesi |
| `.github/workflows/android.yml` | Her push'ta APK derler, "son-surum" sürümüne yükler |

## Ücretsiz ve Pro

| Ücretsiz | Pro (aylık / yıllık abonelik, 7 gün deneme) |
|---|---|
| 112 tür kartı, harita, kurallar, güvenlik, düğümler, ekipman | Fotoğraftan tür tanıma (ayda 100) |
| Bugün + 3 gün hava ve dalga | Saatlik, 10 günlük tahmin, 30 günlük ay takvimi, 3 aylık eğilim |
| 20 kayda kadar fotoğrafsız günlük | Sınırsız fotoğraflı günlük, galeri, en verimli noktalar |
| | İyi av günü bildirimleri |

`www/config.js` içinde `revenuecatKey` boşken uygulama **test modunda** çalışır: Pro açıktır ve satın alma kapalıdır.

## Veri kaynakları

- Hava ve dalga: [Open-Meteo](https://open-meteo.com/) Forecast ve Marine API (anahtarsız, CC BY 4.0).
- Av günlüğü: telefonda `localStorage`; fotoğraflar IndexedDB'de. Yedek dosyası (`src/yedek.js`, biçimi `src/yedek-bicim.js`) Belgeler › BalikcininRehberi klasörüne yazılır ya da paylaşım menüsüyle gönderilir; geri yükleme yalnızca ekler, var olan kaydı değiştirmez.
- Kullanıcının kendi avlakları: telefonda `localStorage` (`brh-avlak`), yedeğe girer. Yerleri hava servisine gönderilmez; en yakın ilçenin tahmini kullanılır (denizde 40 km, iç suda 25 km içinde yoksa karar verilmez).
- Kaynaklı avlaklar: `www/data/avlaklar-kaynakli.js`, 88 yer: 45'i Elazığ İl Tarım ve Orman Müdürlüğü'nün amatör avcılığa ayırdığı alan, 15'i Antalya'da, 28'i diğer illerde. Her biri iki ayrı kaynak taşır: orada balık tutulduğunu yazan haber ya da resmî alan listesi ve yerin haritadaki konumu. Sahada görülmediler. Haritada turkuaz çizilir.
- Aday avlaklar: kalan 79 noktanın kaynağı kayıtlı değildir, hepsi `durum: "aday"`. Haritada iğneyle değil 3 km yarıçaplı alanla çizilir, kartta "Yaklaşık konum, doğrulanmadı" etiketi taşır, puan ve yol tarifi almaz; bilinmeyen alanlar "Bilinmiyor" yazar. `test/avlak.test.mjs` kaynaksız kaydın kesin görünmesini engeller.
- Harita altlığı: © OpenStreetMap katkıcıları (ODbL), [Overture Maps](https://overturemaps.org/) 2026-12-16.0; Türkiye dışındaki karalar Natural Earth.
- Uydu görüntüsü: Copernicus Sentinel-2, Ağustos–Ekim 2026 (ücretsiz, ticari kullanıma açık). Ekranda "Contains modified Copernicus Sentinel data 2026" yazması şarttır.
- Derinlik: [EMODnet Bathymetry DTM 2024](https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1) (CC BY 4.0), yaklaşık 115 m kare. Antalya'da 100 metreden sığ yerlerde neredeyse hiç ölçüm yok, değerler GEBCO'nun genel tahmini. Bu yüzden kesin rakam değil aralık gösterilir; kıyıya 250 metreden yakında "Bilinmiyor" yazar. Seyir için kullanılmaz.
- Kurallar: 6/2 Tebliğ (2024/21) ve 2026/26 değişikliği (RG 16.09.2026, 33372). `boyF` ve `yasakF` kartta turuncu açıklama notudur.
- Tür tanıma: `claude-opus-5-5`. Pro'da istek `server/` üzerinden gider; Claude API anahtarı yalnızca Cloudflare secret olarak durur. Test modunda kullanıcı kendi anahtarını Ayarlar'a girer.

## Geliştirme

```bash
npm install
npm run sync              # www/claude.js'i derler, android/ içine kopyalar
cd android && ./gradlew assembleDebug
```

Node 24 ve JDK 21 gerekir. Telefona kurulacak APK GitHub Actions'ta derlenir: depodaki **Releases › son-surum** sayfasından indirilir.

`android/app/debug.keystore` yalnızca test sürümlerini aynı imzayla çıkarmak içindir. Play Store'a yüklemeden önce ayrı bir yükleme anahtarı oluşturulacak.
