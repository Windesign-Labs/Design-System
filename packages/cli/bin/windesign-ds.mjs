#!/usr/bin/env node
// windesign-ds: copies Windesign components into your project as source.
//
//   npx windesign-ds@latest init
//   npx windesign-ds@latest add context-menu dynamic-island
//   npx windesign-ds@latest list [search]
//   npx windesign-ds@latest check <url>            (Smart UI Pro)
//   npx windesign-ds@latest login <licence-key>     (Smart UI Pro)
//
// Free components are copied from the registry inside this package. Smart UI
// Pro components, the design-team rules, intake and check need a licence: Pro
// source comes from the licence server, which checks the key with Dodo
// Payments on every download (apps/license-server).
//
// Each component arrives with the internal modules it needs (cx, focus-ring
// recipes, motion tokens…), keeping their folder layout so their relative
// imports work, and any npm packages it uses are installed. Styling still
// comes from @windesign-ds/styles, which `init` sets up.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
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
const valued = new Set(["--cwd", "--path", "--pages", "--out", "--themes", "--widths"]);
const positional = argv.filter((a, i) => !a.startsWith("-") && !valued.has(argv[i - 1]));
const [command, ...names] = positional;
const yes = flags.has("--yes") || flags.has("-y");
const overwrite = flags.has("--overwrite") || flags.has("-o");
const dryRun = flags.has("--dry-run");
const cwd = resolve(option("cwd") ?? process.cwd());

const SITE = "https://design-system.189.72.183.155.sslip.io";
const PRICING_URL = `${SITE}/#/pricing`;
const LICENSE_SERVER = (process.env.WINDESIGN_LICENSE_SERVER ?? "https://license.design-system.189.72.183.155.sslip.io").replace(/\/$/, "");

const HELP = `
${bold("windesign-ds")} ${dim(`v${own.version}`)}  Add Windesign components to your project as source.

${bold("Usage")}
  npx windesign-ds@latest init                 Set up styles and choose where components go
  npx windesign-ds@latest add <name...>        Copy components (and what they need) into your project
  npx windesign-ds@latest list [search]        Show what you can add
  npx windesign-ds@latest login <key>          Activate Smart UI Pro on this computer
  npx windesign-ds@latest logout               Release this computer's Pro seat
  npx windesign-ds@latest whoami               Show the licence on this computer

${bold("Smart UI Pro")} ${dim(`(${PRICING_URL})`)}
  npx windesign-ds@latest add <pro-name...>    Pro components, blocks, charts and templates
  npx windesign-ds@latest intake               Answer (or re-answer) the project questions
  npx windesign-ds@latest check <url>          Check a deployed site: overflow, hover, balance, themes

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
  npx windesign-ds@latest add context-menu
  npx windesign-ds@latest add dynamic-island animated-number
  npx windesign-ds@latest list chart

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

/* ── Licence (Smart UI Pro) ─────────────────────────────────────────────── */

const configHome = process.env.XDG_CONFIG_HOME ?? (process.platform === "win32" ? process.env.APPDATA : undefined) ?? join(homedir(), ".config");
const LICENSE_FILE = join(process.env.WINDESIGN_CONFIG_DIR ?? join(configHome, "windesign-ds"), "license.json");

/** The licence on this computer: WINDESIGN_LICENSE_KEY (CI) or what `login` saved. */
function licence() {
  const fromEnv = process.env.WINDESIGN_LICENSE_KEY?.trim();
  if (fromEnv) return { key: fromEnv, source: "WINDESIGN_LICENSE_KEY" };
  const saved = readJson(LICENSE_FILE);
  return saved?.key ? { ...saved, source: LICENSE_FILE } : undefined;
}

const mask = (key) => `${key.slice(0, 4)}…${key.slice(-4)}`;

async function server(path, init = {}) {
  let res;
  try {
    res = await fetch(`${LICENSE_SERVER}${path}`, init);
  } catch {
    fail(`Couldn't reach the Smart UI licence server (${LICENSE_SERVER}). Check your connection and try again.`);
  }
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function needLicence(what) {
  const lic = licence();
  if (lic) return lic;
  fail(`${what} is part of ${bold("Smart UI Pro")}.\n  Get a licence: ${PRICING_URL}\n  Then: ${cyan("npx windesign-ds@latest login <licence-key>")}`);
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
  if (!key) fail(`Give your licence key: ${cyan("npx windesign-ds@latest login <licence-key>")}`);
  const name = `${hostname()} (windesign-ds)`.slice(0, 100);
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
  log(`${green("✓")} Smart UI Pro is active on this computer${data.product ? ` (${data.product})` : ""}.`);
  log(`  Add any Pro component: ${cyan("npx windesign-ds@latest add sankey-chart")}`);
  log(dim(`  Saved in ${LICENSE_FILE}. Run \`windesign-ds logout\` to free this computer's seat.`));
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
    log(`No Smart UI Pro licence on this computer. Free components work without one.\n  Pro: ${PRICING_URL}`);
    return;
  }
  const { data } = await server("/v1/license/status", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key: lic.key, ...(lic.instanceId ? { instanceId: lic.instanceId } : {}) }),
  });
  log(`${bold("Smart UI Pro")} ${mask(lic.key)}${lic.product ? ` · ${lic.product}` : ""}`);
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

async function choose(question, options, fallback) {
  if (!interactive) return fallback;
  log(question);
  options.forEach(([value, label], i) => log(`  ${cyan(String(i + 1))}. ${label}${value === fallback ? dim("  (default)") : ""}`));
  const answer = await ask(dim("Pick a number"), String(options.findIndex(([v]) => v === fallback) + 1));
  return options[Number(answer) - 1]?.[0] ?? fallback;
}

/* ── Config ─────────────────────────────────────────────────────────────── */

const CONFIG = "windesign.json";
const DEFAULT_PATH = existsSync(join(cwd, "src")) ? "src/components/windesign" : "components/windesign";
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

// The questions every build starts with (rules/intake.md). Answers live in
// windesign.json under "project", so they are asked once per project.
const RADIUS = [
  ["smaller", "B. Smaller corners: squircle ≈ 0.34 × height (button 14px, card 24px, dialog 30px). Best for dense tools."],
  ["standard", "A. Standard: squircle ≈ 0.42 × height (button 17px, card 36px, dialog 44px). Softer, rounder."],
];

async function intake(existing = {}) {
  const prev = existing.project ?? {};
  if (prev.confirmed && command !== "intake") return prev;
  if (!interactive) {
    log(`${yellow("!")} Project questions not answered yet (no terminal, or --yes). Defaults saved with ${bold('"confirmed": false')}.`);
    log(`  Whoever builds next, person or AI agent, must ask them first: see ${bold(".windesign/rules/intake.md")}, or run ${cyan("npx windesign-ds intake")}.`);
    return {
      confirmed: false,
      mode: undefined,
      brandAssets: { has: false },
      customizations: [],
      radius: "smaller",
      themes: ["light", "dark"],
      density: "dense",
      ...prev,
    };
  }
  log(`\n${bold("A few questions before anything is built")} ${dim("(saved in windesign.json; run `intake` to change them)")}\n`);
  const mode = await choose(`${cyan("1.")} Do you want to revamp an existing product, or create a new one for now?`, [["revamp", "Revamp an existing product"], ["new", "Create a new one"]], prev.mode ?? "revamp");
  let revamp;
  if (mode === "revamp") revamp = await revampQuestions(prev.revamp ?? {});
  const has = await confirm(`${cyan("2.")} Do you have your own branding assets (logo, brand colour, fonts)?`, prev.brandAssets?.has ?? false);
  const brandAssets = { has };
  if (has) {
    brandAssets.logo = await ask("   Logo file path (SVG preferred):", prev.brandAssets?.logo ?? "");
    brandAssets.accent = await ask("   Main brand colour (hex):", prev.brandAssets?.accent ?? "");
    brandAssets.fonts = await ask("   Fonts, if any:", prev.brandAssets?.fonts ?? "");
  }
  const custom = await ask(`${cyan("3.")} Any customizations? Components or looks to change, comma-separated (enter for none):`, (prev.customizations ?? []).join(", "));
  log(dim("   See both radius options side by side on the components page before choosing: " + own.homepage));
  const radius = await choose(`${cyan("4.")} Which corner radius?`, RADIUS, prev.radius ?? "smaller");
  const themes = await choose(`${cyan("5.")} Light and dark?`, [["light,dark", "Light and dark, with a switch"], ["light", "Light only"], ["dark", "Dark only"]], (prev.themes ?? ["light", "dark"]).join(","));
  const density = await choose(`${cyan("6.")} What kind of product is it?`, [["dense", "A dense work tool (tables, dashboards)"], ["comfortable", "A lighter consumer or marketing page"]], prev.density ?? "dense");
  const deployUrl = await ask(`${cyan("7.")} Where will it be deployed? URL, for the check after each deploy (enter to skip):`, prev.deployUrl ?? "");
  return {
    confirmed: true,
    mode,
    ...(revamp ? { revamp } : {}),
    brandAssets,
    customizations: custom ? custom.split(",").map((c) => c.trim()).filter(Boolean) : [],
    radius,
    themes: themes.split(","),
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

const AGENTS_START = "<!-- windesign-rules:start -->";
const AGENTS_END = "<!-- windesign-rules:end -->";
const AGENTS_BLOCK = `${AGENTS_START}
## Windesign design system

This project uses the Windesign design system. Before building any UI, follow
the design-team rules in \`.windesign/rules/\` (start with README.md):

1. **Ask first.** If \`windesign.json\` has no \`"project"\` answers, or
   \`"confirmed": false\`, ask the person the intake questions
   (\`.windesign/rules/intake.md\`), starting with "Do you want to revamp an
   existing product, or create a new one for now?", then branding assets,
   customizations, corner radius (show both options), light and dark, density. Save
   the answers there.
2. **Reuse** components from Windesign; never hand-build a look-alike.
3. **Design principles** in \`.windesign/rules/principles.md\`: neutral
   surfaces stepped by tone, one accent in few places, bright chart colours,
   soft status chips, no sticky top bar unless a reference has one.
4. **Motion** follows \`.windesign/rules/motion.md\`: tokens only, reduced motion.
5. **After every deploy** run \`npx windesign-ds check <url>\` and fix every
   failure (\`.windesign/rules/visual-qa.md\`).
6. Work through the roles and gates in \`.windesign/rules/team.md\`.
${AGENTS_END}`;

/** Puts the design-team rules (Smart UI Pro) in .windesign/rules and points AGENTS.md (and CLAUDE.md, if there is one) at them. */
async function installRules() {
  const lic = licence();
  if (!lic) {
    log(dim(`  The design-team rules, intake and visual check for AI agents come with Smart UI Pro: ${PRICING_URL}`));
    return;
  }
  const { contents } = await proBundle("rules", "", lic);
  if (!dryRun) {
    mkdirSync(join(cwd, ".windesign/rules"), { recursive: true });
    for (const [file, text] of Object.entries(contents)) writeFileSync(join(cwd, ".windesign/rules", file.replace(/[^\w.-]/g, "")), text);
  }
  for (const file of ["AGENTS.md", "CLAUDE.md"]) {
    const path = join(cwd, file);
    if (file === "CLAUDE.md" && !existsSync(path)) continue;
    const text = existsSync(path) ? readFileSync(path, "utf8") : "";
    const next = text.includes(AGENTS_START)
      ? text.replace(new RegExp(`${AGENTS_START}[\\s\\S]*?${AGENTS_END}`), AGENTS_BLOCK)
      : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${text ? "\n" : ""}${AGENTS_BLOCK}\n`;
    if (!dryRun && next !== text) writeFileSync(path, next);
  }
  log(`${green("✓")} Design-team rules in ${bold(".windesign/rules")}, linked from AGENTS.md`);
}

function radiusHint(project) {
  if (project.radius === "standard")
    log(`${cyan("›")} Standard corners: put ${bold('data-radius="standard"')} next to ${bold('data-shape="cawar"')} on <html>.`);
}

/* ── init ───────────────────────────────────────────────────────────────── */

async function init({ quiet = false } = {}) {
  const pkg = project();
  const deps = installed(pkg);
  const existing = loadConfig();
  const path = option("path") ?? existing?.path ?? DEFAULT_PATH;
  const css = existing?.css ?? CSS_CANDIDATES.find((f) => existsSync(join(cwd, f)));

  if (!quiet) log(`\n${bold("Setting up Windesign")} in ${dim(cwd)}\n`);

  if (!deps.react) log(`${yellow("!")} React isn't in package.json. The components need React 19.`);
  if (!deps.tailwindcss)
    log(`${yellow("!")} Tailwind CSS isn't installed. The components are styled with Tailwind v4: https://tailwindcss.com/docs/installation`);

  if (!deps["@windesign-ds/styles"]) install([`${registry.styles.name}@^${registry.styles.version}`]);

  const lines = ['@import "@windesign-ds/styles/fonts.css";', '@import "@windesign-ds/styles/tailwind.css";'];
  if (css) {
    const file = join(cwd, css);
    const text = readFileSync(file, "utf8");
    if (text.includes("@windesign-ds/styles/tailwind.css")) {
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

  // The intake questions are part of the agentic setup (Smart UI Pro).
  const projectAnswers = licence() ? await intake(existing ?? {}) : existing?.project;
  const config = { ...existing, path, ...(css ? { css } : {}), ...(projectAnswers ? { project: projectAnswers } : {}) };
  if (!dryRun) writeFileSync(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  await installRules();
  if (projectAnswers) radiusHint(projectAnswers);
  log(`${green("✓")} Components will go in ${bold(path)} ${dim(`(saved in ${CONFIG})`)}`);
  if (!quiet) log(`\nNext: ${cyan("npx windesign-ds@latest add button")}\n`);
  return config;
}

/* ── add ────────────────────────────────────────────────────────────────── */

async function add() {
  if (!names.length) fail(`Name a component to add, e.g. ${cyan("npx windesign-ds@latest add context-menu")}. See them all with ${cyan("list")}.`);

  const items = [];
  for (const name of names) {
    const item = find(name);
    if (!item) {
      const close = suggest(name);
      fail(`There's no component called "${name}".${close.length ? ` Did you mean: ${close.join(", ")}?` : ""} See them all with ${cyan("npx windesign-ds@latest list")}.`);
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
  log(`\nThey're your files now: change them as you like. Docs: ${own.homepage}\n`);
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
  log(`\n${matches.length} of ${total}. Add one with ${cyan("npx windesign-ds@latest add <name>")}`);
  if (matches.some((i) => i.pro)) log(dim(`PRO entries need a Smart UI Pro licence: ${PRICING_URL}`));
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
  radiusHint(answers);
  log(`${green("✓")} Saved the answers in ${CONFIG}`);
} else if (command === "check") {
  const lic = needLicence("The visual check is");
  const { data } = await server("/v1/license/status", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key: lic.key, ...(lic.instanceId ? { instanceId: lic.instanceId } : {}) }),
  });
  if (!data.valid) fail(`This Smart UI Pro licence isn't valid any more. See ${PRICING_URL}`);
  const { check } = await import("./check.mjs");
  const url = names[0] ?? loadConfig()?.project?.deployUrl;
  if (!url) fail(`Give the deployed URL: ${cyan("npx windesign-ds check https://your-site.example")}`);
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
