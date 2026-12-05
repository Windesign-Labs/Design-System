import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "pie-chart",
  tags: ["analytics", "share", "report"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    path([[12, 2.75], [12, 12], [20, 16.6]], { tone: "secondary", solid: "cut" }),
  ],
};
