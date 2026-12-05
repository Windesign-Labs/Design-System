import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "info-circle",
  tags: ["information", "help"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    dot(12, 7.75, { tone: "secondary", solid: "cut" }),
    line([12, 11.5], [12, 16.5], { tone: "secondary", solid: "cut" }),
  ],
};
