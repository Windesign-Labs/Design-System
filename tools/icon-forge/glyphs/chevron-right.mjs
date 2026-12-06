import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chevron-right",
  kind: "line",
  tags: ["next", "caret"],
  shapes: [
    path([[9, 5.5], [15.5, 12, 0.75], [9, 18.5]]),
  ],
};
