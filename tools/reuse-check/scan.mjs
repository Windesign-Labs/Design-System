// Reuse checker: finds hand-made controls in composite code (blocks, kits)
// that should be base components from packages/react/src/components.
// Used by packages/react/src/reuse-check.test.ts and runnable on its own:
//   node tools/reuse-check/scan.mjs            print findings
//   node tools/reuse-check/scan.mjs --baseline rewrite the legacy baseline
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = join(ROOT, "packages/react/src");
export const BASELINE_FILE = join(ROOT, "tools/reuse-check/baseline.json");

/** Folders whose files compose base components. Add every new block or kit folder here. */
export const COMPOSITE = ["blocks", "components/ai-kit", "components/agent-progress", "components/stat-card", "components/table-card"];

/** Raw elements that always have a base component. */
const RAW = {
  "<button": "Button, IconButton, CloseButton, ToggleButton or LinkButton",
  "<input": "Input, Checkbox, Radio, Switch, SearchField or NumberField",
  "<textarea": "Textarea",
  "<select": "Select",
  "<progress": "ProgressBar",
  "<meter": "Meter",
  "<dialog": "Dialog",
};

/** Hand-written ARIA widget roles: each one already exists as a component. */
const ROLES = {
  tab: "Tabs or SegmentedControl", tablist: "Tabs or SegmentedControl", tabpanel: "Tabs",
  radio: "RadioGroup or SegmentedControl", radiogroup: "RadioGroup or SegmentedControl",
  switch: "Switch", checkbox: "Checkbox", progressbar: "ProgressBar", meter: "Meter", slider: "Slider",
  button: "Button or IconButton", menu: "Menu", menuitem: "Menu", listbox: "Select or ListBox", option: "Select or ListBox",
  dialog: "Dialog", tooltip: "Tooltip",
};

/** Base component names. A local component ending in one of these is a look-alike. */
const LOOKALIKE = ["Button", "Chip", "Badge", "Dot", "Toggle", "Tabs", "Tab", "Switch", "Spinner", "Avatar", "Tooltip", "Meter", "Progress", "ProgressBar", "Checkbox", "Radio", "Select", "Input", "Pill", "Tag", "Kbd", "Divider", "Skeleton"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) && !/samples\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

export function scan() {
  const findings = [];
  for (const folder of COMPOSITE) {
    const dir = join(SRC, folder);
    if (!existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const rel = relative(ROOT, file);
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, i) => {
        const at = `${rel}:${i + 1}`;
        // A reviewed exception carries its reason on the same or the previous line.
        if (/reuse-ok:\s*\S/.test(line) || /reuse-ok:\s*\S/.test(lines[i - 1] ?? "")) return;
        for (const [tag, use] of Object.entries(RAW)) {
          if (new RegExp(`${tag}([\\s>/]|$)`).test(line)) findings.push({ file: rel, at, rule: `raw ${tag.slice(1)}`, use });
        }
        for (const m of line.matchAll(/role=["{`']+([a-z]+)/g)) {
          if (ROLES[m[1]]) findings.push({ file: rel, at, rule: `role="${m[1]}"`, use: ROLES[m[1]] });
        }
        const def = line.match(/^(?:export\s+)?(?:function|const)\s+([A-Z][A-Za-z0-9]*)/);
        if (def) {
          const hit = LOOKALIKE.find((b) => def[1] === b || def[1].endsWith(b));
          if (hit) findings.push({ file: rel, at, rule: `look-alike ${def[1]}`, use: `${hit} from components/` });
        }
      });
    }
  }
  return findings;
}

/** Per-file counts, so legacy blocks can only go down. */
export function countByFile(findings) {
  const c = {};
  for (const f of findings) c[f.file] = (c[f.file] ?? 0) + 1;
  return c;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = scan();
  if (process.argv.includes("--baseline")) {
    writeFileSync(BASELINE_FILE, JSON.stringify(countByFile(f), Object.keys(countByFile(f)).sort(), 2) + "\n");
    console.log(`baseline written: ${f.length} legacy findings`);
  } else {
    for (const x of f) console.log(`${x.at}  ${x.rule}  → use ${x.use}`);
    console.log(`\n${f.length} findings`);
  }
}
