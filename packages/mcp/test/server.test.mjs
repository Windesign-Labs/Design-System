// Connects to the built server with the SDK's own MCP client, over stdio, the
// way an AI app does, and checks every tool, resource and prompt. `npm test`
// builds first.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createLicenseServer } from "../../../apps/license-server/server.mjs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const server = fileURLToPath(new URL("../dist/index.js", import.meta.url));
const client = new Client({ name: "windesign-test", version: "1.0.0" });

// A real licence server in front of a stand-in for Dodo, and an empty licence folder.
const GOOD_KEY = "SMARTUI-TEST-KEY-0001";
const configDir = mkdtempSync(join(tmpdir(), "windesign-mcp-licence-"));
let dodo;
let licenseServer;
const listen = (srv) => new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(`http://127.0.0.1:${srv.address().port}`)));

before(async () => {
  dodo = createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    const good = JSON.parse(body || "{}").license_key === GOOD_KEY;
    res.writeHead(good ? (req.url === "/licenses/activate" ? 201 : 200) : req.url === "/licenses/validate" ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(req.url === "/licenses/validate" ? { valid: good } : good ? { id: "lki_mcp", product: { name: "Agentic DS Pro Lifetime" } } : {}));
  });
  licenseServer = createLicenseServer({
    dodoBaseUrl: await listen(dodo),
    registryDir: fileURLToPath(new URL("../../cli/registry-pro", import.meta.url)),
    log: () => {},
  });
  const licenseUrl = await listen(licenseServer);
  const env = { ...process.env, AGENTICUIX_CONFIG_DIR: configDir, AGENTICUIX_LICENSE_SERVER: licenseUrl, AGENTICUIX_LICENSE_KEY: "" };
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [server], stderr: "ignore", env }));
});
after(async () => {
  await client.close();
  licenseServer.close();
  dodo.close();
  rmSync(configDir, { recursive: true, force: true });
});

const call = async (name, args = {}) => {
  const result = await client.callTool({ name, arguments: args });
  return { text: result.content.map((c) => c.text).join("\n"), isError: Boolean(result.isError) };
};

test("the server introduces itself and tells the model how to use it", () => {
  assert.equal(client.getServerVersion().name, "windesign");
  assert.match(client.getInstructions(), /search_components/);
});

test("it offers the tools; only the licence ones change anything", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["activate_license", "deactivate_license", "get_component", "get_design_principles", "get_motion_rules", "get_review_checklist", "get_rules", "get_setup", "get_setup_questions", "get_tokens", "license_status", "list_components", "search_components", "start_project"]);
  for (const t of tools) assert.equal(t.annotations?.readOnlyHint, !["activate_license", "deactivate_license"].includes(t.name), t.name);
});

test("search finds components by what they do", async () => {
  assert.match((await call("search_components", { query: "rolling number" })).text, /^1\. Animated Number \(animated-number\)/m);
  assert.match((await call("search_components", { query: "file upload" })).text, /^1\. File Upload/m);
  assert.match((await call("search_components", { query: "date range" })).text, /Date Range Picker/);
  const none = await call("search_components", { query: "zzz nothing" });
  assert.match(none.text, /No Windesign component matches/);
});

test("get_component returns props, an example and how to add it, by any name", async () => {
  for (const name of ["dynamic-island", "Dynamic Island", "DynamicIsland", "Status pill"]) {
    const { text, isError } = await call("get_component", { name });
    assert.equal(isError, false, name);
    assert.match(text, /^# Dynamic Island \(dynamic-island\)/, name);
  }
  const { text } = await call("get_component", { name: "animated-number" });
  assert.match(text, /- value: number/);
  assert.match(text, /- format\?: NumberFormatOptions/);
  assert.match(text, /## Example[\s\S]*<AnimatedNumber/);
  assert.match(text, /npx agenticuix@latest add animated-number/);
  // Animated Number is Pro: the answer says so and how to unlock it.
  assert.match(text, /Agentic DS Pro/);
  const free = (await call("get_component", { name: "context-menu" })).text;
  assert.doesNotMatch(free, /Agentic DS Pro/);
  assert.match(free, /copies \d+ file/);
});

test("an unknown component is an error that suggests others", async () => {
  const { text, isError } = await call("get_component", { name: "date picker thing" });
  assert.equal(isError, true);
  assert.match(text, /Did you mean: .*date-picker/);
});

test("list_components lists a group, and rejects an unknown one", async () => {
  assert.match((await call("list_components", { group: "Charts" })).text, /^## Charts \(\d+\)/);
  assert.equal((await call("list_components", { group: "Nope" })).isError, true);
});

test("get_tokens returns the semantic utilities, filtered by kind", async () => {
  const colors = (await call("get_tokens", { kind: "color" })).text;
  assert.match(colors, /canvas, surface/);
  assert.match(colors, /fg-secondary/);
  assert.doesNotMatch(colors, /rounded-\*/);
  assert.match((await call("get_tokens", { kind: "radius" })).text, /control-md/);
});

test("get_setup_questions asks corners, brand colour and the rest, each now or later", async () => {
  const q = (await call("get_setup_questions")).text;
  assert.match(q, /Corner radius/);
  assert.match(q, /Sharp/);
  assert.match(q, /Soft squircle/);
  assert.match(q, /brand book/);
  assert.match(q, /later/);
  assert.match(q, /agenticds\.dev\/setup/);
  assert.match(q, /data-radius=\\?"sharp\\?"/);
  assert.match((await call("get_setup", { framework: "vite" })).text, /First install: ask the setup questions/);
});

test("get_rules and get_setup return the guides", async () => {
  assert.match((await call("get_rules")).text, /Never write hex/);
  const vite = (await call("get_setup", { framework: "vite" })).text;
  assert.match(vite, /npm install @agenticuix\/react @agenticuix\/styles/);
  assert.match(vite, /@source "\.\.\/node_modules\/@agenticuix\/react\/dist"/);
  const next = (await call("get_setup", { framework: "next", method: "cli" })).text;
  assert.match(next, /npx agenticuix@latest add/);
  assert.match(next, /app\/layout\.tsx/);
});

test("resources and the prompt are there", async () => {
  const { resources } = await client.listResources();
  assert.deepEqual(resources.map((r) => r.uri).sort(), ["windesign://rules", "windesign://tokens"]);
  const rules = await client.readResource({ uri: "windesign://rules" });
  assert.match(rules.contents[0].text, /# Writing UI with Windesign/);

  const prompt = await client.getPrompt({ name: "build_with_windesign", arguments: { task: "a login form" } });
  assert.match(prompt.messages[0].content.text, /^Build this with the Agentic DS design system: a login form/);
});

test("the agentic setup needs Agentic DS Pro, and works once a licence is active", async () => {
  for (const tool of ["start_project", "get_motion_rules", "get_review_checklist", "get_design_principles"]) {
    const locked = await call(tool);
    assert.equal(locked.isError, true, tool);
    assert.match(locked.text, /Agentic DS Pro/, tool);
  }
  assert.match((await call("license_status")).text, /No Agentic DS Pro licence/);
  assert.equal((await call("activate_license", { key: "SMARTUI-WRONG-0000" })).isError, true);
  assert.match((await call("activate_license", { key: GOOD_KEY })).text, /Agentic DS Pro is active/);
  assert.match((await call("license_status")).text, /active/);

  const start = (await call("start_project")).text;
  assert.match(start, /brand colour or brand book/i);
  assert.match(start, /corner radius/i);
  assert.match(start, /Design manager/);
  assert.match((await call("get_motion_rules")).text, /duration-\(--ds-motion-duration-move\)/);
  assert.match((await call("get_review_checklist")).text, /npx agenticuix check/);
  assert.match((await call("get_design_principles")).text, /One accent, few places/);

  assert.match((await call("deactivate_license")).text, /Logged out/);
  assert.equal((await call("start_project")).isError, true);
});
