import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "close-square",
  tags: ["cancel", "clear"],
  shapes: [
    rect(3, 3, 18, 18, 5, { fill: true }),
    line([9, 9], [15, 15], { tone: "secondary", solid: "cut" }),
    line([15, 9], [9, 15], { tone: "secondary", solid: "cut" }),
  ],
};
