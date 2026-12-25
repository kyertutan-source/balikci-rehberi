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
  new ResizeObserver(yerles).observe(bar);
  yerles();
})();
