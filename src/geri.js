// Android geri tuşu: bir üst sayfaya döner, ana ekranda uygulamadan çıkar.
// handler() true dönerse geri tuşu uygulama içinde işlendi demektir.
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

export function init(handler) {
  if (!Capacitor.isNativePlatform()) return;
  App.addListener("backButton", () => {
    let handled = false;
    try { handled = handler(); } catch (e) { handled = false; }
    if (!handled) App.exitApp();
  });
}
