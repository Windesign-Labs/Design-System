import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "sidebar",
  tags: ["panel", "layout", "navigation"],
  shapes: [
    rect(2.5, 3.5, 19, 17, 4.5, { fill: true }),
    line([9, 3.5], [9, 20.5], { tone: "secondary", solid: "cut" }),
  ],
};
