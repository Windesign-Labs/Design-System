import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chevrons-up-down",
  kind: "line",
  tags: ["select", "sort", "expand"],
  shapes: [
    path([[7.5, 9], [12, 4.5, 0.75], [16.5, 9]]),
    path([[7.5, 15], [12, 19.5, 0.75], [16.5, 15]], { tone: "secondary" }),
  ],
};
