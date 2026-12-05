import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "log-in",
  kind: "line",
  tags: ["sign in", "enter"],
  shapes: [
    path([[14, 3.5], [20.5, 3.5, 4], [20.5, 20.5, 4], [14, 20.5]], { tone: "secondary" }),
    line([3.5, 12], [14.5, 12]),
    path([[10.5, 8], [14.5, 12, 0.75], [10.5, 16]]),
  ],
};
