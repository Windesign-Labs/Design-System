#!/usr/bin/env node
// Puts the Agentic DS Pro source into packages/react, or a stub when it isn't here.
//
// Pro source lives in the private repository Windesign-Labs/smart-ui-pro, checked
// out at ./pro (a git submodule) or wherever WINDESIGN_PRO_DIR points. Its layout
// mirrors packages/react:
//
//   pro/src/**      → packages/react/src/**   (Pro components, at their usual paths)
//   pro/src/pro.ts  → packages/react/src/pro.ts (the Pro exports)
//   pro/rules/*.md  → packages/react/rules/   (the design-team rules)
//
// The copies are git-ignored here (packages/react/src/.gitignore, written below),
// so they never land in this public repository. Edit Pro files in pro/, or edit
// the copies and run `npm run pro:save` to copy your changes back.
//
//   node tools/pro/overlay.mjs            copy Pro in if present, else write the stub
//   node tools/pro/overlay.mjs --require  fail when Pro isn't present (site, licence server)
//   node tools/pro/overlay.mjs --off      remove the copies and write the stub
//   node tools/pro/overlay.mjs --save     copy edited copies back into pro/

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const react = join(repo, "packages/react");
const srcRoot = join(react, "src");
const rulesRoot = join(react, "rules");
const manifestFile = join(srcRoot, "pro-files.json");
const proDir = resolve(process.env.WINDESIGN_PRO_DIR || join(repo, "pro"));
const args = new Set(process.argv.slice(2));

const posix = (p) => p.split("\\").join("/");
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
    : [];
const previous = () => (existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : { src: [], rules: [] });

function removeCopies() {
  const { src, rules } = previous();
  // Never throw away an edit: a copy that differs from pro/ must be saved first.
  const edited = [
    ...src.map((f) => [join(srcRoot, f), join(proDir, "src", f)]),
    ...rules.map((f) => [join(rulesRoot, f), join(proDir, "rules", f)]),
  ].filter(([copy, orig]) => existsSync(copy) && (!existsSync(orig) || readFileSync(copy, "utf8") !== readFileSync(orig, "utf8")));
  if (edited.length && !args.has("--force")) {
    console.error(
      `smart-ui-pro: ${edited.length} Pro copy(ies) were edited here, e.g. ${posix(relative(repo, edited[0][0]))}.\n` +
        "Run `npm run pro:save` to copy them back into pro/ (or pass --force to drop them).",
    );
    process.exit(1);
  }
  for (const f of src) rmSync(join(srcRoot, f), { force: true });
  for (const f of rules) rmSync(join(rulesRoot, f), { force: true });
}

function writeStub() {
  writeFileSync(join(srcRoot, "pro.ts"), "// Agentic DS Pro isn't checked out here (see tools/pro/overlay.mjs).\nexport {};\n");
  writeFileSync(manifestFile, `${JSON.stringify({ pro: false, src: [], rules: [] }, null, 2)}\n`);
  writeIgnore([]);
}

function writeIgnore(files) {
  const lines = ["# Written by tools/pro/overlay.mjs: Pro copies, never committed here.", ".gitignore", "pro.ts", "pro-files.json", ...files.map((f) => `/${f}`)];
  writeFileSync(join(srcRoot, ".gitignore"), `${lines.join("\n")}\n`);
}

const present = existsSync(join(proDir, "src", "pro.ts"));

if (args.has("--save")) {
  if (!present) throw new Error(`No Pro checkout at ${proDir}.`);
  const { src, rules } = previous();
  let saved = 0;
  for (const [list, from, to] of [
    [src, srcRoot, join(proDir, "src")],
    [rules, rulesRoot, join(proDir, "rules")],
  ]) {
    for (const f of list) {
      const a = join(from, f);
      const b = join(to, f);
      if (existsSync(a) && (!existsSync(b) || readFileSync(a, "utf8") !== readFileSync(b, "utf8"))) {
        mkdirSync(dirname(b), { recursive: true });
        cpSync(a, b);
        saved++;
      }
    }
  }
  console.log(`smart-ui-pro: copied ${saved} changed file(s) back to ${relative(repo, proDir) || proDir}. Commit them there.`);
  process.exit(0);
}

removeCopies();

if (args.has("--off") || !present) {
  if (args.has("--require") && !present) {
    console.error(
      `smart-ui-pro: the Pro source isn't at ${proDir}.\n` +
        "Check out the private repo Windesign-Labs/smart-ui-pro there (git submodule update --init pro), or set WINDESIGN_PRO_DIR.",
    );
    process.exit(1);
  }
  writeStub();
  console.log(args.has("--off") ? "smart-ui-pro: Pro copies removed, free build only." : "smart-ui-pro: not checked out, free build only.");
  process.exit(0);
}

const proSrc = walk(join(proDir, "src")).map((f) => posix(relative(join(proDir, "src"), f)));
const proRules = walk(join(proDir, "rules")).map((f) => posix(relative(join(proDir, "rules"), f)));
for (const f of proSrc) {
  mkdirSync(dirname(join(srcRoot, f)), { recursive: true });
  cpSync(join(proDir, "src", f), join(srcRoot, f));
}
mkdirSync(rulesRoot, { recursive: true });
for (const f of proRules) cpSync(join(proDir, "rules", f), join(rulesRoot, f));
writeFileSync(manifestFile, `${JSON.stringify({ pro: true, src: proSrc, rules: proRules }, null, 2)}\n`);
writeIgnore(proSrc.filter((f) => f !== "pro.ts"));
writeFileSync(join(rulesRoot, ".gitignore"), "# Written by tools/pro/overlay.mjs: the design-team rules are Agentic DS Pro.\n*\n");
console.log(`smart-ui-pro: ${proSrc.length} source file(s) and ${proRules.length} rule(s) copied in.`);
