import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "trend-up",
  kind: "line",
  tags: ["growth", "increase", "analytics"],
  shapes: [
    path([[3, 17], [9, 11, 0.75], [13, 15, 0.75], [21, 7]]),
    path([[15.5, 7], [21, 7, 0.5], [21, 12.5]], { tone: "secondary" }),
  ],
};
