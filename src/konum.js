// Konum: telefonda Capacitor Geolocation, tarayıcıda navigator.geolocation.
// Yakındaki dükkanlar için yaklaşık konum yeterli; avlak kaydederken hassas: true ile taze GPS konumu istenir.
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";

export async function getPosition(hassas = false) {
  const secenek = hassas ? { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 } : { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 };
  if (Capacitor.isNativePlatform()) {
    let p = await Geolocation.checkPermissions();
    if (p.coarseLocation !== "granted" && p.location !== "granted") {
      p = await Geolocation.requestPermissions({ permissions: ["coarseLocation", "location"] });
    }
    if (p.coarseLocation !== "granted" && p.location !== "granted") throw Object.assign(new Error("denied"), { code: "denied" });
    const r = await Geolocation.getCurrentPosition(secenek);
    return { lat: r.coords.latitude, lon: r.coords.longitude, acc: r.coords.accuracy };
  }
  if (!navigator.geolocation) throw Object.assign(new Error("unavailable"), { code: "unavailable" });
  return new Promise((res, rej) => navigator.geolocation.getCurrentPosition(
    (r) => res({ lat: r.coords.latitude, lon: r.coords.longitude, acc: r.coords.accuracy }),
    (e) => rej(Object.assign(new Error("denied"), { code: e && e.code === 1 ? "denied" : "unavailable" })),
    secenek,
  ));
}
