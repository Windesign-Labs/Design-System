import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "pause",
  tags: ["hold"],
  shapes: [
    rect(5, 4, 5, 16, 2, { fill: true }),
    rect(14, 4, 5, 16, 2, { fill: true, tone: "secondary" }),
  ],
};
