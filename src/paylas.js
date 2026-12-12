// Paylaş: av kaydını ve fotoğrafını telefonun paylaşım menüsüyle gönderir.
// Telefonda: fotoğraf önbellek klasörüne yazılır, Capacitor Share ile paylaşılır.
// Tarayıcıda: Web Share API (dosya destekliyse fotoğrafla), yoksa metin panoya kopyalanır.
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import { Filesystem, Directory } from "@capacitor/filesystem";

function base64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] || "");
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

// { title, text, blob?, name? } → "shared" | "copied" | "cancelled"
export async function share({ title, text, blob, name }) {
  if (Capacitor.isNativePlatform()) {
    const files = [];
    if (blob) {
      const ext = (blob.type || "").includes("png") ? "png" : "jpg";
      const path = `paylas/${(name || "av").replace(/[^a-z0-9_-]/gi, "_")}.${ext}`;
      const w = await Filesystem.writeFile({ path, data: await base64(blob), directory: Directory.Cache, recursive: true });
      files.push(w.uri);
    }
    try {
      await Share.share({ title, text, files: files.length ? files : undefined, dialogTitle: "Paylaş" });
      return "shared";
    } catch (e) {
      if (/cancel/i.test(String(e && e.message))) return "cancelled";
      throw e;
    }
  }
  if (navigator.share) {
    const data = { title, text };
    if (blob) {
      const f = new File([blob], (name || "av") + ((blob.type || "").includes("png") ? ".png" : ".jpg"), { type: blob.type || "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f];
    }
    try { await navigator.share(data); return "shared"; } catch (e) { if (e && e.name === "AbortError") return "cancelled"; }
  }
  await navigator.clipboard.writeText(text);
  return "copied";
}
