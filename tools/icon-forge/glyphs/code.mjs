import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "code",
  kind: "line",
  tags: ["developer", "html", "brackets"],
  shapes: [
    path([[8, 6.5], [2.75, 12, 0.75], [8, 17.5]]),
    path([[16, 6.5], [21.25, 12, 0.75], [16, 17.5]]),
    line([13.75, 4.5], [10.25, 19.5], { tone: "secondary" }),
  ],
};
