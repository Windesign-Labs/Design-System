import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "camera",
  tags: ["photo", "capture"],
  shapes: [
    rect(2.5, 6.25, 19, 14.5, 4, { fill: true }),
    circle(12, 13.25, 3.5, { tone: "secondary", solid: "cut" }),
    line([9.5, 3.25], [14.5, 3.25]),
  ],
};
