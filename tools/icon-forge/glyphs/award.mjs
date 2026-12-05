import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "award",
  tags: ["medal", "badge", "achievement"],
  shapes: [
    circle(12, 9, 6.25, { fill: true }),
    path([[8.5, 14.5], [7.5, 21.25], [12, 18.75, 0.5], [16.5, 21.25], [15.5, 14.5]], { tone: "secondary" }),
  ],
};
