// Avlak haritasının ekran parçaları: ölçek, süzgeç, liste, kart başı ve deniz tabanı kesiti.
// Yalnız HTML üretir; durum ve olaylar index.html içindeki harita bölümündedir.
(function () {
  "use strict";
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const H = () => window.BRHarita;
  const say = (n, k = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: k, maximumFractionDigits: k });

  // Derinlik ölçeği. Dokunulan yerin aralığı çubukta işaretlenir; tek bir sayı gösterilmez.
  const YAZ = [0, 20, 50, 200, 1000];
  const olcek = () => `<div class="olc" style="background:${H().gecis()}"><i id="mlarl" hidden></i></div><div class="olcy">${YAZ.map((m) => `<span style="left:${H().yer(m)}%">${m ? say(m) : "0"}</span>`).join("")}<span style="left:100%">m</span></div>`;
  const aralik = (d) => { const a = H().yer(d.a), b = H().yer(Math.min(d.b, 4000)); return { left: a + "%", width: Math.max(b - a, 2) + "%" }; };

  // Süzgeç: kaynaklı / hepsi / kendi, tür ve bölge. Kapalı alanlar süzülmez.
  const KIYI = [["", "Bütün Türkiye", null], ["antalya", "Antalya", [[29.25, 35.95], [32.65, 37.0]]], ["ege", "Ege", [[25.9, 36.5], [28.9, 39.7]]], ["marmara", "Marmara", [[25.9, 39.7], [31.0, 41.7]]], ["karadeniz", "Karadeniz", [[30.9, 40.7], [41.6, 42.15]]], ["dogu", "Doğu Akdeniz", [[32.4, 35.9], [36.4, 37.0]]]];
  const kaynakli = (a) => a.durum === "kaynakli" || a.durum === "sahada";
  const suz = (L, f) => L.filter((a) => a.durum !== "ret" && (f.durum !== "kaynakli" || kaynakli(a)) && (!f.tip.length || f.tip.includes(a.tip)));
  const say2 = (L) => { const k = L.filter(kaynakli).length; return { n: L.length, k }; };
  const hap = (oz, ad, on, ek = "") => `<button type="button" class="shap" ${oz} aria-pressed="${!!on}">${ek}<span>${esc(ad)}</span></button>`;
  function suzgec(L, f, TIP) {
    const tip = Object.keys(TIP).filter((t) => L.some((a) => a.tip === t));
    return `<div class="sgr" role="group" aria-label="Kaynak durumu">${[["hepsi", "Hepsi"], ["kaynakli", "Yalnız kaynaklı"]].map(([k, ad]) => hap(`data-durum="${k}"`, ad, f.durum === k)).join("")}</div>
<div class="sgr kay" role="group" aria-label="Avlak türü">${hap('data-tip=""', "Her tür", !f.tip.length)}${tip.map((t) => hap(`data-tip="${t}"`, TIP[t], f.tip.includes(t), H() ? H().svg(t, 19) : "")).join("")}</div>`;
  }
  const kmYaz = (km) => (km < 1 ? "1 km'den yakın" : km < 10 ? say(km, 1) + " km" : say(Math.round(km)) + " km");
  const satir = (o, TIP, ben) => `<button type="button" class="lst" data-av="${esc(o.a.id)}"><span class="rz ${ben ? "ben" : kaynakli(o.a) ? "k" : "a"}">${H() ? H().svg(ben ? "" : o.a.tip) : ""}</span><span><b>${esc(o.a.ad)}</b><small>${ben ? "Kendi avlağın" : esc(TIP[o.a.tip] || "") + (kaynakli(o.a) ? " · Kaynaklı" : " · Yeri yaklaşık, doğrulanmadı")}</small></span><em>${kmYaz(o.km)}</em></button>`;

  // Açığa doğru deniz tabanı. Düşey ölçek abartılıdır; kıyıya 250 m'den yakın bölüm bilinmiyor diye boş bırakılır.
  const YON = ["kuzeye", "kuzeydoğuya", "doğuya", "güneydoğuya", "güneye", "güneybatıya", "batıya", "kuzeybatıya"];
  function kesit(k, olcum) {
    const W = 340, Y = 168, UST = 34, ALT = 142, N = k.N.filter((q) => q.m != null), en = Math.max(...N.map((q) => q.m)), KM = k.N[k.N.length - 1].km;
    const tavan = [20, 50, 100, 200, 500, 1000, 2000, 5000].find((m) => m >= en) || 5000;
    const x = (km) => (km / KM) * W, y = (m) => UST + (m / tavan) * (ALT - UST), bas = x(N[0].km);
    const P = N.map((q) => [x(q.km), y(q.m)]), taban = P.map(([a, b], i) => (i ? "L" : "M") + a.toFixed(1) + " " + b.toFixed(1)).join("");
    const cizgi = [tavan / 2, tavan], son = N[N.length - 1];
    const ds = [0, 0.25, 0.5, 0.75, 1].map((t) => `<stop offset="${t}" stop-color="${H().hex(t * tavan)}"/>`).join("");
    return `<figure class="kes"><figcaption><b>Açığa doğru deniz tabanı</b><span>${YON[Math.round(k.yon / 45) % 8]}, ${say(KM)} km</span></figcaption>
<svg viewBox="0 0 ${W} ${Y}" role="img" aria-label="Deniz tabanı kesiti: ${say(KM)} km açıkta yaklaşık ${bant(son.m)}"><defs><linearGradient id="kesd" x1="0" y1="${UST}" x2="0" y2="${ALT}" gradientUnits="userSpaceOnUse">${ds}</linearGradient><linearGradient id="kest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B48A"/><stop offset="1" stop-color="#7D6A48"/></linearGradient><pattern id="kesb" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" stroke="#5B7485" stroke-width="1.6" opacity=".55"/></pattern><clipPath id="kesk"><rect class="kesac" width="${W}" height="${Y}"/></clipPath></defs>
<rect y="${UST}" width="${bas.toFixed(1)}" height="${ALT - UST}" fill="url(#kesb)"/><g clip-path="url(#kesk)"><rect x="${bas.toFixed(1)}" y="${UST}" width="${(W - bas).toFixed(1)}" height="${ALT - UST}" fill="url(#kesd)"/><path d="${taban}V${Y}H${bas.toFixed(1)}z" fill="url(#kest)"/><path d="${taban}" fill="none" stroke="#FFF3D6" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>
<g class="kesdal"><path d="M-40 ${UST}${Array.from({ length: 11 }, () => "q10 -5 20 0t20 0").join("")}V${UST + 5}H-40z" fill="#fff" opacity=".85"/></g>
${cizgi.map((m) => `<g class="kesy"><path d="M${bas.toFixed(1)} ${y(m).toFixed(1)}H${W}" stroke="#fff" stroke-opacity=".45" stroke-dasharray="3 4"/><text x="${W - 5}" y="${(y(m) - 5).toFixed(1)}" text-anchor="end">${say(m)} m</text></g>`).join("")}
<g class="kesx"><text x="4" y="${Y - 7}">Kıyı</text><text x="${W / 2}" y="${Y - 7}" text-anchor="middle">${say(KM / 2, 1)} km</text><text x="${W - 5}" y="${Y - 7}" text-anchor="end">${say(KM)} km</text></g></svg>
<p>${olcum ? "Bu çevrede deniz ölçümü var, yine de 115 metrelik karelerin ortalaması." : "Kaba tahmin: burada ölçüm yok, gerçek taban çok farklı olabilir."} Taralı ilk 250 metre bilinmiyor. Yükseklik abartılı. Kaynak: EMODnet. Seyir için kullanılmaz.</p></figure>`;
  }
  const bant = (m) => { const E = [0, 20, 50, 100, 200, 500, 1000, 2000, 6000], i = E.findIndex((e) => e > m); return `${say(E[i - 1])} ile ${say(E[i])} m arası`; };
  window.BR_HRT = { olcek, aralik, KIYI, suz, say: say2, suzgec, satir, kesit, kaynakli };
})();
