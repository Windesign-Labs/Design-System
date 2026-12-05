import { path } from "../forge.mjs";

const star = (cx, cy, outer, inner, round) =>
  Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / 4) * i - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), i % 2 ? round : round * 0.6];
  });

export default {
  name: "sparkle",
  tags: ["ai", "magic", "generate", "new"],
  shapes: [
    path(star(10.5, 12.5, 8, 2.6, 1), { closed: true, fill: true }),
    path(star(18.5, 5.5, 3, 1, 0.4), { closed: true, fill: true, tone: "secondary" }),
  ],
};
