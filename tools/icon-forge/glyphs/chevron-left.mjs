import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chevron-left",
  kind: "line",
  tags: ["back", "caret"],
  shapes: [
    path([[15, 5.5], [8.5, 12, 0.75], [15, 18.5]]),
  ],
};
