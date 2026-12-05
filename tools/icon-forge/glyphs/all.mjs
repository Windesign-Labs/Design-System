import families from "./families.mjs";
import families2, { drawn } from "./families2.mjs";

// A hand-drawn icon wins over a composed one with the same name.
const names = new Set(drawn.map((g) => g.name));
const all = [...drawn, ...[...families, ...families2].filter((g) => !names.has(g.name))].sort((a, b) => a.name.localeCompare(b.name));
const seen = new Set();
const dup = all.map((g) => g.name).filter((n, i, a) => a.indexOf(n) !== i);
if (dup.length) throw new Error(`Two icons share a name: ${dup.join(", ")}`);
for (const g of all) {
  if (seen.has(g.name)) throw new Error(`Two icons are named ${g.name}`);
  seen.add(g.name);
}
export default all;
