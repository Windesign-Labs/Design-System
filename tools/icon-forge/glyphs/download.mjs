import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "download",
  kind: "line",
  tags: ["save", "export"],
  shapes: [
    line([12, 3.5], [12, 15]),
    path([[7.5, 10.5], [12, 15, 0.75], [16.5, 10.5]]),
    path([[3.5, 15.5], [3.5, 20.5, 3.5], [20.5, 20.5, 3.5], [20.5, 15.5]], { tone: "secondary" }),
  ],
};
