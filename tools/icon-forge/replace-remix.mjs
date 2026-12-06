// node replace-remix.mjs [--check]
// Moves every file that imports @remixicon/react onto the Windesign icons in
// packages/react/src/icons. Safe to run again: files already moved are left alone.
// --check lists what would change and fails if a Remix icon has no mapping.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const iconsDir = join(root, "packages", "react", "src", "icons");
const catalogue = JSON.parse(readFileSync(join(iconsDir, "names.json"), "utf8"));
const known = new Set(catalogue.map((i) => i.name));
/** Component name to the file that holds it, for all four tones. */
const fileOf = new Map(catalogue.flatMap((i) => ["", "Duotone", "Twotone", "Solid"].map((t) => [i.component.replace(/Icon$/, `${t}Icon`), i.name])));
const pascal = (name) => name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

/** Remix base name (no Ri, no Line/Fill, no trailing number) to ours, where the names differ. */
const RENAME = {
  add: "plus", subtract: "minus", advertisement: "megaphone", apps: "grid", attachment: "paperclip",
  "align-left": "text-align-left", "align-center": "text-align-center", "align-right": "text-align-right",
  "arrow-down-s": "chevron-down", "arrow-up-s": "chevron-up", "arrow-left-s": "chevron-left", "arrow-right-s": "chevron-right",
  "arrow-go-back": "undo", "arrow-go-forward": "redo", "arrow-left-right": "swap-horizontal", "arrow-up-down": "swap-vertical",
  "arrow-right-down": "arrow-down-right", "arrow-right-up": "arrow-up-right", "expand-up-down": "chevrons-up-down", "contract-up-down": "chevrons-down-up",
  alert: "alert-triangle", "error-warning": "alert-circle", information: "info-circle", question: "question-circle",
  "checkbox-circle": "check-circle", "indeterminate-circle": "minus-circle",
  "bank-card": "credit-card", "bar-chart-box": "bar-chart", "money-dollar-circle": "dollar-circle", refund: "receipt",
  "camera-switch": "camera-refresh", "chat-ai": "message-sparkle", "chat-new": "message-plus", "chat-smile": "message-smile", "video-chat": "message-video",
  "code-block": "file-code", "code-sslash": "code", "terminal-box": "terminal",
  "customer-service": "headphones", "delete-bin": "trash", "download-cloud": "cloud-arrow-down", "upload-cloud": "cloud-arrow-up",
  draggable: "grip", drop: "droplet", equalizer: "sliders", flashlight: "bolt", "flight-takeoff": "airplane-takeoff", plane: "airplane",
  "file-copy": "copy", "file-excel": "spreadsheet", "file-image": "image", "file-list": "file-text",
  global: "globe", group: "users", team: "users", "image-add": "image-plus", "image-ai": "image-sparkle",
  "kanban-view": "kanban", "layout-column": "columns", "layout-row": "rows", "link-m": "link",
  "logout-box-r": "log-out", "logout-circle": "log-out", "moon-clear": "moon", more: "more-horizontal",
  notification: "bell", "notification-off": "bell-off", "organization-chart": "org-chart", pencil: "edit", pushpin: "pin",
  restart: "refresh", robot: "bot", school: "graduation-hat", "send-plane": "send", "share-forward": "share",
  "shield-user": "user-shield", "shopping-bag": "bag", "side-bar": "sidebar", "sidebar-fold": "sidebar-left-close", "sidebar-unfold": "sidebar-left-open",
  slideshow: "presentation", sparkling: "sparkles", stack: "layers", "temp-hot": "thermometer", time: "clock",
  "user-add": "user-plus", "user-follow": "user-check", "user-unfollow": "user-minus", "user-smile": "user-heart",
  "volume-down": "volume-low", "volume-up": "volume", windy: "wind",
  // Brand and trademark logos are never drawn. These get a neutral icon with the same job.
  github: "git-branch", npmjs: "package", reactjs: "atom", "tailwind-css": "wind", "bit-coin": "coins",
};
/** Whole Remix names that need their own answer. */
const EXACT = { RiMore2Fill: ["more-vertical", "stroke"], RiMoreFill: ["more-horizontal", "stroke"], RiSparklingLine: ["sparkle", "stroke"], RiSparklingFill: ["sparkle", "solid"], RiLoader4Line: ["loader", "stroke"], RiDraggable: ["grip", "stroke"], RiMore2Line: ["more-vertical", "stroke"],
  RiArtboardLine: ["frame", "stroke"], RiCalendarScheduleLine: ["calendar-clock", "stroke"], RiComputerLine: ["monitor", "stroke"],
  RiContractLeftRightLine: ["collapse", "stroke"], RiCrosshair2Line: ["target", "stroke"], RiDoubleQuotesL: ["quote-open", "stroke"],
  RiDraftLine: ["note", "stroke"], RiFullscreenLine: ["maximize", "stroke"], RiLayoutGridLine: ["grid", "stroke"], RiLightbulbLine: ["bulb", "stroke"],
  RiListUnordered: ["list", "stroke"], RiLoopRightLine: ["rotate-right", "stroke"], RiQuestionAnswerLine: ["chat", "stroke"], RiReplyLine: ["corner-up-left", "stroke"],
  RiSearchEyeLine: ["eye-scan", "stroke"], RiShapeLine: ["shapes", "stroke"], RiShieldKeyholeLine: ["shield-lock", "stroke"], RiStickyNoteLine: ["note", "stroke"],
  RiVideoOnLine: ["video", "stroke"] };

export function target(ri) {
  if (EXACT[ri]) return EXACT[ri];
  const tone = /Fill$/.test(ri) ? "solid" : "stroke";
  const kebab = ri.replace(/^Ri/, "").replace(/(Line|Fill)$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-zA-Z])(\d)/g, "$1-$2").toLowerCase();
  const base = kebab.replace(/-\d+$/, "");
  const name = RENAME[kebab] || RENAME[base] || (known.has(kebab) ? kebab : base);
  return known.has(name) ? [name, tone] : null;
}
const component = ([name, tone]) => `${pascal(name)}${tone === "solid" ? "Solid" : ""}Icon`;

/** Inside the package each icon is imported from its own file, so copying one component never drags in the whole set. */
function direct(icons, from) {
  const byFile = new Map();
  for (const c of icons) { const f = fileOf.get(c); if (!f) throw new Error(`No icon file for ${c}`); byFile.set(f, [...(byFile.get(f) || []), c]); }
  return [...byFile].sort().map(([f, cs]) => `import { ${cs.sort().join(", ")} } from "${from}/generated/${f}";`).join("\n");
}
function* walk(dir) {
  for (const f of readdirSync(dir)) {
    if (f === "node_modules" || f === "dist" || f === "generated" || f.startsWith(".")) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx?|mts)$/.test(f)) yield p;
  }
}
const check = process.argv.includes("--check");
const missing = new Set();
const used = new Map();
let changed = 0;
for (const file of [...walk(join(root, "packages")), ...walk(join(root, "apps"))]) {
  let src = readFileSync(file, "utf8");
  if (!src.includes("@remixicon/react")) continue;
  const names = [...new Set(src.match(/\bRi[A-Z][A-Za-z0-9]+\b/g) || [])];
  const map = {};
  for (const ri of names) { const t = target(ri); if (t) { map[ri] = component(t); used.set(ri, map[ri]); } else missing.add(ri); }
  if (names.some((n) => !map[n])) continue;
  // Inside the React package the icons are a relative import; everywhere else they come from the package.
  const inReact = file.startsWith(join(root, "packages", "react", "src") + sep);
  const from = inReact ? relative(dirname(file), iconsDir).split(sep).join("/").replace(/^(?!\.)/, "./") : "@windesign-ds/react";
  src = src.replace(/import\s*(type\s*)?\{([^}]*)\}\s*from\s*["']@remixicon\/react["'];?/g, (_, type, list) => {
    const parts = list.split(",").map((s) => s.trim()).filter(Boolean);
    const icons = [...new Set(parts.filter((p) => /^Ri[A-Z]/.test(p)).map((p) => map[p]))].sort();
    return inReact ? direct(icons, from) : `import { ${icons.join(", ")} } from "${from}";`;
  });
  for (const ri of names) src = src.replace(new RegExp(`\\b${ri}\\b`, "g"), map[ri]);
  changed++;
  if (!check) writeFileSync(file, src);
}
// Second pass: an import from the icons index inside the package becomes per-file imports.
const reactSrc = join(root, "packages", "react", "src");
for (const file of walk(reactSrc)) {
  if (file.startsWith(iconsDir + sep) || file === join(reactSrc, "index.ts")) continue;
  const src = readFileSync(file, "utf8");
  const next = src.replace(/import\s*\{([^}]*)\}\s*from\s*["']((?:\.\.?\/)+(?:\.\.\/)*icons)["'];?/g, (all, list, from) => {
    const parts = list.split(",").map((s) => s.trim()).filter(Boolean);
    return parts.every((p) => fileOf.has(p)) ? direct(parts, from) : all;
  });
  if (next !== src) { changed++; if (!check) writeFileSync(file, next); }
}
if (missing.size) { console.error(`No Windesign icon is mapped for: ${[...missing].sort().join(", ")}`); process.exit(1); }
console.log(`${changed} files ${check ? "would move" : "moved"} off Remix Icon, ${used.size} Remix icons mapped.`);
if (process.argv.includes("--list")) for (const [a, b] of [...used].sort()) console.log(`${a} -> ${b}`);
