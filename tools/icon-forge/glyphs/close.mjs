import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "close",
  kind: "line",
  tags: ["x", "cancel", "cross"],
  shapes: [
    line([6, 6], [18, 18]),
    line([18, 6], [6, 18], { tone: "secondary" }),
  ],
};
