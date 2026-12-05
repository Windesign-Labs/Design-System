// node build.mjs  ->  out/svg/<corner>/<tone>/<name>.svg, out/icons.json, out/showcase.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as glyphs from "./glyphs/index.mjs";
import { CORNERS, TONES, lint, render, toSvg } from "./forge.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "out");
const data = {};
const problems = [];
for (const glyph of Object.values(glyphs)) {
  problems.push(...lint(glyph));
  data[glyph.name] = { tags: glyph.tags };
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
writeFileSync(join(out, "icons.json"), JSON.stringify(data));
const sources = Object.fromEntries(Object.values(glyphs).map((g) => [g.name, readFileSync(join(here, "glyphs", `${g.name}.mjs`), "utf8")]));
const page = readFileSync(join(here, "showcase.template.html"), "utf8")
  .replace("/*ICONS*/null", () => JSON.stringify(data))
  .replace("/*SOURCES*/null", () => JSON.stringify(sources).replace(/</g, "\\u003c"));
writeFileSync(join(out, "showcase.html"), page);
console.log(`${Object.keys(data).length} glyphs x ${Object.keys(CORNERS).length} corners x ${TONES.length} tones = ${Object.keys(data).length * 12} icons`);
