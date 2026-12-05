import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "log-out",
  kind: "line",
  tags: ["sign out", "exit"],
  shapes: [
    path([[10, 3.5], [3.5, 3.5, 4], [3.5, 20.5, 4], [10, 20.5]], { tone: "secondary" }),
    line([9.5, 12], [20.5, 12]),
    path([[16.5, 8], [20.5, 12, 0.75], [16.5, 16]]),
  ],
};
