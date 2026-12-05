import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chevron-down",
  kind: "line",
  tags: ["expand", "caret", "dropdown"],
  shapes: [
    path([[5.5, 9], [12, 15.5, 0.75], [18.5, 9]]),
  ],
};
