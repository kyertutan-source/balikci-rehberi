// Alt menüde seçili sekmenin arkasında kayan hap. Sekmeyi değiştiren betik yalnız aria-current yazar, burası onu izler.
(function () {
  "use strict";
  const bar = document.getElementById("tabbar");
  if (!bar) return;
  const isik = document.createElement("i");
  isik.className = "isik";
  isik.setAttribute("aria-hidden", "true");
  bar.prepend(isik);
  function yerles() {
    const a = bar.querySelector("[aria-current=page]");
    if (!a || !a.offsetWidth) return;
    bar.style.setProperty("--x", a.offsetLeft + "px");
    bar.style.setProperty("--g", a.offsetWidth + "px");
    requestAnimationFrame(() => isik.classList.add("hazir")); // ilk yerleşme kaymadan olsun
  }
  new MutationObserver(yerles).observe(bar, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  // Telefonun yazı boyutu büyükse adlar birbirine giriyor: yalnız seçili sekmenin adı kalır
  const sigdir = () => { bar.classList.remove("dar"); bar.classList.toggle("dar", [...bar.querySelectorAll("a")].some((a) => { const y = a.querySelector("span"); return y && y.offsetWidth > a.offsetWidth; })); };
  new ResizeObserver(() => { sigdir(); yerles(); }).observe(bar);
  if (document.fonts) document.fonts.ready.then(() => { sigdir(); yerles(); });
  yerles();
  // Üst çubuğun boyu çentiğe ve yazı boyutuna göre değişir; altına yapışan sekmeler gerçek boyunu bilsin
  const ust = document.getElementById("appbar");
  if (ust) new ResizeObserver(() => { const b = ust.getBoundingClientRect().height; if (b) document.documentElement.style.setProperty("--ust", b + "px"); }).observe(ust, { box: "border-box" });
})();
