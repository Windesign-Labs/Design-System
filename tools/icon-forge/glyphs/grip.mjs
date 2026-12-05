import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "grip",
  kind: "line",
  tags: ["drag", "handle", "reorder"],
  shapes: [
    dot(9, 5),
    dot(15, 5, { tone: "secondary" }),
    dot(9, 12),
    dot(15, 12, { tone: "secondary" }),
    dot(9, 19),
    dot(15, 19, { tone: "secondary" }),
  ],
};
