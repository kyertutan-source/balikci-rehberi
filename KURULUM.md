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
Gizlilik politikası yayımlandı: https://claude.ai/artifact/TnRDTSqaY4UkAqRH8dgseP (kaynak `www/privacy.html`). Sayfayı claude.ai'de açıp Paylaş › herkese açık yap, sonra bu adresi Play Console › Uygulama içeriği › Gizlilik politikası alanına yaz. Adres `www/config.js` › `privacyUrl` alanında da kayıtlı.

## 5. Veri güvenliği formu (Play Console) için yanıtlar
- **Fotoğraflar:** toplanıyor (yalnızca tür tanıma kullanılınca), işleniyor ama saklanmıyor, üçüncü tarafla paylaşılmıyor (Anthropic hizmet sağlayıcı olarak işler). Zorunlu değil, isteğe bağlı.
- **Satın alma geçmişi:** toplanıyor (abonelik doğrulama, RevenueCat hizmet sağlayıcı).
- **Uygulama kimliği / cihaz kimliği:** anonim kullanıcı kimliği, abonelik ve aylık tanıma sayısı için.
- **Konum:** toplanmıyor. (Yakınımda'da Google Haritalar'ı kullanıcı kendisi açar; konum uygulamanın sunucusuna gitmez.)
- Kişisel bilgi, rehber, mesaj, reklam kimliği: toplanmıyor. Reklam yok.
- Veriler aktarım sırasında şifreleniyor: evet (HTTPS). Kullanıcı veri silme isteyebilir: evet (e-posta ile).

## 6. Yayın paketi (AAB) ve yükleme anahtarı
Play Store APK değil AAB ister. Derleme hazır: GitHub'a iki gizli değer eklenince her ana dal derlemesinde imzalı **balikci-rehberi.aab** "son-surum" sayfasına düşer.
1. GitHub'da depo › **Actions › "Yükleme anahtarı oluştur (bir kez)" › Run workflow**. Bitince çalışmanın sayfasındaki **yukleme-anahtari** dosyasını indir (1 gün saklanır).
2. Depo › **Settings › Secrets and variables › Actions › New repository secret**:
   - `UPLOAD_KEYSTORE`: zip içindeki `UPLOAD_KEYSTORE.txt` dosyasının içeriğinin tamamı
   - `UPLOAD_PASSWORD`: `UPLOAD_PASSWORD.txt` dosyasının içeriği
3. Zip'teki `upload.jks` ve şifreyi kendi bilgisayarında ya da şifre yöneticinde sakla.
4. **Actions › Android APK › Run workflow** ile yeniden derle; "son-surum" sayfasında `.aab` dosyası görünür.
Yükleme anahtarını ve şifresini güvenli bir yerde sakla. Play App Signing açık olduğu için kaybedersen Play Console'dan yenisini isteyebilirsin.

## 7. Kapalı test (yeni kişisel hesaplar için zorunlu)
1. Play Console › **Test › Kapalı test** › yeni kanal oluştur, test kullanıcısı olarak bir Google Grubu ya da e-posta listesi ekle (en az 12 kişi).
2. **Yeni sürüm oluştur** › `balikci-rehberi.aab` dosyasını yükle, sürüm notunu `play/MAGAZA.md`'den yapıştır, incelemeye gönder.
3. Test kullanıcıları katılım bağlantısından uygulamayı kurar; **14 gün boyunca** en az 12 kişi testte kalmalı.
4. 14 gün dolunca Play Console › **Üretime erişim başvurusu**.

Mağaza metinleri ve görseller `play/` klasöründe (`MAGAZA.md`, `ikon-512.png`, `tanitim-1024x500.png`, `ekran/`).
