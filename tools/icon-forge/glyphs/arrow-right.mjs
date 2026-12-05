import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "arrow-right",
  kind: "line",
  tags: ["next", "forward"],
  shapes: [
    line([4, 12], [20, 12], { tone: "secondary" }),
    path([[14, 6], [20, 12, 0.75], [14, 18]]),
  ],
};
