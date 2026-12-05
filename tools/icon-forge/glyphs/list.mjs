import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "list",
  kind: "line",
  tags: ["bullets", "items", "menu"],
  shapes: [
    dot(4.5, 6, { tone: "secondary" }),
    dot(4.5, 12, { tone: "secondary" }),
    dot(4.5, 18, { tone: "secondary" }),
    line([9, 6], [20.5, 6]),
    line([9, 12], [20.5, 12]),
    line([9, 18], [20.5, 18]),
  ],
};
