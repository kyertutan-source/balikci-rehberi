# Mağaza ve abonelik kurulumu

Sırayla yapılacaklar. Gizli anahtarlar (Anthropic, RevenueCat secret) hiçbir zaman depoya ya da sohbete yazılmaz.

## 1. Google Play Console
1. play.google.com/console adresinde geliştirici hesabı aç (bir kerelik 25 $). Kimlik doğrulaması birkaç gün sürebilir.
2. **Ödemeler profili** oluştur (gelir almak için şart) ve banka hesabını ekle.
3. Yeni uygulama oluştur: ad "Balıkçının Rehberi", paket adı `com.kyertutan.balikcirehberi`, "Uygulama", "Ücretsiz" (abonelik uygulama içinde satılır).
4. **Para kazanma › Abonelikler**: iki ürün oluştur
   - `pro_aylik`: aylık temel plan, 7 günlük ücretsiz deneme teklifi
   - `pro_yillik`: yıllık temel plan, 7 günlük ücretsiz deneme teklifi
5. **Uygulama içeriği**: gizlilik politikası adresi, veri güvenliği formu (aşağıda), içerik derecelendirmesi, hedef kitle (13+), reklam yok.
6. Yeni kişisel hesaplarda üretime çıkmadan önce **12 test kullanıcısı 14 gün** kapalı testte kalmalı.

## 2. RevenueCat
1. app.revenuecat.com'da proje aç, Google Play uygulaması ekle (paket adı yukarıdaki).
2. Play Console ile bağlamak için RevenueCat'in anlattığı servis hesabı JSON'unu yükle.
3. **Entitlements**: `pro` adında yetki oluştur, iki ürünü buna bağla.
4. **Offerings**: varsayılan offering'e `$rc_monthly` → `pro_aylik`, `$rc_annual` → `pro_yillik` paketlerini ekle.
5. **API keys**: Google Play SDK anahtarını (`goog_...`) `www/config.js` › `revenuecatKey` alanına yaz. Bu anahtar herkese açıktır.
6. Secret API key (v1, `sk_...`) sunucu için; depoya yazma.

## 3. Sunucu (Cloudflare Worker)
```bash
cd server
npm install
npx wrangler login
npx wrangler kv namespace create BR        # çıkan id'yi wrangler.toml'a yaz
npx wrangler secret put ANTHROPIC_API_KEY  # console.anthropic.com › API Keys
npx wrangler secret put REVENUECAT_SECRET  # RevenueCat secret key
npx wrangler deploy
```
Çıkan adresi (`https://balikci-rehberi.<hesap>.workers.dev`) `www/config.js` › `apiUrl` alanına yaz.
Anthropic Console'da aylık harcama limiti koymayı unutma.

## 4. Gizlilik politikası
`www/privacy.html` içindeki `GELISTIRICI_ADI_SOYADI` ve `ILETISIM_EPOSTASI` yerlerini doldur, sayfayı herkese açık bir adreste yayımla (örneğin Google Sites ya da herkese açık bir GitHub Pages deposu) ve adresi hem Play Console'a hem `www/config.js` › `privacyUrl` alanına yaz.

## 5. Veri güvenliği formu (Play Console) için yanıtlar
- Toplanan veri: **Fotoğraflar** (tür tanıma için, işlenir, saklanmaz, paylaşılmaz: Anthropic hizmet sağlayıcı olarak işler), **Satın alma geçmişi** (abonelik doğrulama, RevenueCat), **Uygulama kimliği** (anonim kullanıcı kimliği).
- Konum, kişisel bilgi, rehber, reklam kimliği: toplanmıyor.
- Veriler aktarım sırasında şifreleniyor: evet (HTTPS).
- Kullanıcı veri silme isteyebilir: evet (e-posta ile).

## 6. Yayın sürümü (AAB)
Play Store APK değil AAB ister ve kendi **yükleme anahtarınla** imzalanmalı. Bu adım için yükleme anahtarını oluşturup GitHub deposunun Settings › Secrets bölümüne eklemen gerekecek; iş akışına `bundleRelease` adımı o zaman eklenecek.
