import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "trash",
  tags: ["delete", "remove", "bin"],
  shapes: [
    path([[5.5, 6.5], [18.5, 6.5], [17.5, 21.25, 3.5], [6.5, 21.25, 3.5]], { closed: true, fill: true }),
    line([3.5, 6.5], [20.5, 6.5]),
    path([[9, 6.5], [9, 2.75, 1.5], [15, 2.75, 1.5], [15, 6.5]]),
    line([10, 11], [10, 16.5], { tone: "secondary", solid: "cut" }),
    line([14, 11], [14, 16.5], { tone: "secondary", solid: "cut" }),
  ],
};
