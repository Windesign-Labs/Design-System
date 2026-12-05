import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "minus-circle",
  tags: ["remove"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    line([8, 12], [16, 12], { tone: "secondary", solid: "cut" }),
  ],
};
