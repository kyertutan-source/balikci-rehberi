// Ana ekran widget'ı ile köprü: uygulamanın gösterdiği hava özetini Android tarafına verir.
import { Capacitor, registerPlugin } from "@capacitor/core";

const native = Capacitor.getPlatform() === "android";
const Eklenti = registerPlugin("AvWidget");

export async function kaydet(ozet) {
  if (native) await Eklenti.kaydet({ veri: JSON.stringify(ozet) });
}
// Telefonun ana ekranı uygulama içinden widget eklemeyi destekliyor mu?
export async function eklenebilir() {
  return native && (await Eklenti.bilgi()).eklenebilir;
}
export async function ekle() {
  await Eklenti.ekle();
}
