import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "check-square",
  tags: ["checkbox", "done", "task"],
  shapes: [
    rect(3, 3, 18, 18, 5, { fill: true }),
    path([[8, 12.25], [10.75, 15, 0.5], [16, 9.25]], { tone: "secondary", solid: "cut" }),
  ],
};
