import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "arrow-up-right",
  kind: "line",
  tags: ["open", "external", "diagonal"],
  shapes: [
    line([6.5, 17.5], [17.5, 6.5], { tone: "secondary" }),
    path([[8.5, 6.5], [17.5, 6.5, 0.75], [17.5, 15.5]]),
  ],
};
