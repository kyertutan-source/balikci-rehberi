// Pro abonelik (RevenueCat + Google Play Billing) ve yerel bildirimler.
// www/config.js içindeki revenuecatKey boşsa uygulama "test modu"nda çalışır: Pro özellikleri açıktır.
import { Capacitor } from "@capacitor/core";
import { Purchases, PURCHASES_ERROR_CODE } from "@revenuecat/purchases-capacitor";
import { LocalNotifications } from "@capacitor/local-notifications";

const ENT = "pro"; // RevenueCat'teki yetki (entitlement) kimliği
const CFG = window.BR_CONFIG || {};
const native = Capacitor.isNativePlatform();
const testMode = !CFG.revenuecatKey || !native;

let state = { pro: testMode, until: null, manageUrl: null, userId: null };
let listeners = [];
const emit = () => listeners.forEach((f) => { try { f(state); } catch (e) { /* yok say */ } });

function fromInfo(info) {
  const e = info && info.entitlements && info.entitlements.active && info.entitlements.active[ENT];
  state = { ...state, pro: !!e, until: e ? e.expirationDate : null, manageUrl: info ? info.managementURL : null };
  try { localStorage.setItem("brh-pro", JSON.stringify({ pro: state.pro, until: state.until })); } catch (er) { /* yok say */ }
  emit();
}

export async function init() {
  if (testMode) { emit(); return state; }
  // Çevrimdışı açılışta son bilinen durumu kullan; süresi geçmişse kapat
  try {
    const c = JSON.parse(localStorage.getItem("brh-pro") || "null");
    if (c && c.pro && (!c.until || new Date(c.until) > new Date())) state = { ...state, pro: true, until: c.until };
  } catch (e) { /* yok say */ }
  emit();
  try {
    await Purchases.configure({ apiKey: CFG.revenuecatKey });
    state.userId = (await Purchases.getAppUserID()).appUserID;
    await Purchases.addCustomerInfoUpdateListener(fromInfo);
    fromInfo((await Purchases.getCustomerInfo()).customerInfo);
  } catch (e) { /* çevrimdışı: önbellekteki durum geçerli */ }
  return state;
}

export const get = () => state;
export const onChange = (f) => { listeners.push(f); };
export const isTest = () => testMode;

export async function offerings() {
  if (testMode) return null;
  const o = await Purchases.getOfferings();
  const cur = o.current;
  if (!cur) return null;
  const pick = (p) => p && {
    id: p.identifier,
    price: p.product.priceString,
    trial: !!(p.product.defaultOption && p.product.defaultOption.freePhase),
    pkg: p,
  };
  return { monthly: pick(cur.monthly), annual: pick(cur.annual) };
}

export async function buy(pkg) {
  try {
    const r = await Purchases.purchasePackage({ aPackage: pkg });
    fromInfo(r.customerInfo);
    return { ok: state.pro };
  } catch (e) {
    if (e && (e.userCancelled || e.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)) return { ok: false, cancelled: true };
    return { ok: false, error: (e && e.message) || "Satın alma tamamlanamadı." };
  }
}

export async function restore() {
  if (testMode) return state;
  const r = await Purchases.restorePurchases();
  fromInfo(r.customerInfo);
  return state;
}

export async function userId() {
  if (state.userId) return state.userId;
  if (testMode) return "test";
  state.userId = (await Purchases.getAppUserID()).appUserID;
  return state.userId;
}

// İyi av günü bildirimleri: hava yüklenince önümüzdeki günlerden puanı yüksek olanlar için
// bir önceki akşam 20:00'de hatırlatma kurar. days: [{date: Date, score, title, body}]
export async function scheduleGoodDays(days) {
  if (!native) return { ok: false };
  let p = await LocalNotifications.checkPermissions();
  if (p.display === "prompt" || p.display === "prompt-with-rationale") p = await LocalNotifications.requestPermissions();
  if (p.display !== "granted") return { ok: false, denied: true };
  const pend = await LocalNotifications.getPending();
  const old = pend.notifications.filter((n) => n.id >= 1000 && n.id < 1100).map((n) => ({ id: n.id }));
  if (old.length) await LocalNotifications.cancel({ notifications: old });
  const now = Date.now();
  const list = days.map((d, i) => {
    const at = new Date(d.date); at.setDate(at.getDate() - 1); at.setHours(20, 0, 0, 0);
    return { id: 1000 + i, title: d.title, body: d.body, schedule: { at, allowWhileIdle: true }, isExactNotification: false };
  }).filter((n) => n.schedule.at.getTime() > now);
  if (list.length) await LocalNotifications.schedule({ notifications: list });
  return { ok: true, count: list.length };
}

export async function cancelGoodDays() {
  if (!native) return;
  const pend = await LocalNotifications.getPending();
  const old = pend.notifications.filter((n) => n.id >= 1000 && n.id < 1100).map((n) => ({ id: n.id }));
  if (old.length) await LocalNotifications.cancel({ notifications: old });
}
