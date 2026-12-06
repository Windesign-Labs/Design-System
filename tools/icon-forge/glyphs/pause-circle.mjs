import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "pause-circle",
  tags: ["hold", "stop"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    line([10, 9], [10, 15], { tone: "secondary", solid: "cut" }),
    line([14, 9], [14, 15], { tone: "secondary", solid: "cut" }),
  ],
};
