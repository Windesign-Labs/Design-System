import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "maximize",
  kind: "line",
  tags: ["fullscreen", "expand"],
  shapes: [
    path([[3.5, 9], [3.5, 3.5, 2], [9, 3.5]]),
    path([[15, 3.5], [20.5, 3.5, 2], [20.5, 9]], { tone: "secondary" }),
    path([[20.5, 15], [20.5, 20.5, 2], [15, 20.5]]),
    path([[9, 20.5], [3.5, 20.5, 2], [3.5, 15]], { tone: "secondary" }),
  ],
};
