import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "flag",
  tags: ["report", "mark", "milestone"],
  shapes: [
    line([5, 2.75], [5, 21.25], { tone: "secondary" }),
    path([[5, 4], [19.5, 4, 2], [16, 9.25, 1], [19.5, 14.5, 2], [5, 14.5]], { closed: true, fill: true }),
  ],
};
