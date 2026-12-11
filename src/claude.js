// Fotoğraftan tür tanıma: Claude API'yi resmi SDK ile çağırır.
// API anahtarı yalnızca telefonda (localStorage) tutulur; depoya ya da koda yazılmaz.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function parseJson(text) {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e <= s) throw Object.assign(new Error("invalid_json"), { code: "invalid_json" });
  try { return JSON.parse(text.slice(s, e + 1)); }
  catch { throw Object.assign(new Error("invalid_json"), { code: "invalid_json" }); }
}

export async function identify({ apiKey, prompt, image, signal }) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 });
  const data = await toBase64(image);
  const media = /^image\/(jpeg|png|gif|webp)$/.test(image.type) ? image.type : "image/jpeg";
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
          { type: "image", source: { type: "base64", media_type: media, data } },
          { type: "text", text: prompt },
        ],
      }],
    }, { signal });
  } catch (e) {
    if (e instanceof Anthropic.APIUserAbortError || (e && e.name === "AbortError")) throw Object.assign(new Error("cancelled"), { code: "cancelled" });
    if (e instanceof Anthropic.AuthenticationError) throw Object.assign(new Error("bad_key"), { code: "bad_key" });
    if (e instanceof Anthropic.PermissionDeniedError) throw Object.assign(new Error("bad_key"), { code: "bad_key" });
    if (e instanceof Anthropic.RateLimitError) throw Object.assign(new Error("rate_limited"), { code: "rate_limited" });
    if (e instanceof Anthropic.BadRequestError) throw Object.assign(new Error("image_rejected"), { code: "image_rejected", detail: e.message });
    if (e instanceof Anthropic.APIConnectionError) throw Object.assign(new Error("offline"), { code: "offline" });
    throw e;
  }
  if (res.stop_reason === "refusal") throw Object.assign(new Error("refused"), { code: "refused" });
  const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
  return parseJson(text);
}
