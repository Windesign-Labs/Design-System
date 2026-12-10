// Hover check: sweeps a real pointer across each chart, frame by frame, and
// flags the hover faults Jitu called out (Dec 2026):
//   BLINK    the other marks light up and dim again while the pointer moves
//            inside the plot (a leave fired in a gap between bars),
//   TOOLTIP  the tooltip hides and shows again mid-sweep,
//   SNAP     a mark's opacity jumps in one frame instead of easing,
//   CURSOR   the hover band behind a group fades out and in again.
// Usage: node tools/hover-check/check.mjs [slug…]   (default: every chart)
// Env: BASE (default http://127.0.0.1:5400), STEP (px per frame, default 6),
// WORKERS (pages in parallel, default 3), DEBUG, PROGRESS.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const BASE = process.env.BASE || "http://127.0.0.1:5400";
const STEP = Number(process.env.STEP || 6);
const DEBUG = !!process.env.DEBUG;

function chartSlugs() {
  const dir = join(ROOT, "apps/playground/src/showcase");
  const out = new Set();
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".tsx"))) {
    for (const block of readFileSync(join(dir, f), "utf8").split(/\n\s*\{\n/)) {
      const m = block.match(/slug: "([^"]+)"/);
      if (m && block.includes('group: "Charts"')) out.add(m[1]);
    }
  }
  return [...out].sort();
}

// Runs in the page: effective opacity of every mark in the first chart card's
// plot, keyed by where the mark sits (charts often re-create their nodes on
// hover, so a node is not a stable identity; its place is).
const SAMPLE = (index = null) => {
  const card = index === null ? document.querySelector("main .bui-chart-card") || document.querySelector(".bui-chart-card") : document.querySelectorAll(".bui-chart-card")[index];
  if (!card) return null;
  const plot = card.children[1] || card;
  const pr = plot.getBoundingClientRect();
  const shapes = [...plot.querySelectorAll("rect, path, circle, ellipse, polygon")].filter((el) => {
    if (el.closest(".recharts-cartesian-axis, .recharts-cartesian-grid, .recharts-tooltip-cursor, .recharts-reference-line, .recharts-tooltip-wrapper, defs, clipPath, mask")) return false;
    const r = el.getBoundingClientRect();
    if (r.width * r.height < 6) return false;
    const cs = getComputedStyle(el);
    return !(cs.fill === "none" && (cs.stroke === "none" || cs.strokeWidth === "0px"));
  });
  const boxes = [...plot.querySelectorAll("div, span, button")].filter((el) => {
    if (el.closest(".recharts-tooltip-wrapper")) return false;
    if (el.children.length > 0 && !el.matches("button")) return false;
    const r = el.getBoundingClientRect();
    if (r.width * r.height < 6 || r.width * r.height > (pr.width * pr.height) / 4) return false;
    const bg = getComputedStyle(el).backgroundColor;
    return bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";
  });
  const eff = (el) => {
    let o = 1;
    for (let n = el; n && n !== plot.parentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      o *= Number(cs.opacity);
      if (n === el && n instanceof SVGElement && cs.fill !== "none") o *= Number(cs.fillOpacity);
      if (n === el && n instanceof SVGElement && cs.fill === "none") o *= Number(cs.strokeOpacity);
    }
    return Math.round(o * 100) / 100;
  };
  const ops = {};
  for (const el of [...shapes, ...boxes].slice(0, 800)) {
    const r = el.getBoundingClientRect();
    const key = `${el.tagName[0]}${Math.round(r.x + r.width / 2)}:${Math.round(r.y + r.height / 2)}:${Math.round(r.width)}`;
    ops[key] = Math.min(ops[key] ?? 1, eff(el));
  }
  const tip = card.querySelector(".recharts-tooltip-wrapper");
  const cur = card.querySelector(".recharts-tooltip-cursor");
  const head = card.querySelector(".animate-number-fade");
  return {
    ops,
    tip: tip ? getComputedStyle(tip).visibility !== "hidden" && Number(getComputedStyle(tip).opacity) > 0.5 : null,
    cur: cur ? Number(getComputedStyle(cur).opacity) : null,
    head: head ? head.textContent : null,
    plot: { x: pr.x, y: pr.y, w: pr.width, h: pr.height },
    t: performance.now(),
  };
};

const frame = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

async function sweep(page, plot, yFrac, index) {
  const y = plot.y + plot.h * yFrac;
  const xs = [];
  for (let x = plot.x + 4; x <= plot.x + plot.w - 4; x += STEP) xs.push(x);
  const samples = [];
  for (const x of xs) {
    await page.mouse.move(x, y);
    await frame(page);
    samples.push(await page.evaluate(SAMPLE, index));
  }
  return samples;
}

function analyse(samples) {
  const faults = { blink: 0, snap: 0, tooltip: 0, cursor: 0, headChanges: 0, examples: [] };
  const n = samples.length;
  // BLINK: most of the dimmed marks rise together, then fall again, inside the plot.
  // SNAP: a mark's opacity jumps by half or more between two samples and is
  // already settled at the next one: it changed in a frame instead of easing.
  // Only samples under 60ms apart count; on a busy machine frames spread out
  // and a 200ms ease can finish between two of them.
  const keysOf = (o) => Object.keys(o);
  for (let t = 1; t < n - 2; t++) {
    if (samples[t].t - samples[t - 1].t > 60) continue;
    const a = samples[t - 1].ops, b = samples[t].ops, c = samples[t + 1].ops;
    for (const k of keysOf(b)) {
      if (!(k in a) || !(k in c)) continue;
      if (Math.abs(b[k] - a[k]) >= 0.5 && Math.abs(c[k] - b[k]) < 0.02) {
        faults.snap++;
        if (faults.examples.length < 3) faults.examples.push(`snap at step ${t}: ${k} ${a[k]}->${b[k]}`);
      }
    }
  }
  for (let t = 2; t < n - 3; t++) {
    const a = samples[t - 1].ops, b = samples[t].ops;
    const dimmed = keysOf(a).filter((k) => a[k] < 0.7 && k in b);
    if (dimmed.length < 3) continue;
    const rising = dimmed.filter((k) => b[k] - a[k] > 0.015);
    if (rising.length < 3 || rising.length < dimmed.length * 0.6) continue;
    for (let u = t; u < Math.min(n - 2, t + 25); u++) {
      const c = samples[u].ops, d = samples[u + 1].ops;
      const falling = rising.filter((k) => k in c && k in d && c[k] - d[k] > 0.015);
      if (falling.length >= rising.length * 0.6) {
        faults.blink++;
        if (faults.examples.length < 4) faults.examples.push(`blink at step ${t}: ${rising.length}/${dimmed.length} dimmed marks rose, fell from step ${u}`);
        t = u;
        break;
      }
    }
  }
  // TOOLTIP: visible → hidden → visible while sweeping.
  let seen = false, hiddenAfter = false;
  for (const s of samples.slice(0, -2)) {
    if (s.tip === null) continue;
    if (s.tip) { if (hiddenAfter) { faults.tooltip++; hiddenAfter = false; } seen = true; }
    else if (seen) hiddenAfter = true;
  }
  // CURSOR: the band's opacity drops by half and recovers.
  for (let t = 1; t < n - 2; t++) {
    const p = samples[t - 1].cur, c = samples[t].cur;
    if (p !== null && c !== null && p > 0.8 && c < 0.5) faults.cursor++;
  }
  for (let t = 1; t < n; t++) if (samples[t].head !== samples[t - 1].head) faults.headChanges++;
  return faults;
}

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : chartSlugs();
const WORKERS = Math.max(1, Number(process.env.WORKERS || 3));
const browser = await chromium.launch();
const results = new Map();

// A slug is a chart's showcase page; a path such as "/dashboards/admin.html@2"
// is any page, sweeping its third `.bui-chart-card` (dashboards, templates).
function target(slug) {
  if (!slug.startsWith("/")) return { url: `${BASE}/components/${slug}`, index: null };
  const [path, at] = slug.split("@");
  return { url: `${BASE}${path}`, index: at === undefined ? 0 : Number(at) };
}

async function check(page, slug) {
  const lines = [];
  const { url, index } = target(slug);
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate((i) => { (i === null ? document.querySelector("main .bui-chart-card, .bui-chart-card") : document.querySelectorAll(".bui-chart-card")[i])?.scrollIntoView({ block: "center" }); }, index);
    await page.waitForTimeout(2200);
    const first = await page.evaluate(SAMPLE, index);
    if (!first) return { bad: false, lines: [`## ${slug}`, "  no chart card"] };
    const total = { blink: 0, snap: 0, tooltip: 0, cursor: 0, headChanges: 0, examples: [] };
    for (const yf of [0.45, 0.8]) {
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400);
      const plot = (await page.evaluate(SAMPLE, index)).plot;
      const r = analyse(await sweep(page, plot, yf, index));
      for (const k of ["blink", "snap", "tooltip", "cursor", "headChanges"]) total[k] += r[k];
      total.examples.push(...r.examples.map((e) => `y${yf}: ${e}`));
    }
    const bad = total.blink + total.snap + total.tooltip + total.cursor > 0;
    lines.push(`## ${slug}`, `  ${bad ? `BLINK ${total.blink}, SNAP ${total.snap}, TOOLTIP ${total.tooltip}, CURSOR ${total.cursor}` : "ok"} (header changed ${total.headChanges}x)`);
    if (DEBUG || bad) for (const e of total.examples.slice(0, 3)) lines.push(`    ${e}`);
    return { bad, lines };
  } catch (e) {
    return { bad: true, lines: [`## ${slug}`, `  error: ${String(e.message).slice(0, 160)}`] };
  }
}

// A few pages side by side; each samples on its own animation frames.
const queue = [...slugs];
await Promise.all(
  Array.from({ length: Math.min(WORKERS, slugs.length) }, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    for (let slug = queue.shift(); slug; slug = queue.shift()) {
      const r = await check(page, slug);
      results.set(slug, r);
      if (process.env.PROGRESS) console.error(`${results.size}/${slugs.length} ${slug}`);
    }
    await page.close();
  }),
);
await browser.close();
let flagged = 0;
for (const slug of slugs) {
  const r = results.get(slug);
  if (r.bad) flagged++;
  console.log(r.lines.join("\n"));
}
console.log(`\n${flagged} of ${slugs.length} charts flagged.`);
process.exit(flagged ? 1 : 0);
