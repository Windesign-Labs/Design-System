import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "clock",
  tags: ["time", "history"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    path([[12, 7], [12, 12, 0.5], [15.25, 14]], { tone: "secondary", solid: "cut" }),
  ],
};
