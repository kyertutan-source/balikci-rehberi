# Balıkçının Rehberi (Android)

Türkiye denizleri, gölleri ve akarsuları için balıkçılık rehberi: 73 tür, yem ve takım, mevsim ve yasaklar, tarifler,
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
| `src/claude.js` | Test modunda tür tanıma (kullanıcının kendi anahtarıyla), `www/claude.js` olarak paketlenir |
| `server/` | Cloudflare Worker: Pro abonelerin tür tanıma isteklerini Claude'a iletir, aylık kotayı tutar |
| `scripts/port.py` | İlk sürümü claude.ai artifact'inden üreten betik (artık kullanılmıyor) |
| `android/` | Capacitor'ın Android projesi |
| `.github/workflows/android.yml` | Her push'ta APK derler, "son-surum" sürümüne yükler |

## Ücretsiz ve Pro

| Ücretsiz | Pro (aylık / yıllık abonelik, 7 gün deneme) |
|---|---|
| 73 tür kartı, harita, kurallar, güvenlik, düğümler, ekipman | Fotoğraftan tür tanıma (ayda 100) |
| Bugün + 3 gün hava ve dalga | Saatlik, 10 günlük tahmin, 30 günlük ay takvimi, 3 aylık eğilim |
| 20 kayda kadar fotoğrafsız günlük | Sınırsız fotoğraflı günlük, galeri, en verimli noktalar |
| | İyi av günü bildirimleri |

`www/config.js` içinde `revenuecatKey` boşken uygulama **test modunda** çalışır: Pro açıktır ve satın alma kapalıdır.

## Veri kaynakları

- Hava ve dalga: [Open-Meteo](https://open-meteo.com/) Forecast ve Marine API (anahtarsız, CC BY 4.0).
- Av günlüğü: telefonda `localStorage`; fotoğraflar IndexedDB'de. Yedek dosyası (`src/yedek.js`, biçimi `src/yedek-bicim.js`) Belgeler › BalikcininRehberi klasörüne yazılır ya da paylaşım menüsüyle gönderilir; geri yükleme yalnızca ekler, var olan kaydı değiştirmez.
- Avlaklar: 88 noktanın kaynağı kayıtlı değildir, hepsi `durum: "aday"` ve "Yaklaşık konum, doğrulanmadı" etiketiyle gösterilir.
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
