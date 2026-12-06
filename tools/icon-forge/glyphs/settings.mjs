import { circle, path } from "../forge.mjs";

// A gear with eight teeth, built from four points per tooth.
const points = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI / 4) * i;
  const at = (r, da, round) => [12 + r * Math.cos(a + da), 12 + r * Math.sin(a + da), round];
  return [at(7.2, -0.25, 0.6), at(9.4, -0.16, 0.7), at(9.4, 0.16, 0.7), at(7.2, 0.25, 0.6)];
}).flat();

export default {
  name: "settings",
  tags: ["gear", "preferences", "configure"],
  shapes: [
    path(points, { closed: true, fill: true }),
    circle(12, 12, 3, { tone: "secondary", solid: "cut", fill: true }),
  ],
};
