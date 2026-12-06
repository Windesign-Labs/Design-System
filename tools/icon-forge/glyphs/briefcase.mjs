import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "briefcase",
  tags: ["work", "job", "business"],
  shapes: [
    rect(2.5, 7, 19, 13.5, 4, { fill: true }),
    path([[8.5, 7], [8.5, 3.25, 2], [15.5, 3.25, 2], [15.5, 7]]),
    line([2.5, 12.5], [21.5, 12.5], { tone: "secondary", not: ["solid"] }),
    line([9.5, 12.5], [14.5, 12.5], { only: ["solid"], solid: "cut" }),
  ],
};
