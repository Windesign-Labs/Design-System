import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "plus-circle",
  tags: ["add", "new"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    line([12, 8], [12, 16], { tone: "secondary", solid: "cut" }),
    line([8, 12], [16, 12], { tone: "secondary", solid: "cut" }),
  ],
};
