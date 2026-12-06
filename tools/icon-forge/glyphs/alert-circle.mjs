import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "alert-circle",
  tags: ["warning", "error"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    line([12, 7.5], [12, 12.5], { tone: "secondary", solid: "cut" }),
    dot(12, 16.25, { tone: "secondary", solid: "cut" }),
  ],
};
