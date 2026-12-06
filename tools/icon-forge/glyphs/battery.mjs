import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "battery",
  tags: ["power", "charge"],
  shapes: [
    rect(2.5, 7, 16, 10, 3.5, { fill: true }),
    line([21.25, 10.5], [21.25, 13.5]),
    line([6.5, 10.5], [6.5, 13.5], { tone: "secondary", solid: "cut" }),
    line([10.5, 10.5], [10.5, 13.5], { tone: "secondary", solid: "cut" }),
    line([14.5, 10.5], [14.5, 13.5], { tone: "secondary", solid: "cut" }),
  ],
};
