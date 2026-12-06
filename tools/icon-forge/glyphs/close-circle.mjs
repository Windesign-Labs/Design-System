import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "close-circle",
  tags: ["cancel", "error", "clear"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    line([9, 9], [15, 15], { tone: "secondary", solid: "cut" }),
    line([15, 9], [9, 15], { tone: "secondary", solid: "cut" }),
  ],
};
