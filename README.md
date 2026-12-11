# Balıkçının Rehberi (Android)

Türkiye denizleri, gölleri ve akarsuları için balıkçılık rehberi: 55 tür, yem ve takım, mevsim ve yasaklar, tarifler,
haritadan bölge seçimi, saatlik / 10 günlük hava ve dalga tahmini, ay takvimi, av günlüğü ve galeri,
fotoğraftan tür tanıma, güvenlik ve ilk yardım, kıyafet önerisi, düğümler ve ekipman listesi.

Uygulama [Capacitor](https://capacitorjs.com/) ile paketlenmiş bir web uygulamasıdır.

## Yapı

| Yol | Ne |
|---|---|
| `www/index.html` | Uygulamanın tamamı (arayüz, tür verisi `SP`, bölgeler `REG`) |
| `src/claude.js` | Fotoğraftan tür tanıma; Claude API'yi resmi SDK ile çağırır, `www/claude.js` olarak paketlenir |
| `scripts/port.py` | claude.ai artifact sürümünden `www/index.html` üretir |
| `android/` | Capacitor'ın Android projesi |
| `.github/workflows/android.yml` | Her push'ta APK derler, "son-surum" sürümüne yükler |

## Veri kaynakları

- Hava ve dalga: [Open-Meteo](https://open-meteo.com/) Forecast ve Marine API (anahtarsız, CC BY 4.0).
- Av günlüğü: telefonda `localStorage`; fotoğraflar IndexedDB'de.
- Tür tanıma: `claude-opus-5-5`. API anahtarını kullanıcı uygulamadaki **Ayarlar** bölümüne girer; anahtar yalnızca telefonda saklanır.

## Geliştirme

```bash
npm install
npm run sync              # www/claude.js'i derler, android/ içine kopyalar
cd android && ./gradlew assembleDebug
```

Node 24 ve JDK 21 gerekir. Telefona kurulacak APK GitHub Actions'ta derlenir: depodaki **Releases › son-surum** sayfasından indirilir.

`android/app/debug.keystore` yalnızca test sürümlerini aynı imzayla çıkarmak içindir. Play Store'a yüklemeden önce ayrı bir yükleme anahtarı oluşturulacak.
