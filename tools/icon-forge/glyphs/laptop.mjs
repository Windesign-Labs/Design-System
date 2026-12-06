import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "laptop",
  tags: ["computer", "device"],
  shapes: [
    rect(4, 4, 16, 12, 3, { fill: true }),
    line([2.5, 19.75], [21.5, 19.75], { tone: "secondary" }),
  ],
};
