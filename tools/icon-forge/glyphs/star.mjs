import { path } from "../forge.mjs";

// Five points, outer radius 9.6 and inner radius 4.4, centred a little low so it looks centred.
const points = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 4.4 : 9.6;
  const a = (Math.PI / 5) * i - Math.PI / 2;
  return [12 + r * Math.cos(a), 12.75 + r * Math.sin(a), i % 2 ? 0.5 : 0.7];
});

export default {
  name: "star",
  tags: ["favourite", "rating"],
  shapes: [path(points, { closed: true, fill: true })],
};
