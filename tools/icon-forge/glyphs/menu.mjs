import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "menu",
  kind: "line",
  tags: ["hamburger", "navigation"],
  shapes: [
    line([3.5, 6], [20.5, 6]),
    line([3.5, 12], [20.5, 12], { tone: "secondary" }),
    line([3.5, 18], [20.5, 18]),
  ],
};
