import { line } from "../forge.mjs";

const rays = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI / 4) * i - Math.PI / 2;
  const at = (r) => [12 + r * Math.cos(a), 12 + r * Math.sin(a)];
  return line(at(5.5), at(9.25), i % 2 ? { tone: "secondary" } : {});
});

export default {
  name: "loader",
  kind: "line",
  tags: ["loading", "spinner", "progress"],
  shapes: rays,
};
