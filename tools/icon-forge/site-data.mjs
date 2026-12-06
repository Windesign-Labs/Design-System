// node site-data.mjs <out-dir>
// The icon data for the website's icon library (apps/playground, #/icons), split so
// the page loads only what it shows:
//   meta.json       [[name, category, tags], ...] in the order below
//   <corner>.json   one row per icon: [stroke, duotone, twotone, solid] bodies;
//                   0 means "the same as stroke" (a line icon has no duotone)
//   sources.json    [[name, source], ...]: how each icon is drawn, for the code panel
// The attributes on the <svg> follow from the corner and tone, so they are not repeated.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import glyphs from "./glyphs/all.mjs";
import { CORNERS, TONES, render } from "./forge.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] || join(here, "out", "site"));
const categories = JSON.parse(readFileSync(join(here, "glyphs", "categories.json"), "utf8"));
const names = glyphs.map((g) => g.name);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "meta.json"), JSON.stringify(glyphs.map((g) => [g.name, categories[g.name] || "General", g.tags || []])));
for (const corner of Object.keys(CORNERS)) {
  const rows = glyphs.map((g) => {
    const bodies = TONES.map((tone) => render(g, corner, tone).body);
    return bodies.map((b, i) => (i > 0 && i < 3 && b === bodies[0] ? 0 : b));
  });
  writeFileSync(join(out, `${corner}.json`), JSON.stringify(rows));
}
writeFileSync(
  join(out, "sources.json"),
  JSON.stringify(
    glyphs.map((g) => {
      const file = join(here, "glyphs", `${g.name}.mjs`);
      if (existsSync(file)) return [g.name, readFileSync(file, "utf8")];
      return [g.name, g.made ? `// Not drawn by hand. Built from another icon:\n${g.made}` : `// From glyphs/pack.mjs\n${JSON.stringify({ name: g.name, kind: g.kind, shapes: g.shapes }, null, 1)}`];
    }),
  ),
);
console.log(`icon data: ${names.length} icons x ${Object.keys(CORNERS).length} corners -> ${out}`);
