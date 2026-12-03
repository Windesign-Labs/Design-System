// windesign-ds check <url>: the visual QA run after every deploy
// (rules/visual-qa.md). Opens each page in light and dark, at desktop and
// phone width, and fails on what a design lead would send back: sideways
// scroll, clipped text, text touching edges, invisible, loud or instant
// hovers, corners that aren't concentric, unbalanced card rows, light-only
// fills in dark, empty pickers and console errors.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const HOVER_LIMIT = 40;
const LOUD = 0.12;
const INVISIBLE = 0.004;

function loadPlaywright(cwd) {
  for (const base of [join(cwd, "package.json"), import.meta.url]) {
    try {
      return createRequire(base)("playwright");
    } catch {}
  }
  return undefined;
}

/** Runs inside the page: every check that needs only the DOM. */
function domChecks() {
  const out = [];
  const vw = window.innerWidth;
  const sel = (el) => {
    if (el.id) return `#${el.id}`;
    const cls = [...el.classList].filter((c) => !c.includes(":") && !c.includes("[")).slice(0, 3).join(".");
    const text = (el.textContent || "").trim().slice(0, 30);
    return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}${text ? ` "${text}"` : ""}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05;
  };
  const parseColor = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parseColor(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const hasBox = (el) => {
    const s = getComputedStyle(el);
    const bg = parseColor(s.backgroundColor);
    return (bg && bg.a > 0.1) || parseFloat(s.borderLeftWidth) > 0 || s.boxShadow.includes("inset");
  };
  const intentionallyClipped = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none" && s.webkitLineClamp) return true;
      if (["auto", "scroll"].includes(s.overflowX) && e.scrollWidth > e.clientWidth) return true;
    }
    return false;
  };

  // 1. Sideways scroll.
  const sw = document.documentElement.scrollWidth;
  if (sw > vw + 1) out.push({ check: "overflow", selector: "html", detail: `page is ${sw}px wide in a ${vw}px window` });

  const leaves = [...document.querySelectorAll("body *")].filter(
    (el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()),
  );

  for (const el of leaves.slice(0, 1500)) {
    // 2. Clipped text.
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && !intentionallyClipped(el) && getComputedStyle(el).overflowX !== "visible")
      out.push({ check: "clipped-text", selector: sel(el), detail: `${el.scrollWidth}px of text in ${el.clientWidth}px` });

    // 3. Text touching the edge of its own box.
    if (hasBox(el) && !el.matches("input,textarea,select")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const t = range.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const gap = Math.min(t.left - b.left, b.right - t.right);
      if (t.width > 0 && gap < 3 && b.width < vw * 0.9) out.push({ check: "touching-edge", selector: sel(el), detail: `${Math.round(gap)}px between text and edge` });
    }

    // 4. Contrast.
    const s = getComputedStyle(el);
    const fg = parseColor(s.color);
    if (fg && fg.a > 0.5 && !el.closest("[aria-disabled=true],:disabled,[data-disabled]")) {
      const L1 = lum(fg);
      const L2 = lum(bgOf(el));
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      if (ratio < 3) out.push({ check: "contrast", selector: sel(el), detail: `contrast ${ratio.toFixed(2)}:1` });
    }
  }

  // 5. Light-only fills in the dark theme.
  const theme = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  if (theme === "dark") {
    for (const el of document.querySelectorAll("body *")) {
      if (!visible(el) || el.closest('[data-theme="light"]') || el.matches("img,video,canvas,svg *")) continue;
      const c = parseColor(getComputedStyle(el).backgroundColor);
      const r = el.getBoundingClientRect();
      if (c && c.a > 0.8 && lum(c) > 0.8 && r.width * r.height > vw * 40)
        out.push({ check: "theme", selector: sel(el), detail: "bright fill in the dark theme" });
    }
  }

  // 6. Concentric corners inside framed cards.
  for (const card of document.querySelectorAll(".bui-card-framed")) {
    const panel = card.querySelector(".bui-card-panel");
    if (!panel || !visible(panel)) continue;
    const R = parseFloat(getComputedStyle(panel).borderTopLeftRadius);
    const c = card.getBoundingClientRect();
    for (const el of card.querySelectorAll("*")) {
      if (panel.contains(el) || el === panel || !visible(el) || !hasBox(el)) continue;
      const r = el.getBoundingClientRect();
      const nearCorner = r.left - c.left < 8 && (r.top - c.top < 8 || c.bottom - r.bottom < 8);
      const big = r.height > 40;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius);
      if (nearCorner && big && Math.abs(radius - R) > 1.5)
        out.push({ check: "concentric", selector: sel(el), detail: `radius ${radius}px next to a ${R}px panel` });
    }
  }

  // 7. Balance: cards side by side should end together.
  const cards = [...document.querySelectorAll(".bui-card-framed, [class*='rounded-surface']")].filter(visible);
  const byParent = new Map();
  for (const el of cards) byParent.set(el.parentElement, [...(byParent.get(el.parentElement) ?? []), el]);
  for (const group of byParent.values()) {
    const rows = new Map();
    for (const el of group) {
      const top = Math.round(el.getBoundingClientRect().top / 4);
      rows.set(top, [...(rows.get(top) ?? []), el]);
    }
    for (const row of rows.values()) {
      if (row.length < 2) continue;
      const bottoms = row.map((e) => e.getBoundingClientRect().bottom);
      const spread = Math.max(...bottoms) - Math.min(...bottoms);
      if (spread > 48) out.push({ check: "balance", selector: sel(row[0].parentElement), detail: `cards in one row end ${Math.round(spread)}px apart` });
    }
  }

  // 8. Pickers that show nothing.
  for (const el of document.querySelectorAll('[aria-haspopup="listbox"], select')) {
    if (visible(el) && !(el.textContent || "").trim() && !el.getAttribute("aria-label"))
      out.push({ check: "empty-control", selector: sel(el), detail: "picker shows no value" });
  }

  return out;
}

/** In the page: compares two PNGs (data URLs) and returns the share of changed pixels and mean change. */
async function diffImages([a, b]) {
  const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  const w = Math.min(ia.width, ib.width);
  const h = Math.min(ia.height, ib.height);
  const px = (img) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = px(ia);
  const db = px(ib);
  let changed = 0;
  let total = 0;
  for (let i = 0; i < da.length; i += 4) {
    const d = (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 765;
    total += d;
    if (d > 0.02) changed++;
  }
  const n = da.length / 4 || 1;
  return { changed: changed / n, mean: total / n };
}

async function hoverChecks(page) {
  const out = [];
  const handles = await page.$$('button:not([disabled]), a[href], [role="tab"], [role="menuitem"], [role="row"][data-href], [role="option"]');
  let tried = 0;
  for (const h of handles) {
    if (tried >= HOVER_LIMIT) break;
    const info = await h.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      const inView = r.width > 4 && r.height > 4 && r.top >= 0 && r.bottom <= innerHeight && s.visibility !== "hidden";
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30);
      const dur = s.transitionDuration.split(",").some((d) => parseFloat(d) > 0);
      return { inView, label: `${el.tagName.toLowerCase()} "${label}"`, dur, selected: el.matches('[aria-selected="true"],[aria-current],[data-selected]') };
    });
    if (!info.inView || info.selected) continue;
    tried++;
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    const box = await h.boundingBox();
    if (!box) continue;
    const clip = { x: Math.max(0, box.x - 2), y: Math.max(0, box.y - 2), width: box.width + 4, height: box.height + 4 };
    const before = (await page.screenshot({ clip })).toString("base64");
    await h.hover({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(350);
    const after = (await page.screenshot({ clip })).toString("base64");
    const d = await page.evaluate(diffImages, [`data:image/png;base64,${before}`, `data:image/png;base64,${after}`]);
    if (d.changed < INVISIBLE) out.push({ check: "hover-invisible", selector: info.label, detail: "hover changes almost nothing" });
    else if (d.mean > LOUD) out.push({ check: "hover-loud", selector: info.label, detail: `hover changes ${(d.mean * 100).toFixed(1)}% on average` });
    else if (!info.dur) out.push({ check: "hover-instant", selector: info.label, detail: "hover has no transition" });
  }
  await page.mouse.move(0, 0);
  return out;
}

export async function check({ url, cwd, pages, themes, widths, out, ignore, log, paint }) {
  const { bold, dim, green, red, yellow, cyan } = paint;
  const pw = loadPlaywright(cwd);
  if (!pw) {
    log(`${red("✖")} The check needs Playwright. Install it in this project:\n\n  npm i -D playwright\n  npx playwright install chromium\n`);
    return 2;
  }
  mkdirSync(out, { recursive: true });
  const browser = await pw.chromium.launch();
  const report = [];
  const skip = (f) => ignore.some((i) => i.check === f.check && (!i.selector || f.selector.includes(i.selector)));

  log(`\n${bold("Checking")} ${url} ${dim(`(${pages.join(", ")} · ${themes.join(", ")} · ${widths.join(", ")}px)`)}\n`);
  for (const path of pages) {
    for (const theme of themes) {
      for (const width of widths) {
        const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: theme });
        await ctx.addInitScript((t) => {
          try { for (const k of ["ds-theme", "wd-theme", "theme"]) localStorage.setItem(k, t); } catch {}
        }, theme);
        const page = await ctx.newPage();
        const errors = [];
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        page.on("pageerror", (e) => errors.push(String(e)));
        const target = new URL(path, url).toString();
        try {
          await page.goto(target, { waitUntil: "networkidle", timeout: 30000 });
        } catch {
          await page.goto(target, { waitUntil: "load", timeout: 30000 }).catch(() => {});
        }
        await page.evaluate((t) => { if (document.documentElement.dataset.theme) document.documentElement.dataset.theme = t; }, theme);
        await page.waitForTimeout(800);
        const name = `${path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}-${theme}-${width}`;
        await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
        const found = [...(await page.evaluate(domChecks)), ...(width >= 600 ? await hoverChecks(page) : [])];
        for (const e of errors.slice(0, 5)) found.push({ check: "console", selector: "console", detail: e.slice(0, 200) });
        const kept = found.filter((f) => !skip(f));
        report.push({ page: path, theme, width, screenshot: `${name}.png`, findings: kept });
        log(`${kept.length ? red("✖") : green("✓")} ${path} ${dim(`${theme} ${width}px`)}${kept.length ? `  ${kept.length} issue(s)` : ""}`);
        for (const f of kept.slice(0, 12)) log(`    ${yellow(f.check.padEnd(16))} ${f.selector}  ${dim(f.detail)}`);
        if (kept.length > 12) log(dim(`    …and ${kept.length - 12} more in report.json`));
        await ctx.close();
      }
    }
  }
  await browser.close();
  writeFileSync(join(out, "report.json"), `${JSON.stringify({ url, at: new Date().toISOString(), runs: report }, null, 2)}\n`);
  const total = report.reduce((n, r) => n + r.findings.length, 0);
  log(`\n${total ? red(`✖ ${total} issue(s)`) : green("✓ No issues")}  ${dim(`screenshots and report.json in ${out}`)}`);
  if (total) log(`Fix them, deploy, and run ${cyan("npx windesign-ds check")} again. Reviewed exceptions go in windesign.json → check.ignore.\n`);
  return total ? 1 : 0;
}
