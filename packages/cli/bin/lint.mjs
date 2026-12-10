// agenticuix lint: the reuse gate. Reads the app's source (not the Agentic DS
// components folder) and fails on what an agent writes when it skips the
// design system: raw controls, hand-written ARIA widgets, look-alike
// components, screens that import no Agentic DS component at all, hard-coded
// colours and Tailwind palette classes, `dark:` branches, arbitrary values and
// menus forced to open upward. Free: every builder runs it before showing work.
//
// A reviewed exception carries its reason on the same or the previous line:
//   {/* reuse-ok: native file input, the DS FileUpload wraps this one */}
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** Raw elements that always have an Agentic DS component. */
const RAW = {
  button: "Button, IconButton, ToggleButton or LinkButton",
  input: "Input, SearchField, NumberField, Checkbox, Radio, Switch or Slider",
  textarea: "Textarea",
  select: "Select",
  dialog: "Dialog or Drawer",
  progress: "ProgressBar",
  meter: "Meter",
};

/** Hand-written ARIA widget roles: each one exists as a component. */
const ROLES = {
  button: "Button or IconButton", menu: "Menu", menuitem: "Menu", menuitemradio: "Menu with selectionMode",
  menuitemcheckbox: "Menu with selectionMode", listbox: "Select or ListBox", option: "Select or ListBox",
  tab: "Tabs or SegmentedControl", tablist: "Tabs or SegmentedControl", tabpanel: "Tabs",
  radio: "RadioGroup or SegmentedControl", radiogroup: "RadioGroup or SegmentedControl", switch: "Switch",
  checkbox: "Checkbox", slider: "Slider", progressbar: "ProgressBar", dialog: "Dialog", tooltip: "Tooltip",
};

/** A local component whose name ends in one of these is a look-alike of a DS component. */
const LOOKALIKE = ["Button", "IconButton", "Chip", "Badge", "Toggle", "Tabs", "Tab", "Switch", "Spinner", "Avatar", "Tooltip", "Meter", "ProgressBar", "Checkbox", "Radio", "Select", "Input", "Field", "Pill", "Tag", "Kbd", "Divider", "Skeleton", "Menu", "Dropdown", "Popover", "Modal", "Dialog", "Slider", "SegmentedControl", "Card", "Sidebar", "Navbar"];

/** Tailwind's default palette, which Agentic DS removes on purpose. */
const PALETTE = /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|divide|shadow|decoration|placeholder|caret|accent)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?(?:\/\d+)?\b/;
const HEX = /#[0-9a-fA-F]{3,8}\b/;
const FN_COLOUR = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const ARBITRARY = /\b(?:p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|ms|me|ml|mr|gap|gap-x|gap-y|space-x|space-y|w|h|size|min-w|min-h|max-w|max-h|top|left|right|bottom|inset|rounded(?:-[a-z]+)?|text|leading|tracking|shadow|bg|border|ring|font|z|blur|opacity|duration|delay|ease)-\[(?!calc\()[^\]]+\]/;

const SOURCE = /\.(?:tsx|jsx)$/;
const SKIP_DIRS = new Set(["node_modules", "dist", "build", ".next", ".git", "coverage", ".windesign", "windesign-check", "public", "out"]);

function walk(dir, skip, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (skip.some((s) => p === s || p.startsWith(`${s}/`))) continue;
    const st = statSync(p);
    if (st.isDirectory()) walk(p, skip, out);
    else if (SOURCE.test(name) && !/\.(?:test|spec|stories)\.[jt]sx$/.test(name)) out.push(p);
  }
  return out;
}

const allowed = (lines, i) => /(?:reuse|ux)-ok:\s*\S/.test(lines[i]) || /(?:reuse|ux)-ok:\s*\S/.test(lines[i - 1] ?? "");

/**
 * Scans `roots` (folders of app source) and returns findings. `componentsDir`
 * is where `agenticuix add` puts Agentic DS components: it is the system, so it
 * is skipped, and importing from it counts as using the system.
 */
export function lint({ cwd, roots, componentsDir, rules }) {
  const ds = join(cwd, componentsDir);
  const files = roots.flatMap((r) => walk(join(cwd, r), [ds]));
  const dsImport = new RegExp(`from\\s+["'](?:@agenticuix/react[^"']*|[^"']*${componentsDir.split("/").pop()}[^"']*)["']`);
  const findings = [];
  // The rules must have been read (npx agenticuix rules) since they last changed.
  if (rules && rules.read !== rules.expected)
    findings.push({ rule: "rules-not-read", at: "windesign.json", detail: rules.read ? "the rules changed since you last read them" : "the Agentic DS rules haven't been read in this project", fix: "run npx agenticuix@latest rules and read the whole output, then build by it" });
  let screens = 0;
  let usingDs = 0;
  for (const file of files) {
    const rel = relative(cwd, file).split("\\").join("/");
    const text = readFileSync(file, "utf8");
    const lines = text.split("\n");
    const jsx = (text.match(/<[A-Za-z]/g) ?? []).length;
    const imports = dsImport.test(text);
    if (jsx >= 12) {
      screens++;
      if (imports) usingDs++;
      else if (!/(?:reuse|ux)-ok:\s*\S/.test(text.slice(0, 400)))
        findings.push({ rule: "no-ds-import", at: `${rel}:1`, detail: `renders ${jsx} elements but imports no Agentic DS component`, fix: `run npx agenticuix@latest list, add the components this screen needs, and build it from them` });
    }
    lines.forEach((line, i) => {
      if (allowed(lines, i)) return;
      const at = `${rel}:${i + 1}`;
      const code = line.replace(/\/\/.*$/, "");
      for (const [tag, use] of Object.entries(RAW)) {
        if (new RegExp(`<${tag}(?=[\\s>/]|$)`).test(code)) findings.push({ rule: `raw-${tag}`, at, detail: `hand-made <${tag}>`, fix: `use ${use}` });
      }
      for (const m of code.matchAll(/\brole=["'{`]+([a-z]+)/g)) {
        if (ROLES[m[1]]) findings.push({ rule: "aria-widget", at, detail: `hand-written role="${m[1]}"`, fix: `use ${ROLES[m[1]]}` });
      }
      const def = code.match(/^\s*(?:export\s+)?(?:default\s+)?(?:function|const|let)\s+([A-Z][A-Za-z0-9]*)\s*[=(<:]/);
      if (def) {
        const hit = LOOKALIKE.find((b) => def[1] === b || def[1].endsWith(b));
        if (hit) findings.push({ rule: "look-alike", at, detail: `local component ${def[1]}`, fix: `use the Agentic DS ${hit} (npx agenticuix@latest list ${hit.toLowerCase()}), or extend it with a variant` });
      }
      // Colours and classes only count inside markup or class strings, not in data or imports.
      if (/className|class=|style=|cx\(|clsx\(|cn\(|tw`/.test(code) || /^\s*["'`][^"'`]*\b(?:bg|text|border)-/.test(code)) {
        const pal = code.match(PALETTE);
        if (pal) findings.push({ rule: "palette-colour", at, detail: `Tailwind palette class ${pal[0]}`, fix: "use a semantic utility: bg-canvas, bg-surface, bg-muted, text-fg, text-fg-secondary, border-line, accent-600…" });
        if (HEX.test(code) || FN_COLOUR.test(code)) findings.push({ rule: "raw-colour", at, detail: "hard-coded colour", fix: "use a semantic colour utility or token; the brand colour goes in <ThemeProvider defaultAccent>" });
        if (/(?:^|[\s"'`])dark:/.test(code)) findings.push({ rule: "dark-variant", at, detail: "dark: class", fix: "themes remap tokens; use semantic utilities that work in both themes" });
        const arb = code.match(ARBITRARY);
        if (arb) findings.push({ rule: "arbitrary-value", at, detail: arb[0], fix: "use the spacing scale, radius roles (rounded-control-md, rounded-surface), text styles and shadow-raised / shadow-overlay" });
      }
      if (/placement=["'{`]+top/.test(code)) findings.push({ rule: "menu-upward", at, detail: "menu or popover forced to open upward", fix: 'menus open below their trigger; at the bottom of a side bar use placement="end bottom" (principle U3)' });
    });
  }
  return { findings, files: files.length, screens, usingDs };
}

export function runLint({ cwd, roots, componentsDir, rules, log, paint }) {
  const { bold, dim, green, red, yellow, cyan } = paint;
  const { findings, files, screens, usingDs } = lint({ cwd, roots, componentsDir, rules });
  log(`\n${bold("Agentic DS reuse check")} ${dim(`(${files} file(s) in ${roots.join(", ")}; skipping ${componentsDir})`)}\n`);
  if (!files && !findings.length) {
    log(`${yellow("!")} No .tsx or .jsx files found. Pass the folder: ${cyan("npx agenticuix@latest lint src")}\n`);
    return 0;
  }
  const byRule = new Map();
  for (const f of findings) byRule.set(f.rule, [...(byRule.get(f.rule) ?? []), f]);
  for (const [rule, list] of byRule) {
    log(`${red("✖")} ${bold(rule)} ${dim(`${list.length}×  → ${list[0].fix}`)}`);
    for (const f of list.slice(0, 15)) log(`    ${f.at}  ${dim(f.detail)}`);
    if (list.length > 15) log(dim(`    …and ${list.length - 15} more`));
  }
  if (screens) log(`\n${usingDs === screens ? green("✓") : yellow("!")} ${usingDs} of ${screens} screen file(s) import Agentic DS components`);
  if (findings.length) {
    log(`\n${red(`✖ ${findings.length} issue(s)`)}. Rebuild those parts with Agentic DS components (${cyan("npx agenticuix@latest list")}, ${cyan("npx agenticuix@latest add <name>")}).`);
    log(dim(`  Don't hide a finding to pass. A reviewed exception gets a "reuse-ok: <reason>" comment on the line, and the person is told about it.\n`));
    return 1;
  }
  log(`\n${green("✓ No hand-made controls")}\n`);
  return 0;
}
