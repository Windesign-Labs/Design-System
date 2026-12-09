// Agentic DS licence server.
//
// Checks a Agentic DS Pro licence key with Dodo Payments and, for a valid key,
// serves the Pro source the CLI and the MCP server install. Pro files never go
// to npm: packages/cli/scripts/build-registry.mjs writes them to registry-pro/,
// and this server is the only way to them.
//
// Dodo's licence endpoints (activate, validate, deactivate) are public, so this
// server holds no Dodo secret. Keys are issued by Dodo when someone buys a
// product that carries a License Key entitlement.
//
//   POST /v1/license/activate    { key, name }          → { instanceId, ... }
//   POST /v1/license/deactivate  { key, instanceId }    → { ok }
//   POST /v1/license/status      { key, instanceId? }   → { valid }
//   GET  /v1/pro/index.json                             → Pro entry names (public)
//   POST /v1/interest            { repeat? }            → { count, presses }
//   GET  /v1/interest                                   → { count, presses }
//   GET  /v1/pro/items/<name>.json     ┐
//   GET  /v1/pro/exports/<Name>.json   ├ Authorization: Bearer <key>
//   GET  /v1/pro/rules.json            ┘ X-License-Instance: <instanceId> (optional in CI)
//
// Settings (environment):
//   PORT              default 8787
//   DODO_BASE_URL     https://test.dodopayments.com (test mode, the default) or
//                     https://live.dodopayments.com
//   PRO_REGISTRY_DIR  where registry-pro/ is (default ../../packages/cli/registry-pro)
//   VALIDATE_TTL_MS   how long a good answer from Dodo is reused (default 10 minutes)
//   DATA_DIR          where interest.json is kept (default ./data). Mount a
//                     persistent volume here, or the count starts again on redeploy.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

export function createLicenseServer({
  dodoBaseUrl = process.env.DODO_BASE_URL ?? "https://test.dodopayments.com",
  registryDir = resolve(here, process.env.PRO_REGISTRY_DIR ?? "../../packages/cli/registry-pro"),
  validateTtlMs = Number(process.env.VALIDATE_TTL_MS ?? 10 * 60 * 1000),
  rateLimit = { perMinute: 60 },
  log = (event) => console.log(JSON.stringify({ at: new Date().toISOString(), ...event })),
  fetchImpl = fetch,
  dataDir = resolve(here, process.env.DATA_DIR ?? "data"),
} = {}) {
  /* ── Register your interest ────────────────────────────────────────────── */

  // The coming-soon page's one button. No email, no personal data: only how
  // many browsers pressed it (count) and how many presses in all (presses).
  const interestFile = join(dataDir, "interest.json");
  const interest = { count: 0, presses: 0, updatedAt: null };
  try {
    Object.assign(interest, JSON.parse(readFileSync(interestFile, "utf8")));
  } catch {
    // No file yet: start from zero.
  }
  let saveTimer = null;
  function saveInterest() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        mkdirSync(dataDir, { recursive: true });
        writeFileSync(`${interestFile}.tmp`, JSON.stringify(interest));
        renameSync(`${interestFile}.tmp`, interestFile);
      } catch (error) {
        log({ event: "interest-save-failed", message: String(error?.message ?? error) });
      }
    }, 250);
    saveTimer.unref?.();
  }

  /* ── Dodo ──────────────────────────────────────────────────────────────── */

  async function dodo(path, body) {
    const res = await fetchImpl(`${dodoBaseUrl}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }
    return { status: res.status, data };
  }

  /** key|instance → time a valid answer expires. Only valid answers are kept. */
  const validUntil = new Map();
  async function isValid(key, instanceId) {
    const cacheKey = `${key}|${instanceId ?? ""}`;
    if ((validUntil.get(cacheKey) ?? 0) > Date.now()) return true;
    const { status, data } = await dodo("/licenses/validate", {
      license_key: key,
      ...(instanceId ? { license_key_instance_id: instanceId } : {}),
    });
    const valid = status === 200 && data.valid === true;
    if (valid) validUntil.set(cacheKey, Date.now() + validateTtlMs);
    else validUntil.delete(cacheKey);
    return valid;
  }

  /* ── HTTP helpers ──────────────────────────────────────────────────────── */

  const send = (res, status, body, headers = {}) => {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
    res.end(typeof body === "string" ? body : JSON.stringify(body));
  };

  async function readBody(req) {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 16 * 1024) throw Object.assign(new Error("Body too large"), { status: 413 });
      chunks.push(chunk);
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      throw Object.assign(new Error("Send JSON"), { status: 400 });
    }
  }

  const KEY = /^[A-Za-z0-9_-]{6,200}$/;
  const INSTANCE = /^[A-Za-z0-9_-]{1,200}$/;
  const NAME = /^[A-Za-z0-9-]{1,120}$/;
  const tail = (key) => `…${String(key).slice(-4)}`;

  // A small per-address budget for the endpoints that reach Dodo.
  const hits = new Map();
  function limited(req) {
    const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "").split(",")[0].trim();
    const minute = Math.floor(Date.now() / 60000);
    const entry = hits.get(ip);
    if (!entry || entry.minute !== minute) {
      hits.set(ip, { minute, count: 1 });
      if (hits.size > 10000) hits.clear();
      return false;
    }
    entry.count += 1;
    return entry.count > rateLimit.perMinute;
  }

  function proFile(kind, name) {
    const file = kind === "rules" ? join(registryDir, "rules.json") : join(registryDir, kind, `${name}.json`);
    return existsSync(file) ? readFileSync(file, "utf8") : undefined;
  }

  /* ── Routes ────────────────────────────────────────────────────────────── */

  async function handle(req, res) {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname;

    if (req.method === "OPTIONS") return send(res, 204, "", corsHeaders());
    if (path === "/healthz") return send(res, 200, { ok: true });

    if (req.method === "GET" && path === "/v1/pro/index.json") {
      const indexFile = join(registryDir, "index.json");
      const index = existsSync(indexFile) ? readFileSync(indexFile, "utf8") : undefined;
      return index ? send(res, 200, index, { "cache-control": "public, max-age=300" }) : send(res, 503, { error: "Pro registry missing" });
    }

    if (path === "/v1/interest" && (req.method === "GET" || req.method === "POST")) {
      if (req.method === "POST") {
        if (limited(req)) return send(res, 429, { error: "Too many requests. Try again in a minute." }, corsHeaders());
        const body = await readBody(req);
        interest.presses += 1;
        if (body.repeat !== true) interest.count += 1;
        interest.updatedAt = new Date().toISOString();
        saveInterest();
        log({ event: "interest", count: interest.count, presses: interest.presses });
      }
      return send(res, 200, { count: interest.count, presses: interest.presses }, corsHeaders());
    }

    if (req.method === "POST" && path.startsWith("/v1/license/")) {
      if (limited(req)) return send(res, 429, { error: "Too many requests. Try again in a minute." }, corsHeaders());
      const body = await readBody(req);
      const key = String(body.key ?? "").trim();
      if (!KEY.test(key)) return send(res, 400, { error: "That doesn't look like a licence key." }, corsHeaders());
      const instanceId = body.instanceId ? String(body.instanceId) : undefined;
      if (instanceId && !INSTANCE.test(instanceId)) return send(res, 400, { error: "Bad instance id." }, corsHeaders());

      if (path === "/v1/license/activate") {
        const name = String(body.name ?? "agenticuix").slice(0, 100);
        const { status, data } = await dodo("/licenses/activate", { license_key: key, name });
        log({ event: "activate", key: tail(key), status });
        if (status === 200 || status === 201) {
          return send(res, 200, { instanceId: data.id, name: data.name ?? name, product: data.product?.name ?? null, createdAt: data.created_at }, corsHeaders());
        }
        const error =
          status === 404
            ? "No licence with that key. Check the key in your purchase email."
            : status === 403
              ? "This licence isn't active (refunded, disabled or expired)."
              : status === 422
                ? "This licence is already on as many computers as it allows. Run `agenticuix logout` on one you no longer use."
                : (data.message ?? "Couldn't reach the licence service.");
        return send(res, status >= 400 && status < 500 ? status : 502, { error }, corsHeaders());
      }

      if (path === "/v1/license/deactivate") {
        if (!instanceId) return send(res, 400, { error: "instanceId is required." }, corsHeaders());
        const { status, data } = await dodo("/licenses/deactivate", { license_key: key, license_key_instance_id: instanceId });
        log({ event: "deactivate", key: tail(key), status });
        validUntil.delete(`${key}|${instanceId}`);
        if (status >= 200 && status < 300) return send(res, 200, { ok: true }, corsHeaders());
        return send(res, status >= 400 && status < 500 ? status : 502, { error: data.message ?? "Couldn't release this computer." }, corsHeaders());
      }

      if (path === "/v1/license/status") {
        const valid = await isValid(key, instanceId);
        log({ event: "status", key: tail(key), valid });
        return send(res, 200, { valid }, corsHeaders());
      }
    }

    const pro = path.match(/^\/v1\/pro\/(?:(items|exports)\/([A-Za-z0-9-]+)|(rules))\.json$/);
    if (req.method === "GET" && pro) {
      const kind = pro[3] ? "rules" : pro[1];
      const name = pro[2] ?? "";
      if (kind !== "rules" && !NAME.test(name)) return send(res, 400, { error: "Bad name." });
      const auth = String(req.headers.authorization ?? "");
      const key = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
      const instanceHeader = req.headers["x-license-instance"];
      const instanceId = instanceHeader ? String(instanceHeader) : undefined;
      if (!KEY.test(key)) return send(res, 401, { error: "Agentic DS Pro needs a licence. Run `npx agenticuix login <key>`." });
      if (instanceId && !INSTANCE.test(instanceId)) return send(res, 400, { error: "Bad instance id." });
      if (limited(req)) return send(res, 429, { error: "Too many requests. Try again in a minute." });
      const body = proFile(kind, name);
      if (body === undefined) return send(res, 404, { error: `No Pro ${kind === "rules" ? "rules" : `component called "${name}"`}.` });
      if (!(await isValid(key, instanceId))) {
        log({ event: "download-refused", key: tail(key), kind, name });
        return send(res, 403, { error: "This licence isn't valid any more (refunded, disabled, expired, or this computer was logged out)." });
      }
      log({ event: "download", key: tail(key), kind, name });
      return send(res, 200, body);
    }

    return send(res, 404, { error: "Not found" });
  }

  // The site's account page may check a key from the browser.
  const corsHeaders = () => ({
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type",
  });

  return createServer((req, res) => {
    handle(req, res).catch((error) => {
      if (!res.headersSent) send(res, error.status ?? 500, { error: error.status ? error.message : "Something went wrong." });
      if (!error.status) log({ event: "error", message: String(error?.message ?? error) });
    });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8787);
  createLicenseServer().listen(port, () => console.log(`Agentic DS licence server on :${port}`));
}
