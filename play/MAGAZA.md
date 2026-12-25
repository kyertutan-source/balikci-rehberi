# Play Store mağaza kaydı

Play Console › Büyüme › Mağazadaki varlık › Ana mağaza kaydı bölümüne kopyala.

## Uygulama adı (en fazla 30 karakter)
Balıkçının Rehberi

## Kısa açıklama (en fazla 80 karakter)
112 tür, av takvimi, hava ve deniz durumu, internetsiz harita ve av günlüğü

## Tam açıklama
Nereye gideyim, ne zaman çıkayım, neyi avlayayım? Balıkçının Rehberi; hava, dalga, ay ve sezonu birlikte değerlendirir, günün neden iyi ya da kötü olduğunu açıkça söyler.

BUGÜN
• Günün av puanı ve nedenleri
• Rüzgar, hamle, dalga, yağış, gün doğumu ve batımı, ay evresi
• Uyarılar: kuvvetli lodos ve poyraz, yüksek dalga, ölü dalga, gök gürültüsü, sis, don
• Saatlik, 10 günlük tahmin ve 30 günlük ay takvimi

AV PLANLAYICI
• Çevrendeki ilçelerin önümüzdeki 3 gününü karşılaştırır
• Gün, saat ve tür önerir, nedenini yazar

112 TÜR
• Deniz, göl ve akarsu türleri
• Türe özel av puanı: sezon, rüzgar, dalga, basınç, su sıcaklığı ve ay
• Kıyıdan ve tekneden teknikler, takım, yem ve alternatif yemler
• Asgari boy, günlük limit ve yasak dönemler; Eylül 2026 tebliğ değişikliği işlendi
• Adım adım tarifler

HARİTA
• İnternetsiz açılan kıyı haritası; ayrıntılı kıyı şimdilik Antalya
• Kıyı, göl, baraj ve akarsulardan 101 avlak. Antalya'daki 15 avlağın kaynağı kartında yazar. Kalan 86 avlağın yeri yaklaşıktır ve henüz doğrulanmadı; uygulama bunu açıkça belirtir
• Bilinmeyen bilgi tahminle doldurulmaz, "Bilinmiyor" yazar
• Yakınımda: yemci, av bayisi, hastane ve eczaneyi Google Haritalar'da bul

AV GÜNLÜĞÜ
• Avlarını yer, yem, hava ve fotoğrafla kaydet, istersen paylaş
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
- Uygulama simgesi (512×512): `ikon-512.png`
- Öne çıkan görsel (1024×500): `tanitim-1024x500.png`
- Telefon ekran görüntüleri (1080×1920, 8 adet): `ekran/` klasörü. Sıra: açılış, bugün, plan, avlak, tür skoru, türler, tür tanıma, düğüm.

**Yenilenmesi gerekenler:** `04-avlak` (eski harita, avlak puanı ve yol tarifi gösteriyor), `06-turler` (73 tür yazıyor), `07-tur-tanima` (özellik henüz açık değil). `01-acilis` da eski sayıyı gösterebilir. Yeni tema bitince hepsi yeniden alınmalı.

Not: Ekran görüntüleri örnek hava verisiyle alındı. Tür fotoğrafları uygulama çalışırken Wikimedia'dan geldiği için burada çizim görünüyor; istersen telefonundan gerçek fotoğraflı ekranlar alıp değiştirebilirsin.

## Sürüm notları (1.0.49)
Yenilikler: internetsiz açılan avlak haritası, Antalya'da 15 kaynaklı avlak, av günlüğü için fotoğraflı yedek alma ve geri yükleme, güncel av kuralları, 112 tür. Hata ve önerilerini bize yaz.
