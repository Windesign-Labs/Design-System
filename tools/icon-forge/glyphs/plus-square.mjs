import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "plus-square",
  tags: ["add", "new"],
  shapes: [
    rect(3, 3, 18, 18, 5, { fill: true }),
    line([12, 8], [12, 16], { tone: "secondary", solid: "cut" }),
    line([8, 12], [16, 12], { tone: "secondary", solid: "cut" }),
  ],
};
