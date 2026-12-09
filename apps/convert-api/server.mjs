// convert-api: turns a dashboard screenshot into a Agentic DS layout.
//
// POST /api/convert  { image: "data:image/png;base64,…" }
//   → 200 { layout, provider, ms }  |  4xx/5xx { error }
// GET  /healthz      → "ok"
//
// The image goes to a chain of free vision models (Gemini, Groq, Cloudflare,
// OpenRouter). A provider with no key is skipped; one that errors, times out,
// hits its limit or returns an unusable layout hands the image to the next.
// Nothing is stored: no image, no layout, only one log line per request.
//
// Environment (set in Coolify, never committed):
//   GEMINI_API_KEY, GROQ_API_KEY, CF_ACCOUNT_ID + CF_API_TOKEN, OPENROUTER_API_KEY
//   ALLOWED_ORIGINS   comma-separated site origins allowed to call this API
//   optional: GEMINI_MODEL, GROQ_MODEL, CF_MODEL, OPENROUTER_MODEL, PORT,
//             LIMIT_PER_HOUR (5), LIMIT_PER_DAY (20), LIMIT_GLOBAL_DAY (800)

import { createServer } from "node:http";
import { LAYOUT_PROMPT, normalizeLayout, parseModelJson } from "./layout-schema.mjs";

const env = process.env;
const PORT = Number(env.PORT || 8787);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 25_000;
const ORIGINS = (env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
const LIMIT_HOUR = Number(env.LIMIT_PER_HOUR || 5);
const LIMIT_DAY = Number(env.LIMIT_PER_DAY || 20);
const LIMIT_GLOBAL = Number(env.LIMIT_GLOBAL_DAY || 800);

// ── Providers ────────────────────────────────────────────────────────────────

/** OpenAI-style chat body with one image, shared by Groq, Cloudflare and OpenRouter. */
const chatBody = (model, dataUrl) => ({
  model,
  temperature: 0,
  max_tokens: 4096,
  messages: [
    {
      role: "user",
      content: [
        { type: "text", text: LAYOUT_PROMPT },
        { type: "image_url", image_url: { url: dataUrl } },
      ],
    },
  ],
});

const chatText = (json) => json?.choices?.[0]?.message?.content ?? "";

const PROVIDERS = [
  {
    name: "gemini",
    ready: () => Boolean(env.GEMINI_API_KEY),
    async call({ mime, base64 }, signal) {
      const model = env.GEMINI_MODEL || "gemini-flash-lite-latest";
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: LAYOUT_PROMPT }, { inline_data: { mime_type: mime, data: base64 } }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json" },
        }),
      });
      const json = await readJson(res);
      return json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    },
  },
  {
    name: "groq",
    ready: () => Boolean(env.GROQ_API_KEY),
    async call({ dataUrl }, signal) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${env.GROQ_API_KEY}` },
        body: JSON.stringify(chatBody(env.GROQ_MODEL || "qwen/qwen3.8-27b", dataUrl)),
      });
      return chatText(await readJson(res));
    },
  },
  {
    name: "cloudflare",
    ready: () => Boolean(env.CF_ACCOUNT_ID && env.CF_API_TOKEN),
    async call({ dataUrl }, signal) {
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/ai/v1/chat/completions`, {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${env.CF_API_TOKEN}` },
        body: JSON.stringify(chatBody(env.CF_MODEL || "@cf/meta/llama-3.2-11b-vision-instruct", dataUrl)),
      });
      return chatText(await readJson(res));
    },
  },
  {
    name: "openrouter",
    ready: () => Boolean(env.OPENROUTER_API_KEY),
    async call({ dataUrl }, signal) {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal,
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          "x-title": "Agentic DS screenshot demo",
        },
        body: JSON.stringify(chatBody(env.OPENROUTER_MODEL || "openrouter/free", dataUrl)),
      });
      return chatText(await readJson(res));
    },
  },
];

async function readJson(res) {
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

/** Tries each ready provider in order until one returns a usable layout. */
export async function convert(image, providers = PROVIDERS) {
  const tried = [];
  for (const provider of providers) {
    if (!provider.ready()) continue;
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const text = await provider.call(image, controller.signal);
      const layout = normalizeLayout(parseModelJson(text));
      return { layout, provider: provider.name, ms: Date.now() - started, tried };
    } catch (error) {
      tried.push({ provider: provider.name, ms: Date.now() - started, error: String(error?.message ?? error).slice(0, 160) });
    } finally {
      clearTimeout(timer);
    }
  }
  const err = new Error(tried.length ? "Every provider failed" : "No provider is configured");
  err.tried = tried;
  throw err;
}

// ── Limits ───────────────────────────────────────────────────────────────────

const hits = new Map(); // ip → timestamps (ms) in the last day
let globalDay = { day: "", count: 0 };

function allow(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  const lastHour = list.filter((t) => now - t < 3_600_000).length;
  const today = new Date().toISOString().slice(0, 10);
  if (globalDay.day !== today) globalDay = { day: today, count: 0 };
  if (lastHour >= LIMIT_HOUR || list.length >= LIMIT_DAY) return "You've reached the demo limit for now. Try a sample, or come back later.";
  if (globalDay.count >= LIMIT_GLOBAL) return "The demo is busy today. Try a sample instead.";
  list.push(now);
  hits.set(ip, list);
  globalDay.count += 1;
  return null;
}

// Forget idle visitors so the map can't grow without bound.
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of hits) if (!list.some((t) => now - t < 86_400_000)) hits.delete(ip);
}, 3_600_000).unref();

// ── HTTP ─────────────────────────────────────────────────────────────────────

/** Accepts a data URL for PNG, JPEG or WebP up to 5 MB. */
export function parseImage(dataUrl) {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl ?? ""));
  if (!match) return { error: "Send a PNG, JPG or WebP image." };
  const bytes = Math.floor((match[2].length * 3) / 4);
  if (bytes > MAX_IMAGE_BYTES) return { error: "The image is over 5 MB." };
  return { mime: match[1], base64: match[2], dataUrl: match[0] };
}

function send(res, status, body, origin) {
  const headers = { "content-type": "application/json", "cache-control": "no-store", vary: "Origin" };
  if (origin) Object.assign(headers, { "access-control-allow-origin": origin, "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type" });
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const clientIp = (req) => String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";

export const server = createServer(async (req, res) => {
  const requestOrigin = req.headers.origin;
  const origin = requestOrigin && ORIGINS.includes(requestOrigin) ? requestOrigin : null;
  const url = new URL(req.url ?? "/", "http://local");

  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain" });
    return res.end("ok");
  }
  if (url.pathname !== "/api/convert") return send(res, 404, { error: "Not found" }, origin);
  if (requestOrigin && !origin) return send(res, 403, { error: "This origin may not call the demo API." }, null);
  if (req.method === "OPTIONS") return send(res, 204, {}, origin);
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." }, origin);

  let image;
  try {
    const body = JSON.parse(await readBody(req, Math.ceil(MAX_IMAGE_BYTES * 1.4) + 1024));
    image = parseImage(body.image);
  } catch (error) {
    return send(res, error?.status ?? 400, { error: error?.status === 413 ? "The image is over 5 MB." : "Send JSON: { image: dataUrl }." }, origin);
  }
  if (image.error) return send(res, 400, { error: image.error }, origin);

  const limited = allow(clientIp(req));
  if (limited) return send(res, 429, { error: limited }, origin);

  const started = Date.now();
  try {
    const result = await convert(image);
    console.log(JSON.stringify({ at: new Date().toISOString(), ok: true, provider: result.provider, ms: Date.now() - started, failed: result.tried.map((t) => t.provider) }));
    return send(res, 200, { layout: result.layout, provider: result.provider, ms: result.ms }, origin);
  } catch (error) {
    console.log(JSON.stringify({ at: new Date().toISOString(), ok: false, ms: Date.now() - started, tried: error.tried ?? [] }));
    return send(res, 503, { error: "The AI couldn't read this screenshot right now. Try again, or try a sample." }, origin);
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => {
    const ready = PROVIDERS.filter((p) => p.ready()).map((p) => p.name);
    console.log(`convert-api on :${PORT}; providers: ${ready.join(", ") || "none"}; origins: ${ORIGINS.join(", ") || "none"}`);
  });
}
