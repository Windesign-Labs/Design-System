// Windesign icon forge.
// One glyph source (a few shapes on a 24 grid) becomes 12 icons:
// 4 corner styles (rounded, pillow, standard, sharp) x 4 tones (stroke, duotone, twotone, solid).
import paper from "paper";
import { PaperOffset } from "paperjs-offset";

paper.setup(new paper.Size(24, 24));

export const GRID = 24;
export const STROKE = 1.5;
export const SECONDARY_OPACITY = 0.4;

/** How each corner style treats a corner radius, line ends and joins.
 * `soft` turns the square corners of a closed shape into a squircle (a quarter
 * superellipse) that runs `reach` radii along each side. 1 keeps the weight of the
 * plain radius; a smaller value pulls the corner in and lets the sides bow, which is
 * the pillow. `softest` caps the exponent, so a small radius still reads as a pillow. */
export const CORNERS = {
  rounded: { scale: 1, smooth: true, soft: 1, reach: 1.8, cap: "round", join: "round" },
  pillow: { scale: 1, smooth: true, soft: 0.77, softest: 3, reach: 2.4, cap: "round", join: "round" },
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

// ---- squircle corners ------------------------------------------------------
const quarters = new Map();
/** A quarter superellipse of exponent e in a unit box, from (0, 1) to (1, 0), as two
 * cubic curves fitted to the true shape (within 0.001 of the box). */
function quarter(e) {
  const key = e.toFixed(3);
  if (quarters.has(key)) return quarters.get(key);
  const q = (t) => [Math.sin(t) ** (2 / e), Math.cos(t) ** (2 / e)];
  const tan = (t) => {
    if (t < 1e-9) return [1, 0];
    if (t > Math.PI / 2 - 1e-9) return [0, -1];
    const dx = Math.sin(t) ** (2 / e - 1) * Math.cos(t), dy = -(Math.cos(t) ** (2 / e - 1) * Math.sin(t));
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const off = (x, y) => Math.abs((x ** e + y ** e) ** (1 / e) - 1);
  const segs = [];
  for (const [t0, t1] of [[0, Math.PI / 4], [Math.PI / 4, Math.PI / 2]]) {
    const p0 = q(t0), p3 = q(t1), d0 = tan(t0), d1 = tan(t1), chord = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]);
    let best = null;
    for (let h0 = 0.1; h0 <= 0.75; h0 += 0.0125) for (let h1 = 0.1; h1 <= 0.75; h1 += 0.0125) {
      const p1 = [p0[0] + d0[0] * chord * h0, p0[1] + d0[1] * chord * h0], p2 = [p3[0] - d1[0] * chord * h1, p3[1] - d1[1] * chord * h1];
      let err = 0;
      for (let j = 1; j < 12; j++) {
        const u = j / 12, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
        err = Math.max(err, off(Math.max(0, a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0]), Math.max(0, a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1])));
      }
      if (!best || err < best.err) best = { err, seg: [p1, p2, p3] };
    }
    segs.push(best.seg);
  }
  quarters.set(key, segs);
  return segs;
}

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
    // A square corner of a closed shape becomes a squircle.
    if (c.soft && closed && !fixed && Math.abs(theta - Math.PI / 2) < 0.01) {
      // A turned square (a diamond, a tag) keeps the squircle in every soft style, so its points stay out.
      const k = Math.abs(u1[0]) < 0.01 || Math.abs(u1[1]) < 0.01 ? c : CORNERS.rounded;
      return { p, u1, u2, r, t: r * k.reach, soft: k };
    }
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
    if (v.soft) {
      // Exponent that keeps the diagonal of a plain radius r, then softened. 2 is a circle.
      const keep = Math.LN2 / -Math.log(1 - (1 - Math.SQRT1_2) * Math.min(1, v.r / v.t));
      const e = Math.max(2, Math.min(keep * v.soft.soft, v.soft.softest ?? Infinity));
      const o = along(along(v.p, v.u1, v.t), v.u2, v.t);
      const at = ([x, y]) => P([o[0] - v.u1[0] * x * v.t - v.u2[0] * y * v.t, o[1] - v.u1[1] * x * v.t - v.u2[1] * y * v.t]);
      return `L${P(a)}` + quarter(e).map((seg) => `C${seg.map(at).join(" ")}`).join("");
    }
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

// ---- lines inside a squircle body stop at its new edge ----------------------
const fits = new WeakMap();
/** The glyph's shapes for one corner style. Where a body has squircle corners, a line
 * that used to end on the straight side would stick out past the curve, so it is
 * trimmed to the body. */
function fitted(glyph, corner) {
  if (!CORNERS[corner].soft) return glyph.shapes;
  let per = fits.get(glyph);
  if (!per) fits.set(glyph, (per = {}));
  if (per[corner]) return per[corner];
  const boxes = glyph.shapes.filter((s) => s.pts && s.closed && s.pts.some((p) => p[2] && !p[3])).map((s) => {
    const body = new paper.Path(shapeD(s, corner));
    return { s, body, b: body.bounds };
  }).sort((x, y) => x.b.width * x.b.height - y.b.width * y.b.height);
  per[corner] = glyph.shapes.map((s) => {
    if (!boxes.length || s.closed || s.circle || s.over) return s;
    const line = new paper.Path(shapeD(s, corner));
    if (line.closed || line.segments.length < 2) return s;
    const lb = line.bounds, E = 0.01;
    const box = boxes.find((x) => x.s !== s && lb.left >= x.b.left - E && lb.right <= x.b.right + E && lb.top >= x.b.top - E && lb.bottom <= x.b.bottom + E);
    if (!box) return s;
    const out = (pt) => !box.body.contains(pt) && box.body.getNearestPoint(pt).getDistance(pt) > 0.02;
    if (!out(line.firstSegment.point) && !out(line.lastSegment.point)) return s;
    const cut = line.intersect(box.body, { trace: false, insert: false });
    if (cut.isEmpty()) return s;
    const { pts, ...rest } = s;
    return { ...rest, d: round(cut.pathData) };
  });
  return per[corner];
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
  const all = fitted(glyph, corner).filter((s) => visible(s, "solid"));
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
  const shapes = fitted(glyph, corner).filter((s) => visible(s, tone));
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
