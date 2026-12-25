# Play Store mağaza kaydı

Play Console › Büyüme › Mağazadaki varlık › Ana mağaza kaydı bölümüne kopyala.

## Uygulama adı (en fazla 30 karakter)
Balıkçının Rehberi

## Kısa açıklama (en fazla 80 karakter)
Bugün gidilir mi? Canlı deniz sahnesi, avlak haritası, 112 tür ve av günlüğü

## Tam açıklama
Nereye gideyim, ne zaman çıkayım, neyi avlayayım? Balıkçının Rehberi; hava, dalga, ay ve sezonu birlikte değerlendirir, günün neden iyi ya da kötü olduğunu açıkça söyler.

BUGÜN
• "Bugün gidilir mi?" sorusuna tek sözle cevap, nedeniyle
• 24 saatlik kadranda günün iyi saatleri
• Rüzgar, hamle, dalga, yağış, gün doğumu ve batımı, ay evresi
• Uyarılar: kuvvetli lodos ve poyraz, yüksek dalga, gök gürültüsü, sis, don

DENİZ
• Denizin o saatki hâli hareketli sahnede: dalga ve balıkçı aynı ölçekte çizilir. Sahne tahminden çizilir, kamera görüntüsü değildir
• Saati kaydır, günün nasıl değişeceğini izle
• Dalga, rüzgâr dalgası, basınç, deniz seviyesi grafikleri ve 7 günlük dalga
• Gelgit saatleri: Ege ve Akdeniz kıyısı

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
• Harita, Uydu ya da Hibrit görünüm, internetsiz de açılır. En ayrıntılı uydu görüntüsü Antalya'da
• Renkli derinlik: denize dokun, yaklaşık aralığı gör. Kıyıya yakın yerlerde kaba tahmindir, seyir için kullanılmaz
• Rüzgâr tahmini haritada akar: şimdi, +3, +6 saat ve sabah (internet gerekir)
• 167 avlak: 88'inin kaynağı kartında yazar. Kalan 79'unun yeri yaklaşıktır, kaynağı yoktur; uygulama bunu belirtir
• Sınırı bilinen avcılığa kapalı alanlar çizili
• Bilinmeyen bilgi tahminle doldurulmaz, "Bilinmiyor" yazar

KENDİ AVLAKLARIN
• Avlağını haritada işaretle, bugün ve sonraki 3 günün kararını gör
• Avlakların telefonunda saklanır, bize ya da hava servisine gönderilmez; yedek dosyana eklenir

ANA EKRAN WIDGET'I
• Seçtiğin bölgenin av durumu, rüzgarı ve dalgası uygulamayı açmadan ana ekranında
• Tahmin eskiyse puan göstermez, bunu yazar

AV GÜNLÜĞÜ
• Avlarını yer, saat, yem, hava ve fotoğrafla kaydet
• Deniz izi: saatini yazdığın avın dalgası ve rüzgarı kaydına işlenir; benzer bir deniz gelirken Bugün ekranında görürsün
• Av karnesi: kayıtlarında hangi saat, yem ve rüzgar öne çıkıyor
• Paylaşım kartı: avını tek resim olarak paylaş; avlağının adı ve bölgesi karta yazılmaz
• Kayıtların yalnızca telefonunda saklanır; fotoğraflarıyla yedek al, geri yükle

REHBER
• Olta sende: şamandıra, spin, yemli dip ve zoka provası. Oltayı sen at, vuruşu hisset, tasmayı vur
• 20 hareketli avlanma sahnesi, deniz okuma, adım adım bağlanan düğümler
• Takım dolabı, ekipman listesi, havaya göre kıyafet, güvenlik ve ilk yardım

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
- Telefon ekran görüntüleri (1080×1920, 8 adet): `ekran/` klasörü. Sıra: bugün, deniz, olta, harita, avlak, rehber, grafik, tür.

Not: Ekran görüntüleri örnek hava verisiyle alındı. Tür fotoğrafları uygulama çalışırken Wikimedia'dan geldiği için burada çizim görünüyor; istersen telefonundan gerçek fotoğraflı ekranlar alıp değiştirebilirsin.

## Sürüm notları (en fazla 500 karakter)
Yeni logo ve açılış. Uygulama baştan sona yenilendi.
• Deniz ekranı: dalga ve rüzgâr tahmini hareketli sahnede, saat saat
• Bugün: 24 saatlik kadran ve tek sözlük karar
• Olta sende: oltayı kendin at, dene
• 20 hareketli avlanma sahnesi, deniz okuma, düğümler
• Haritada renkli derinlik ve bütün kıyılarda uydu
• Deniz izi: avının denizi kaydına işlenir
• Takım dolabı ve gece görünümü
Günlüğün ve avlakların olduğu gibi kalır.
