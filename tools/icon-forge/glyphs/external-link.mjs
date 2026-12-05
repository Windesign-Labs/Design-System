import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "external-link",
  kind: "line",
  tags: ["open", "new tab"],
  shapes: [
    path([[10.5, 4.5], [3.5, 4.5, 4], [3.5, 20.5, 4], [19.5, 20.5, 4], [19.5, 13.5]], { tone: "secondary" }),
    line([11.5, 12.5], [20.5, 3.5]),
    path([[14.5, 3.5], [20.5, 3.5, 0.75], [20.5, 9.5]]),
  ],
};
