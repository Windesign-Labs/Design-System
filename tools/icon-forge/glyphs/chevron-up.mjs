import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chevron-up",
  kind: "line",
  tags: ["collapse", "caret"],
  shapes: [
    path([[5.5, 15], [12, 8.5, 0.75], [18.5, 15]]),
  ],
};
