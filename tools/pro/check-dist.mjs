#!/usr/bin/env node
// Run before @windesign-ds/react is packed: the npm package is the free
// components only. Fails if a Smart UI Pro module or the design-team rules
// made it into dist/.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const react = join(repo, "packages/react");
const manifest = join(react, "src/pro-files.json");
// Every Pro file: from the overlay's manifest, and from the pro/ checkout when it is here.
const proSrc = join(repo, "pro/src");
const pro = [
  ...new Set([
    ...(existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).src : []),
    ...(existsSync(proSrc) ? walk(proSrc).map((f) => relative(proSrc, f).split("\\").join("/")) : []),
  ]),
];
function walk(d) {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
}
const dist = new Set(walk(join(react, "dist")).map((f) => relative(join(react, "dist"), f).split("\\").join("/")));
const leaked = pro
  .map((f) => f.replace(/\.tsx?$/, ""))
  .filter((base) => dist.has(`${base}.js`) || dist.has(`${base}.d.ts`));
if (dist.has("pro.js") || dist.has("pro.d.ts")) leaked.push("pro");
if (leaked.length) {
  console.error(`@windesign-ds/react: Smart UI Pro is in dist/ (${leaked.slice(0, 5).join(", ")}${leaked.length > 5 ? "…" : ""}). The npm package is free only.`);
  process.exit(1);
}
console.log(`@windesign-ds/react: dist/ is free only (${pro.length} Pro files checked).`);
