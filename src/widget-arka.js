// Uygulama kapalıyken widget'ı yenileyen kod. WidgetIsi.java bunu görünmeyen bir WebView'da çalıştırır.
// Uygulamayla aynı hava ve karar dosyalarını kullanır; av günlüğüne ve ayarlara hiç dokunmaz.
import "../www/data/bolgeler.js";
import "../www/data/skor.js";
import "../www/data/uyarilar.js";
import "../www/data/karar.js";
import "../www/data/hava.js";

async function al(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const y = await fetch(u, { signal: c.signal });
    if (!y.ok) throw new Error("http " + y.status);
    return await y.json();
  } catch (e) {
    throw new Error(`${new URL(u).hostname}: ${e.message}`);
  } finally { clearTimeout(t); }
}

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export async function calis(bolgeId) {
  const r = window.BR_REG.find((x) => x.id === bolgeId);
  if (!r) throw new Error("bölge yok");
  const u = window.BR_HAVA.adresler(r);
  // Deniz kıyısında dalga alınamazsa bir kez daha denenir, yine olmazsa sonuç yazılmaz: dalgasız hesap ölü dalga uyarısını
  // kaçırır ve günü olduğundan iyi gösterir. Widget o sürede önceki tahmini, saatiyle birlikte gösterir.
  const [f, m] = await Promise.all([al(u.hava), u.deniz ? al(u.deniz).catch(() => bekle(3000).then(() => al(u.deniz))) : null]);
  const o = window.BR_HAVA.ozet(r, f, m, Date.now());
  if (!o.gunler.length) throw new Error("tahmin eksik");
  return o;
}
