import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "more-vertical",
  kind: "line",
  tags: ["dots", "options", "kebab"],
  shapes: [
    dot(12, 5),
    dot(12, 12, { tone: "secondary" }),
    dot(12, 19),
  ],
};
