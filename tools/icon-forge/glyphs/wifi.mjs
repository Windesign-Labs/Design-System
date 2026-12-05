import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "wifi",
  kind: "line",
  tags: ["network", "signal", "internet"],
  shapes: [
    raw("M2.75 9A13.5 13.5 0 0 1 21.25 9", { tone: "secondary" }),
    raw("M6 12.75A9 9 0 0 1 18 12.75"),
    raw("M9.25 16.25A4.5 4.5 0 0 1 14.75 16.25"),
    dot(12, 19.75),
  ],
};
