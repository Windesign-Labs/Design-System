import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "plus",
  kind: "line",
  tags: ["add", "new"],
  shapes: [
    line([12, 4.5], [12, 19.5], { tone: "secondary" }),
    line([4.5, 12], [19.5, 12]),
  ],
};
