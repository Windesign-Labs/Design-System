// Builds the registry the CLI copies components from: registry/index.json plus
// a copy of every source file an item needs, under registry/files/.
//
// An item is a docs entry (its slug, e.g. "context-menu") or any single export
// (e.g. "AnimatedNumber" → "animated-number"). Its files are the modules that
// define what it imports, plus every module those reach through relative
// imports (cx, focus-ring recipes, motion tokens…). Bare imports become the
// npm packages the item needs, with the version ranges @agenticuix/react uses.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const cliRoot = resolve(here, "..");
const repo = resolve(cliRoot, "../..");
const reactRoot = join(repo, "packages/react");
const srcRoot = join(reactRoot, "src");
const showcase = join(repo, "apps/playground/src/showcase");
const out = join(cliRoot, "registry");

const reactPkg = JSON.parse(readFileSync(join(reactRoot, "package.json"), "utf8"));
const stylesVersion = JSON.parse(readFileSync(join(repo, "packages/styles/package.json"), "utf8")).version;
const PEERS = new Set(Object.keys(reactPkg.peerDependencies ?? {}));
const VERSIONS = reactPkg.dependencies ?? {};

const posix = (p) => p.split("\\").join("/");
const rel = (abs) => posix(relative(srcRoot, abs));
const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

/* ── 1. Which file defines each export of the package ───────────────────── */

// all.ts is the free index plus Agentic DS Pro (pro.ts, from the private repo via
// tools/pro/overlay.mjs). Without the Pro checkout pro.ts is a stub and the Pro
// entries can't be built, which is fine for a free build but not for a release.
const proManifest = join(srcRoot, "pro-files.json");
const hasPro = existsSync(proManifest) && JSON.parse(readFileSync(proManifest, "utf8")).pro === true;
if (!hasPro && process.argv.includes("--require-pro")) {
  console.error("agenticuix registry: Agentic DS Pro isn't checked out (run `git submodule update --init pro && npm run pro:sync`). A release needs it to list the Pro entries.");
  process.exit(1);
}
const program = ts.createProgram([join(srcRoot, "all.ts")], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  skipLibCheck: true,
  noEmit: true,
});
const checker = program.getTypeChecker();
const indexSymbol = checker.getSymbolAtLocation(program.getSourceFile(join(srcRoot, "all.ts")));
/** @type {Map<string, string>} export name → defining file, relative to src */
const exportFile = new Map();
for (const symbol of checker.getExportsOfModule(indexSymbol)) {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const decl = target.declarations?.[0];
  if (!decl) continue;
  const file = decl.getSourceFile().fileName;
  if (!posix(file).startsWith(posix(srcRoot))) continue;
  exportFile.set(symbol.name, rel(file));
}

/* ── 2. Module graph: relative imports and npm packages ──────────────────── */

const resolveRelative = (fromAbs, spec) => {
  const base = resolve(dirname(fromAbs), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) {
    try {
      readFileSync(candidate);
      return candidate;
    } catch {
      /* try the next */
    }
  }
  throw new Error(`Can't resolve ${spec} from ${rel(fromAbs)}`);
};

const packageOf = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

/** @type {Map<string, { local: string[]; packages: string[] }>} */
const graph = new Map();
const scan = (relPath) => {
  if (graph.has(relPath)) return;
  const abs = join(srcRoot, relPath);
  const info = ts.preProcessFile(readFileSync(abs, "utf8"), true, true);
  const node = { local: [], packages: [] };
  graph.set(relPath, node);
  for (const { fileName: spec } of info.importedFiles) {
    if (spec.startsWith(".")) node.local.push(rel(resolveRelative(abs, spec)));
    else node.packages.push(packageOf(spec));
  }
  node.local.forEach(scan);
};

const closure = (entryFiles) => {
  const files = new Set();
  const packages = new Set();
  const visit = (f) => {
    if (files.has(f)) return;
    files.add(f);
    scan(f);
    const node = graph.get(f);
    node.packages.forEach((p) => packages.add(p));
    node.local.forEach(visit);
  };
  entryFiles.forEach(visit);
  const dependencies = {};
  for (const p of [...packages].sort()) {
    if (PEERS.has(p)) continue;
    if (!VERSIONS[p]) throw new Error(`${p} is imported but isn't a dependency of @agenticuix/react`);
    dependencies[p] = VERSIONS[p];
  }
  return { files: [...files].sort(), dependencies };
};

/* ── 3. Docs entries, read from the playground's catalogue ──────────────── */

const literal = (node) => (node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : undefined);
const strings = (node) => (node && ts.isArrayLiteralExpression(node) ? node.elements.map(literal).filter(Boolean) : []);

// Entries made through a helper (effect()) get their group from it, not a literal.
const fileGroup = (file) => (file.startsWith("effects-") ? "Effects" : undefined);

const entries = [];
for (const file of readdirSync(showcase).filter((f) => f.endsWith(".tsx"))) {
  const source = ts.createSourceFile(file, readFileSync(join(showcase, file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const props = Object.fromEntries(
        node.properties.filter((p) => ts.isPropertyAssignment(p) && p.name && ts.isIdentifier(p.name)).map((p) => [p.name.text, p.initializer]),
      );
      const slug = literal(props.slug);
      const imports = strings(props.imports);
      if (slug && imports.length) {
        entries.push({
          name: slug,
          title: literal(props.name) ?? slug,
          group: literal(props.group) ?? fileGroup(file),
          summary: literal(props.summary) ?? "",
          aliases: strings(props.aliases),
          exports: imports,
        });
      }
    }
    // Entries made by a positional helper, e.g. background("aurora-background",
    // "Aurora Background", "summary", ["AuroraBackground"], ["Aurora"], …).
    // Without this they had no registry item, so their tier was never applied.
    if (ts.isCallExpression(node) && node.arguments.length >= 5) {
      const [slugArg, nameArg, summaryArg, importsArg, aliasesArg] = node.arguments;
      const slug = literal(slugArg);
      const imports = strings(importsArg);
      if (slug && literal(nameArg) && literal(summaryArg) !== undefined && ts.isArrayLiteralExpression(aliasesArg) && imports.length) {
        entries.push({
          name: slug,
          title: literal(nameArg),
          group: fileGroup(file),
          summary: literal(summaryArg),
          aliases: strings(aliasesArg),
          exports: imports,
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

/* ── 4. Items and the files they copy ───────────────────────────────────── */

const items = [];
const seen = new Set();
const skipped = [];
for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
  if (seen.has(entry.name)) continue;
  const entryFiles = entry.exports.map((name) => exportFile.get(name)).filter(Boolean);
  if (!entryFiles.length) {
    skipped.push(entry.name);
    continue;
  }
  seen.add(entry.name);
  items.push({ ...entry, ...closure([...new Set(entryFiles)]) });
}

// Every export is addable on its own too, by its kebab-case name.
const exportsIndex = {};
for (const [name, file] of [...exportFile].sort(([a], [b]) => a.localeCompare(b))) {
  exportsIndex[name] = { item: kebab(name), file, ...closure([file]) };
}

/* ── 5. Free and Pro ────────────────────────────────────────────────────── */

// tools/pro/tier.json says which entries are Agentic DS Pro. Pro source never goes
// into the npm package: the free registry lists Pro entries by name and summary
// only, and their files go to registry-pro/, which the licence server serves to
// a licensed CLI or MCP (apps/license-server).
const tier = JSON.parse(readFileSync(join(repo, "tools/pro/tier.json"), "utf8"));
const isPro = (entry) => tier.proGroups.includes(entry.group) && !tier.free.includes(entry.name);
const freeItems = items.filter((i) => !isPro(i));
const proItems = items.filter(isPro);
// A file in a folder where a Pro entry is defined is Pro unless a free entry
// needs it. A folder can hold free and Pro entries side by side (effects/cards:
// Tilt Card is free, Dynamic Island is Pro); each file goes its own way.
const entryDirs = (entry) => entry.exports.map((name) => exportFile.get(name)).filter(Boolean).map((f) => dirname(f));
const proDirs = new Set(proItems.flatMap(entryDirs).filter((d) => d !== "."));
// A file a free entry needs is free even inside a Pro folder (Chat Starter uses
// the composer), so a free entry always installs without a licence.
const freeItemFiles = new Set(freeItems.flatMap((i) => i.files));
const isProFile = (f) => proDirs.has(dirname(f)) && !freeItemFiles.has(f);
// A Pro entry must not be free by another road. If every file that defines its
// exports is public source (not from the private repo), anyone gets it from
// @agenticuix/react or a free `add` without a licence: fail the build.
if (hasPro) {
  const proSource = new Set(JSON.parse(readFileSync(proManifest, "utf8")).src);
  const leaks = proItems.filter((item) => {
    const own = item.exports.map((name) => exportFile.get(name)).filter(Boolean);
    return own.length > 0 && own.every((f) => !proSource.has(f));
  });
  if (leaks.length) {
    console.error(
      `agenticuix registry: ${leaks.length} Pro entr${leaks.length === 1 ? "y has" : "ies have"} public source, so they are free in practice: ` +
        `${leaks.map((i) => i.name).join(", ")}. Move the files to the Pro repo (smart-ui-pro/src) or list the entry as free in tools/pro/tier.json.`,
    );
    process.exit(1);
  }
}
const freeExports = {};
const proExports = {};
for (const [name, e] of Object.entries(exportsIndex)) (e.files.some(isProFile) ? proExports : freeExports)[name] = e;
const freeFiles = new Set([...freeItems, ...Object.values(freeExports)].flatMap((i) => i.files));

/* ── 6. Write it out ────────────────────────────────────────────────────── */

const outPro = join(cliRoot, "registry-pro");
rmSync(out, { recursive: true, force: true });
rmSync(outPro, { recursive: true, force: true });
for (const f of freeFiles) {
  mkdirSync(dirname(join(out, "files", f)), { recursive: true });
  cpSync(join(srcRoot, f), join(out, "files", f));
}
const meta = ({ name, title, group, summary, aliases, exports }) => ({ name, title, group, summary, aliases, exports, pro: true });
writeFileSync(
  join(out, "index.json"),
  `${JSON.stringify(
    {
      version: reactPkg.version,
      styles: { name: "@agenticuix/styles", version: stylesVersion },
      items: freeItems,
      exports: freeExports,
      pro: {
        items: proItems.map(meta),
        exports: Object.fromEntries(Object.entries(proExports).map(([name, e]) => [name, { item: e.item, file: e.file }])),
        features: tier.proFeatures,
      },
    },
    null,
    2,
  )}\n`,
);

// One JSON file per Pro entry and per Pro export, with every file it needs inline.
const bundle = (entry) => ({
  ...entry,
  contents: Object.fromEntries(entry.files.map((f) => [f, readFileSync(join(srcRoot, f), "utf8")])),
});
mkdirSync(join(outPro, "items"), { recursive: true });
mkdirSync(join(outPro, "exports"), { recursive: true });
for (const item of proItems) writeFileSync(join(outPro, "items", `${item.name}.json`), JSON.stringify(bundle(item)));
for (const [name, e] of Object.entries(proExports)) writeFileSync(join(outPro, "exports", `${name}.json`), JSON.stringify(bundle({ name, ...e })));
// The design-team rules (intake, motion, visual QA…) are part of the agentic
// setup, which is Pro: a licensed `init` puts them in the project.
const rulesDir = join(srcRoot, "../rules");
const rules = Object.fromEntries((existsSync(rulesDir) ? readdirSync(rulesDir) : []).filter((f) => f.endsWith(".md")).map((f) => [f, readFileSync(join(rulesDir, f), "utf8")]));
writeFileSync(join(outPro, "rules.json"), JSON.stringify({ version: reactPkg.version, contents: rules }));
writeFileSync(join(outPro, "index.json"), JSON.stringify({ version: reactPkg.version, items: proItems.map((i) => i.name), exports: Object.keys(proExports) }));

console.log(
  `agenticuix registry: ${freeItems.length} free + ${proItems.length} Pro entries, ${Object.keys(freeExports).length} free + ${Object.keys(proExports).length} Pro exports, ${freeFiles.size} free files`,
);
if (skipped.length) console.log(`  (no source to copy for: ${skipped.join(", ")})`);
