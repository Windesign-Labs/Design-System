// Motion checker: every component, block and effect moves with the motion
// tokens (rules/motion.md). Used by packages/react/src/motion-check.test.ts and
// runnable on its own:
//   node tools/motion-check/scan.mjs            print findings
//   node tools/motion-check/scan.mjs --baseline rewrite the legacy baseline
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = join(ROOT, "packages/react/src");
export const BASELINE_FILE = join(ROOT, "tools/motion-check/baseline.json");

/** Rules that hold everywhere, with no baseline. */
const HARD = [
  { rule: "raw duration", re: /(?<![\w(-])duration-\d+\b/, use: "duration-(--ds-motion-duration-fast|base|moderate|slow|move)" },
  { rule: "arbitrary easing", re: /ease-\[|transition-timing-function:\s*cubic-bezier/, use: "ease-standard, ease-enter, ease-out, ease-exit, ease-glide, ease-sheet or ease-overshoot" },
  { rule: "inline bezier", re: /cubic-bezier\(|ease:\s*\[\s*\d/, use: "easing.* from motion/tokens (JS) or an ease-* utility (CSS)" },
  { rule: "transition-all", re: /\btransition-all\b/, use: "a property list: transition-colors, transition-[transform,opacity]…" },
  { rule: "inline ms transition", re: /transition:\s*["'`][^"'`]*\d+m?s/, use: "a duration token" },
  // One press everywhere (motion.press.*): no hand-picked press depths.
  { rule: "hand-rolled press", re: /(pressed\]|active):scale-(?!\(--ds-motion-press)|isPressed[^\n]*["'`][^"'`]*\bscale-\d|\[--(ds-motion|bui)-press-scale:/, use: "press-motion (+ press-small / press-wide), press-icon, or scale-(--ds-motion-press-scale[-small|-icon|-wide])" },
];

/** A file that moves things (transform, size, grid rows) must honour reduced motion somewhere. */
const MOVES = /transition-(transform|\[[^\]]*(transform|width|height|grid-template-rows|translate|scale|max-width|inset)[^\]]*\])/;
const REDUCES = /motion-reduce|useReducedMotion|reduceMotion|prefers-reduced-motion/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

const SKIP = new Set(["motion/tokens.ts", "utils/cx.ts"]);

export function scan() {
  const hard = [];
  const soft = [];
  for (const file of walk(SRC)) {
    const rel = relative(SRC, file);
    if (SKIP.has(rel)) continue;
    const text = readFileSync(file, "utf8");
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      if (/motion-ok:\s*\S/.test(line) || /motion-ok:\s*\S/.test(lines[i - 1] ?? "")) return;
      for (const r of HARD) if (r.re.test(line)) hard.push({ file: rel, at: `${rel}:${i + 1}`, rule: r.rule, use: r.use });
    });
    if (MOVES.test(text) && !REDUCES.test(text)) soft.push({ file: rel, at: rel, rule: "moves without reduced motion", use: "motion-reduce:transition-none on the moving element" });
  }
  return { hard, soft };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { hard, soft } = scan();
  if (process.argv.includes("--baseline")) {
    const base = Object.fromEntries(soft.map((f) => [f.file, 1]));
    writeFileSync(BASELINE_FILE, JSON.stringify(base, null, 2) + "\n");
    console.log(`Baseline: ${soft.length} legacy file(s).`);
  }
  for (const f of [...hard, ...soft]) console.log(`${f.at}  ${f.rule} → use ${f.use}`);
  console.log(`\n${hard.length} hard finding(s), ${soft.length} reduced-motion finding(s)` + (existsSync(BASELINE_FILE) ? " (legacy ones are baselined)" : ""));
}
