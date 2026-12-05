// Windesign icon forge.
// One glyph source (a few shapes on a 24 grid) becomes 12 icons:
// 3 corner styles (rounded, standard, sharp) x 4 tones (stroke, duotone, twotone, solid).
import paper from "paper";
import { PaperOffset } from "paperjs-offset";

paper.setup(new paper.Size(24, 24));

export const GRID = 24;
export const STROKE = 1.5;
export const SECONDARY_OPACITY = 0.4;

/** How each corner style treats a corner radius, line ends and joins. */
export const CORNERS = {
  rounded: { scale: 1, smooth: true, cap: "round", join: "round" },
  standard: { scale: 0.4, smooth: false, cap: "round", join: "round" },
  sharp: { scale: 0, smooth: false, cap: "square", join: "miter" },
};
export const TONES = ["stroke", "duotone", "twotone", "solid"];

// ---- shape helpers used by glyph files -------------------------------------
/** A point is [x, y, radius = 0, fixed = false]. A fixed radius is part of the
 * drawing (a shoulder curve), so it stays the same in every corner style. */
export const path = (pts, opts = {}) => ({ pts, ...opts });
export const line = (a, b, opts = {}) => ({ pts: [a, b], ...opts });
export const rect = (x, y, w, h, r = 0, opts = {}) => ({
  pts: [[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]],
  closed: true,
  ...opts,
});
export const circle = (cx, cy, r, opts = {}) => ({ circle: [cx, cy, r], ...opts });
/** A round dot. Drawn as a tiny circle so the stroke itself makes the dot. */
export const dot = (x, y, opts = {}) => ({ circle: [x, y, 0.5], dot: true, ...opts });
/** Free path data for curves the point list cannot describe (a heart, a cloud).
 * It is the same in every corner style. */
export const raw = (d, opts = {}) => ({ d, ...opts });
/** Stroke width used when a line-only glyph (an arrow, a tick) is made solid. */
export const SOLID_LINE = 2.25;

// ---- geometry --------------------------------------------------------------
const n = (v) => String(Math.round(v * 1000) / 1000);
const P = (p) => `${n(p[0])} ${n(p[1])}`;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const along = (p, u, t) => [p[0] + u[0] * t, p[1] + u[1] * t];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** SVG path data for one shape in one corner style. Only M, L, C, A and Z. */
export function shapeD(shape, corner) {
  if (shape.d) return shape.d;
  if (shape.circle) {
    const [cx, cy, r] = shape.circle;
    return `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)}Z`;
  }
  const { pts, closed } = shape;
  const c = CORNERS[corner];
  const N = pts.length;
  const info = pts.map((p, i) => {
    const hasBoth = closed || (i > 0 && i < N - 1);
    const fixed = !!p[3];
    const r = hasBoth ? (p[2] || 0) * (fixed ? 1 : c.scale) : 0;
    if (!r) return { p, t: 0 };
    const prev = pts[(i - 1 + N) % N], next = pts[(i + 1) % N];
    const u1 = unit(sub(prev, p)), u2 = unit(sub(next, p));
    const theta = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    if (Math.PI - theta < 0.01) return { p, t: 0 };
    const smooth = c.smooth && !fixed;
    const phi = Math.PI - theta;
    const kCircle = (4 / 3) * Math.tan(phi / 4) * Math.tan(theta / 2);
    return {
      p, u1, u2,
      t: (r / Math.tan(theta / 2)) * (smooth ? 1.3 : 1),
      k: smooth ? Math.min(0.92, kCircle * 1.3) : kCircle,
    };
  });
  // Two neighbouring corners may not use more than the edge between them.
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = info[i], b = info[(i + 1) % N];
    const edge = len(sub(b.p, a.p));
    if (a.t + b.t > edge) { const s = edge / (a.t + b.t); a.t *= s; b.t *= s; }
  }
  const cornerD = (v) => {
    const a = along(v.p, v.u1, v.t), b = along(v.p, v.u2, v.t);
    return `L${P(a)}C${P(mix(a, v.p, v.k))} ${P(mix(b, v.p, v.k))} ${P(b)}`;
  };
  let d = "";
  if (closed) {
    const v0 = info[0];
    d = `M${P(v0.t ? along(v0.p, v0.u2, v0.t) : v0.p)}`;
    for (let i = 1; i < N; i++) d += info[i].t ? cornerD(info[i]) : `L${P(info[i].p)}`;
    d += v0.t ? cornerD(v0) : "";
    return d + "Z";
  }
  d = `M${P(pts[0])}`;
  for (let i = 1; i < N; i++) d += info[i].t ? cornerD(info[i]) : `L${P(info[i].p)}`;
  return d;
}

const visible = (shape, tone) =>
  !(shape.only && !shape.only.includes(tone)) && !(shape.not && shape.not.includes(tone));

// ---- clear zones: a badge or a slash cuts the drawing underneath -------------
const round = (d) => d.replace(/-?\d*\.\d+(e-?\d+)?/g, (m) => n(parseFloat(m)));
function clearZone(glyph) {
  let zone = null;
  for (const z of glyph.clear || []) {
    let item;
    if (z.circle) item = new paper.Path.Circle(new paper.Point(z.circle[0], z.circle[1]), z.circle[2]);
    else {
      const [a, b, hw] = z.band;
      const u = unit(sub(b, a)), nrm = [-u[1] * hw, u[0] * hw];
      item = new paper.Path({ segments: [[a[0] + nrm[0], a[1] + nrm[1]], [b[0] + nrm[0], b[1] + nrm[1]], [b[0] - nrm[0], b[1] - nrm[1]], [a[0] - nrm[0], a[1] - nrm[1]]], closed: true });
    }
    zone = zone ? zone.unite(item) : item;
  }
  return zone;
}
/** Path data of the shapes, with the clear zone removed from all but the "over" shapes. */
function cutD(shapes, corner, zone, filled) {
  return shapes.map((s) => {
    const d = shapeD(s, corner);
    if (!zone || s.over) return d;
    const cut = new paper.Path(d).subtract(zone, { trace: filled, insert: false });
    return cut.isEmpty() ? "" : round(cut.pathData);
  }).join("");
}

// ---- solid: real outlines, merged into one filled path ---------------------
function toPaper(shape, corner, extend = 0) {
  if (shape.d) return new paper.Path(shape.d);
  if (shape.circle) return new paper.Path.Circle(new paper.Point(shape.circle[0], shape.circle[1]), shape.circle[2]);
  let s = shape;
  if (extend && !shape.closed) {
    // A square line end reaches half a stroke past the last point.
    const pts = shape.pts.map((p) => [...p]);
    const a = unit(sub(pts[0], pts[1])), b = unit(sub(pts.at(-1), pts.at(-2)));
    [pts[0][0], pts[0][1]] = along(pts[0], a, extend);
    [pts.at(-1)[0], pts.at(-1)[1]] = along(pts.at(-1), b, extend);
    s = { ...shape, pts };
  }
  return new paper.Path(shapeD(s, corner));
}

function solidD(glyph, corner) {
  const c = CORNERS[corner];
  const join = c.join === "miter" ? "miter" : "round";
  const lineWidth = glyph.kind === "line" ? SOLID_LINE : STROKE;
  const strokeOutline = (shape) => {
    const w = (shape.solidWidth ?? lineWidth) / 2;
    if (shape.dot) return new paper.Path.Circle(new paper.Point(shape.circle[0], shape.circle[1]), 0.5 + w);
    const square = c.cap === "square";
    return PaperOffset.offsetStroke(toPaper(shape, corner, square ? w : 0), w, {
      cap: square ? "butt" : "round", join, limit: 8,
    });
  };
  const all = glyph.shapes.filter((s) => visible(s, "solid"));
  const shapes = all.filter((s) => !s.over);
  let acc = null;
  const add = (item) => { acc = acc ? acc.unite(item) : item; };
  for (const s of shapes) {
    if (s.solid === "cut") continue;
    // A body grows by half a stroke, so the solid is the same size as the outline icon.
    if (s.fill && !s.dot) add(PaperOffset.offset(toPaper(s, corner), STROKE / 2, { join, limit: 8 }));
    else add(strokeOutline(s));
  }
  for (const s of shapes) {
    if (s.solid !== "cut") continue;
    acc = acc.subtract(s.fill && !s.dot ? toPaper({ ...s, closed: true }, corner) : strokeOutline(s));
  }
  // A badge or slash sits in its own clearing, drawn a little bolder.
  const zone = clearZone(glyph);
  if (zone) acc = acc.subtract(zone);
  for (const s of all.filter((x) => x.over)) {
    add(s.fill && !s.dot ? PaperOffset.offset(toPaper(s, corner), STROKE / 2, { join, limit: 8 }) : strokeOutline({ solidWidth: 2, ...s }));
  }
  return round(acc.pathData);
}

// ---- render ----------------------------------------------------------------
/** Returns { attrs, body } for one variant. */
export function render(glyph, corner, tone) {
  const c = CORNERS[corner];
  if (tone === "solid") {
    return { attrs: { fill: "currentColor" }, body: `<path d="${solidD(glyph, corner)}"/>` };
  }
  const shapes = glyph.shapes.filter((s) => visible(s, tone));
  const zone = clearZone(glyph);
  const d = (list, filled = false) => cutD(list, corner, zone, filled);
  const attrs = {
    fill: "none", stroke: "currentColor", "stroke-width": String(STROKE),
    "stroke-linecap": c.cap, "stroke-linejoin": c.join,
  };
  let body;
  if (tone === "stroke") body = `<path d="${d(shapes)}"/>`;
  else if (tone === "twotone") {
    const second = shapes.filter((s) => s.tone === "secondary");
    const first = shapes.filter((s) => s.tone !== "secondary");
    if (!second.length) return { attrs, body: `<path d="${d(shapes)}"/>` };
    body = `<path opacity="${SECONDARY_OPACITY}" d="${d(second)}"/><path d="${d(first)}"/>`;
  } else {
    const bodies = shapes.filter((s) => s.fill && s.solid !== "cut");
    if (!bodies.length) return { attrs, body: `<path d="${d(shapes)}"/>` };
    body = `<path fill="currentColor" stroke="none" opacity="${SECONDARY_OPACITY}" d="${d(bodies, true)}"/><path d="${d(shapes)}"/>`;
  }
  return { attrs, body };
}

export function toSvg({ attrs, body }, size = GRID) {
  const a = Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${GRID} ${GRID}"${a}>${body}</svg>`;
}

/** Checks a glyph against the drawing rules. Returns a list of problems. */
export function lint(glyph) {
  const out = [];
  const lo = 2 + STROKE / 2 - 0.5, hi = GRID - lo; // centre lines stay inside 2.25 .. 21.75
  for (const s of glyph.shapes) {
    if (s.d || s.over || (s.only?.includes("solid") && s.solid === "cut")) continue;
    const xs = s.circle
      ? [s.circle[0] - s.circle[2], s.circle[0] + s.circle[2], s.circle[1] - s.circle[2], s.circle[1] + s.circle[2]]
      : s.pts.flatMap((p) => [p[0], p[1]]);
    if (xs.some((v) => v < lo || v > hi)) out.push(`${glyph.name}: a shape leaves the live area (${lo} to ${hi})`);
  }
  if (glyph.kind !== "line" && !glyph.shapes.some((s) => s.fill && s.solid !== "cut")) out.push(`${glyph.name}: no fill body, duotone and solid have nothing to fill`);
  return out;
}
