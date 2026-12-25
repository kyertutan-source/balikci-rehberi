// Av günlüğü ve kayıtlı avlak yedeği. Telefonda dosya ya Belgeler klasörüne yazılır (uygulama silinince kalır)
// ya da paylaşım menüsüyle Drive gibi bir yere gönderilir. Tarayıcıda dosya indirilir.
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { yedekYaz, yedekOku, fotolariOku, avlakTemizle, takimTemizle } from "./yedek-bicim.js";

export { yedekOku, fotolariOku, avlakTemizle, takimTemizle };

const KLASOR = "BalikcininRehberi";
function dosyaAdi() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return `balikci-yedek-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.json`;
}

// Dosyayı parça parça yazar, sonra boyutunu kontrol eder. Yarım dosya bırakmaz.
async function dosyayaYaz(directory, klasor, kayitlar, avlaklar, fotoAl, takimlar) {
  const path = `${klasor}/${dosyaAdi()}`;
  try {
    let uri = null;
    const r = await yedekYaz(kayitlar, avlaklar, fotoAl, async (data) => {
      const o = { path, data, directory, encoding: Encoding.UTF8, recursive: true };
      if (uri === null) uri = (await Filesystem.writeFile(o)).uri; else await Filesystem.appendFile(o);
    }, takimlar);
    const st = await Filesystem.stat({ path, directory });
    if (Number(st.size) !== r.bayt) throw new Error("Yedek dosyası eksik yazıldı");
    return { ...r, path, uri };
  } catch (e) {
    await Filesystem.deleteFile({ path, directory }).catch(() => {});
    throw e;
  }
}

// → { nerede: "belgeler" | "indirme", path, kayit, foto, eksik, bayt }
export async function telefonaYedekle(kayitlar, avlaklar, fotoAl, takimlar) {
  if (Capacitor.isNativePlatform()) return { nerede: "belgeler", ...(await dosyayaYaz(Directory.Documents, KLASOR, kayitlar, avlaklar, fotoAl, takimlar)) };
  const parcalar = [], path = dosyaAdi();
  const r = await yedekYaz(kayitlar, avlaklar, fotoAl, async (s) => { parcalar.push(s); }, takimlar);
  const a = document.createElement("a"), u = URL.createObjectURL(new Blob(parcalar, { type: "application/json" }));
  a.href = u; a.download = path; a.click();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  return { nerede: "indirme", path, ...r };
}

// → { nerede: "paylasim" | "vazgecildi", ... }. Android dosyanın gerçekten kaydedildiğini bildirmez.
export async function yedekGonder(kayitlar, avlaklar, fotoAl, takimlar) {
  await Filesystem.rmdir({ path: "yedek", directory: Directory.Cache, recursive: true }).catch(() => {});
  const r = await dosyayaYaz(Directory.Cache, "yedek", kayitlar, avlaklar, fotoAl, takimlar);
  try {
    await Share.share({ title: "Balıkçının Rehberi yedeği", files: [r.uri], dialogTitle: "Yedeği nereye kaydedeyim?" });
    return { nerede: "paylasim", ...r };
  } catch (e) {
    if (/cancel/i.test(String(e && e.message))) return { nerede: "vazgecildi", ...r };
    throw e;
  }
}
export const gonderebilir = () => Capacitor.isNativePlatform();
