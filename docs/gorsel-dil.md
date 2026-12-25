# Ortak görsel dil

Kaynak: `www/tema.css`, "Ortak görsel dil" bölümü. Beyaz zemin ve deniz mavileri (Derinlik) varsayılandır; gece görünümü isteğe bağlıdır ve yalnız değişkenleri değiştirir.

- Yüzey: sayfa `--bg`, düz kutu `--card`, gölgeli kart `.kart` (`--yuz`, `--golge`, `--kenar`), kart içi kutu `--yuz2`. Köşe `--r-k` 20, `--r-s` 10, hap 99.
- Kart: `<section class="kart"><h3 class="kartb"><svg/>Başlık</h3>…<p class="not">Açıklama</p></section>`
- Değer: `<div class="olculer"><div class="olcu"><span>Dalga</span><b>1,2 m</b></div></div>`
- Seçim ve harita üstü düğme: `.hap` (`aria-pressed`), ana düğme `.btn`, ikincil `.btn.g`.
- Hareket: dokunma `--t1`, geçiş `--t2`, giriş `--t3`, grafik/sayı `--t4`; eğri `--yay`, küçük zıplama `--yayli`. Kart listesi `.giris`. Hepsi `prefers-reduced-motion` ile durur; tuval sahneleri de tek kare çizmeli, ekranda değilken durmalı.
- Grafik: `--g-dalga` (düz), `--g-rdalga` (kesik), `--g-ruzgar`, `--g-seviye`, `--g-basinc`; ızgara `--g-izgara`, yazı `--g-eksen`, gündüz/gece bandı `--g-gunduz`/`--g-gece`, şimdi çizgisi `--g-simdi`.
- Çizim: su `--d1`–`--d5` (gecede ters döner; sahnenin içinde sabit kalsın istiyorsan kendi mavini kullan), kum `--s-kum`/`--s-kum2`, kaya `--s-kaya`/`--s-kaya2`, şamandıra `--s-kirmizi`/`--s-beyaz`. Turuncu ve kırmızı arayüzde uyarı ve yasağa ayrılıdır.
- Gece: `:root[data-gece]`. Sabit `#fff` zemin ya da koyu yazı yazma; `--yuz` ve `--ink` kullan.

## Rehber çizimleri

- Bölüm simgesi: `BR_SIMGE.kutu("knots")` (`www/simge.js`, renkler `--i1`–`--i4`, `--ik`, `--ir`). Yeni simge 64 birimlik, katmanlı ve aynı renklerle çizilir.
- Tür çizimi: `BR_REHBER.resim(id)` (`<img>` adresi) ya da tuvalde `BR_CIZIM.yuz(...)` (`www/data/balik-cizim.js`).
- Av sahnesi: `BR_STIL.kur(tuval, id, ayar)` (`www/stil-sahne.js`), düğüm: `BR_DUGUM_SAHNE.kur(...)` (`www/dugum-sahne.js`).
- Sahne görünmeyince ve üstünde pencere açıkken durur; azaltılmış harekette tek kare çizer.
- Olta sende (av provası): kurallar `www/data/prova-motor.js` (çizimden bağımsız, `test/prova.test.mjs`), ekran `www/prova.js`. Açmak için `BR_PROVA.ac(teknik, türId)` ya da `data-prova` düğmesi. Dalga, rüzgâr ve türler gerçek tahmin ve takvimden, balığın yeri, gücü ve boyu temsilîdir; ekranda böyle yazar. Yavaş telefonda çözünürlük kendiliğinden düşer.
- Bütün çizimler özgündür. Yeni tür eklenince çizimi de eklenmeli; `test/rehber.test.mjs` eksik çizimi yakalar.

## Bugün ve Deniz izi

- Bugün ekranı (`www/bugun.js`, `www/bugun.css`): 24 saatlik kadran, gün şeridi, deniz izi kartı. Karar metni her zaman `BR_KARAR`'dan gelir; kadran yeni bir puan üretmez.
- Deniz izi: bir saatin denizi `BR_IZ.yap(...)` ile küçük bir kayda, `BR_IZC.svg(iz, boy)` ile halkalara döner. Halkaları dalga oyar, rüzgâr estiği yöne çeker, dış çemberdeki nokta saati gösterir. Aynı kayıt her yerde aynı çizimi verir.
- Benzerlik "6 koşuldan 5 tanesi benzer" diye yazılır. Yüzde, puan ya da balık sözü olarak gösterilmez; aynı denizde balık çıkmayan av varsa o da yazılır.
- Eksik ölçüm uydurulmaz: o saatin tahmini telefonda yoksa iz çizilmez.
- Titreşim: `BRTitre.sec()` seçim, `BRTitre.ver()` kayıt. Ayarlardan kapanır.
