import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "check-circle",
  tags: ["success", "done"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    path([[8, 12.25], [10.75, 15, 0.5], [16, 9.25]], { tone: "secondary", solid: "cut" }),
  ],
};
