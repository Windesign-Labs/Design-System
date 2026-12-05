import * as single from "./index.mjs";
import pack from "./pack.mjs";
import families from "./families.mjs";

// A hand-drawn icon wins over a composed one with the same name.
const drawn = [...Object.values(single), ...pack];
const names = new Set(drawn.map((g) => g.name));
const all = [...drawn, ...families.filter((g) => !names.has(g.name))].sort((a, b) => a.name.localeCompare(b.name));
const seen = new Set();
for (const g of all) {
  if (seen.has(g.name)) throw new Error(`Two icons are named ${g.name}`);
  seen.add(g.name);
}
export default all;
