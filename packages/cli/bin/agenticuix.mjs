#!/usr/bin/env node
// agenticuix: copies Windesign components into your project as source.
//
//   npx agenticuix@latest init
//   npx agenticuix@latest add context-menu dynamic-island
//   npx agenticuix@latest list [search]
//   npx agenticuix@latest check <url>            (Agentic DS Pro)
//   npx agenticuix@latest login <licence-key>     (Agentic DS Pro)
//
// Free components are copied from the registry inside this package. Agentic DS
// Pro components, the design-team rules, intake and check need a licence: Pro
// source comes from the licence server, which checks the key with Dodo
// Payments on every download (apps/license-server).
//
// Each component arrives with the internal modules it needs (cx, focus-ring
// recipes, motion tokens…), keeping their folder layout so their relative
// imports work, and any npm packages it uses are installed. Styling still
// comes from @agenticuix/styles, which `init` sets up.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const registryDir = resolve(here, "../registry");
const own = JSON.parse(readFileSync(resolve(here, "../package.json"), "utf8"));

/* ── Output ─────────────────────────────────────────────────────────────── */

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = paint("1");
const dim = paint("2");
const green = paint("32");
const yellow = paint("33");
const red = paint("31");
const cyan = paint("36");
const log = (...a) => console.log(...a);
const fail = (msg) => {
  console.error(`${red("✖")} ${msg}`);
  process.exit(1);
};

/* ── Arguments ──────────────────────────────────────────────────────────── */

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith("-") && !a.includes("=")));
const option = (name) => {
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  if (eq) return eq.slice(name.length + 3);
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("-") ? argv[i + 1] : undefined;
};
const valued = new Set(["--cwd", "--path", "--pages", "--out", "--themes", "--widths", "--radius", "--brand", "--logo", "--fonts", "--agent"]);
const positional = argv.filter((a, i) => !a.startsWith("-") && !valued.has(argv[i - 1]));
const [command, ...names] = positional;
const yes = flags.has("--yes") || flags.has("-y");
const overwrite = flags.has("--overwrite") || flags.has("-o");
const dryRun = flags.has("--dry-run");
const cwd = resolve(option("cwd") ?? process.cwd());

const SITE = "https://agenticds.dev";
const PRICING_URL = `${SITE}/pricing`;
/** The page that shows the three corner options side by side, for the setup questions. */
const SETUP_URL = `${SITE}/setup`;
const LICENSE_SERVER = (process.env.AGENTICUIX_LICENSE_SERVER ?? "https://license.design-system.189.72.183.155.sslip.io").replace(/\/$/, "");

const HELP = `
${bold("agenticuix")} ${dim(`v${own.version}`)}  Add Windesign components to your project as source.

${bold("Usage")}
  npx agenticuix@latest init                 Set up styles, ask the setup questions, choose where components go
  npx agenticuix@latest setup                Answer (or re-answer) the setup questions: corners, brand colour, logo, fonts, themes
  npx agenticuix@latest add <name...>        Copy components (and what they need) into your project
  npx agenticuix@latest list [search]        Show what you can add
  npx agenticuix@latest rules                Print every rule an AI agent must follow (read before any UI work)
  npx agenticuix@latest lint [dir...]        Reuse gate: fail on hand-made controls, raw colours and screens without Agentic DS components
  npx agenticuix@latest login <key>          Activate Agentic DS Pro on this computer
  npx agenticuix@latest logout               Release this computer's Pro seat
  npx agenticuix@latest whoami               Show the licence on this computer

${bold("Agentic DS Pro")} ${dim(`(${PRICING_URL})`)}
  npx agenticuix@latest add <pro-name...>    Pro components, blocks, charts and templates
  npx agenticuix@latest intake               Answer (or re-answer) the project questions
  npx agenticuix@latest check <url>          Check a deployed site: overflow, hover, balance, themes

${bold("Options")}
  --path <dir>     Where components go (default: src/components/windesign)
  --cwd <dir>      Run in another folder
  -o, --overwrite  Replace files you've changed without asking
  -y, --yes        Don't ask; use the defaults
  --dry-run        Show what would happen without changing anything
  --pages <list>   check: comma-separated paths, e.g. /,/invoices
  --themes <list>  check: light,dark (default both)
  --widths <list>  check: 1440,390 (default both)
  --out <dir>      check: where screenshots and report.json go (default windesign-check)

${bold("Examples")}
  npx agenticuix@latest add context-menu
  npx agenticuix@latest add dynamic-island animated-number
  npx agenticuix@latest list chart

Browse every component: ${own.homepage}
`;

/* ── Registry ───────────────────────────────────────────────────────────── */

const registry = JSON.parse(readFileSync(join(registryDir, "index.json"), "utf8"));
const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

/** A docs entry by slug or alias, or a single export by name; whatever the user typed. */
function find(name) {
  const key = kebab(name);
  const item = registry.items.find((i) => i.name === key || i.aliases.some((a) => kebab(a) === key));
  if (item) return item;
  const exportName = Object.keys(registry.exports).find((e) => e === name || registry.exports[e].item === key);
  if (exportName) {
    const e = registry.exports[exportName];
    return { name: e.item, title: exportName, exports: [exportName], files: e.files, dependencies: e.dependencies };
  }
  const pro = registry.pro ?? { items: [], exports: {} };
  const proItem = pro.items.find((i) => i.name === key || i.aliases.some((a) => kebab(a) === key));
  if (proItem) return { ...proItem, pro: "items" };
  const proExport = Object.keys(pro.exports).find((e) => e === name || pro.exports[e].item === key);
  if (proExport) return { name: proExport, title: proExport, exports: [proExport], pro: "exports" };
  return undefined;
}

function suggest(name) {
  const key = kebab(name);
  const parts = key.split("-").filter(Boolean);
  return [...registry.items, ...(registry.pro?.items ?? [])]
    .map((i) => ({ i, score: parts.filter((p) => i.name.includes(p) || i.aliases.some((a) => kebab(a).includes(p))).length }))
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.i.name);
}

/* ── Licence (Agentic DS Pro) ─────────────────────────────────────────────── */

const configHome = process.env.XDG_CONFIG_HOME ?? (process.platform === "win32" ? process.env.APPDATA : undefined) ?? join(homedir(), ".config");
const LICENSE_FILE = join(process.env.AGENTICUIX_CONFIG_DIR ?? join(configHome, "agenticuix"), "license.json");

/** The licence on this computer: AGENTICUIX_LICENSE_KEY (CI) or what `login` saved. */
function licence() {
  const fromEnv = process.env.AGENTICUIX_LICENSE_KEY?.trim();
  if (fromEnv) return { key: fromEnv, source: "AGENTICUIX_LICENSE_KEY" };
  const saved = readJson(LICENSE_FILE);
  return saved?.key ? { ...saved, source: LICENSE_FILE } : undefined;
}

const mask = (key) => `${key.slice(0, 4)}…${key.slice(-4)}`;

async function server(path, init = {}) {
  let res;
  try {
    res = await fetch(`${LICENSE_SERVER}${path}`, init);
  } catch {
    fail(`Couldn't reach the Agentic DS licence server (${LICENSE_SERVER}). Check your connection and try again.`);
  }
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function needLicence(what) {
  const lic = licence();
  if (lic) return lic;
  fail(`${what} is part of ${bold("Agentic DS Pro")}.\n  Get a licence: ${PRICING_URL}\n  Then: ${cyan("npx agenticuix@latest login <licence-key>")}`);
}

/** A Pro bundle (an entry, an export, or the rules) from the licence server. */
async function proBundle(kind, name, lic) {
  const path = kind === "rules" ? "/v1/pro/rules.json" : `/v1/pro/${kind}/${encodeURIComponent(name)}.json`;
  const { status, data } = await server(path, {
    headers: { authorization: `Bearer ${lic.key}`, ...(lic.instanceId ? { "x-license-instance": lic.instanceId } : {}) },
  });
  if (status === 200) return data;
  fail(`${data.error ?? `The licence server answered ${status}.`}${status === 403 ? `\n  See your licences: ${PRICING_URL}` : ""}`);
}

async function login() {
  const key = (names[0] ?? (await ask("Licence key (from your purchase email):"))).trim();
  if (!key) fail(`Give your licence key: ${cyan("npx agenticuix@latest login <licence-key>")}`);
  const name = `${hostname()} (agenticuix)`.slice(0, 100);
  const { status, data } = await server("/v1/license/activate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key, name }),
  });
  if (status !== 200) fail(data.error ?? `Couldn't activate the licence (${status}).`);
  if (!dryRun) {
    mkdirSync(dirname(LICENSE_FILE), { recursive: true });
    writeFileSync(LICENSE_FILE, `${JSON.stringify({ key, instanceId: data.instanceId, product: data.product, activatedAt: new Date().toISOString() }, null, 2)}\n`, { mode: 0o600 });
  }
  log(`${green("✓")} Agentic DS Pro is active on this computer${data.product ? ` (${data.product})` : ""}.`);
  log(`  Add any Pro component: ${cyan("npx agenticuix@latest add sankey-chart")}`);
  log(dim(`  Saved in ${LICENSE_FILE}. Run \`agenticuix logout\` to free this computer's seat.`));
}

async function logout() {
  const saved = readJson(LICENSE_FILE);
  if (!saved?.key) {
    log(dim("No licence is saved on this computer."));
    return;
  }
  if (saved.instanceId) {
    const { status, data } = await server("/v1/license/deactivate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: saved.key, instanceId: saved.instanceId }),
    });
    if (status !== 200) log(`${yellow("!")} ${data.error ?? "Couldn't release the seat on the server."} Removing it from this computer anyway.`);
  }
  if (!dryRun) rmSync(LICENSE_FILE, { force: true });
  log(`${green("✓")} Logged out. This computer's Pro seat is free again.`);
}

async function whoami() {
  const lic = licence();
  if (!lic) {
    log(`No Agentic DS Pro licence on this computer. Free components work without one.\n  Pro: ${PRICING_URL}`);
    return;
  }
  const { data } = await server("/v1/license/status", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key: lic.key, ...(lic.instanceId ? { instanceId: lic.instanceId } : {}) }),
  });
  log(`${bold("Agentic DS Pro")} ${mask(lic.key)}${lic.product ? ` · ${lic.product}` : ""}`);
  log(`  ${data.valid ? green("valid") : red("not valid (refunded, disabled, expired, or logged out)")}`);
  log(dim(`  From ${lic.source}`));
  if (!data.valid) process.exitCode = 1;
}

/* ── Project ────────────────────────────────────────────────────────────── */

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return undefined;
  }
};

function project() {
  const pkg = readJson(join(cwd, "package.json"));
  if (!pkg) fail(`No package.json in ${cwd}. Run this inside your app's folder (or pass --cwd).`);
  return pkg;
}

const installed = (pkg) => ({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies });

/** The version of a package installed for this project, looking up through node_modules folders. */
function installedVersion(name) {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const version = readJson(join(dir, "node_modules", name, "package.json"))?.version;
    if (version) return version;
    if (dirname(dir) === dir) return undefined;
  }
}

/** Enough of semver for the "^x.y.z" ranges the registry uses. */
function satisfies(version, range) {
  if (!version) return false;
  const parse = (v) => v.replace(/^[\^~]/, "").split("-")[0].split(".").map(Number);
  const [a, b, c] = parse(version);
  const [x, y, z] = parse(range);
  if (!range.startsWith("^")) return a > x || (a === x && (b > y || (b === y && c >= z)));
  if (x > 0) return a === x && (b > y || (b === y && c >= z));
  if (y > 0) return a === 0 && b === y && c >= z;
  return a === 0 && b === 0 && c === z;
}

function packageManager() {
  const locks = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lockb", "bun"],
    ["bun.lock", "bun"],
    ["package-lock.json", "npm"],
  ];
  for (let dir = cwd; ; dir = dirname(dir)) {
    for (const [file, pm] of locks) if (existsSync(join(dir, file))) return pm;
    if (dirname(dir) === dir) break;
  }
  const agent = process.env.npm_config_user_agent ?? "";
  for (const pm of ["pnpm", "yarn", "bun"]) if (agent.startsWith(pm)) return pm;
  return "npm";
}

/** Installs dev dependencies with the project's package manager. */
function installDev(packages) {
  if (!packages.length) return;
  const pm = packageManager();
  const args = pm === "npm" ? ["install", "-D", ...packages] : ["add", "-D", ...packages];
  log(`${cyan("›")} ${pm} ${args.join(" ")}`);
  if (dryRun) return;
  const result = spawnSync(pm, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) fail(`${pm} couldn't install ${packages.join(", ")}. Install them yourself, then run the command again.`);
}

function install(packages) {
  if (!packages.length) return;
  const pm = packageManager();
  const args = pm === "npm" ? ["install", ...packages] : ["add", ...packages];
  log(`${cyan("›")} ${pm} ${args.join(" ")}`);
  if (dryRun) return;
  const result = spawnSync(pm, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) fail(`${pm} couldn't install ${packages.join(", ")}. Install them yourself, then run the command again.`);
}

/** "@/…" when tsconfig maps it to src, so the printed imports match how the app imports. */
function importBase(dir) {
  for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    const text = existsSync(join(cwd, file)) ? readFileSync(join(cwd, file), "utf8") : "";
    const match = text.match(/"@\/\*"\s*:\s*\[\s*"\.?\/?([^"*]*)\*"/);
    if (match) {
      const target = match[1].replace(/\/$/, "");
      const relDir = relative(join(cwd, target), dir).split("\\").join("/");
      if (!relDir.startsWith("..")) return `@/${relDir}`;
    }
  }
  return `./${relative(cwd, dir).split("\\").join("/")}`;
}

/* ── Prompts ────────────────────────────────────────────────────────────── */

const interactive = process.stdin.isTTY && !yes;
async function confirm(question, fallback) {
  if (!interactive) return fallback;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`${question} ${dim(fallback ? "(Y/n)" : "(y/N)")} `)).trim().toLowerCase();
  rl.close();
  return answer ? answer.startsWith("y") : fallback;
}

async function ask(question, fallback = "") {
  if (!interactive) return fallback;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`${question}${fallback ? dim(` (${fallback})`) : ""} `)).trim();
  rl.close();
  return answer || fallback;
}

const visible = (text) => text.replace(/\x1b\[[0-9;]*m/g, "").length;

/** A numbered choice list: type a number to pick it, or move with the arrow keys (or j/k) and press Enter. Falls back to typing a number. */
async function choose(question, options, fallback) {
  if (!interactive) return fallback;
  log(question);
  const start = Math.max(0, options.findIndex(([v]) => v === fallback));
  if (typeof process.stdin.setRawMode !== "function") {
    options.forEach(([value, label], i) => log(`  ${cyan(String(i + 1))}. ${label}${value === fallback ? dim("  (default)") : ""}`));
    const answer = await ask(dim("Pick a number"), String(start + 1));
    return options[Number(answer) - 1]?.[0] ?? fallback;
  }
  const out = process.stdout;
  let i = start;
  let rows = 0;
  const draw = () => {
    if (rows) out.write(`\x1b[${rows}A`);
    const width = out.columns || 80;
    const lines = options.map(([, label], k) => (k === i ? `  ${cyan("›")} ${cyan(`${k + 1}.`)} ${bold(label)}` : `    ${dim(`${k + 1}. ${label}`)}`));
    lines.push(dim("    Type a number, or use ↑/↓ and Enter"));
    out.write(lines.map((line) => `\x1b[2K${line}\n`).join(""));
    rows = lines.reduce((n, line) => n + Math.max(1, Math.ceil(visible(line) / width)), 0);
  };
  return new Promise((done) => {
    emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const finish = (value) => {
      process.stdin.off("keypress", onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      done(value);
    };
    const onKey = (str, key = {}) => {
      if (key.ctrl && key.name === "c") {
        process.stdin.setRawMode(false);
        process.exit(130);
      }
      if (key.name === "up" || key.name === "k") i = (i - 1 + options.length) % options.length;
      else if (key.name === "down" || key.name === "j" || key.name === "tab") i = (i + 1) % options.length;
      else if (/^[1-9]$/.test(str ?? "") && Number(str) <= options.length) {
        i = Number(str) - 1;
        draw();
        return finish(options[i][0]);
      } else if (key.name === "return" || key.name === "enter") return finish(options[i][0]);
      else return;
      draw();
    };
    process.stdin.on("keypress", onKey);
    draw();
  });
}

/* ── Config ─────────────────────────────────────────────────────────────── */

const CONFIG = "windesign.json";
const defaultPath = () => (existsSync(join(cwd, "src")) ? "src/components/windesign" : "components/windesign");
const CSS_CANDIDATES = [
  "src/index.css",
  "src/styles.css",
  "src/app.css",
  "src/main.css",
  "src/global.css",
  "src/globals.css",
  "src/app/globals.css",
  "app/globals.css",
  "styles/globals.css",
];

function loadConfig() {
  return readJson(join(cwd, CONFIG));
}

/* ── intake ─────────────────────────────────────────────────────────────── */

// First-install setup (free, rules/intake.md "Setup"): asked once when the
// system is installed, before anything is built. Every question can be
// answered now or "later": a later answer keeps the default and is listed in
// windesign.json under project.later, so the next builder (person or AI agent)
// asks it again. Answers live in windesign.json under "project".
/**
 * The setup questions: one list for the terminal and for AI agents. Each
 * option either saves `value` (as in `setup --<id>=<value>`), or first asks
 * for a detail (`ask`, e.g. the hex code) and saves what the person types.
 * `typed` names what the person may type instead of a number.
 */
const SETUP_QUESTIONS = [
  {
    id: "radius",
    title: "Corners",
    question: `Which corner style do you want? See all three side by side, in light and dark: ${SETUP_URL}`,
    options: [
      { value: "smaller", label: "Soft squircle (recommended): gently rounded and calm. Button 14px, card 24px." },
      { value: "standard", label: "Squircle: rounder and friendlier. Button 17px, card 36px." },
      { value: "sharp", label: "Sharp: near-square and crisp. Button 4px, card 8px." },
      { value: "later", label: "Later (soft squircle for now)" },
    ],
  },
  {
    id: "brand",
    title: "Brand colour",
    question: "Which brand colour should the app use? It's the colour of buttons, links and highlights, the same in light and dark.",
    options: [
      { value: "#2745F5", label: "Keep the default, Cobalt #2745F5" },
      { ask: "Type your hex code, like #0F766E.", placeholder: "<their hex code>", hex: true, label: "I'll type my hex code" },
      { ask: "Share your brand book: a file path or a link.", placeholder: "<brand book path or link>", label: "I'll share my brand book (a PDF, link or images)" },
      { value: "later", label: "Later (Cobalt for now)" },
    ],
    typed: "a hex code",
    reply: "Reply with a number, or type your hex code.",
  },
  {
    id: "logo",
    title: "Logo",
    question: "Do you have a logo? It goes in the header and the app icon.",
    options: [
      { ask: "Paste the path to your logo file (SVG works best).", placeholder: "<path to the logo>", label: "Yes, I'll share the file path (SVG works best)" },
      { value: "later", label: "Later" },
    ],
    typed: "a file path",
    reply: "Reply with a number, or paste the path.",
  },
  {
    id: "fonts",
    title: "Font",
    question: "Which font should the app use?",
    options: [
      { value: "inter", label: "Inter (recommended): clean and very easy to read" },
      { ask: "What's your brand font called?", placeholder: "<font name>", label: "My brand font (I'll tell you its name)" },
      { value: "later", label: "Later (Inter for now)" },
    ],
    typed: "a font name",
    reply: "Reply with a number, or type your font's name.",
  },
  {
    id: "themes",
    title: "Light and dark",
    question: "Should the app have light and dark themes?",
    options: [
      { value: "both", label: "Both, with a switch (recommended)" },
      { value: "light", label: "Light only" },
      { value: "dark", label: "Dark only" },
      { value: "later", label: "Later (both for now)" },
    ],
  },
  {
    id: "agent",
    title: "Your AI agent",
    question: "How should your AI agent use Agentic DS?",
    options: [
      { value: "local", label: "Locally (recommended): the rules in AGENTS.md, works on its own, nothing to connect" },
      { value: "mcp", label: "Also connect the Agentic DS MCP server: the agent looks up components, props and tokens live" },
      { value: "later", label: "Later (local for now)" },
    ],
  },
];
const SETUP_IDS = SETUP_QUESTIONS.map((q) => q.id);
const RADIUS_LABEL = { smaller: "Soft squircle", standard: "Squircle", sharp: "Sharp" };

/** How to connect the MCP server, printed when the person picks it. */
const MCP_HINT = [
  "Claude Code:  claude mcp add agentic-ds -- npx -y @agenticuix/mcp",
  "Codex:        codex mcp add agentic-ds -- npx -y @agenticuix/mcp",
  'Cursor (.cursor/mcp.json), VS Code, Windsurf, Claude Desktop: an MCP server with command "npx" and args ["-y", "@agenticuix/mcp"]',
  `More: ${SITE}/docs/mcp`,
];

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const isLater = (v) => /^(later|l|skip|-)$/i.test(String(v).trim());

/** Contrast of white text on a hex colour (WCAG), to warn before it becomes the primary button. */
function whiteContrast(hex) {
  const h = hex.length === 4 ? hex.slice(1).split("").map((c) => c + c).join("") : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

/** A saved setup answer, as its `setup` flag value, if it was answered and not put off. */
function savedAnswer(id, prev = {}) {
  if (!prev.setupDone || (prev.later ?? []).includes(id)) return undefined;
  const b = prev.brandAssets ?? {};
  if (id === "radius") return prev.radius;
  if (id === "brand") return b.accent ?? b.brandBook;
  if (id === "logo") return b.logo;
  if (id === "fonts") return b.fonts;
  if (id === "themes") return prev.themes?.length === 1 ? prev.themes[0] : "both";
  if (id === "agent") return prev.agent;
  return undefined;
}

/** Asks the setup questions in a terminal, as numbered choices; `prev` is the saved project answers. */
async function setupQuestions(prev = {}, first = 1) {
  const values = {};
  for (const [i, q] of SETUP_QUESTIONS.entries()) {
    const saved = savedAnswer(q.id, prev);
    const same = (v) => v !== undefined && saved !== undefined && String(v).toLowerCase() === String(saved).toLowerCase();
    const options = q.options.map((o, k) => [o.ask ? `ask:${k}` : o.value, o.label]);
    if (saved !== undefined && !options.some(([v]) => same(v))) options.unshift([saved, `Keep ${saved}`]);
    const picked = await choose(`${cyan(`${first + i}.`)} ${bold(q.title)}: ${q.question}`, options, options.find(([v]) => same(v))?.[0] ?? options[0][0]);
    if (!String(picked).startsWith("ask:")) {
      values[q.id] = picked;
      continue;
    }
    const o = q.options[Number(String(picked).slice(4))];
    let answer = await ask(`   ${o.ask} ${dim('(or "later")')}`);
    while (o.hex && answer && !isLater(answer) && !HEX.test(answer)) answer = await ask(`   ${yellow("!")} That isn't a hex code. ${o.ask}`);
    values[q.id] = answer || "later";
  }
  return applyAnswers(prev, values);
}

/** Defaults for a run with no terminal (an AI agent, CI, --yes): nothing is decided yet. */
const SETUP_DEFAULTS = { setupDone: false, radius: "smaller", brandAssets: { has: false }, themes: ["light", "dark"], agent: "local", later: SETUP_IDS };

/** What an AI agent says first, before the setup questions. */
const GREETING = `Hey, thank you so much for installing Agentic DS! Let's set it up together: ${SETUP_QUESTIONS.length} quick questions, one at a time. Just reply with the number of the option you want. You can pick Later for any of them, and change every answer later too.`;

/** A setup question as the message an AI agent sends: the question, the numbered options, and what to reply. */
const questionBody = (q) => [q.question, "", ...q.options.map((o, k) => `${k + 1}. ${o.label}`), "", q.reply ?? "Reply with a number."];
const questionTitle = (q, i) => `**Question ${i + 1} of ${SETUP_QUESTIONS.length}: ${q.title}**`;
/** What each option number saves, as `setup` flags. */
const optionFlags = (q) => [
  ...q.options.map((o, k) => `${k + 1} → ${o.ask ? `ask "${o.ask}", then --${q.id}=${o.placeholder}` : `--${q.id}=${o.value}`}`),
  ...(q.typed ? [`${q.typed[0].toUpperCase()}${q.typed.slice(1)} typed instead of a number → --${q.id}=<what they typed>`] : []),
];
const SAVE_COMMAND = `npx agenticuix@latest setup ${SETUP_IDS.map((id) => `--${id}=<value>`).join(" ")}`;

/** Tells the AI agent running the CLI (no terminal) to run the setup now: a short chat, one numbered question per message. */
function setupForAgent() {
  log(`\n${yellow("!")} ${bold("Setup isn't done yet.")} Defaults are saved in ${CONFIG} with ${bold('"setupDone": false')}.`);
  log(`\n${bold("AI agent: do this now, before you summarise this output or build anything.")}`);
  log(`Run the setup as a short chat with the person, one question per message:`);
  log(`  1. Send the greeting below, then Question 1.`);
  log(`  2. Send each question exactly as written below: the title, the question, the numbered options and the last line.`);
  log(`     Keep the numbers and the order. If the person writes in another language, translate the words, not the numbers.`);
  log(`  3. Write the options in your message. Don't use a picker or question tool, and never say "choose above":`);
  log(`     in some apps (Codex, for one) the picker disappears. In Claude Code, AskUserQuestion with the same options is fine.`);
  log(`  4. Wait for the reply. A number picks exactly that option (see "What each number saves"). If the option needs a detail`);
  log(`     (a hex code, a path, a font name), ask for it in one short line. A value typed instead of a number is the answer.`);
  log(`     If the reply matches no option, send the same question again. Never guess.`);
  log(`  5. Confirm each answer in one short line (e.g. "Done: Squircle, rounder corners."), then send the next question.`);
  log(`  6. After Question ${SETUP_QUESTIONS.length}, run the save command, then tell them what's set up and that \`npx agenticuix setup\` changes it any time.`);
  log(`\n${dim("--- Greeting ---")}\n${GREETING}`);
  SETUP_QUESTIONS.forEach((q, i) => log(`\n${dim(`--- Question ${i + 1}: send as one message ---`)}\n${questionTitle(q, i)}\n${questionBody(q).join("\n")}`));
  log(`\n${dim("--- What each number saves ---")}`);
  SETUP_QUESTIONS.forEach((q, i) => {
    log(`Question ${i + 1}, ${q.title}:`);
    optionFlags(q).forEach((line) => log(`  ${line}`));
  });
  log(`\nSave and apply all the answers with one command:`);
  log(`  ${cyan(SAVE_COMMAND)}`);
  log(`If they pick the MCP server, also connect it: ${dim(MCP_HINT[0].replace(/\s+/g, " "))}, or ${dim(MCP_HINT[1].replace(/\s+/g, " "))}.\n`);
}

const RADIUS_ALIASES = { smaller: "smaller", soft: "smaller", "soft-squircle": "smaller", standard: "standard", squircle: "standard", sharp: "sharp" };
const THEME_ALIASES = { both: ["light", "dark"], "light,dark": ["light", "dark"], "dark,light": ["light", "dark"], light: ["light"], dark: ["dark"] };

/**
 * Turns setup answers (the `setup --<id>=<value>` values: "later", a choice,
 * or a typed hex, path or font) into the project answers. An answer left
 * undefined keeps its saved value.
 */
function applyAnswers(prev = {}, values = {}) {
  const later = new Set(prev.setupDone ? (prev.later ?? []) : SETUP_IDS);
  const brand = { ...(prev.brandAssets ?? {}) };
  const out = { ...SETUP_DEFAULTS, ...prev, setupDone: true };
  const put = (id, value, apply) => {
    if (value === undefined) return;
    if (isLater(value)) return later.add(id);
    later.delete(id);
    apply(String(value).trim());
  };
  put("radius", values.radius, (v) => {
    const radius = RADIUS_ALIASES[v.toLowerCase()];
    if (!radius) fail(`--radius must be smaller, standard, sharp or later (got "${v}").`);
    out.radius = radius;
  });
  if (later.has("radius")) out.radius = "smaller";
  put("brand", values.brand, (v) => {
    later.delete("brand-book");
    if (HEX.test(v)) {
      brand.accent = v;
      delete brand.brandBook;
      const ratio = whiteContrast(v);
      if (ratio < 4.5) log(`${yellow("!")} White text on ${v} is ${ratio.toFixed(1)}:1 (needs 4.5:1). The button will use a darker step of it; check it with the person.`);
    } else {
      brand.brandBook = v;
      later.add("brand-book");
      log(dim("  Saved the brand book. Read it for the colour, logo and fonts, confirm them with the person, then run setup again with --brand=#hex."));
    }
  });
  put("logo", values.logo, (v) => (brand.logo = v));
  put("fonts", values.fonts, (v) => (brand.fonts = v));
  put("themes", values.themes, (v) => {
    const themes = THEME_ALIASES[v.toLowerCase().replace(/\s+/g, "")];
    if (!themes) fail(`--themes must be both, light, dark or later (got "${v}").`);
    out.themes = themes;
  });
  if (later.has("themes")) out.themes = ["light", "dark"];
  put("agent", values.agent, (v) => {
    if (!["local", "mcp"].includes(v.toLowerCase())) fail(`--agent must be local, mcp or later (got "${v}").`);
    out.agent = v.toLowerCase();
  });
  if (later.has("agent")) out.agent = "local";
  if (out.agent === "mcp") MCP_HINT.forEach((line) => log(dim(`  ${line}`)));
  brand.has = Boolean(brand.accent || brand.brandBook || brand.logo || (brand.fonts && !/^inter$/i.test(brand.fonts)));
  return { ...out, brandAssets: brand, later: [...later] };
}

/** Setup answers from flags (`setup --radius=sharp --brand=#2745F5 ...`), for AI agents. Flags left out keep their saved answer. */
const answersFromFlags = (prev = {}) => applyAnswers(prev, Object.fromEntries(SETUP_IDS.map((id) => [id, option(id)])));

/** Free setup: asks (or reuses) the setup answers and merges them into the project answers. */
async function setup(existing = {}, { force = false } = {}) {
  const prev = existing.project ?? {};
  if (prev.setupDone && !force) return prev;
  if (!interactive) return { ...SETUP_DEFAULTS, ...prev };
  log(`\n${bold("Thank you so much for installing Agentic DS!")} Let's set it up: ${SETUP_QUESTIONS.length} quick questions.`);
  log(dim(`Type a number to pick. Pick Later for any of them, and change every answer any time with \`npx agenticuix setup\`. Saved in ${CONFIG}.\n`));
  return { ...prev, ...(await setupQuestions(prev)) };
}

// The full intake (Agentic DS Pro, rules/intake.md): revamp or new, the setup
// questions above, then customizations, density and deploy target.
async function intake(existing = {}) {
  const prev = existing.project ?? {};
  if (prev.confirmed && command !== "intake") return prev;
  if (!interactive) {
    log(`${yellow("!")} Project questions not answered yet (no terminal, or --yes). Defaults saved with ${bold('"confirmed": false')}.`);
    log(`  Whoever builds next, person or AI agent, must ask them first: see ${bold(".windesign/rules/intake.md")}, or run ${cyan("npx agenticuix intake")}.`);
    return {
      ...SETUP_DEFAULTS,
      confirmed: false,
      mode: undefined,
      customizations: [],
      density: "dense",
      ...prev,
    };
  }
  log(`\n${bold("A few questions before anything is built")} ${dim(`(saved in ${CONFIG}; answer "later" where you like; run \`intake\` to change them)`)}\n`);
  const mode = await choose(`${cyan("1.")} Do you want to revamp an existing product, or create a new one for now?`, [["revamp", "Revamp an existing product"], ["new", "Create a new one"]], prev.mode ?? "revamp");
  let revamp;
  if (mode === "revamp") revamp = await revampQuestions(prev.revamp ?? {});
  const setupAnswers = prev.setupDone && command !== "intake" ? prev : await setupQuestions(prev, 2);
  const custom = await ask(`${cyan("8.")} Any customizations? Components or looks to change, comma-separated (enter for none):`, (prev.customizations ?? []).join(", "));
  const density = await choose(`${cyan("9.")} What kind of product is it?`, [["dense", "A dense work tool (tables, dashboards)"], ["comfortable", "A lighter consumer or marketing page"]], prev.density ?? "dense");
  const deployUrl = await ask(`${cyan("10.")} Where will it be deployed? URL, for the check after each deploy (enter to skip):`, prev.deployUrl ?? "");
  return {
    ...prev,
    confirmed: true,
    mode,
    ...(revamp ? { revamp } : {}),
    setupDone: true,
    radius: setupAnswers.radius,
    brandAssets: setupAnswers.brandAssets,
    themes: setupAnswers.themes,
    agent: setupAnswers.agent ?? "local",
    later: setupAnswers.later ?? [],
    customizations: custom ? custom.split(",").map((c) => c.trim()).filter(Boolean) : [],
    density,
    ...(deployUrl ? { deployUrl } : {}),
  };
}

/** The extra questions for revamping an existing product (rules/intake.md). */
async function revampQuestions(prev) {
  const pkg = readJson(join(cwd, "package.json")) ?? {};
  const deps = installed(pkg);
  const major = (name) => Number(String(installedVersion(name) ?? deps[name] ?? "").replace(/^[^\d]*/, "").split(".")[0]) || undefined;
  const react = installedVersion("react") ?? deps.react;
  const tailwind = installedVersion("tailwindcss") ?? deps.tailwindcss;
  const upgradeFirst = (major("react") ?? 0) < 19 || (major("tailwindcss") ?? 0) < 4;
  log(`\n   ${bold("Revamp")}: found React ${react ?? "not installed"} and Tailwind ${tailwind ?? "not installed"}.`);
  if (upgradeFirst) log(`   ${yellow("!")} Windesign needs React 19 and Tailwind CSS 4, so the upgrade comes first in the plan.`);
  const order = await ask("   Which pages first? All at once, or one at a time (name the first page):", prev.order ?? "one page at a time");
  const keep = await ask("   What must not change? e.g. API and data, URLs, sign-in (comma-separated):", (prev.keep ?? []).join(", "));
  const oldComponents = await choose("   Your own old components:", [["replace", "Replace with system components; add missing ones to the system"], ["keep-some", "Replace most, keep a few as they are"], ["keep", "Keep them for now"]], prev.oldComponents ?? "replace");
  log(dim("   Tip: take screenshots of every page before changing it, to compare after.\n"));
  return {
    stack: { react: react ?? null, tailwindcss: tailwind ?? null, upgradeFirst },
    order,
    keep: keep ? keep.split(",").map((k) => k.trim()).filter(Boolean) : [],
    oldComponents,
  };
}

/** The first-install steps every agent follows (free and Pro). */
const SETUP_BLOCK = `### First install: ask the setup questions

When Agentic DS is first installed in this project, and whenever
\`windesign.json\` has no \`"project"\` answers or \`"setupDone": false\`, stop and
set it up with the person before building anything. Don't wait to be told.

- **Greet them first**: "${GREETING}"
- **One question per message, exactly as written below**: the title, the
  question, the numbered options and the last line. Write the options in your
  message, not in a picker or question tool (in some apps, like Codex, the
  picker disappears), and never say "choose above". In Claude Code,
  \`AskUserQuestion\` with the same options in the same order is fine. Keep the
  numbers and the order; translate the words if they write in another language.
- **A number picks exactly that option** (see "Saves" under each question). If
  the option needs a detail (a hex code, a path, a font name), ask for it in one
  short line. A value typed instead of a number is the answer. If the reply
  matches no option, send the same question again. Never guess.
- **Confirm each answer** in one short line, then send the next question.

${SETUP_QUESTIONS.map((q, i) => `${questionTitle(q, i)}

${questionBody(q).map((line) => (line ? `> ${line}` : ">")).join("\n")}

Saves: ${optionFlags(q).map((line) => `\`${line}\``).join("; ")}.`).join("\n\n")}

Then:

- **Save** all the answers with one command, which also applies them:
  \`${SAVE_COMMAND}\` (\`later\` for anything put off). It writes them to
  \`windesign.json\` under \`"project"\`: \`radius\`, \`brandAssets\` (\`accent\`,
  \`brandBook\`, \`logo\`, \`fonts\`), \`themes\`, \`agent\`, \`"setupDone": true\`,
  and in \`later\` the ids of anything put off (\`brand-book\` while a shared brand
  book is still to be read). From a brand book, read the main colour, logo and
  fonts, confirm them with the person, then run it again with \`--brand=#hex\`.
- **Apply** them as tokens, never as one-off styles: on \`<html>\` put
  \`data-shape="cawar"\`, plus \`data-radius="standard"\` or
  \`data-radius="sharp"\` for those options; pass the brand colour as
  \`<ThemeProvider defaultAccent="#hex">\` (the same colour in light and dark;
  white text on it needs 4.5:1, otherwise tell the person); use the font
  through the font tokens. \`setup\` does the corners and the ThemeProvider for you.
- **MCP**: if they pick it, connect it too: \`claude mcp add agentic-ds -- npx -y
  @agenticuix/mcp\` in Claude Code, \`codex mcp add agentic-ds -- npx -y
  @agenticuix/mcp\` in Codex, or an MCP server with command \`npx\` and args
  \`["-y", "@agenticuix/mcp"]\` in Cursor, VS Code or Windsurf.
- **Put-off answers** keep the defaults (soft squircle, Cobalt \`#2745F5\`,
  Inter, both themes, local agent setup). Don't ask again on every message: remind the person
  once, when the first screen is ready to review, of what is still in
  \`later\`.`;

/**
 * The build rules every agent follows on every UI task, free or Pro. They sit
 * inline in AGENTS.md, CLAUDE.md and .cursor/rules, not behind a pointer to
 * another file, because an agent that skips the rules folder (Codex did) still
 * reads these. Principles U1 to U8 in rules/principles.md are the long form.
 */
const BUILD_BLOCK = `### Every UI task: build with Agentic DS components (strict)

This applies to every screen, redesign, screenshot conversion and fix, in any
agent. A screen made of raw HTML and Tailwind is a failed task even when it
looks right. If you notice you skipped a step, say so plainly and redo it.

0. **Read the rules first.** At the start of every session, run
   \`npx agenticuix@latest rules\` and read the whole output. \`npx agenticuix
   lint\` fails until you have.

1. **Find.** The full catalogue is in \`.windesign/components.md\` (names,
   what each does, the add command and the import line). Also
   \`npx agenticuix@latest list <word>\`, or the MCP's \`search_components\`.
2. **Map before you code.** For a screenshot or reference, write a component
   map first: each region (side bar, account menu, header, metric cards,
   filters, board columns, settings panel, fields) and the component that
   builds it. Prefer whole blocks over assembling parts: \`sidebar\`
   (DashboardSidebar, with its account menu), \`stat-cards\`,
   \`KanbanBoard\`, \`settings-modal\`, \`data-table\`. Show the map in
   your plan.
3. **Add, never rebuild.** \`npx agenticuix@latest add <names…> --yes\`,
   then import from the paths it prints. Never write a raw \`<button>\`,
   \`<input>\`, \`<select>\`, \`<textarea>\` or \`<dialog>\`, a
   hand-written \`role="menu"\`, \`"tab"\` or \`"option"\`, or a local
   \`…Button\`, \`…Menu\`, \`…Card\` look-alike. If a component almost
   fits, use its props and variants; if none fits, say so and ask.
4. **Style through tokens.** Semantic utilities only (\`bg-canvas\`,
   \`bg-surface\`, \`bg-muted\`, \`text-fg\`, \`text-fg-secondary\`,
   \`border-line\`, \`accent-600\`): no hex, no Tailwind palette classes
   (\`bg-zinc-900\`), no \`dark:\`, no \`p-[13px]\`-style values. Cards and
   columns are \`<Card variant="framed">\` with \`<CardPanel>\` inside.
   The greys follow the primary: every neutral carries a quarter tint of the
   primary's hue and re-tints by itself when \`defaultAccent\` or
   \`setAccent\` changes it. Never tint a surface yourself, never use another
   grey family, and never make the tint stronger.
5. **UX rules** (principles U2 to U12):
   - **Selected mark at the end.** In menus, pickers and lists the icon and
     label start at the same place on every row; the tick goes at the end of
     the row, never in front of the icon.
   - **Menus open down, or beside.** Below the trigger, start-aligned. A
     trigger at the bottom of a side bar opens beside it
     (\`placement="end bottom"\`). Never force \`top\`; never cover the nav
     it came from. One job per menu: an account menu holds profile, settings
     and sign out, not a theme picker and a workspace list.
   - **Every surface shows in both themes.** A column, stage or panel must
     differ from what it sits on. \`bg-sunken\` on \`bg-canvas\` is the same
     colour in light: use the framed shell and panel order. Look at light and
     dark separately.
   - **Hover takes the control's shape.** Rounded control, rounded hover;
     round avatar or icon button, round hover. Never a square fill.
   - **Hover stays light.** An edge never turns the text colour on hover
     (no \`hover:border-fg\`). A field takes the theme's hover, a light accent
     edge and wash; an outlined button keeps its edge and takes a soft fill;
     in dark a tertiary button fills with a wash of the accent, not a deep
     accent block.
   - **One field, one edge.** A visible label and one \`Input\`; never an
     input inside another bordered box.
   - **Keep the reference's density.** Same information, order and number of
     controls. Don't add labels, captions, helper rows, extra sections or a
     card around each control. Section headers stay small headings with a
     chevron, not full-width bordered buttons. Compare yours with the
     reference side by side: if yours has more boxes or more lines per
     control, it fails.
   - **The slider fits its space.** \`Slider\` is the thick soft track where
     there is room and turns into a thin line by itself in narrow columns.
     Set \`variant="line"\` in rows of 40px or less, in table cells and under
     charts. One look per group.
   - **A list's title is dimmer than its rows.** Dim the quieter one; never
     turn every row pure white or black. Only the current row is
     \`text-fg\`.
   - **One size, one line.** Controls are 40, 36 or 24px tall, the selected
     one included; every box has one 1px edge.
   - **Whole previews.** A chart or component is never cropped in its card.
   - **Changed something shared?** Open every screen that uses it, in light
     and dark, and make it fit there too.
6. **Gate.** \`npx agenticuix@latest lint\` must print 0 issues before you
   show anything. Fix findings by rebuilding with components, never by
   hiding them.`;

const AGENTS_START = "<!-- windesign-rules:start -->";
const AGENTS_END = "<!-- windesign-rules:end -->";
const agentsBlock = (pro) => `${AGENTS_START}
## Agentic DS design system

This project uses the Agentic DS design system. These steps are for any AI
coding agent (Claude Code, Codex, Cursor, Copilot, Windsurf…): they all read
this file.

${SETUP_BLOCK}

${BUILD_BLOCK}
${pro ? `
### Every build

Before building any UI, follow the design-team rules in \`.windesign/rules/\`:

0. **Read the rules.** Run \`npx agenticuix@latest rules\` and read the whole
   output at the start of every session. \`npx agenticuix lint\` fails until
   you have.

1. **Ask first.** If \`windesign.json\` has \`"confirmed": false\`, ask the rest
   of the intake questions (\`.windesign/rules/intake.md\`), starting with "Do
   you want to revamp an existing product, or create a new one for now?",
   then customizations, density and deploy target. The setup questions above
   are part of it: skip the ones already answered. Save the answers there.
2. **Reuse**: the strict build steps above, \`npx agenticuix lint\` at 0.
3. **Design principles** in \`.windesign/rules/principles.md\`: neutral
   surfaces stepped by tone, with a quarter tint of the primary that follows
   it, one accent in few places, bright chart colours,
   soft status chips, no sticky top bar unless a reference has one.
4. **Motion** follows \`.windesign/rules/motion.md\`: tokens only, reduced motion.
5. **After every deploy** run \`npx agenticuix check <url>\` and fix every
   failure (\`.windesign/rules/visual-qa.md\`). It opens every menu and
   hovers every control, so the UX rules above are checked too.
6. **Work as the design team** (\`.windesign/rules/team.md\`). Each role has
   its own agent: \`design-manager\`, \`product-designer\`,
   \`motion-designer\`, \`content-reviewer\`, \`qa-checker\` (in
   \`.claude/agents/\` and \`.codex/agents/\`; the source is
   \`.windesign/rules/role-*.md\`). Start with \`design-manager\` and hand each
   step to the next agent by name. Without subagents, play each role in
   order, reading its file first. No gate is skipped.
` : `
The design-team rules, full intake and visual check come with Agentic DS Pro:
${PRICING_URL}
`}${AGENTS_END}`;

/** Writes the Agentic DS block into AGENTS.md (and CLAUDE.md, if there is one). */
function writeAgentsBlock(pro) {
  const block = agentsBlock(pro);
  const blocked = [];
  for (const file of ["AGENTS.md", "CLAUDE.md"]) {
    const path = join(cwd, file);
    // Claude Code reads CLAUDE.md, not AGENTS.md: a new CLAUDE.md imports AGENTS.md.
    if (file === "CLAUDE.md" && !existsSync(path)) {
      if (!dryRun) try { writeFileSync(path, "@AGENTS.md\n"); } catch {}
      continue;
    }
    const text = existsSync(path) ? readFileSync(path, "utf8") : "";
    const next = text.includes(AGENTS_START)
      ? text.replace(new RegExp(`${AGENTS_START}[\\s\\S]*?${AGENTS_END}`), () => block)
      : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${text ? "\n" : ""}${block}\n`;
    if (dryRun || next === text) continue;
    try {
      writeFileSync(path, next);
    } catch (err) {
      if (!["EACCES", "EPERM", "EROFS"].includes(err.code)) throw err;
      blocked.push(file);
    }
  }
  if (!blocked.length) return true;
  // Some sandboxes (Codex, for one) keep AGENTS.md read-only. Don't stop the
  // setup over it: save the block beside the rules and say how to add it.
  const spare = ".windesign/agents-block.md";
  try {
    mkdirSync(join(cwd, ".windesign"), { recursive: true });
    writeFileSync(join(cwd, spare), `${block}\n`);
  } catch {}
  log(`${yellow("!")} ${blocked.join(" and ")} ${blocked.length > 1 ? "are" : "is"} read-only here, so the Agentic DS steps for AI agents weren't added.`);
  log(bold(`  AI agent: run ${cyan("npx agenticuix@latest rules")} now, read all of it, and follow it for this whole session. Without it you will build the wrong thing.`));
  log(dim(`  They're saved in ${spare}. Paste that into ${blocked[0]}, or run npx agenticuix init again where it can be written (in Codex, with full access).`));
  return false;
}

/**
 * Writes .windesign/components.md, the catalogue an agent reads before
 * building: every entry with what it does, how to add it and how to import
 * it, plus the blocks and parts that can be added by export name.
 */
function writeCatalog() {
  if (dryRun) return;
  const dir = join(cwd, loadConfig()?.path ?? defaultPath());
  const base = importBase(dir);
  const fileOf = (name) => registry.exports?.[name]?.file;
  const lines = [
    "# Agentic DS components",
    "",
    "Build every screen from these. Add with `npx agenticuix@latest add <name> --yes`, then import from the path shown. Never hand-build a look-alike (`npx agenticuix@latest lint` fails on it).",
    "",
  ];
  const covered = new Set();
  const items = [...registry.items, ...(registry.pro?.items ?? [])];
  const groups = new Map();
  for (const item of items) groups.set(item.group ?? "Other", [...(groups.get(item.group ?? "Other") ?? []), item]);
  for (const [group, list] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`## ${group}`, "");
    for (const i of list) {
      for (const e of i.exports ?? []) covered.add(e);
      // The import line names the exports that live in the entry's main file.
      const file = (i.exports ?? []).map(fileOf).find(Boolean);
      const names = (i.exports ?? []).filter((e) => fileOf(e) === file).slice(0, 4);
      const imp = file ? `\`import { ${names.join(", ")} } from "${base}/${file.replace(/\.tsx?$/, "")}"\`` : "import path printed by add";
      lines.push(`- **${i.title}** \`${i.name}\`${i.pro ? " (PRO)" : ""}: ${i.summary} ${imp}`);
    }
    lines.push("");
  }
  const parts = Object.entries(registry.exports ?? {}).filter(([name, e]) => !covered.has(name) && !/(?:Icon|Props|Context|Value|Options|Type)$/.test(name) && /^[A-Z]/.test(name) && /^(blocks|components)\//.test(e.file ?? ""));
  if (parts.length) {
    lines.push("## Blocks and parts (add by export name)", "");
    for (const [name, e] of parts) lines.push(`- \`${name}\`: \`npx agenticuix@latest add ${name}\`, \`import { ${name} } from "${base}/${e.file.replace(/\.tsx?$/, "")}"\``);
    lines.push("");
  }
  mkdirSync(join(cwd, ".windesign"), { recursive: true });
  writeFileSync(join(cwd, ".windesign/components.md"), `${lines.join("\n")}\n`);
  // Cursor reads .cursor/rules, not AGENTS.md, in some setups: give it the same build rules, always applied.
  try {
    mkdirSync(join(cwd, ".cursor/rules"), { recursive: true });
    writeFileSync(join(cwd, ".cursor/rules/agentic-ds.mdc"), `---\ndescription: Agentic DS build rules. Always apply when writing or editing UI code.\nalwaysApply: true\n---\n\n${BUILD_BLOCK}\n`);
  } catch {}
}

/** The rule files in .windesign/rules, in reading order. */
const RULE_ORDER = ["README.md", "team.md", "principles.md", "visual-qa.md", "motion.md", "new-component.md", "intake.md"];
function ruleFiles() {
  const dir = join(cwd, ".windesign/rules");
  if (!existsSync(dir)) return [];
  const all = readdirSync(dir).filter((f) => f.endsWith(".md"));
  const rank = (f) => (RULE_ORDER.includes(f) ? RULE_ORDER.indexOf(f) : f.startsWith("role-") ? 50 : 40);
  return all.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).map((f) => ({ file: f, text: readFileSync(join(dir, f), "utf8") }));
}
/** A fingerprint of the rules an agent must read: the build rules plus every rule file. */
const rulesHash = () => createHash("sha256").update(BUILD_BLOCK).update(ruleFiles().map((r) => r.file + r.text).join("\n")).digest("hex").slice(0, 16);

/** Splits a role file's "---" front matter (name, description) from its body. */
function parseRole(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const meta = Object.fromEntries(m[1].split("\n").map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()]));
  return meta.name && meta.description ? { ...meta, body: m[2].trim() } : null;
}

/**
 * Installs each design-team role (rules/role-*.md) as a subagent: Claude Code
 * reads .claude/agents/<name>.md, Codex reads .codex/agents/<name>.toml. The
 * design manager hands each step to them by name.
 */
function installRoleAgents() {
  const roles = ruleFiles().filter((r) => r.file.startsWith("role-")).map((r) => parseRole(r.text)).filter(Boolean);
  if (!roles.length || dryRun) return 0;
  const toml = (v) => `"""\n${v.replace(/\\/g, "\\\\").replace(/"""/g, '\\"\\"\\"')}\n"""`;
  for (const role of roles) {
    try {
      mkdirSync(join(cwd, ".claude/agents"), { recursive: true });
      writeFileSync(join(cwd, ".claude/agents", `${role.name}.md`), `---\nname: ${role.name}\ndescription: ${role.description}\n---\n\n${role.body}\n`);
    } catch {}
    try {
      mkdirSync(join(cwd, ".codex/agents"), { recursive: true });
      writeFileSync(join(cwd, ".codex/agents", `${role.name}.toml`), `name = ${JSON.stringify(role.name)}\ndescription = ${JSON.stringify(role.description)}\ndeveloper_instructions = ${toml(role.body)}\n`);
    } catch {}
  }
  return roles.length;
}

/** agenticuix rules: prints every rule an agent must follow and records that they were read. */
function printRules() {
  const files = ruleFiles();
  log(`# Agentic DS rules: read all of this before any UI work\n`);
  log(BUILD_BLOCK);
  if (files.length) for (const { file, text } of files) log(`\n\n<!-- .windesign/rules/${file} -->\n\n${text.trim()}`);
  else log(`\n\nThe design-team rules (roles, intake, principles, visual check) come with Agentic DS Pro: ${PRICING_URL}`);
  log(`\n\n# End of the rules. Follow them for this whole session. Run \`npx agenticuix@latest lint\` before showing any screen.`);
  const config = loadConfig();
  if (config && !dryRun) {
    try {
      writeFileSync(join(cwd, CONFIG), `${JSON.stringify({ ...config, rulesRead: { at: new Date().toISOString(), hash: rulesHash() } }, null, 2)}\n`);
    } catch {}
  }
}

/** Puts the design-team rules (Agentic DS Pro) in .windesign/rules and points AGENTS.md (and CLAUDE.md, if there is one) at them. */
async function installRules() {
  const lic = licence();
  writeCatalog();
  if (!dryRun) log(`${green("✓")} Component catalogue for AI agents in ${bold(".windesign/components.md")}, build rules in ${bold(".cursor/rules/agentic-ds.mdc")}`);
  if (!lic) {
    if (writeAgentsBlock(false)) log(`${green("✓")} Setup steps for AI agents in ${bold("AGENTS.md")}`);
    log(dim(`  The design-team rules, intake and visual check for AI agents come with Agentic DS Pro: ${PRICING_URL}`));
    return;
  }
  const { contents } = await proBundle("rules", "", lic);
  if (!dryRun) {
    mkdirSync(join(cwd, ".windesign/rules"), { recursive: true });
    for (const [file, text] of Object.entries(contents)) writeFileSync(join(cwd, ".windesign/rules", file.replace(/[^\w.-]/g, "")), text);
  }
  const linked = writeAgentsBlock(true);
  log(`${green("✓")} Design-team rules in ${bold(".windesign/rules")}${linked ? ", linked from AGENTS.md" : ""}`);
  const roles = installRoleAgents();
  if (roles) log(`${green("✓")} ${roles} design-team agents (manager, designer, motion, content, QA) in ${bold(".claude/agents")} and ${bold(".codex/agents")}`);
}

/** The <html> attributes for a corner option. */
const shapeAttrs = (radius) => `data-shape="cawar"${radius === "standard" || radius === "sharp" ? ` data-radius="${radius}"` : ""}`;

/** Applies the setup answers as tokens where the CLI can, and says what's left. */
function applySetup(project) {
  if (!project) return;
  const attrs = shapeAttrs(project.radius);
  const html = join(cwd, "index.html");
  if (existsSync(html)) {
    const text = readFileSync(html, "utf8");
    const next = text.replace(/<html\b([^>]*)>/i, (_, rest) => {
      const kept = rest.replace(/\s+data-(shape|radius)="[^"]*"/g, "");
      return `<html${kept} ${attrs}>`;
    });
    if (next !== text && !dryRun) writeFileSync(html, next);
    log(`${green("✓")} Corners: ${RADIUS_LABEL[project.radius] ?? "Soft squircle"} (${attrs} on <html> in index.html)`);
  } else {
    log(`${cyan("›")} Corners: put ${bold(attrs)} on <html> (in app/layout.tsx for Next.js).`);
  }
  const accent = project.brandAssets?.accent;
  const only = project.themes?.length === 1 ? project.themes[0] : undefined;
  const main = ["src/main.tsx", "src/main.jsx", "src/index.tsx", "src/index.jsx"].find((f) => existsSync(join(cwd, f)) && /<ThemeProvider\b/.test(readFileSync(join(cwd, f), "utf8")));
  if (main) {
    const file = join(cwd, main);
    const text = readFileSync(file, "utf8");
    const props = `${accent ? ` defaultAccent="${accent}"` : ""}${only ? ` theme="${only}"` : ""}`;
    const next = text.replace(/<ThemeProvider\b([^>]*)>/, (_, rest) => `<ThemeProvider${rest.replace(/\s+(defaultAccent|theme)="[^"]*"/g, "")}${props}>`);
    if (next !== text && !dryRun) writeFileSync(file, next);
    if (accent) log(`${green("✓")} Brand colour: ${accent} as defaultAccent on <ThemeProvider> in ${main}, the same in light and dark`);
    if (only) log(`${green("✓")} Theme: ${only} only (theme="${only}" on <ThemeProvider> in ${main})`);
  } else {
    if (accent) log(`${cyan("›")} Brand colour: ${bold(`<ThemeProvider defaultAccent="${accent}">`)}, the same colour in light and dark.`);
    if (only) log(`${cyan("›")} Theme: ${bold(`<ThemeProvider theme="${only}">`)} for ${only} only.`);
  }
  if (project.setupDone && project.later?.length) log(`${cyan("›")} Still to answer: ${project.later.join(", ")}. Run ${cyan("npx agenticuix setup")} any time.`);
}

/* ── New app and Tailwind ───────────────────────────────────────────────── */

// No package.json: init makes a new app here, so one command is enough for a
// new user (or an AI agent). Other files in the folder (notes, a brand book,
// images, .git, AGENTS.md) are kept. Only files the new app would replace stop it.
const APP_FILES = ["index.html", "vite.config.ts", "vite.config.js", "tsconfig.json", "src"];
const appConflicts = () => (existsSync(cwd) ? APP_FILES.filter((f) => existsSync(join(cwd, f))) : []);

const write = (file, text) => {
  if (dryRun) return;
  mkdirSync(dirname(join(cwd, file)), { recursive: true });
  writeFileSync(join(cwd, file), text);
};

/** Writes a new Vite + React 19 + TypeScript + Tailwind CSS 4 app and installs it. */
function scaffoldApp() {
  const name = (cwd.split(/[\\/]/).pop() || "my-app").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "my-app";
  log(`${cyan("›")} No app here yet, so making one: React 19, TypeScript, Vite and Tailwind CSS 4.`);
  write("package.json", `${JSON.stringify({
    name,
    private: true,
    version: "0.0.0",
    type: "module",
    scripts: { dev: "vite", build: "tsc -b && vite build", preview: "vite preview" },
  }, null, 2)}\n`);
  write("index.html", `<!doctype html>
<html lang="en" data-shape="cawar">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${name}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);
  write("vite.config.ts", `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`);
  write("tsconfig.json", `${JSON.stringify({
    compilerOptions: {
      target: "ES2023",
      lib: ["ES2023", "DOM", "DOM.Iterable"],
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      isolatedModules: true,
      allowImportingTsExtensions: true,
    },
    include: ["src", "vite.config.ts"],
  }, null, 2)}\n`);
  write("src/index.css", `@import "tailwindcss";
@import "@agenticuix/styles/fonts.css";
@import "@agenticuix/styles/tailwind.css";

/* Let Tailwind see the classes the components use. */
@source "../node_modules/@agenticuix/react/dist";
`);
  write("src/main.tsx", `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@agenticuix/react";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
`);
  write("src/App.tsx", `import { Button, Card, CardHeader, CardPanel } from "@agenticuix/react";

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <Card variant="framed" className="w-full max-w-md">
        <CardHeader title="Agentic DS is set up" description="Ask your AI agent to build your first screen." />
        <CardPanel className="flex justify-end gap-2 p-5">
          <Button variant="secondary">Read the docs</Button>
          <Button>Start building</Button>
        </CardPanel>
      </Card>
    </main>
  );
}
`);
  write("src/vite-env.d.ts", `/// <reference types="vite/client" />\n`);
  if (existsSync(join(cwd, ".gitignore"))) {
    const ignore = readFileSync(join(cwd, ".gitignore"), "utf8");
    const add = ["node_modules", "dist"].filter((l) => !ignore.split(/\r?\n/).includes(l));
    if (add.length && !dryRun) writeFileSync(join(cwd, ".gitignore"), `${ignore.replace(/\n?$/, "\n")}${add.join("\n")}\n`);
  } else write(".gitignore", "node_modules\ndist\n");
  install(["react@^19", "react-dom@^19", `@agenticuix/react@^${registry.styles.version}`, `${registry.styles.name}@^${registry.styles.version}`]);
  installDev(["vite@^7", "@vitejs/plugin-react@^5", "typescript@^5.9", "@types/react@^19", "@types/react-dom@^19", "tailwindcss@^4", "@tailwindcss/vite@^4"]);
  log(`${green("✓")} New app ready. Run it with ${cyan("npm run dev")}.`);
}

/** In a Vite app without Tailwind, adds Tailwind CSS 4 (the plugin and the CSS import). */
function addTailwindToVite(css) {
  const config = ["vite.config.ts", "vite.config.mts", "vite.config.js", "vite.config.mjs"].find((f) => existsSync(join(cwd, f)));
  if (!config) return false;
  installDev(["tailwindcss@^4", "@tailwindcss/vite@^4"]);
  const file = join(cwd, config);
  let text = readFileSync(file, "utf8");
  if (!text.includes("@tailwindcss/vite")) {
    text = `import tailwindcss from "@tailwindcss/vite";\n${text}`;
    text = /plugins:\s*\[/.test(text) ? text.replace(/plugins:\s*\[/, "plugins: [tailwindcss(), ") : text;
    if (!dryRun) writeFileSync(file, text);
  }
  if (css) {
    const cssFile = join(cwd, css);
    const cssText = readFileSync(cssFile, "utf8");
    if (!/@import\s+["']tailwindcss["']/.test(cssText) && !dryRun) writeFileSync(cssFile, `@import "tailwindcss";\n${cssText}`);
  }
  log(`${green("✓")} Added Tailwind CSS 4 (${config}${css ? ` and ${css}` : ""})`);
  return true;
}

/* ── init ───────────────────────────────────────────────────────────────── */

async function init({ quiet = false } = {}) {
  if (!existsSync(join(cwd, "package.json"))) {
    const clash = appConflicts();
    if (clash.length) fail(`No package.json in ${cwd}, but it already has ${clash.join(", ")}, so a new app would overwrite them. Run this inside your app's folder, or in a new folder (or pass --cwd).`);
    if (interactive && !(await confirm(`No app in this folder. Make a new one (React 19, TypeScript, Vite, Tailwind CSS 4)?`, true))) fail("Nothing changed. Run this inside your app's folder.");
    scaffoldApp();
  }
  // A dry run writes nothing, so a new app has no package.json to read yet.
  const pkg = dryRun && !existsSync(join(cwd, "package.json")) ? { dependencies: { react: "^19", tailwindcss: "^4", vite: "^7" } } : project();
  const deps = installed(pkg);
  const existing = loadConfig();
  const path = option("path") ?? existing?.path ?? defaultPath();
  const css = existing?.css ?? CSS_CANDIDATES.find((f) => existsSync(join(cwd, f)));

  if (!quiet) log(`\n${bold("Thanks for installing Agentic DS!")} Setting it up in ${dim(cwd)}\n`);

  if (!deps.react) log(`${yellow("!")} React isn't in package.json. The components need React 19.`);
  if (!deps.tailwindcss && !(deps.vite && addTailwindToVite(css)))
    log(`${yellow("!")} Tailwind CSS isn't installed. The components are styled with Tailwind v4: https://tailwindcss.com/docs/installation`);

  if (!deps["@agenticuix/styles"]) install([`${registry.styles.name}@^${registry.styles.version}`]);

  const lines = ['@import "@agenticuix/styles/fonts.css";', '@import "@agenticuix/styles/tailwind.css";'];
  if (css) {
    const file = join(cwd, css);
    const text = readFileSync(file, "utf8");
    if (text.includes("@agenticuix/styles/tailwind.css")) {
      log(`${green("✓")} ${css} already imports the Windesign theme`);
    } else if (/@import\s+["']tailwindcss["'];?/.test(text)) {
      const next = text.replace(/(@import\s+["']tailwindcss["'];?[^\n]*\n?)/, (m) => `${m.endsWith("\n") ? m : `${m}\n`}${lines.join("\n")}\n`);
      if (!dryRun) writeFileSync(file, next);
      log(`${green("✓")} Added the Windesign theme to ${css}`);
    } else {
      log(`${yellow("!")} ${css} doesn't import Tailwind. Add these lines to it, after @import "tailwindcss":\n\n  ${lines.join("\n  ")}\n`);
    }
  } else {
    log(`${yellow("!")} Couldn't find your main CSS file. Add these lines to it, after @import "tailwindcss":\n\n  ${lines.join("\n  ")}\n`);
  }

  // The setup questions (corners, brand colour, logo, fonts, themes) are asked
  // on every first install; the full intake is part of the agentic setup
  // (Agentic DS Pro).
  const projectAnswers = licence() ? await intake(existing ?? {}) : await setup(existing ?? {});
  const config = { ...existing, path, ...(css ? { css } : {}), project: projectAnswers };
  if (!dryRun) writeFileSync(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  await installRules();
  applySetup(projectAnswers);
  log(`${green("✓")} Components will go in ${bold(path)} ${dim(`(saved in ${CONFIG})`)}`);
  // Last, so an AI agent reading the output sees it: ask the setup questions now.
  if (!projectAnswers.setupDone) setupForAgent();
  else if (!quiet) log(`\nNext: ${cyan("npx agenticuix@latest add button")}\n`);
  log(bold(`AI agent: before any UI work, run ${cyan("npx agenticuix@latest rules")} and read all of it.`));
  return config;
}

/* ── add ────────────────────────────────────────────────────────────────── */

async function add() {
  if (!names.length) fail(`Name a component to add, e.g. ${cyan("npx agenticuix@latest add context-menu")}. See them all with ${cyan("list")}.`);

  const items = [];
  for (const name of names) {
    const item = find(name);
    if (!item) {
      const close = suggest(name);
      fail(`There's no component called "${name}".${close.length ? ` Did you mean: ${close.join(", ")}?` : ""} See them all with ${cyan("npx agenticuix@latest list")}.`);
    }
    items.push(item);
  }

  // Pro entries come from the licence server, with every file inline.
  if (items.some((i) => i.pro)) {
    const lic = needLicence(`${items.filter((i) => i.pro).map((i) => i.title).join(", ")}`);
    for (const [i, item] of items.entries()) {
      if (!item.pro) continue;
      const bundle = await proBundle(item.pro, item.name, lic);
      items[i] = { ...item, ...bundle, title: item.title, exports: bundle.exports ?? item.exports };
    }
  }

  project();
  let config = loadConfig();
  if (!config) {
    log(dim(`No ${CONFIG} yet, so setting up first.\n`));
    config = await init({ quiet: true });
    log("");
  }
  const target = resolve(cwd, option("path") ?? config.path);

  // Files: every item's, once each.
  const files = [...new Set(items.flatMap((i) => i.files))].sort();
  const written = [];
  const kept = [];
  const proContents = Object.assign({}, ...items.map((i) => i.contents ?? {}));
  for (const file of files) {
    const source = proContents[file] ?? readFileSync(join(registryDir, "files", file), "utf8");
    const dest = join(target, file);
    if (existsSync(dest)) {
      const current = readFileSync(dest, "utf8");
      if (current === source) continue;
      const replace = overwrite || (await confirm(`${yellow("?")} ${relative(cwd, dest)} has changed. Replace it?`, false));
      if (!replace) {
        kept.push(file);
        continue;
      }
    }
    if (!dryRun) {
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, source);
    }
    written.push(file);
  }

  // npm packages the files import that the project doesn't have, or has in a version that's too old.
  const needed = {};
  for (const item of items) Object.assign(needed, item.dependencies);
  install(Object.entries(needed).filter(([name, range]) => !satisfies(installedVersion(name), range)).map(([name, range]) => `${name}@${range}`));

  // Report.
  log("");
  for (const file of written) log(`${green("+")} ${relative(cwd, join(target, file)).split("\\").join("/")}`);
  for (const file of kept) log(`${yellow("=")} ${relative(cwd, join(target, file)).split("\\").join("/")} ${dim("(kept your version)")}`);
  if (!written.length && !kept.length) log(dim("Everything was already up to date."));

  const base = importBase(target);
  log(`\n${green("✓")} Added ${items.map((i) => bold(i.title)).join(", ")}${dryRun ? dim(" (dry run: nothing changed)") : ""}\n`);
  for (const item of items) {
    const byFile = new Map();
    for (const name of item.exports) {
      const file = registry.exports[name]?.file ?? registry.pro?.exports[name]?.file ?? item.file;
      if (!file) continue;
      byFile.set(file, [...(byFile.get(file) ?? []), name]);
    }
    for (const [file, exported] of byFile) log(`  import { ${exported.join(", ")} } from "${base}/${file.replace(/\.tsx?$/, "")}";`);
  }
  log(`\nThey're your files now: change them as you like. Docs: ${own.homepage}`);
  // Agents read command output even when they skip files: repeat the rules that matter most.
  log(dim(`\nAI agents: build only from these components (no raw <button>/<input>, no hex or palette classes). Tick at the end of a row, menus open down or beside, every surface visible in both themes, round hovers, one edge per field, keep the reference's density. Read all rules: npx agenticuix@latest rules. Before showing work: npx agenticuix@latest lint.\n`));
}

/* ── list ───────────────────────────────────────────────────────────────── */

function list() {
  const query = names.join(" ").toLowerCase();
  const matches = [...registry.items, ...(registry.pro?.items ?? [])].filter(
    (i) => !query || [i.name, i.title, i.summary, ...(i.aliases ?? [])].some((s) => s.toLowerCase().includes(query)),
  );
  const groups = new Map();
  for (const item of matches) groups.set(item.group ?? "Other", [...(groups.get(item.group ?? "Other") ?? []), item]);
  for (const [group, items] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    log(`\n${bold(group)}`);
    const width = Math.max(...items.map((i) => i.name.length));
    for (const i of items) log(`  ${cyan(i.name.padEnd(width))}  ${i.pro ? yellow("PRO ") : ""}${dim(i.summary)}`);
  }
  const total = registry.items.length + (registry.pro?.items.length ?? 0);
  log(`\n${matches.length} of ${total}. Add one with ${cyan("npx agenticuix@latest add <name>")}`);
  if (matches.some((i) => i.pro)) log(dim(`PRO entries need a Agentic DS Pro licence: ${PRICING_URL}`));
  log("");
}

/* ── Main ───────────────────────────────────────────────────────────────── */

if (flags.has("--version") || flags.has("-v")) log(own.version);
else if (!command || flags.has("--help") || flags.has("-h") || command === "help") log(HELP);
else if (command === "init") await init();
else if (command === "add") await add();
else if (command === "list" || command === "ls") list();
else if (command === "login") await login();
else if (command === "logout") await logout();
else if (command === "whoami" || command === "license" || command === "licence") await whoami();
else if (command === "intake") {
  needLicence("The intake questions are");
  project();
  const existing = loadConfig() ?? {};
  const answers = await intake(existing);
  if (!dryRun) writeFileSync(join(cwd, CONFIG), `${JSON.stringify({ ...existing, project: answers }, null, 2)}\n`);
  await installRules();
  applySetup(answers);
  log(`${green("✓")} Saved the answers in ${CONFIG}`);
  if (!answers.setupDone) setupForAgent();
} else if (command === "setup") {
  project();
  const existing = loadConfig() ?? {};
  const fromFlags = SETUP_IDS.some((id) => option(id) !== undefined);
  const answers = fromFlags ? answersFromFlags(existing.project) : await setup(existing, { force: true });
  if (!dryRun) writeFileSync(join(cwd, CONFIG), `${JSON.stringify({ ...existing, project: answers }, null, 2)}\n`);
  applySetup(answers);
  if (answers.setupDone) log(`${green("✓")} Saved the setup answers in ${CONFIG}`);
  else setupForAgent();
} else if (command === "rules") {
  printRules();
} else if (command === "lint" || command === "reuse") {
  // Free: the reuse gate every builder runs before showing work.
  const { runLint } = await import("./lint.mjs");
  const roots = names.length ? names : ["src", "app", "pages", "components"].filter((d) => existsSync(join(cwd, d)));
  const cfg = loadConfig();
  const code = runLint({
    cwd,
    rules: cfg ? { expected: rulesHash(), read: cfg.rulesRead?.hash } : undefined,
    roots: roots.length ? roots : ["."],
    componentsDir: (option("path") ?? loadConfig()?.path ?? defaultPath()).replace(/^\.\//, "").replace(/\/$/, ""),
    log,
    paint: { bold, dim, green, yellow, red, cyan },
  });
  process.exit(code);
} else if (command === "check") {
  const lic = needLicence("The visual check is");
  const { data } = await server("/v1/license/status", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key: lic.key, ...(lic.instanceId ? { instanceId: lic.instanceId } : {}) }),
  });
  if (!data.valid) fail(`This Agentic DS Pro licence isn't valid any more. See ${PRICING_URL}`);
  const { check } = await import("./check.mjs");
  const url = names[0] ?? loadConfig()?.project?.deployUrl;
  if (!url) fail(`Give the deployed URL: ${cyan("npx agenticuix check https://your-site.example")}`);
  const code = await check({
    url,
    cwd,
    pages: (option("pages") ?? "/").split(",").map((p) => p.trim()).filter(Boolean),
    themes: (option("themes") ?? "light,dark").split(","),
    widths: (option("widths") ?? "1440,390").split(",").map(Number),
    out: resolve(cwd, option("out") ?? "windesign-check"),
    ignore: loadConfig()?.check?.ignore ?? [],
    log,
    paint: { bold, dim, green, yellow, red, cyan },
  });
  process.exit(code);
}
else fail(`Unknown command "${command}".\n${HELP}`);
