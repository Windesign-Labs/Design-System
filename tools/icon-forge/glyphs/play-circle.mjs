import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "play-circle",
  tags: ["start", "video"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    path([[10, 8.25, 1], [16, 12, 1], [10, 15.75, 1]], { closed: true, fill: true, tone: "secondary", solid: "cut" }),
  ],
};
