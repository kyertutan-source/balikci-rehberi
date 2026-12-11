// Konum: telefonda Capacitor Geolocation, tarayıcıda navigator.geolocation.
// Yaklaşık konum yeterli (yakındaki dükkanlar için).
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";

export async function getPosition() {
  if (Capacitor.isNativePlatform()) {
    let p = await Geolocation.checkPermissions();
    if (p.coarseLocation !== "granted" && p.location !== "granted") {
      p = await Geolocation.requestPermissions({ permissions: ["coarseLocation", "location"] });
    }
    if (p.coarseLocation !== "granted" && p.location !== "granted") throw Object.assign(new Error("denied"), { code: "denied" });
    const r = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    return { lat: r.coords.latitude, lon: r.coords.longitude, acc: r.coords.accuracy };
  }
  if (!navigator.geolocation) throw Object.assign(new Error("unavailable"), { code: "unavailable" });
  return new Promise((res, rej) => navigator.geolocation.getCurrentPosition(
    (r) => res({ lat: r.coords.latitude, lon: r.coords.longitude, acc: r.coords.accuracy }),
    (e) => rej(Object.assign(new Error("denied"), { code: e && e.code === 1 ? "denied" : "unavailable" })),
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
  ));
}
