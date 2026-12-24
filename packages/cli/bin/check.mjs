// agenticuix check <url>: the visual QA run after every deploy
// (rules/visual-qa.md). Opens each page in light and dark, at desktop and
// phone width, and fails on what a design lead would send back: sideways
// scroll, clipped text, text touching edges, invisible, loud or instant
// hovers, corners that aren't concentric, round or doubled seams where two
// cards join, unbalanced card rows, light-only
// fills in dark, empty pickers and console errors. And the UX mistakes of
// principles U2 to U6: menus that open upward, selected ticks before the
// label, surfaces that vanish into the canvas, fields inside fields and
// square hover fills. And principle U9: thick sliders in tight places.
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
export function domChecks() {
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
      const raw = getComputedStyle(e).backgroundColor;
      const c = parseColor(raw);
      if (c && c.a > 0.5) return c;
      // A fill this check can't read (oklch, color-mix) is unknown, not white:
      // guessing white fails white labels on solid chart fills.
      if (!c && raw && raw !== "transparent") return null;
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
    // Inert content (a decorative wall of components, a closed group) can't be read or used.
    (el) => visible(el) && !el.closest("[inert]") && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()),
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
      const bg = bgOf(el);
      const L2 = bg ? lum(bg) : 0;
      const ratio = bg ? (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) : Infinity;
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

  // 9. Joined surfaces: two bordered boxes that meet edge to edge are one shape.
  // The corners where they meet must both be square, and the shared edge must be
  // one 1px line (one box overlaps the other by its border), not two.
  // Rotated, skewed or 3D boxes (marquees, tilted walls) have bounding boxes that
  // touch without the shapes meeting, so they are left out.
  const tilted = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const t = getComputedStyle(e).transform;
      if (t.startsWith("matrix3d")) return true;
      const m = t.match(/^matrix\(([^)]+)\)/);
      if (m) {
        const [, b, c] = m[1].split(",").map(Number);
        if (Math.abs(b) > 0.001 || Math.abs(c) > 0.001) return true;
      }
    }
    return false;
  };
  const boxes = [...document.querySelectorAll("body *")]
    .filter((el) => {
      if (!visible(el) || el.matches("svg *, img, video, canvas, input, textarea, button, a, [role=separator]")) return false;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const bordered = ["Top", "Bottom", "Left", "Right"].filter((k) => parseFloat(s[`border${k}Width`]) > 0).length >= 3;
      return bordered && r.width >= 120 && r.height >= 32 && !tilted(el);
    })
    .slice(0, 800);
  const radii = (el) => {
    const s = getComputedStyle(el);
    return { tl: parseFloat(s.borderTopLeftRadius), tr: parseFloat(s.borderTopRightRadius), bl: parseFloat(s.borderBottomLeftRadius), br: parseFloat(s.borderBottomRightRadius) };
  };
  const bw = (el, k) => parseFloat(getComputedStyle(el)[`border${k}Width`]);
  for (const a of boxes) {
    const A = a.getBoundingClientRect();
    for (const b of boxes) {
      if (a === b || a.contains(b) || b.contains(a)) continue;
      const B = b.getBoundingClientRect();
      // Stacked: b sits right under a, the same width.
      const stacked = Math.abs(B.top - A.bottom) <= 1.5 && Math.abs(A.left - B.left) <= 2 && Math.abs(A.right - B.right) <= 2;
      // Side by side: b sits right of a, the same height.
      const beside = Math.abs(B.left - A.right) <= 1.5 && Math.abs(A.top - B.top) <= 2 && Math.abs(A.bottom - B.bottom) <= 2;
      if (!stacked && !beside) continue;
      const ra = radii(a);
      const rb = radii(b);
      const [aCorners, bCorners] = stacked ? [[ra.bl, ra.br], [rb.tl, rb.tr]] : [[ra.tr, ra.br], [rb.tl, rb.bl]];
      const pair = `${sel(a)} + ${sel(b)}`;
      if (Math.max(...aCorners, ...bCorners) > 1)
        out.push({ check: "joined-seam", selector: pair, detail: `the corners where they join are ${aCorners.concat(bCorners).map(Math.round).join("/")}px; square them all so the two read as one shape` });
      const [ea, eb] = stacked ? [bw(a, "Bottom"), bw(b, "Top")] : [bw(a, "Right"), bw(b, "Left")];
      const overlap = stacked ? A.bottom - B.top : A.right - B.left;
      if (ea > 0 && eb > 0 && overlap < ea - 0.5)
        out.push({ check: "joined-seam", selector: pair, detail: "both boxes draw the shared edge, so it shows as a double line; overlap them by the border (-mb-px) or drop one edge" });
    }
  }

  // 10. Surfaces that vanish (principle U4): a rounded box with its own fill
  // (a board column, a stage, a panel) that is the same tone as what it sits
  // on, with no edge and no shadow, reads as nothing. In light, bg-sunken on
  // bg-canvas is exactly this. Use a framed shell (Card variant="framed").
  // The system's colours compute to oklch() and color-mix(), which parseColor
  // can't read: these checks paint the colour on one pixel and read it back.
  const pixel = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const painted = new Map();
  const readColor = (c) => {
    if (!painted.has(c)) {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = "transparent";
      pixel.fillStyle = c;
      pixel.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
      painted.set(c, { r, g, b, a: a / 255 });
    }
    return painted.get(c);
  };
  const fillOf = (el) => {
    const c = readColor(getComputedStyle(el).backgroundColor);
    return c.a > 0.5 ? c : null;
  };
  const underOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = fillOf(e);
      if (c) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const ratioOf = (a, b) => {
    const [x, y] = [lum(a), lum(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  for (const el of [...document.querySelectorAll("body *")].slice(0, 4000)) {
    if (!visible(el) || el.matches("svg, svg *, img, video, canvas, input, textarea, button, a") || el.closest("[inert]")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 160 || r.height < 120 || r.width > vw * 0.9 || el.children.length < 2) continue;
    const s = getComputedStyle(el);
    if (parseFloat(s.borderTopLeftRadius) < 8) continue;
    const own = fillOf(el);
    if (!own) continue;
    const under = el.parentElement ? underOf(el.parentElement) : null;
    // A sunken well on a white panel is 1.05:1 and is meant to be there; the
    // same tone on the same tone is 1.00.
    if (!under || ratioOf(own, under) >= 1.03) continue;
    const edge = readColor(s.borderTopColor);
    const edged = parseFloat(s.borderTopWidth) > 0 && edge && edge.a > 0.1 && ratioOf(edge, own) >= 1.1;
    if (edged || (s.boxShadow && s.boxShadow !== "none")) continue;
    out.push({ check: "faint-surface", selector: sel(el), detail: `fill is ${ratioOf(own, under).toFixed(2)}:1 against what it sits on, with no edge or shadow; it disappears (use a framed shell: Card variant="framed")` });
  }

  // 11. A field inside a field (principle U6): an input whose own box sits in
  // a second bordered box hugging it reads as two fields stacked.
  const drawsBox = (el) => {
    const st = getComputedStyle(el);
    const edge = readColor(st.borderTopColor);
    if (parseFloat(st.borderTopWidth) > 0 && edge && edge.a > 0.1) return true;
    if (st.boxShadow && st.boxShadow !== "none" && /inset|0px 0px 0px [1-9]/.test(st.boxShadow)) return true;
    const own = fillOf(el);
    const under = el.parentElement ? underOf(el.parentElement) : null;
    return !!(own && under && ratioOf(own, under) > 1.03);
  };
  for (const input of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=color]):not([type=file]), textarea')) {
    if (!visible(input) || input.closest('[aria-hidden="true"],[inert]')) continue;
    const ir = input.getBoundingClientRect();
    let boxes = drawsBox(input) ? 1 : 0;
    for (let e = input.parentElement, depth = 0; e && e !== document.body && depth < 4; e = e.parentElement, depth++) {
      const r = e.getBoundingClientRect();
      if (r.height > ir.height + 28 || r.width > ir.width + 64) break;
      if (drawsBox(e)) boxes++;
    }
    if (boxes >= 2) out.push({ check: "nested-field", selector: sel(input), detail: "the input draws a box inside another box; one field, one edge (use Input / SearchField as they are)" });
  }

  // 12. A thick slider where there is no room for it (principle U9): in a
  // narrow column, a table cell, or a low row that draws its own box.
  for (const slider of document.querySelectorAll('.bui-slider[data-variant="soft"]')) {
    const track = slider.querySelector(".bui-slider-track");
    if (!track || !visible(track) || slider.matches('[data-orientation="vertical"]')) continue;
    const r = slider.getBoundingClientRect();
    let where = r.width < 192 ? `is ${Math.round(r.width)}px wide` : slider.closest("td, [role=gridcell], [role=cell]") ? "sits in a table cell" : "";
    for (let e = slider.parentElement, depth = 0; !where && e && e !== document.body && depth < 4; e = e.parentElement, depth++) {
      const h = e.getBoundingClientRect().height;
      if (h > 40) break;
      if (drawsBox(e)) where = `sits in a ${Math.round(h)}px row`;
    }
    if (where) out.push({ check: "slider-tight", selector: sel(slider), detail: `the thick slider ${where}; use the line look there (variant="line")` });
  }

  // 8. Pickers that show nothing.
  for (const el of document.querySelectorAll('[aria-haspopup="listbox"], select')) {
    // A custom picker keeps a clipped native <select> for forms and autofill inside an
    // aria-hidden wrapper. Nobody sees it, so it is not a picker that shows nothing.
    if (el.closest('[aria-hidden="true"]')) continue;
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
      // Something else takes the pointer (a sticky header over a scrolled list, or the element lets the
      // pointer through to its parent), so there is no hover to judge.
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const reachable = !top || top === el || el.contains(top);
      const inView = r.width > 4 && r.height > 4 && r.top >= 0 && r.bottom <= innerHeight && s.visibility !== "hidden" && !el.closest("[inert]") && reachable;
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30);
      const dur = s.transitionDuration.split(",").some((d) => parseFloat(d) > 0);
      // The edge at rest, however it is drawn: a border, an outline or a ring (a box-shadow with only a spread).
      const edges = [parseFloat(s.borderTopWidth) > 0 ? s.borderTopColor : "", s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 ? s.outlineColor : "", s.boxShadow];
      return { inView, label: `${el.tagName.toLowerCase()} "${label}"`, dur, bg: s.backgroundColor, edges, selected: el.matches('[aria-selected="true"],[aria-current],[data-selected],[aria-pressed="true"]') };
    });
    if (!info.inView || info.selected) continue;
    tried++;
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    const box = await h.boundingBox();
    if (!box) continue;
    const clip = { x: Math.max(0, box.x - 2), y: Math.max(0, box.y - 2), width: box.width + 4, height: box.height + 4 };
    // A row that has moved off the page since it was measured (a scrolling board) has nothing to compare.
    const shot = () => page.screenshot({ clip }).then((b) => b.toString("base64"), () => null);
    const before = await shot();
    if (!before) continue;
    await h.hover({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(350);
    const after = await shot();
    if (!after) continue;
    const d = await page.evaluate(diffImages, [`data:image/png;base64,${before}`, `data:image/png;base64,${after}`]);
    // A hover fill with square corners on a control (principle U5): the fill
    // takes the control radius, or the round shape of an avatar or icon button.
    const shape = await h.evaluate((el, before) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const m = st.backgroundColor.match(/rgba?\(([^)]+)\)/);
      const alpha = m ? Number(m[1].split(/[ ,/]+/).filter(Boolean)[3] ?? 1) : 0;
      const radius = Math.max(...["TopLeft", "TopRight", "BottomLeft", "BottomRight"].map((k) => parseFloat(st[`border${k}Radius`]) || 0));
      return { square: st.backgroundColor !== before && alpha > 0.03 && radius < 2 && r.width < 480 && r.height < 120 };
    }, info.bg).catch(() => ({ square: false }));
    if (shape.square) out.push({ check: "hover-square", selector: info.label, detail: "the hover fill has square corners; give it the control radius (rounded-control-md) or rounded-full on a round control" });
    // An edge that turns the text colour on hover (principle U5): hover is a light touch.
    const inked = await h.evaluate((el, was) => {
      const st = getComputedStyle(el);
      const pixel = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const read = (c) => {
        pixel.clearRect(0, 0, 1, 1);
        pixel.fillStyle = "transparent";
        pixel.fillStyle = c;
        pixel.fillRect(0, 0, 1, 1);
        return [...pixel.getImageData(0, 0, 1, 1).data];
      };
      const text = getComputedStyle(document.documentElement).getPropertyValue("--ds-color-text-primary").trim() || getComputedStyle(document.body).color;
      const ink = read(text);
      const isInk = (c) => {
        if (!c) return false;
        const p = read(c);
        return p[3] > 230 && Math.max(Math.abs(p[0] - ink[0]), Math.abs(p[1] - ink[1]), Math.abs(p[2] - ink[2])) <= 10;
      };
      // Ring colours in a box-shadow list: the layers with no offset and no blur, only a spread.
      const rings = (shadow) => (shadow === "none" ? [] : shadow.split(/,(?![^(]*\))/)).map((l) => /^\s*(.+?) 0px 0px 0px ([\d.]+)px( inset)?\s*$/.exec(l)).filter((m) => m && parseFloat(m[2]) > 0).map((m) => m[1]);
      const border = parseFloat(st.borderTopWidth) > 0 ? st.borderTopColor : "";
      const outline = st.outlineStyle !== "none" && parseFloat(st.outlineWidth) > 0 ? st.outlineColor : "";
      if (isInk(border) && !isInk(was[0])) return true;
      if (isInk(outline) && !isInk(was[1])) return true;
      return rings(st.boxShadow).some(isInk) && !rings(was[2]).some(isInk);
    }, info.edges).catch(() => false);
    if (inked) out.push({ check: "hover-ink", selector: info.label, detail: "the edge turns the text colour on hover; keep hover light: a field takes the theme's accent edge and wash, an outlined button keeps its edge and takes a soft fill" });
    if (d.changed < INVISIBLE) out.push({ check: "hover-invisible", selector: info.label, detail: "hover changes almost nothing" });
    else if (d.mean > LOUD) out.push({ check: "hover-loud", selector: info.label, detail: `hover changes ${(d.mean * 100).toFixed(1)}% on average` });
    else if (!info.dur) out.push({ check: "hover-instant", selector: info.label, detail: "hover has no transition" });
  }
  await page.mouse.move(0, 0);
  return out;
}

/**
 * Opens each menu and picker on the page and checks how it behaves
 * (principles U2, U3): a menu opens below its trigger when there is room, or
 * beside a side bar, never upward over the content; a selected tick sits at
 * the end of its row, after the icon and label.
 */
async function menuChecks(page) {
  const out = [];
  const triggers = await page.$$('button[aria-haspopup="menu"], button[aria-haspopup="true"], button[aria-haspopup="listbox"], [role="button"][aria-haspopup="menu"]');
  let tried = 0;
  for (const t of triggers) {
    if (tried >= 8) break;
    const info = await t.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30);
      return { ok: r.width > 4 && r.top >= 0 && r.bottom <= innerHeight && !el.closest("[inert]") && (!top || el === top || el.contains(top)), label: `${el.tagName.toLowerCase()} "${label}"` };
    });
    if (!info.ok) continue;
    tried++;
    await t.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(400);
    const found = await t.evaluate((trigger) => {
      const res = [];
      const tr = trigger.getBoundingClientRect();
      const pop = [...document.querySelectorAll('[role="menu"], [role="listbox"]')].find((m) => {
        const r = m.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !trigger.contains(m);
      });
      if (!pop) return res;
      const box = (pop.closest("[data-ds-menu-popover], .react-aria-Popover, [data-trigger]") ?? pop).getBoundingClientRect();
      const roomBelow = innerHeight - tr.bottom;
      const roomRight = innerWidth - tr.right;
      if (box.bottom <= tr.top + 2 && (roomBelow >= box.height + 8 || (tr.left < innerWidth * 0.3 && roomRight >= box.width + 8)))
        res.push({ check: "menu-upward", detail: `opens upward over the page although there is room ${roomBelow >= box.height + 8 ? "below" : "beside it"}; open it below (bottom start), or beside a side bar (end bottom)` });
      // A row's marks before its label: compare a selected row with an unselected
      // one. When the selected row has one more mark in front, the tick leads it.
      const lead = (row) => {
        const label = [...row.querySelectorAll("*")].find((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()));
        if (!label) return -1;
        const left = label.getBoundingClientRect().left;
        return [...row.querySelectorAll("svg")].filter((g) => { const b = g.getBoundingClientRect(); return b.width > 0 && b.right <= left + 1; }).length;
      };
      const rows = [...pop.querySelectorAll('[role^="menuitem"], [role="option"]')];
      const on = rows.find((r) => r.matches('[aria-checked="true"], [aria-selected="true"]'));
      const off = on && rows.find((r) => r !== on && r.parentElement === on.parentElement && !r.matches('[aria-checked="true"], [aria-selected="true"]'));
      if (on && off && lead(on) > lead(off) && lead(off) >= 0)
        res.push({ check: "tick-first", detail: `the selected mark on "${(on.textContent || "").trim().slice(0, 24)}" sits before the label; put it at the end of the row so icons and labels stay in line` });
      return res;
    });
    for (const f of found) out.push({ ...f, selector: info.label });
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(200);
  }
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
        // Long enough for boot skeletons and chart entrances to finish, so the screenshot shows the settled page.
        await page.waitForTimeout(2000);
        const name = `${path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}-${theme}-${width}`;
        await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
        const found = [...(await page.evaluate(domChecks)), ...(width >= 600 ? await hoverChecks(page) : []), ...(await menuChecks(page))];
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
  if (total) log(`Fix them, deploy, and run ${cyan("npx agenticuix check")} again. Reviewed exceptions go in windesign.json → check.ignore.\n`);
  return total ? 1 : 0;
}
