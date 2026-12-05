import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "upload",
  kind: "line",
  tags: ["import", "send"],
  shapes: [
    line([12, 15], [12, 3.5]),
    path([[7.5, 8], [12, 3.5, 0.75], [16.5, 8]]),
    path([[3.5, 15.5], [3.5, 20.5, 3.5], [20.5, 20.5, 3.5], [20.5, 15.5]], { tone: "secondary" }),
  ],
};
