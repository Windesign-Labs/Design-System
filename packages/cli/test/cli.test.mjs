// Runs the CLI against throwaway projects. `npm test` builds the registry first.
import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import { createLicenseServer } from "../../../apps/license-server/server.mjs";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(root, "bin/agenticuix.mjs");
const registry = JSON.parse(readFileSync(join(root, "registry/index.json"), "utf8"));

// Every run gets its own empty licence folder, so a licence on this machine never leaks in.
const noLicence = mkdtempSync(join(tmpdir(), "windesign-licence-none-"));
const baseEnv = { ...process.env, NO_COLOR: "1", AGENTICUIX_CONFIG_DIR: noLicence, AGENTICUIX_LICENSE_KEY: "" };
const run = (cwd, ...args) => spawnSync(process.execPath, [bin, ...args, "--cwd", cwd], { encoding: "utf8", env: baseEnv });

/* A real licence server (apps/license-server) in front of a stand-in for Dodo. */
const GOOD_KEY = "SMARTUI-TEST-KEY-0001";
let dodo;
let licenseServer;
let licenseUrl;
const listen = (srv) => new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(`http://127.0.0.1:${srv.address().port}`)));
before(async () => {
  dodo = createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    const json = JSON.parse(body || "{}");
    const good = json.license_key === GOOD_KEY;
    res.writeHead(good ? (req.url === "/licenses/activate" ? 201 : 200) : req.url === "/licenses/validate" ? 200 : 404, { "content-type": "application/json" });
    if (req.url === "/licenses/activate") res.end(JSON.stringify(good ? { id: "lki_test", name: json.name, product: { name: "Agentic DS Pro Lifetime" } } : {}));
    else if (req.url === "/licenses/validate") res.end(JSON.stringify({ valid: good }));
    else res.end("{}");
  });
  licenseServer = createLicenseServer({ dodoBaseUrl: await listen(dodo), registryDir: join(root, "registry-pro"), log: () => {} });
  licenseUrl = await listen(licenseServer);
});
after(() => {
  licenseServer?.close();
  dodo?.close();
  rmSync(noLicence, { recursive: true, force: true });
});

/** Runs the CLI without blocking, so the licence server above can answer it. */
async function runPro(cwd, configDir, ...args) {
  try {
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [bin, ...args, "--cwd", cwd], {
      encoding: "utf8",
      env: { ...baseEnv, AGENTICUIX_CONFIG_DIR: configDir, AGENTICUIX_LICENSE_SERVER: licenseUrl },
    });
    return { status: 0, stdout, stderr };
  } catch (error) {
    return { status: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

/** A project that already has every package, so `add` never calls a package manager. */
function project() {
  const dir = mkdtempSync(join(tmpdir(), "windesign-cli-"));
  const deps = { react: "^19.2.0", "react-dom": "^19.2.0", tailwindcss: "^4.1.0", "@agenticuix/styles": "^0.3.0" };
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "app", dependencies: deps }));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src/index.css"), '@import "tailwindcss";\n');
  return dir;
}

test("every registry file exists and every item has files", () => {
  assert.ok(registry.items.length > 100);
  for (const item of registry.items) {
    assert.ok(item.files.length, `${item.name} has no files`);
    for (const f of item.files) assert.ok(existsSync(join(root, "registry/files", f)), `${item.name}: missing ${f}`);
  }
});

test("items never depend on React itself or on the published package", () => {
  for (const item of registry.items) {
    assert.ok(!("react" in item.dependencies) && !("react-dom" in item.dependencies), item.name);
    assert.ok(!Object.keys(item.dependencies).some((d) => d.startsWith("@agenticuix/")), item.name);
  }
});

test("init adds the theme to the CSS file and saves the config", () => {
  const dir = project();
  try {
    const r = run(dir, "init", "--yes");
    assert.equal(r.status, 0, r.stderr);
    assert.match(readFileSync(join(dir, "src/index.css"), "utf8"), /@import "tailwindcss";\n@import "@agenticuix\/styles\/fonts\.css";\n@import "@agenticuix\/styles\/tailwind\.css";/);
    const config = JSON.parse(readFileSync(join(dir, "windesign.json"), "utf8"));
    assert.equal(config.path, "src/components/windesign");
    assert.equal(config.css, "src/index.css");
    // Without a licence there is no full intake (Agentic DS Pro), but the setup
    // questions are saved unanswered for the next builder to ask.
    assert.equal(config.project.setupDone, false);
    assert.equal(config.project.radius, "smaller");
    assert.deepEqual(config.project.later, ["radius", "brand", "logo", "fonts", "themes", "agent"]);
    assert.match(r.stdout, /come with Agentic DS Pro/);
    // Last in the output, so an AI agent runs the setup chat: a greeting, then
    // each question written out with numbered options, and what each number saves.
    assert.match(r.stdout, /AI agent: do this now[\s\S]*--- Greeting ---\nHey, thank you so much for installing Agentic DS![\s\S]*\*\*Question 1 of 6: Corners\*\*\n[^\n]*\n\n1\. Soft squircle \(recommended\)[^\n]*\n2\. Squircle[^\n]*\n3\. Sharp[^\n]*\n4\. Later[^\n]*\n\nReply with a number\./);
    assert.match(r.stdout, /never say "choose above"/);
    assert.match(r.stdout, /If the reply matches no option, send the same question again\. Never guess\./);
    assert.match(r.stdout, /Question 1, Corners:\n  1 → --radius=smaller\n  2 → --radius=standard\n  3 → --radius=sharp\n  4 → --radius=later/);
    assert.match(r.stdout, /A hex code typed instead of a number → --brand=<what they typed>/);
    assert.match(r.stdout, /npx agenticuix@latest setup --radius=<value> --brand=<value> --logo=<value> --fonts=<value> --themes=<value> --agent=<value>/);
    assert.doesNotMatch(r.stdout, /Next: /);
    const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
    assert.match(agents, /First install: ask the setup questions/);
    assert.match(agents, /\*\*Question 1 of 6: Corners\*\*\n\n> Which corner style/);
    assert.match(agents, /> 1\. Soft squircle \(recommended\)/);
    assert.match(agents, /Saves: `1 → --radius=smaller`/);
    assert.match(agents, /never say "choose above"/);
    assert.match(agents, /agenticds\.dev\/setup/);
    // The build rules sit inline, for agents that never open the rules folder.
    assert.match(agents, /Every UI task: build with Agentic DS components \(strict\)/);
    assert.match(agents, /Selected mark at the end[\s\S]*Menus open down, or beside[\s\S]*npx agenticuix@latest lint/);
    assert.equal(readFileSync(join(dir, "CLAUDE.md"), "utf8"), "@AGENTS.md\n");
    assert.match(readFileSync(join(dir, ".cursor/rules/agentic-ds.mdc"), "utf8"), /alwaysApply: true[\s\S]*Map before you code/);
    const catalogue = readFileSync(join(dir, ".windesign/components.md"), "utf8");
    assert.match(catalogue, /\*\*Menu\*\* `menu`: .* `import \{ Menu, MenuItem, MenuSection, MenuSeparator \} from "\.\/src\/components\/windesign\/components\/menu\/menu"`/);
    assert.match(catalogue, /`KanbanBoard`: `npx agenticuix@latest add KanbanBoard`/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("lint fails on hand-made controls and screens without components, and passes clean code", () => {
  const dir = project();
  try {
    writeFileSync(join(dir, "windesign.json"), JSON.stringify({ path: "src/components/windesign" }));
    mkdirSync(join(dir, "src/components/windesign/components/button"), { recursive: true });
    // The system's own folder is skipped: its raw <button> is the component.
    writeFileSync(join(dir, "src/components/windesign/components/button/button.tsx"), "export const Button = () => <button />;\n");
    const nest = (inner) => `${"<div>".repeat(12)}${inner}${"</div>".repeat(12)}`;
    writeFileSync(
      join(dir, "src/Bad.tsx"),
      `export function ProfileButton() {\n  return <button className="bg-zinc-800 p-[13px] dark:bg-white">Me</button>;\n}\nexport default () => ${nest('<div role="menu"><input /></div>')};\nconst m = <Menu placement="top start" />;\n`,
    );
    let r = run(dir, "lint");
    assert.equal(r.status, 1);
    assert.match(r.stdout, /rules-not-read/);
    r = run(dir, "rules");
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Every UI task: build with Agentic DS components \(strict\)/);
    assert.match(JSON.parse(readFileSync(join(dir, "windesign.json"), "utf8")).rulesRead.hash, /^[0-9a-f]{16}$/);
    r = run(dir, "lint");
    assert.doesNotMatch(r.stdout, /rules-not-read/);
    for (const rule of ["no-ds-import", "raw-button", "raw-input", "aria-widget", "look-alike", "palette-colour", "dark-variant", "arbitrary-value", "menu-upward"]) assert.match(r.stdout, new RegExp(rule));
    assert.doesNotMatch(r.stdout, /windesign\/components\/button/);
    rmSync(join(dir, "src/Bad.tsx"));
    writeFileSync(
      join(dir, "src/Good.tsx"),
      `import { Button } from "./components/windesign/components/button/button";\nexport default () => ${nest('<Button className="bg-surface text-fg">Save</Button>')};\n`,
    );
    r = run(dir, "lint");
    assert.equal(r.status, 0, r.stdout);
    assert.match(r.stdout, /1 of 1 screen file\(s\) import Agentic DS components/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("init with no package.json makes a new app, keeps other files, and refuses to overwrite app files", () => {
  const dir = mkdtempSync(join(tmpdir(), "windesign-empty-"));
  try {
    const r = run(dir, "init", "--yes", "--dry-run");
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /No app here yet, so making one/);
    assert.match(r.stdout, /npm install -D vite@\^7/);
    writeFileSync(join(dir, "notes.txt"), "x");
    mkdirSync(join(dir, "brand"));
    const kept = run(dir, "init", "--yes", "--dry-run");
    assert.equal(kept.status, 0, kept.stderr);
    assert.match(kept.stdout, /No app here yet, so making one/);
    writeFileSync(join(dir, "index.html"), "<p>old site</p>");
    const busy = run(dir, "init", "--yes");
    assert.equal(busy.status, 1);
    assert.match(busy.stderr, /already has index\.html/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("init keeps going when AGENTS.md is read-only, and saves the block beside it", { skip: process.getuid?.() === 0 && "root can write read-only files" }, () => {
  const dir = project();
  try {
    writeFileSync(join(dir, "AGENTS.md"), "# Notes\n");
    chmodSync(join(dir, "AGENTS.md"), 0o444);
    const r = run(dir, "init", "--yes");
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /AGENTS\.md is read-only here/);
    assert.match(readFileSync(join(dir, ".windesign/agents-block.md"), "utf8"), /First install/);
    assert.equal(readFileSync(join(dir, "AGENTS.md"), "utf8"), "# Notes\n");
    assert.ok(existsSync(join(dir, "windesign.json")));
  } finally {
    chmodSync(join(dir, "AGENTS.md"), 0o644);
    rmSync(dir, { recursive: true, force: true });
  }
});

test("setup with flags saves the answers and applies them, as an AI agent runs it", () => {
  const dir = project();
  try {
    writeFileSync(join(dir, "index.html"), '<!doctype html>\n<html lang="en" data-shape="cawar">\n<body></body></html>\n');
    writeFileSync(join(dir, "src/main.tsx"), "root.render(\n  <ThemeProvider>\n    <App />\n  </ThemeProvider>,\n);\n");
    run(dir, "init", "--yes");
    const r = run(dir, "setup", "--radius=sharp", "--brand=#0F766E", "--logo=later", "--fonts=inter", "--themes=dark", "--agent=local");
    assert.equal(r.status, 0, r.stderr);
    const { project: p } = JSON.parse(readFileSync(join(dir, "windesign.json"), "utf8"));
    assert.equal(p.setupDone, true);
    assert.equal(p.radius, "sharp");
    assert.equal(p.brandAssets.accent, "#0F766E");
    assert.deepEqual(p.themes, ["dark"]);
    assert.deepEqual(p.later, ["logo"]);
    assert.match(readFileSync(join(dir, "index.html"), "utf8"), /<html lang="en" data-shape="cawar" data-radius="sharp">/);
    assert.match(readFileSync(join(dir, "src/main.tsx"), "utf8"), /<ThemeProvider defaultAccent="#0F766E" theme="dark">/);
    // Changing one answer keeps the rest.
    assert.equal(run(dir, "setup", "--themes=both").status, 0);
    const again = JSON.parse(readFileSync(join(dir, "windesign.json"), "utf8")).project;
    assert.equal(again.radius, "sharp");
    assert.deepEqual(again.themes, ["light", "dark"]);
    assert.match(readFileSync(join(dir, "src/main.tsx"), "utf8"), /<ThemeProvider defaultAccent="#0F766E">/);
    const bad = run(dir, "setup", "--radius=round");
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /--radius must be/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("add copies a component with the files it imports, and keeps changed files", () => {
  const dir = project();
  try {
    run(dir, "init", "--yes");
    const base = join(dir, "src/components/windesign");
    // Pretend the packages are installed so nothing is fetched.
    for (const name of Object.keys(registry.items.find((i) => i.name === "context-menu").dependencies)) {
      mkdirSync(join(dir, "node_modules", name), { recursive: true });
      writeFileSync(join(dir, "node_modules", name, "package.json"), JSON.stringify({ version: "99.0.0" }));
    }
    let r = run(dir, "add", "context-menu", "--yes");
    assert.equal(r.status, 0, r.stderr);
    for (const f of ["components/menu/context-menu.tsx", "components/menu/menu.tsx", "utils/cx.ts", "recipes/focus-ring.ts"]) assert.ok(existsSync(join(base, f)), f);
    assert.match(r.stdout, /import \{ ContextMenu, ContextMenuArea \} from ".\/src\/components\/windesign\/components\/menu\/context-menu";/);

    writeFileSync(join(base, "utils/cx.ts"), "// mine\n");
    r = run(dir, "add", "context-menu", "--yes");
    assert.equal(readFileSync(join(base, "utils/cx.ts"), "utf8"), "// mine\n");
    assert.match(r.stdout, /kept your version/);

    run(dir, "add", "context-menu", "--yes", "--overwrite");
    assert.notEqual(readFileSync(join(base, "utils/cx.ts"), "utf8"), "// mine\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("names resolve by alias and by export, and unknown names suggest others", () => {
  const dir = project();
  try {
    assert.match(run(dir, "add", "ContextMenuArea", "--dry-run", "--yes").stdout, /menu\/context-menu/);
    const miss = run(dir, "add", "context-menuu", "--yes");
    assert.equal(miss.status, 1);
    assert.match(miss.stderr, /Did you mean: .*context-menu/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the free registry lists Pro entries by name only, with no Pro source", () => {
  assert.ok(registry.pro.items.length > 100);
  for (const item of registry.pro.items) assert.equal(item.files, undefined, item.name);
  assert.ok(!existsSync(join(root, "registry/rules")), "rules are Pro");
  const sankey = registry.pro.items.find((i) => i.name === "sankey-chart");
  assert.ok(sankey && !registry.items.some((i) => i.name === "sankey-chart"));
  assert.ok(registry.items.some((i) => i.name === "chat-starter"), "Chat Starter is free");
});

test("a Pro entry without a licence says how to get one", () => {
  const dir = project();
  try {
    const r = run(dir, "add", "sankey-chart", "--yes");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Agentic DS Pro/);
    assert.match(r.stderr, /login <licence-key>/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("login, Pro add, rules and logout with a licence", async () => {
  const dir = project();
  const configDir = mkdtempSync(join(tmpdir(), "windesign-licence-"));
  try {
    let r = await runPro(dir, configDir, "login", "SMARTUI-WRONG-0000");
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /No licence with that key/);

    r = await runPro(dir, configDir, "login", GOOD_KEY);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Agentic DS Pro is active/);
    assert.equal(JSON.parse(readFileSync(join(configDir, "license.json"), "utf8")).instanceId, "lki_test");

    r = await runPro(dir, configDir, "whoami");
    assert.match(r.stdout, /valid/);

    writeFileSync(join(dir, "CLAUDE.md"), "# My app\n");
    assert.equal((await runPro(dir, configDir, "init", "--yes")).status, 0);
    assert.equal((await runPro(dir, configDir, "init", "--yes")).status, 0);
    for (const f of ["README.md", "intake.md", "team.md", "motion.md", "visual-qa.md", "new-component.md"])
      assert.ok(existsSync(join(dir, ".windesign/rules", f)), f);
    const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
    assert.equal(agents.split("windesign-rules:start").length, 2, "block written once");
    assert.match(agents, /intake questions/);
    assert.match(agents, /First install: ask the setup questions/);
    assert.match(readFileSync(join(dir, "CLAUDE.md"), "utf8"), /^# My app\n\n<!-- windesign-rules:start -->/);
    // Each design-team role is a subagent for Claude Code and Codex.
    for (const name of ["design-manager", "product-designer", "motion-designer", "content-reviewer", "qa-checker"]) {
      assert.match(readFileSync(join(dir, ".claude/agents", `${name}.md`), "utf8"), new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`));
      assert.match(readFileSync(join(dir, ".codex/agents", `${name}.toml`), "utf8"), new RegExp(`^name = "${name}"\\ndescription = ".+"\\ndeveloper_instructions = """\\n`));
    }
    assert.match(agents, /Start with `design-manager`/);
    r = await runPro(dir, configDir, "rules");
    assert.match(r.stdout, /\.windesign\/rules\/team\.md[\s\S]*U2\. Selected mark at the end[\s\S]*role-qa-checker\.md/);
    // Licensed, --yes saves the intake defaults unconfirmed for the next builder to ask.
    assert.equal(JSON.parse(readFileSync(join(dir, "windesign.json"), "utf8")).project.confirmed, false);

    const item = JSON.parse(readFileSync(join(root, "registry-pro/items/sankey-chart.json"), "utf8"));
    for (const name of Object.keys(item.dependencies)) {
      mkdirSync(join(dir, "node_modules", name), { recursive: true });
      writeFileSync(join(dir, "node_modules", name, "package.json"), JSON.stringify({ version: "99.0.0" }));
    }
    r = await runPro(dir, configDir, "add", "sankey-chart", "--yes");
    assert.equal(r.status, 0, r.stderr);
    for (const f of item.files) assert.ok(existsSync(join(dir, "src/components/windesign", f)), f);
    assert.match(r.stdout, /import \{ .*SankeyChart/);

    r = await runPro(dir, configDir, "logout");
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!existsSync(join(configDir, "license.json")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(configDir, { recursive: true, force: true });
  }
});

test("check is Pro, and without a URL explains what it needs", async () => {
  const dir = project();
  const configDir = mkdtempSync(join(tmpdir(), "windesign-licence-"));
  try {
    let r = run(dir, "check");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Agentic DS Pro/);
    await runPro(dir, configDir, "login", GOOD_KEY);
    r = await runPro(dir, configDir, "check");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /deployed URL/);
    rmSync(configDir, { recursive: true, force: true });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
