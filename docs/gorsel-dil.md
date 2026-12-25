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
