import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "minus-square",
  tags: ["remove", "collapse"],
  shapes: [
    rect(3, 3, 18, 18, 5, { fill: true }),
    line([8, 12], [16, 12], { tone: "secondary", solid: "cut" }),
  ],
};
