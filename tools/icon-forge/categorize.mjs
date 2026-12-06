// node categorize.mjs [coverage-report.md]  ->  glyphs/categories.json
// One category per icon. Starts from the reference list's categories (read from the
// coverage report), then fills the rest from the icon it was composed from, or by name.
import { readFileSync, writeFileSync } from "node:fs";
import glyphs from "./glyphs/all.mjs";
import charts from "./glyphs/charts.mjs";
import health from "./glyphs/health.mjs";

const RENAME = { "Arrows & Chevrons": "Arrows", Automotive: "Transport", Building: "Buildings & Home", "Charts & Graphs": "Charts", "Money & Payments": "Money", "Web3 & Crypto": "Money", "AR / VR": "Devices", "Apps & Social": "General", Weather: "Weather & Nature" };
const cat = {};
// Without a report, the categories already on file are kept and only new icons are placed.
if (process.argv[2]) {
  const md = readFileSync(process.argv[2], "utf8").split("## Covered")[1];
  for (const m of md.matchAll(/\*\*(.+?)\*\*: (.+)/g)) for (const pair of m[2].split(", ")) cat[pair.split(" → ")[1].trim()] ??= RENAME[m[1]] || m[1];
} else Object.assign(cat, JSON.parse(readFileSync(new URL("./glyphs/categories.json", import.meta.url), "utf8")));
for (const g of charts) if (g.tags.includes("chart")) cat[g.name] = "Charts";
for (const g of health) cat[g.name] = g.name === "signpost" ? "Navigation" : g.name === "bench" ? "Buildings & Home" : "Medical";
const RULES = [
  [/^coins$|hand-coin|calculator/, "Money"], [/lungs|heart-pulse/, "Medical"], [/shopping-basket/, "Money"], [/^chevrons/, "Arrows"],
  [/sparkle|^ai|bot$|prompt|neural|robot/, "AI"], [/chart|graph|gauge|trend|kpi|presentation/, "Charts"], [/^arrow|^chevron|^corner|swap|rotate|expand|collapse|uturn/, "Arrows"],
  [/^file|^folder|clipboard|archive|bookmark|^note|receipt|invoice/, "Files & Folders"], [/^git|code|braces|terminal|database|server|cloud-|package|container|link/, "Development"],
  [/^user|^users|person|people|id-/, "Users"], [/lock|shield|key|eye|fingerprint|scan/, "Security"], [/calendar|clock|alarm|timer|hourglass|history/, "Time"],
  [/mail|message|chat|phone|inbox|annotation|send/, "Communication"], [/dollar|euro|pound|rupee|yen|franc|ruble|wallet|credit-card|bag|cash|token|percent/, "Money"],
  [/play|pause|stop|music|video|volume|mic|image|camera|playlist|audio|film|captions|headphones/, "Media"], [/^home|building|door|store|bank/, "Buildings & Home"],
  [/monitor|laptop|tablet|smartphone|keyboard|mouse|battery|wifi|bluetooth|window|chip|printer|signal/, "Devices"], [/^text|heading|bold|italic|underline|align|edit|eraser|crop|layers|palette/, "Editing"],
  [/^alert|^info|^question|bell|siren/, "Alerts"], [/sun|moon|cloud|rain|snow|wind|leaf|droplet|thermometer|mountain|umbrella/, "Weather & Nature"],
  [/map|globe|compass|navigation|pin/, "Navigation"], [/plus|minus|divide|equals|infinity|^close/, "Maths"], [/car|truck|bus|airplane|train/, "Transport"],
  [/circle$|square$|triangle|hexagon|octagon|diamond|seal/, "General"],
];
const byName = Object.fromEntries(glyphs.map((g) => [g.name, g]));
const find = (g, depth = 0) => {
  if (cat[g.name]) return cat[g.name];
  if (/sparkle/.test(g.name)) return "AI";
  const from = g.made?.match(/\((?:"[a-z]+", )?([a-z0-9-]+)/)?.[1];
  if (from && byName[from] && depth < 4) { const c = find(byName[from], depth + 1); if (c !== "General") return c; }
  return RULES.find(([re]) => re.test(g.name))?.[1] || "General";
};
const FIX = { "ac-unit": "Appliances", "head-side": "Medical", background: "AI", upscale: "AI", scan: "Devices", presentation: "General" };
const outMap = Object.fromEntries(glyphs.map((g) => [g.name, FIX[g.name] || find(g)]));
writeFileSync(new URL("./glyphs/categories.json", import.meta.url), JSON.stringify(outMap, null, 0).replace(/","/g, '",\n"') + "\n");
const n = {}; for (const c of Object.values(outMap)) n[c] = (n[c] || 0) + 1;
console.log(Object.entries(n).sort().map(([k, v]) => `${k} ${v}`).join(", "));
if (process.argv[2]) console.log("by rule or default:", glyphs.filter((g) => !cat[g.name]).map((g) => `${g.name}=${outMap[g.name]}`).join(" "));
