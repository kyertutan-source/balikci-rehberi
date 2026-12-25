# Play Store mağaza kaydı

Play Console › Büyüme › Mağazadaki varlık › Ana mağaza kaydı bölümüne kopyala.

## Uygulama adı (en fazla 30 karakter)
Balıkçının Rehberi

## Kısa açıklama (en fazla 80 karakter)
Bugün gidilir mi? 112 tür, avlak haritası, hava, deniz durumu ve av günlüğü

## Tam açıklama
Nereye gideyim, ne zaman çıkayım, neyi avlayayım? Balıkçının Rehberi; hava, dalga, ay ve sezonu birlikte değerlendirir, günün neden iyi ya da kötü olduğunu açıkça söyler.

BUGÜN
• Günün av puanı ve nedenleri
• "Bugün gidilir mi?" sorusuna tek sözle cevap: Uygun, Orta ya da Zayıf. Nedeni, türü, yemi ve saati yanında yazar
• Rüzgar, hamle, dalga, yağış, gün doğumu ve batımı, ay evresi
• Uyarılar: kuvvetli lodos ve poyraz, yüksek dalga, ölü dalga, gök gürültüsü, sis, don
• Saatlik, 10 günlük tahmin ve 30 günlük ay takvimi
• Gelgit bilgisi: Antalya kıyısında hesaplanan saatler, diğer kıyılarda bölgenin yaklaşık su farkı

AV PLANLAYICI
• Çevrendeki ilçelerin önümüzdeki 3 gününü karşılaştırır
• Gün, saat ve tür önerir, nedenini yazar
• İki ya da üç avlağı aynı gün için yan yana karşılaştır

112 TÜR
• Deniz, göl ve akarsu türleri
• Türe özel av puanı: sezon, rüzgar, dalga, basınç, su sıcaklığı ve ay
• Kıyıdan ve tekneden teknikler, takım, yem ve alternatif yemler
• Asgari boy, günlük limit ve yasak dönemler; Eylül 2026 tebliğ değişikliği işlendi
• Adım adım tarifler

HARİTA
• Tam ekran harita: Harita, Uydu ya da Hibrit görünüm, internetsiz de açılır. Ayrıntılı kıyı ve yakın uydu görüntüsü şimdilik Antalya'da
• O saatin rüzgâr tahmini haritada akar (internet gerekir)
• Derinlik katmanı: denize dokun, yaklaşık derinliği gör. Kıyıya yakın yerlerde kaba tahmindir, seyir için kullanılmaz
• 167 avlak: 88'inin kaynağı kartında yazar. Kalan 79'unun yeri yaklaşıktır, kaynağı yoktur; uygulama bunu açıkça belirtir
• Sınırı bilinen avcılığa kapalı alanlar haritada çizili
• Bilinmeyen bilgi tahminle doldurulmaz, "Bilinmiyor" yazar
• Yakınımda: yemci, av bayisi, hastane ve eczaneyi Google Haritalar'da bul

KENDİ AVLAKLARIN
• Avlağını haritada işaretle; türlerini ve notunu ekle
• Kayıtlı avlağın için bugün ve sonraki 3 günün kararını gör
• Avlakların telefonunda saklanır, bize ya da hava servisine gönderilmez; yedek dosyana eklenir

ANA EKRAN WIDGET'I
• Seçtiğin bölgenin av durumu, rüzgarı ve dalgası uygulamayı açmadan ana ekranında
• Tahmin eskiyse puan göstermez, bunu yazar

AV GÜNLÜĞÜ
• Avlarını yer, saat, yem, hava ve fotoğrafla kaydet
• Av karnesi: kayıtlarında hangi saat, yem, rüzgar ve ay evresi öne çıkıyor, türlerin en büyüğü hangisi
• Paylaşım kartı: avını tek resim olarak paylaş; avlağının adı ve bölgesi karta yazılmaz
• Kayıtların yalnızca telefonunda saklanır; fotoğraflarıyla yedek al, geri yükle

REHBER
• Çizimli düğümler, ekipman listesi, havaya göre kıyafet, güvenlik ve ilk yardım

Hesap açman gerekmez, reklam yoktur.

Av puanı bir tahmindir, balık tutacağını garanti etmez. Bu uygulama resmî bir kurumun uygulaması değildir. Kuralların kaynağı Resmî Gazete'de yayımlanan 6/2 Numaralı Amatör Amaçlı Su Ürünleri Avcılığı Tebliği'dir: https://www.resmigazete.gov.tr. Avlanmadan önce İl Tarım ve Orman Müdürlüğü duyurularını kontrol et.

## Şimdilik metne konmayanlar
Bu özellikler çalışır hâle gelince metne eklenir:
- **Fotoğraftan tür tanıma:** `config.js` içinde `apiUrl` boş; kullanıcı kendi API anahtarını girmeden çalışmaz.
- **Pro abonelik ve 7 gün deneme:** `revenuecatKey` boş; satın alma kapalı, bütün özellikler açık.

## Kategori
Spor (alternatif: Yaşam tarzı). Etiketler: balıkçılık, hava durumu, harita.

## Görseller
- Uygulama simgesi (512×512): `ikon-512.png` (`scripts/ikon.mjs` üretir)
- Öne çıkan görsel (1024×500): `tanitim-1024x500.png`
- Telefon ekran görüntüleri (1080×1920, 8 adet): `ekran/` klasörü. Sıra: açılış, bugün, plan, harita, avlak kartı, karşılaştırma, tür puanı, türler.

Not: Ekran görüntüleri örnek hava verisiyle alındı; haritada rüzgâr bu yüzden kapalı. Tür fotoğrafları uygulama çalışırken Wikimedia'dan geldiği için burada çizim görünüyor; istersen telefonundan gerçek fotoğraflı ekranlar alıp değiştirebilirsin.

## Sürüm notları (en fazla 500 karakter)
Yepyeni görünüm, logo ve açılış.
• Tam ekran harita: akan rüzgâr, uydu, derinlik
• 167 avlak, 88'i kaynaklı
• Kendi avlaklarını kaydet, avlakları karşılaştır
• "Bugün gidilir mi?" önerisi, nedeniyle
• Av karnesi ve paylaşım kartı
• Gelgit bilgisi ve ana ekran widget'ı
• Tarif sayfasında kaydırma düzeltildi
Hata ve önerilerini bize yaz.
