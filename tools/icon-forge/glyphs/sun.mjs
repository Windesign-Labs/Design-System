import { circle, line } from "../forge.mjs";

const rays = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI / 4) * i;
  const at = (r) => [12 + r * Math.cos(a), 12 + r * Math.sin(a)];
  return line(at(7.5), at(9.5), { tone: "secondary" });
});

export default {
  name: "sun",
  tags: ["light mode", "day", "brightness"],
  shapes: [circle(12, 12, 4.25, { fill: true }), ...rays],
};
