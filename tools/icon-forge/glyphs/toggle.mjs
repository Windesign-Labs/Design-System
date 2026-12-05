import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "toggle",
  tags: ["switch", "on", "off"],
  shapes: [
    rect(2.5, 6.5, 19, 11, 5.5, { fill: true }),
    circle(15.5, 12, 2.75, { tone: "secondary", solid: "cut", fill: true }),
  ],
};
