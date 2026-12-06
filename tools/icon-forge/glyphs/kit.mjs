// Shared short names for drawing many icons in one file.
import { circle as C, dot as D, line as L, path as P, raw as W, rect as R } from "../forge.mjs";
export { C, D, L, P, W, R };
export { label, rotated, mirrored, flipped, scaled, derived } from "../compose.mjs";
export const S = { tone: "secondary" };
export const SC = { tone: "secondary", solid: "cut" };
export const SCF = { tone: "secondary", solid: "cut", fill: true };
export const F = { fill: true };
export const FS = { fill: true, tone: "secondary" };
export const CF = { closed: true, fill: true };
export const CFS = { closed: true, fill: true, tone: "secondary" };
export const ring = () => C(12, 12, 9.25, F);
export const sq = () => R(3, 3, 18, 18, 5, F);
export const card = () => R(2.5, 3.5, 19, 17, 4.5, F);
const r2 = (n) => Math.round(n * 100) / 100;
/** Arc from angle a0 to a1 in degrees, 0 is right and 90 is down. */
export const arc = (cx, cy, r, a0, a1, opts) => {
  const p = (a) => `${r2(cx + r * Math.cos((a * Math.PI) / 180))} ${r2(cy + r * Math.sin((a * Math.PI) / 180))}`;
  return W(`M${p(a0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`, opts);
};
export const poly = (cx, cy, r, n, round = 1, rot = -90) => Array.from({ length: n }, (_, i) => {
  const a = ((360 / n) * i + rot) * Math.PI / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a)), round];
});
export const star = (cx, cy, ro, ri, n, round = 0.5) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? ri : ro, a = (Math.PI / n) * i - Math.PI / 2;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a)), round];
});
export function maker() {
  const out = [];
  const g = (name, tags, shapes, kind) => out.push({ name, tags, shapes: shapes.flat(Infinity), ...(kind ? { kind } : {}) });
  return { out, g, ln: (name, tags, shapes) => g(name, tags, shapes, "line") };
}
