import families from "./families.mjs";
import families2, { drawn } from "./families2.mjs";
import { readFileSync } from "node:fs";
import { badge, badgeWith, contained, slashed } from "../compose.mjs";

// A hand-drawn icon wins over a composed one with the same name.
const names = new Set(drawn.map((g) => g.name));
const all = [...drawn, ...[...families, ...families2].filter((g) => !names.has(g.name))];
// Icons asked for with `node need.mjs --add`: each is a recipe on icons that already exist.
const byName = new Map(all.map((g) => [g.name, g]));
for (const r of JSON.parse(readFileSync(new URL("./requested.json", import.meta.url), "utf8"))) {
  if (byName.has(r.name)) continue;
  const b = byName.get(r.base);
  if (!b) throw new Error(`requested.json: ${r.name} needs the icon ${r.base}, which does not exist`);
  const made = r.make === "off" ? slashed(b, r.name)
    : r.make === "circle" || r.make === "square" ? contained(r.make, b, r.name)
    : r.make === "badge" ? badge(b, r.with, r.name)
    : r.make === "with" && byName.has(r.with) ? badgeWith(b, byName.get(r.with), r.name)
    : null;
  if (!made) throw new Error(`requested.json: ${r.name} has a recipe that cannot be built`);
  all.push(made);
  byName.set(r.name, made);
}
all.sort((a, b) => a.name.localeCompare(b.name));
const seen = new Set();
const dup = all.map((g) => g.name).filter((n, i, a) => a.indexOf(n) !== i);
if (dup.length) throw new Error(`Two icons share a name: ${dup.join(", ")}`);
for (const g of all) {
  if (seen.has(g.name)) throw new Error(`Two icons are named ${g.name}`);
  seen.add(g.name);
}
export default all;
