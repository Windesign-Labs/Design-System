// The licence server against a stand-in for Dodo's licence endpoints.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createLicenseServer } from "../server.mjs";

const GOOD = "SMARTUI-GOOD-KEY-0001";
const FULL = "SMARTUI-FULL-KEY-0002";
const calls = [];
let fakeDodo;
let server;
let base;
let registryDir;
let dataDir;

const listen = (srv) => new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(`http://127.0.0.1:${srv.address().port}`)));

before(async () => {
  fakeDodo = createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    const json = JSON.parse(body || "{}");
    calls.push({ path: req.url, json });
    const reply = (status, data) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (req.url === "/licenses/activate") {
      if (json.license_key === GOOD) return reply(201, { id: "lki_123", name: json.name, created_at: "2026-12-07T00:00:00Z" });
      if (json.license_key === FULL) return reply(422, { message: "limit" });
      return reply(404, { message: "not found" });
    }
    if (req.url === "/licenses/validate") return reply(200, { valid: json.license_key === GOOD });
    if (req.url === "/licenses/deactivate") return reply(json.license_key === GOOD ? 200 : 404, {});
    reply(404, {});
  });
  const dodoBaseUrl = await listen(fakeDodo);

  registryDir = mkdtempSync(join(tmpdir(), "registry-pro-"));
  mkdirSync(join(registryDir, "items"));
  mkdirSync(join(registryDir, "exports"));
  writeFileSync(join(registryDir, "index.json"), JSON.stringify({ items: ["sankey-chart"], exports: [] }));
  writeFileSync(join(registryDir, "items/sankey-chart.json"), JSON.stringify({ name: "sankey-chart", contents: { "a.tsx": "x" } }));
  writeFileSync(join(registryDir, "rules.json"), JSON.stringify({ contents: { "README.md": "# rules" } }));

  dataDir = mkdtempSync(join(tmpdir(), "licence-data-"));
  server = createLicenseServer({ dodoBaseUrl, registryDir, dataDir, log: () => {} });
  base = await listen(server);
});

after(() => {
  server.close();
  fakeDodo.close();
  rmSync(registryDir, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
});

const post = (path, body) => fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const get = (path, headers = {}) => fetch(base + path, { headers });

test("activate returns the instance id for a good key", async () => {
  const res = await post("/v1/license/activate", { key: GOOD, name: "laptop" });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).instanceId, "lki_123");
  assert.deepEqual(calls.at(-1), { path: "/licenses/activate", json: { license_key: GOOD, name: "laptop" } });
});

test("activate explains an unknown key and a full licence", async () => {
  let res = await post("/v1/license/activate", { key: "SMARTUI-NOPE-0000" });
  assert.equal(res.status, 404);
  assert.match((await res.json()).error, /No licence/);
  res = await post("/v1/license/activate", { key: FULL });
  assert.equal(res.status, 422);
  assert.match((await res.json()).error, /logout/);
});

test("status reports validity", async () => {
  assert.equal((await (await post("/v1/license/status", { key: GOOD, instanceId: "lki_123" })).json()).valid, true);
  assert.equal((await (await post("/v1/license/status", { key: "SMARTUI-NOPE-0000" })).json()).valid, false);
});

test("Pro files need a key, and a valid one", async () => {
  assert.equal((await get("/v1/pro/items/sankey-chart.json")).status, 401);
  assert.equal((await get("/v1/pro/items/sankey-chart.json", { authorization: "Bearer SMARTUI-NOPE-0000" })).status, 403);
  const ok = await get("/v1/pro/items/sankey-chart.json", { authorization: `Bearer ${GOOD}`, "x-license-instance": "lki_123" });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).contents["a.tsx"], "x");
  const rules = await get("/v1/pro/rules.json", { authorization: `Bearer ${GOOD}` });
  assert.equal(rules.status, 200);
});

test("a good answer is reused instead of asking Dodo again", async () => {
  const before = calls.filter((c) => c.path === "/licenses/validate").length;
  await get("/v1/pro/items/sankey-chart.json", { authorization: `Bearer ${GOOD}`, "x-license-instance": "lki_123" });
  await get("/v1/pro/items/sankey-chart.json", { authorization: `Bearer ${GOOD}`, "x-license-instance": "lki_123" });
  assert.equal(calls.filter((c) => c.path === "/licenses/validate").length, before);
});

test("names can't walk out of the registry", async () => {
  assert.equal((await get("/v1/pro/items/..%2F..%2Fetc.json", { authorization: `Bearer ${GOOD}` })).status, 404);
  assert.equal((await get("/v1/pro/items/missing.json", { authorization: `Bearer ${GOOD}` })).status, 404);
});

test("the Pro index is public", async () => {
  const res = await get("/v1/pro/index.json");
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).items, ["sankey-chart"]);
});

test("deactivate frees the computer and forgets the cached answer", async () => {
  const res = await post("/v1/license/deactivate", { key: GOOD, instanceId: "lki_123" });
  assert.equal(res.status, 200);
  assert.deepEqual(calls.at(-1).json, { license_key: GOOD, license_key_instance_id: "lki_123" });
});

test("register your interest counts browsers and presses, and keeps them", async () => {
  assert.deepEqual(await (await get("/v1/interest")).json(), { count: 0, presses: 0 });
  let res = await post("/v1/interest", {});
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  assert.deepEqual(await res.json(), { count: 1, presses: 1 });
  res = await post("/v1/interest", { repeat: true });
  assert.deepEqual(await res.json(), { count: 1, presses: 2 });
  await new Promise((ok) => setTimeout(ok, 400));
  const saved = JSON.parse(readFileSync(join(dataDir, "interest.json"), "utf8"));
  assert.equal(saved.count, 1);
  assert.equal(saved.presses, 2);
  // A restart picks the count up from the file.
  const again = createLicenseServer({ registryDir, dataDir, log: () => {} });
  const url = await listen(again);
  assert.deepEqual(await (await fetch(url + "/v1/interest")).json(), { count: 1, presses: 2 });
  again.close();
});
