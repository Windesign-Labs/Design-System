import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "arrow-left",
  kind: "line",
  tags: ["back", "previous"],
  shapes: [
    line([20, 12], [4, 12], { tone: "secondary" }),
    path([[10, 6], [4, 12, 0.75], [10, 18]]),
  ],
};
