// Görünüm: açık (varsayılan), gece ya da telefonun ayarına uy. Telefonun üst ve alt çubuğundaki yazılar da buna göre renk değiştirir.
import { Capacitor, SystemBars, SystemBarsStyle, registerPlugin } from "@capacitor/core";

const Zemin = registerPlugin("Zemin");
const AD = "brh-gorunum", koyu = matchMedia("(prefers-color-scheme: dark)");
export const oku = () => { try { const v = localStorage.getItem(AD); return v === "gece" || v === "oto" ? v : "acik"; } catch (e) { return "acik"; } };
// Açılış lacivert: bitene kadar çubukların arkası lacivert, yazıları beyaz kalır (www/acilis.js "brh-acildi" ile haber verir)
let acilis = true;
const acildi = () => { if (acilis) { acilis = false; document.documentElement.classList.remove("acilis"); uygula(); } };
addEventListener("brh-acildi", acildi);
setTimeout(acildi, 6000);
// Android'in açılış ekranı ilk kare çizilene kadar durur, araya boş ekran girmez
const hazir = () => { if (Capacitor.isNativePlatform()) Zemin.hazir().catch(() => {}); };
addEventListener("brh-cizildi", hazir); addEventListener("brh-acildi", hazir);
export function uygula() {
  const v = oku(), gece = v === "gece" || (v === "oto" && koyu.matches);
  document.documentElement.toggleAttribute("data-gece", gece);
  const m = document.querySelector("meta[name=theme-color]");
  if (m) m.content = gece ? "#071726" : "#FFFFFF";
  if (Capacitor.isNativePlatform()) Zemin.sec({ gece, acilis }).catch(() => {}).then(() => SystemBars.setStyle({ style: gece || acilis ? SystemBarsStyle.Dark : SystemBarsStyle.Light })).catch(() => {});
}
export function sec(v) { try { localStorage.setItem(AD, v); } catch (e) { /* saklanamazsa bu açılışta geçerli */ } uygula(); }
koyu.addEventListener("change", uygula);
uygula();
