// Height-jump check (rules/motion.md, pattern 24): nothing may change height
// in one frame. For each demo it presses Replay and samples the demo for a few
// seconds, then presses each control in turn, sampling every frame. It flags:
//   CARD     the demo's outer box stepping 3px or more in one frame
//   resized  a row, button, field or image stepping in height
//   moved    one of those jumping 3px or more while its card stands still
// A change that eases moves over many frames and is never flagged.
//
// Run it against the playground (npm run dev -w playground):
//   node tools/height-check/check.mjs                       every Agent UI demo
//   node tools/height-check/check.mjs plan-review composer  some demos
// Options (environment): BASE (default http://127.0.0.1:5400), MS (sampling
// after Replay, default 8000), PRESSES (controls pressed per demo, default 10),
// DEBUG=1 (print the frames around each move).
// It exits with 1 when anything is flagged. A CARD flag right after a press can
// be a frame the screen never shows; confirm it with painted.mjs.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("height-check needs Playwright: npm i -D playwright (and npx playwright install chromium).");
  process.exit(2);
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const BASE = process.env.BASE || "http://127.0.0.1:5400";
const AUTOPLAY = Number(process.env.MS || 8000);
const PRESSES = Number(process.env.PRESSES || 10);

/** Every Agent UI demo listed in the playground, when no slugs are given. */
function agentSlugs() {
  const src = readFileSync(join(ROOT, "apps/playground/src/showcase/agent-entries.tsx"), "utf8");
  return [...src.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
}

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : agentSlugs();

// Agent demos sit on a replay stage; every other demo sits straight in the page's preview frame.
// Runs in the page: samples the demo's card and its visible leaves after every frame.
const SAMPLER = async ({ ms }) => {
  const stage = [...document.querySelectorAll("div.rounded-panel.bg-sunken")].find((d) => d.style.minHeight) ?? document.querySelector(".site-preview > div:last-child");
  if (!stage) return { err: "no stage" };
  const root = [...stage.children].find((c) => !(c.tagName === "BUTTON" && /Replay/.test(c.textContent || "")));
  if (!root) return { err: "no root" };
  const leaves = [...root.querySelectorAll("li, [role=radio], [role=status], [role=progressbar], button, input, textarea, img, p, h3, h4, label, dt, dd, table, tr")]
    .filter((e) => e instanceof HTMLElement && !e.matches("input[type=radio], input[type=checkbox]") && getComputedStyle(e).opacity !== "0")
    .slice(0, 400);
  const tracked = [root, ...leaves];
  const hs = tracked.map(() => []);
  const ts = tracked.map(() => []);
  // Ancestors that clip: a leaf hidden by one, or faded to nothing, isn't seen.
  const clippers = tracked.map((e) => {
    const list = [];
    for (let p = e.parentElement; p && p !== stage; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowY !== "visible" || cs.overflowX !== "visible") list.push(p);
    }
    return list;
  });
  const t0 = performance.now();
  // Count frames, so two samples read after the same painted frame count once.
  let frame = 0;
  let sampling = true;
  const count = () => {
    frame++;
    if (sampling) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  let lastFrame = -1;
  await new Promise((resolve) => {
    const tick = () => {
      if (frame === lastFrame) {
        requestAnimationFrame(() => setTimeout(tick, 0));
        return;
      }
      lastFrame = frame;
      const s = stage.getBoundingClientRect();
      for (let i = 0; i < tracked.length; i++) {
        const e = tracked[i];
        const r = e.isConnected ? e.getBoundingClientRect() : null;
        let visible = r ? r.bottom - r.top : 0;
        if (r && i > 0) {
          let top = r.top;
          let bottom = r.bottom;
          for (const c of clippers[i]) {
            const cr = c.getBoundingClientRect();
            top = Math.max(top, cr.top);
            bottom = Math.min(bottom, cr.bottom);
          }
          visible = bottom - top;
        }
        const seen = !e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        const shown = r && r.height > 2 && r.width > 2 && visible > 2 && seen && getComputedStyle(e).visibility !== "hidden";
        hs[i].push(shown ? Math.round(r.height * 10) / 10 : null);
        ts[i].push(shown ? Math.round((r.top - s.top) * 10) / 10 : null);
      }
      // Sample after the frame has been laid out and observed, not inside it.
      if (performance.now() - t0 < ms) requestAnimationFrame(() => setTimeout(tick, 0));
      else {
        sampling = false;
        resolve();
      }
    };
    requestAnimationFrame(() => setTimeout(tick, 0));
  });
  const label = (e) => {
    const cls = typeof e.className === "string" ? e.className.split(" ").filter((c) => !c.includes(":")).slice(0, 4).join(".") : "";
    const txt = (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 28);
    return `${e.tagName.toLowerCase()}${cls ? "." + cls : ""} "${txt}"`;
  };
  // A step: 3px or more in one frame, with no movement on the frames either side.
  const steps = (s) => {
    const out = [];
    for (let k = 1; k < s.length; k++) {
      if (s[k] == null || s[k - 1] == null) continue;
      const d = s[k] - s[k - 1];
      if (Math.abs(d) < 3) continue;
      const before = k >= 2 && s[k - 2] != null ? s[k - 1] - s[k - 2] : 0;
      const after = k + 1 < s.length && s[k + 1] != null ? s[k + 1] - s[k] : 0;
      if (Math.abs(before) < 0.6 && Math.abs(after) < 0.6) out.push({ k, from: s[k - 1], to: s[k], ctx: s.slice(Math.max(0, k - 4), k + 4).join(",") });
    }
    return out;
  };
  // A leaf carried along while its card eases (the card moves on the frames around the step) moved with it.
  const cardMoving = (k) => {
    const s = hs[0];
    let n = 0;
    for (let q = k; q <= k + 2 && q < s.length; q++) if (s[q] != null && s[q - 1] != null && Math.abs(s[q] - s[q - 1]) > 0.6) n++;
    return n >= 2;
  };
  const jumps = [];
  tracked.forEach((e, i) => {
    // A line of text that changes its words reflows at once; what matters is that its box eases.
    if (i === 0 || !e.matches("p, h3, h4, dt, dd, label")) for (const j of steps(hs[i])) jumps.push({ i, kind: "h", ...j, el: label(e) });
    if (i > 0) for (const j of steps(ts[i])) if (!cardMoving(j.k)) jumps.push({ i, kind: "y", ...j, el: label(e) });
  });
  return { jumps };
};

async function controls(page) {
  return page.evaluate(() => {
    const stage = [...document.querySelectorAll("div.rounded-panel.bg-sunken")].find((d) => d.style.minHeight) ?? document.querySelector(".site-preview > div:last-child");
    if (!stage) return [];
    const els = [...stage.querySelectorAll("button, [role=radio], [role=tab], [role=checkbox], [role=switch], [role=option], label:has(input[type=radio])")]
      .filter((e) => !/Replay/.test(e.textContent || "") && e.getBoundingClientRect().width > 0 && !e.closest("[aria-hidden=true]") && !(e.hasAttribute("disabled") || e.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-disabled")));
    return els.map((e) => (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40)).filter(Boolean);
  });
}

const fmt = (js) => {
  const roots = js.filter((j) => j.i === 0).map((j) => `${j.from}->${j.to}`);
  const hs = js.filter((j) => j.i > 0 && j.kind === "h");
  const ys = js.filter((j) => j.kind === "y");
  const parts = [];
  if (roots.length) parts.push(`CARD ${roots.slice(0, 4).join(" ")}`);
  if (hs.length) parts.push(`${hs.length} resized, e.g. ${hs[0].el.slice(0, 60)} ${hs[0].from}->${hs[0].to}`);
  if (ys.length) parts.push(`${ys.length} moved, e.g. ${ys[0].el.slice(0, 60)} ${ys[0].from}->${ys[0].to}${process.env.DEBUG ? ` [${ys[0].ctx}]` : ""}`);
  return parts.join(" | ");
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 1100 }, reducedMotion: "no-preference" });
let flagged = 0;
for (const slug of slugs) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const out = { auto: [], press: [] };
  try {
    await page.goto(`${BASE}/components/${slug}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const replay = page.locator("div.rounded-panel.bg-sunken > button", { hasText: "Replay" }).first();
    if (await replay.count()) await replay.click();
    const a = await page.evaluate(SAMPLER, { ms: AUTOPLAY });
    if (a.err) out.err = a.err;
    out.auto = a.jumps || [];
    const seen = new Set();
    for (let n = 0; n < PRESSES; n++) {
      const list = (await controls(page)).filter((l) => !seen.has(l));
      if (!list.length) break;
      const name = list[0];
      seen.add(name);
      const replay = page.locator("div.rounded-panel.bg-sunken[style*=min-height]");
      const stage = (await replay.count()) ? replay.first() : page.locator(".site-preview > div:last-child");
      const byText = stage.locator("button, [role=radio], [role=tab], [role=checkbox], [role=switch], [role=option], label:has(input[type=radio])").filter({ hasText: name.length > 1 ? name : undefined }).first();
      const byLabel = stage.locator(`[aria-label="${name.replace(/"/g, '\\"')}"]`).first();
      const target = (await byLabel.count()) ? byLabel : byText;
      const sampling = page.evaluate(SAMPLER, { ms: 1400 });
      await page.waitForTimeout(60);
      try {
        await target.click({ timeout: 1500 });
      } catch {
        // covered or gone
      }
      const r = await sampling;
      await page.keyboard.press("Escape").catch(() => {});
      if (r.jumps?.length) out.press.push({ name, jumps: r.jumps.slice(0, 4) });
    }
  } catch (e) {
    out.err = String(e).slice(0, 160);
  }
  const lines = [`## ${slug}${out.err ? " ERROR " + out.err : ""}${errors.length ? " page error: " + errors.slice(0, 2).join(" / ") : ""}`];
  if (out.auto.length) lines.push(`  playing: ${fmt(out.auto)}`);
  for (const p of out.press) lines.push(`  press "${p.name}": ${fmt(p.jumps)}`);
  if (!out.auto.length && !out.press.length && !out.err) lines.push("  ok");
  else flagged++;
  console.log(lines.join("\n"));
  await page.close();
}
await browser.close();
console.log(flagged ? `\n${flagged} of ${slugs.length} demos flagged.` : `\nAll ${slugs.length} demos clean.`);
process.exit(flagged ? 1 : 0);
