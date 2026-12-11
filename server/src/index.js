// Balıkçının Rehberi sunucusu: Pro abonelerin fotoğraftan tür tanıma isteklerini Claude'a iletir.
// Claude API anahtarı yalnızca burada (Cloudflare secret) durur; uygulamaya hiç gitmez.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";
const MAX_IMG = 3_000_000; // base64 karakter
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
};
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...cors } });
const fail = (code, status) => json({ error: code }, status);

async function isPro(env, uid) {
  const r = await fetch("https://api.revenuecat.com/v1/subscribers/" + encodeURIComponent(uid), {
    headers: { authorization: "Bearer " + env.REVENUECAT_SECRET },
  });
  if (!r.ok) return false;
  const e = ((await r.json()).subscriber || {}).entitlements || {};
  const pro = e.pro;
  return !!pro && (!pro.expires_date || new Date(pro.expires_date) > new Date());
}

function prompt(species) {
  return "Türkiye'nin denizlerindeki, göllerindeki ve akarsularındaki balık ve su ürünleri konusunda uzman bir balıkçı ve biyologsun. Ekteki fotoğraftaki canlıyı tanı.\n\n" +
    "Rehberdeki türler (id = ad (latince)):\n" + species.join("\n") +
    "\n\nCanlı bu listedeyse id alanına listedeki id'yi yaz; listede yoksa id null olsun ve adını yine yaz. Yalnızca şu JSON nesnesini döndür, başka metin yazma:\n" +
    "{\"id\": \"listeden id ya da null\", \"ad\": \"Türkçe yaygın adı\", \"latin\": \"bilimsel adı\", \"guven\": 0-100 arası tam sayı, \"neden\": \"fotoğrafta gördüğün ayırt edici özellikler, en fazla 2 cümle\", \"benzer\": [{\"ad\": \"karışabilecek tür\", \"fark\": \"nasıl ayırt edilir, kısa\"}], \"boy_cm\": tahmini boy sayı ya da null, \"uyari\": \"zehirli, zehirli dikenli, korunan ya da avı yasak, istilacı ise kısa Türkçe uyarı; yoksa boş metin\"}\n" +
    "Fotoğrafta balık ya da su ürünü yoksa id null, ad boş metin olsun ve neden alanında açıkla. Tüm metinler Türkçe olsun.";
}

async function identify(req, env) {
  let b;
  try { b = await req.json(); } catch { return fail("bad_request", 400); }
  const uid = String(b.uid || "");
  const species = Array.isArray(b.species) ? b.species : [];
  const media = /^image\/(jpeg|png|webp)$/.test(b.media) ? b.media : "image/jpeg";
  if (!uid || uid.length > 200) return fail("bad_request", 400);
  if (typeof b.image !== "string" || !b.image || b.image.length > MAX_IMG) return fail("image_rejected", 400);
  if (species.length > 150 || species.some((s) => typeof s !== "string" || s.length > 120 || /[\n\r]/.test(s))) return fail("bad_request", 400);

  if (!(await isPro(env, uid))) return fail("not_pro", 403);

  const ay = new Date().toISOString().slice(0, 7);
  const qk = "q:" + uid + ":" + ay;
  const used = parseInt((await env.BR.get(qk)) || "0", 10);
  const limit = parseInt(env.AYLIK_KOTA || "100", 10);
  if (used >= limit) return json({ error: "quota", limit }, 429);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 2 });
  let res;
  try {
    res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      thinking: { type: "adaptive" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: media, data: b.image } },
          { type: "text", text: prompt(species) },
        ],
      }],
    });
  } catch (e) {
    if (e instanceof Anthropic.BadRequestError) return fail("image_rejected", 400);
    if (e instanceof Anthropic.RateLimitError) return fail("rate_limited", 429);
    return fail("upstream", 502);
  }
  if (res.stop_reason === "refusal") return fail("refused", 422);
  const text = res.content.filter((c) => c.type === "text").map((c) => c.text).join("");
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  let out;
  try { out = JSON.parse(text.slice(s, e + 1)); } catch { return fail("invalid_json", 502); }
  await env.BR.put(qk, String(used + 1), { expirationTtl: 60 * 60 * 24 * 40 });
  return json({ result: out, used: used + 1, limit });
}

// Google Play'in yapay zekâ içeriği kuralı: kullanıcı hatalı sonucu bildirebilmeli.
async function report(req, env) {
  let b;
  try { b = await req.json(); } catch { return fail("bad_request", 400); }
  const rec = {
    at: new Date().toISOString(),
    uid: String(b.uid || "").slice(0, 200),
    result: JSON.stringify(b.result || {}).slice(0, 2000),
    note: String(b.note || "").slice(0, 600),
  };
  await env.BR.put("r:" + rec.at + ":" + crypto.randomUUID(), JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 180 });
  return json({ ok: true });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const { pathname } = new URL(req.url);
    if (req.method === "POST" && pathname === "/identify") return identify(req, env);
    if (req.method === "POST" && pathname === "/report") return report(req, env);
    if (pathname === "/") return json({ ok: true, ad: "Balıkçının Rehberi sunucusu" });
    return fail("not_found", 404);
  },
};
