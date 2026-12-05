import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "arrow-up",
  kind: "line",
  tags: ["top"],
  shapes: [
    line([12, 20], [12, 4], { tone: "secondary" }),
    path([[6, 10], [12, 4, 0.75], [18, 10]]),
  ],
};
