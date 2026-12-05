import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "arrow-down",
  kind: "line",
  tags: ["bottom"],
  shapes: [
    line([12, 4], [12, 20], { tone: "secondary" }),
    path([[6, 14], [12, 20, 0.75], [18, 14]]),
  ],
};
