// node build.mjs  ->  out/svg/<corner>/<tone>/<name>.svg, out/icons.json, out/showcase.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import glyphs from "./glyphs/all.mjs";
import { CORNERS, TONES, lint, render, toSvg } from "./forge.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "out");
const categories = JSON.parse(readFileSync(join(here, "glyphs", "categories.json"), "utf8"));
const data = {};
const problems = [];
for (const glyph of glyphs) {
  try { render(glyph, "rounded", "solid"); } catch (e) { problems.push(`${glyph.name}: ${e.message}`); continue; }
  problems.push(...lint(glyph));
  if (!categories[glyph.name]) problems.push(`${glyph.name}: no category, run node categorize.mjs`);
  data[glyph.name] = { category: categories[glyph.name], tags: glyph.tags };
  for (const corner of Object.keys(CORNERS)) {
    data[glyph.name][corner] = {};
    for (const tone of TONES) {
      const variant = render(glyph, corner, tone);
      data[glyph.name][corner][tone] = variant;
      const dir = join(out, "svg", corner, tone);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, `${glyph.name}.svg`), toSvg(variant) + "\n");
    }
  }
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
// One record per line, so a diff of the data stays readable.
const lines = (rows) => "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n";
writeFileSync(join(out, "icons.json"), lines(glyphs.map((g) => ({ name: g.name, ...data[g.name] }))));
const sources = Object.fromEntries(glyphs.map((g) => {
  const file = join(here, "glyphs", `${g.name}.mjs`);
  if (existsSync(file)) return [g.name, readFileSync(file, "utf8")];
  return [g.name, g.made ? `// Not drawn by hand. Built from another icon:\n${g.made}` : `// From glyphs/pack.mjs\n${JSON.stringify({ name: g.name, kind: g.kind, shapes: g.shapes }, null, 1)}`];
}));
writeFileSync(join(out, "sources.json"), lines(Object.entries(sources)));
writeFileSync(join(out, "index.html"), readFileSync(join(here, "showcase.template.html"), "utf8"));
mkdirSync(join(out, "fonts"), { recursive: true });
for (const f of ["inter-latin.woff2", "inter-latin-ext.woff2", "jetbrains-mono-latin.woff2"]) writeFileSync(join(out, "fonts", f), readFileSync(join(here, "fonts", f)));
console.log(`${Object.keys(data).length} glyphs x ${Object.keys(CORNERS).length} corners x ${TONES.length} tones = ${Object.keys(data).length * Object.keys(CORNERS).length * TONES.length} icons`);
