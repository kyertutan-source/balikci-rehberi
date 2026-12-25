// Dokunma tepkisi: seçim, kayıt ve uyarıda kısa titreşim. Telefon ya da kullanıcı kapattıysa sessizce geçer.
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

const AD = "brh-titre";
export const acik = () => { try { return localStorage.getItem(AD) !== "0"; } catch (e) { return true; } };
export const sec = (v) => { try { localStorage.setItem(AD, v ? "1" : "0"); } catch (e) { /* saklanamazsa açık kalır */ } };
export function ver(tur) {
  if (!Capacitor.isNativePlatform() || !acik()) return;
  const p = tur === "tamam" ? Haptics.notification({ type: NotificationType.Success }) : tur === "sec" ? Haptics.impact({ style: ImpactStyle.Light }) : Haptics.impact({ style: ImpactStyle.Medium });
  p.catch(() => {});
}
