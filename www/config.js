// Mağaza ve sunucu ayarları. Hepsi herkese açık değerlerdir, gizli anahtar BURAYA YAZILMAZ.
// revenuecatKey boşsa uygulama test modunda çalışır (Pro açık, tür tanıma Ayarlar'daki anahtarla).
window.BR_CONFIG = {
  revenuecatKey: "",      // RevenueCat › Project › API keys › Google Play "goog_..." (herkese açık SDK anahtarı)
  apiUrl: "",             // Tür tanıma sunucusu, örn. https://balikci-rehberi.<hesap>.workers.dev
  privacyUrl: "",         // Gizlilik politikasının herkese açık adresi
  monthlyFallback: "49 TL / ay",
  annualFallback: "349 TL / yıl"
};
