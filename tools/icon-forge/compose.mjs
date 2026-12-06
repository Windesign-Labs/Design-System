// Builds icons out of other icons: a badge in the corner, a slash through it,
// or a mark inside a circle or square. One base drawing gives a whole family.
import paper from "paper";
import { circle, dot, line, path, raw, rect } from "./forge.mjs";

const BADGE = [18, 18];

/** Scales shapes by k around `from` and moves that centre to `to`. */
export function scaled(shapes, k, from = [12, 12], to = from) {
  const pt = (p) => [to[0] + (p[0] - from[0]) * k, to[1] + (p[1] - from[1]) * k];
  return shapes.map((s) => {
    if (s.d) {
      const p = new paper.CompoundPath(s.d);
      p.scale(k, new paper.Point(from[0], from[1]));
      p.translate(new paper.Point(to[0] - from[0], to[1] - from[1]));
      return { ...s, d: p.pathData };
    }
    if (s.circle) {
      const [x, y] = pt(s.circle);
      return { ...s, circle: [x, y, s.dot ? s.circle[2] : s.circle[2] * k] };
    }
    return { ...s, pts: s.pts.map((p) => [...pt(p), (p[2] || 0) * k, p[3]]) };
  });
}

const star = (cx, cy, outer, inner, n, round) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / n) * i - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), round];
  });
const [bx, by] = BADGE;
const arrow = (dx, dy) => [
  line([bx - dx * 3.25, by - dy * 3.25], [bx + dx * 3.25, by + dy * 3.25]),
  path([[bx + dx * 0.5 - dy * 2.75, by + dy * 0.5 - dx * 2.75], [bx + dx * 3.25, by + dy * 3.25, 0.4], [bx + dx * 0.5 + dy * 2.75, by + dy * 0.5 + dx * 2.75]]),
];

/** Marks that can sit in the bottom right corner of any icon. */
export const MARKS = {
  plus: [line([bx, by - 3.25], [bx, by + 3.25]), line([bx - 3.25, by], [bx + 3.25, by])],
  minus: [line([bx - 3.25, by], [bx + 3.25, by])],
  cancel: [line([bx - 2.4, by - 2.4], [bx + 2.4, by + 2.4]), line([bx + 2.4, by - 2.4], [bx - 2.4, by + 2.4])],
  check: [path([[bx - 3.25, by + 0.25], [bx - 1, by + 2.5, 0.4], [bx + 3.25, by - 2.25]])],
  "arrow-up": arrow(0, -1),
  "arrow-down": arrow(0, 1),
  "arrow-left": arrow(-1, 0),
  "arrow-right": arrow(1, 0),
  search: [circle(bx - 0.5, by - 0.5, 2.75), line([bx + 1.5, by + 1.5], [bx + 3.5, by + 3.5])],
  lock: [rect(bx - 3.25, by - 0.5, 6.5, 4, 1.2, { fill: true }), path([[bx - 1.75, by - 0.5], [bx - 1.75, by - 3.75, 1.75, true], [bx + 1.75, by - 3.75, 1.75, true], [bx + 1.75, by - 0.5]])],
  alert: [line([bx, by - 3.5], [bx, by + 0.5]), dot(bx, by + 3.25)],
  info: [dot(bx, by - 3.25), line([bx, by - 0.25], [bx, by + 3.5])],
  question: [...scaled([raw("M9.5 9.5A2.5 2.5 0 1 1 13.2 11.7C12.5 12.1 12 12.6 12 13.5")], 0.8, [12, 11], [bx, by - 1]), dot(bx, by + 3.4)],
  heart: scaled([raw("M12 20.75C12 20.75 2.75 15.6 2.75 9.2C2.75 6.3 5 4 7.85 4C9.55 4 11.05 4.8 12 6.1C12.95 4.8 14.45 4 16.15 4C19 4 21.25 6.3 21.25 9.2C21.25 15.6 12 20.75 12 20.75Z", { fill: true })], 0.38, [12, 12.4], [bx, by]),
  bolt: scaled([path([[13.5, 2.75, 0.6], [4.5, 13.5, 0.75], [11, 13.5, 0.6], [10.5, 21.25, 0.6], [19.5, 10.5, 0.75], [13, 10.5, 0.6]], { closed: true, fill: true })], 0.4, [12, 12], [bx, by]),
  star: [path(star(bx, by + 0.3, 3.9, 1.8, 5, 0.3), { closed: true, fill: true })],
  sparkle: [path(star(bx, by, 4, 1.35, 4, 0.4), { closed: true, fill: true })],
  settings: [circle(bx, by, 1.6), ...Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return line([bx + 2.9 * Math.cos(a), by + 2.9 * Math.sin(a)], [bx + 3.6 * Math.cos(a), by + 3.6 * Math.sin(a)]);
  })],
  shield: scaled([raw("M12 2.75L19.5 5.75V11.5C19.5 16.1 16.4 19.6 12 21.25C7.6 19.6 4.5 16.1 4.5 11.5V5.75Z", { fill: true })], 0.4, [12, 12], [bx, by]),
  refresh: [raw(`M${bx + 3.4} ${by}A3.4 3.4 0 1 1 ${bx + 1.7} ${by - 2.95}`), path([[bx + 3.4, by - 3.6], [bx + 3.4, by - 1.4, 0.3], [bx + 1.2, by - 1.4]])],
  code: [path([[bx - 1.25, by - 2.5], [bx - 3.5, by, 0.3], [bx - 1.25, by + 2.5]]), path([[bx + 1.25, by - 2.5], [bx + 3.5, by, 0.3], [bx + 1.25, by + 2.5]])],
};

/** base + a corner badge, e.g. badge(file, "plus") is file-plus. */
export function badge(base, mark, name = `${base.name}-${mark}`) {
  return {
    name,
    kind: base.kind,
    tags: [...base.tags, mark, base.name],
    made: `badge(${base.name}, "${mark}")`,
    shapes: [...base.shapes, ...MARKS[mark].map((s) => ({ ...s, over: true, tone: undefined }))],
    clear: [{ circle: [bx, by, 6] }],
  };
}

/** base with a slash through it, e.g. slashed(mic) is mic-off. */
export function slashed(base, name = `${base.name}-off`) {
  return {
    name,
    kind: base.kind,
    tags: [...base.tags, "off", "disabled", "mute", base.name],
    made: `slashed(${base.name})`,
    shapes: [...base.shapes, line([3.5, 3.5], [20.5, 20.5], { over: true })],
    clear: [{ band: [[1, 1], [23, 23], 2.1] }],
  };
}

/** A mark inside a circle or a square, e.g. contained("circle", arrowUp). */
export function contained(shape, base, name = `${base.name}-${shape}`, k = 0.56) {
  const box = shape === "circle" ? circle(12, 12, 9.25, { fill: true }) : rect(3, 3, 18, 18, 5, { fill: true });
  const inner = scaled(base.shapes, k).map((s) => ({ ...s, fill: s.dot ? s.fill : false, tone: "secondary", solid: "cut", solidWidth: undefined }));
  return { name, tags: [...base.tags, shape, base.name], made: `contained("${shape}", ${base.name})`, shapes: [box, ...inner] };
}

// ---- turning, flipping, renaming --------------------------------------------
function moved(shapes, fn, paperFn) {
  return shapes.map((s) => {
    if (s.d) { const p = new paper.CompoundPath(s.d); paperFn(p); return { ...s, d: p.pathData }; }
    if (s.circle) { const [x, y] = fn(s.circle); return { ...s, circle: [x, y, s.circle[2]] }; }
    return { ...s, pts: s.pts.map((p) => [...fn(p), p[2] || 0, p[3]]) };
  });
}
const C0 = new paper.Point(12, 12);
/** Shapes turned clockwise by deg around the centre of the grid. */
export function rotated(shapes, deg) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return moved(shapes, (p) => [12 + (p[0] - 12) * c - (p[1] - 12) * s, 12 + (p[0] - 12) * s + (p[1] - 12) * c], (p) => p.rotate(deg, C0));
}
/** Shapes flipped left to right. Point order is reversed so corners keep their rounding. */
export const mirrored = (shapes) => moved(shapes, (p) => [24 - p[0], p[1]], (p) => p.scale(-1, 1, C0));
export const flipped = (shapes) => moved(shapes, (p) => [p[0], 24 - p[1]], (p) => p.scale(1, -1, C0));
/** The same icon with shapes changed by fn, under a new name. */
export const derived = (base, name, fn, tags = []) => ({ ...base, name, tags: [...base.tags, ...tags, base.name], made: `${fn.name || "same"}(${base.name})`, shapes: fn(base.shapes) });
export const same = (s) => s;

// ---- a small one-line alphabet for labels (PDF, 4K, H1) ---------------------
const FONT = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 4], [3.2, 4]]],
  B: [[[0, 3], [2.6, 3, 1.4], [2.6, 0, 1.4], [0, 0], [0, 6], [2.9, 6, 1.5], [2.9, 3, 1.5], [0, 3]]],
  C: [[[4, 0], [0, 0, 1.8], [0, 6, 1.8], [4, 6]]],
  D: [[[0, 0], [4, 0, 2.6], [4, 6, 2.6], [0, 6], [0, 0]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 0], [0, 0, 1.8], [0, 6, 1.8], [4, 6, 1], [4, 3.2], [2.2, 3.2]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]]],
  J: [[[4, 0], [4, 6, 1.8], [0, 6, 1.8], [0, 4.2]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.4]], [[1.5, 2.4], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.2], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  P: [[[0, 6], [0, 0], [4, 0, 1.7], [4, 3.4, 1.7], [0, 3.4]]],
  Q: [[[0, 0, 1.9], [4, 0, 1.9], [4, 6, 1.9], [0, 6, 1.9], [0, 0, 1.9]], [[2.6, 4.4], [4.2, 6.3]]],
  R: [[[0, 6], [0, 0], [4, 0, 1.7], [4, 3.4, 1.7], [0, 3.4]], [[2, 3.4], [4, 6]]],
  S: [[[4, 0], [0, 0, 1.6], [0, 3, 1.6], [4, 3, 1.6], [4, 6, 1.6], [0, 6]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  0: [[[2, 0], [4, 0, 1.9], [4, 6, 1.9], [0, 6, 1.9], [0, 0, 1.9], [2, 0]]],
  1: [[[0.8, 1.4], [2.4, 0], [2.4, 6]]],
  2: [[[0, 0], [4, 0, 1.6], [4, 2.8, 1.6], [0, 6], [4, 6]]],
  3: [[[0, 0], [4, 0, 1.5], [4, 3, 1.5], [1.5, 3]], [[1.5, 3], [4, 3, 1.5], [4, 6, 1.5], [0, 6]]],
  4: [[[3, 6], [3, 0], [0, 4.2], [4, 4.2]]],
  5: [[[4, 0], [0, 0], [0, 2.6], [4, 2.6, 1.7], [4, 6, 1.7], [0, 6]]],
  6: [[[4, 0], [0, 0, 1.8], [0, 6, 1.7], [4, 6, 1.7], [4, 3, 1.7], [0, 3]]],
};
/** Text as line shapes, centred on (cx, cy), with capital height h. */
export function label(text, cx, cy, h, opts = {}) {
  const k = h / 6, w = 4 * k, gap = Math.max(1.6, h * 0.3);
  const total = text.length * w + (text.length - 1) * gap;
  const out = [];
  [...text].forEach((ch, i) => {
    const x0 = cx - total / 2 + i * (w + gap), y0 = cy - h / 2;
    for (const stroke of FONT[ch]) out.push(path(stroke.map(([x, y, r]) => [x0 + x * k, y0 + y * k, (r || 0) * k, true]), opts));
  });
  return out;
}

/** A small copy of another icon as the corner badge. */
export function badgeWith(base, other, name = `${base.name}-${other.name}`, k = 0.4) {
  const mark = scaled(other.shapes.filter((s) => !s.only), k, [12, 12], BADGE).map((s) => ({ ...s, over: true, tone: undefined, solid: undefined, solidWidth: undefined, not: undefined }));
  return { name, kind: base.kind, tags: [...base.tags, other.name, base.name], made: `badgeWith(${base.name}, ${other.name})`, shapes: [...base.shapes, ...mark], clear: [{ circle: [BADGE[0], BADGE[1], 6] }] };
}
/** A band cleared across an icon with a label in it, e.g. the PDF on a file. */
export function labelled(base, text, name, y = 16.5, h = 4.4) {
  return { name, kind: base.kind, tags: [...base.tags, text.toLowerCase(), "format", base.name], made: `labelled(${base.name}, "${text}")`, shapes: [...base.shapes, ...label(text, 12, y, h, { over: true, solidWidth: 1.5 })], clear: [{ band: [[0.5, y], [23.5, y], h / 2 + 1.5] }] };
}
Object.assign(MARKS, {
  play: [path([[bx - 2, by - 3, 0.5], [bx + 3.25, by, 0.5], [bx - 2, by + 3, 0.5]], { closed: true, fill: true })],
  pause: [line([bx - 1.6, by - 2.75], [bx - 1.6, by + 2.75]), line([bx + 1.6, by - 2.75], [bx + 1.6, by + 2.75])],
  user: [circle(bx, by - 1.75, 1.6), raw(`M${bx - 3} ${by + 3.5}A3 3 0 0 1 ${bx + 3} ${by + 3.5}`)],
  dot: [circle(bx, by, 2.25, { fill: true })],
  snooze: [path([[bx - 2.5, by - 2.75], [bx + 2.5, by - 2.75], [bx - 2.5, by + 2.75], [bx + 2.5, by + 2.75]])],
  clock: [circle(bx, by, 3.5), path([[bx, by - 1.75], [bx, by, 0.2], [bx + 1.5, by + 0.9]])],
  chart: [line([bx - 2.75, by + 3], [bx - 2.75, by]), line([bx, by + 3], [bx, by - 3]), line([bx + 2.75, by + 3], [bx + 2.75, by - 1])],
  slash: [line([bx - 2.75, by + 2.75], [bx + 2.75, by - 2.75])],
});
