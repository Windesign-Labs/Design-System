// node need.mjs <name> [<name> ...] [--add]
// node need.mjs --from names.txt [--add]
// Says, for each icon a design needs, whether the set has it, whether it can be
// composed from icons that exist, or whether it has to be drawn. With --add the
// composable ones are written to glyphs/requested.json; `npm run icons` then builds them.
import { readFileSync, writeFileSync } from "node:fs";
import glyphs from "./glyphs/all.mjs";
import { MARKS } from "./compose.mjs";

const args = process.argv.slice(2);
const add = args.includes("--add");
const from = args.indexOf("--from");
const asked = (from >= 0 ? readFileSync(args[from + 1], "utf8").split(/[\s,]+/) : args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--from"))
  .map((n) => n.trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").replace(/-?icon$/i, "").toLowerCase()).filter(Boolean);
if (!asked.length) { console.error("Give icon names, e.g. node need.mjs user-lock bell-off invoice"); process.exit(1); }

const byName = new Map(glyphs.map((g) => [g.name, g]));
const pascal = (name) => name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
/** An existing icon that means the same: the same words in another order, or a tag that is the whole name. */
function alias(name) {
  const words = name.split("-").sort().join("-");
  return glyphs.find((g) => g.name.split("-").sort().join("-") === words) || glyphs.find((g) => g.tags.includes(name) || g.tags.includes(name.replace(/-/g, " ")));
}
/** A recipe on existing icons: base-off, base-circle, base-square, base-<mark>, base-<other icon>. */
function recipe(name) {
  const parts = name.split("-");
  for (let i = parts.length - 1; i > 0; i--) {
    const base = parts.slice(0, i).join("-"), rest = parts.slice(i).join("-");
    if (!byName.has(base)) continue;
    if (rest === "off") return { name, make: "off", base };
    if (rest === "circle" || rest === "square") return { name, make: rest, base };
    if (MARKS[rest]) return { name, make: "badge", base, with: rest };
    if (byName.has(rest)) return { name, make: "with", base, with: rest };
  }
  return null;
}
const file = new URL("./glyphs/requested.json", import.meta.url);
const requested = JSON.parse(readFileSync(file, "utf8"));
const rows = { have: [], same: [], compose: [], draw: [] };
for (const name of [...new Set(asked)]) {
  const r = byName.has(name) ? null : recipe(name);
  if (byName.has(name)) rows.have.push(`${name}  ->  ${pascal(name)}Icon`);
  else if (r) { rows.compose.push(`${name}  =  ${r.base} + ${r.with || r.make}`); if (add && !requested.some((x) => x.name === name)) requested.push(r); }
  else if (alias(name)) rows.same.push(`${name}  ->  use ${alias(name).name} (${pascal(alias(name).name)}Icon)`);
  else rows.draw.push(name);
}
const show = (title, list) => list.length && console.log(`\n${title} (${list.length})\n  ${list.join("\n  ")}`);
show("In the set", rows.have);
show("In the set under another name", rows.same);
show(add ? "Composed and added to glyphs/requested.json" : "Can be composed from existing icons, run again with --add", rows.compose);
show("Has to be drawn: add a glyph to glyphs/, following README.md", rows.draw);
if (add && rows.compose.length) { writeFileSync(file, "[\n" + requested.map((r) => "  " + JSON.stringify(r)).join(",\n") + "\n]\n"); console.log("\nNow run: npm run icons"); }
process.exitCode = rows.draw.length ? 2 : 0;
