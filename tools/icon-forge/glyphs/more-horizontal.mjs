import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "more-horizontal",
  kind: "line",
  tags: ["dots", "options", "ellipsis"],
  shapes: [
    dot(5, 12),
    dot(12, 12, { tone: "secondary" }),
    dot(19, 12),
  ],
};
