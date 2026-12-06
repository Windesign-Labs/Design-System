import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "bar-chart",
  kind: "line",
  tags: ["analytics", "stats", "graph"],
  shapes: [
    line([5, 20], [5, 11]),
    line([12, 20], [12, 4]),
    line([19, 20], [19, 14], { tone: "secondary" }),
  ],
};
