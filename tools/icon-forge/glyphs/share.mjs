import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "share",
  tags: ["send", "social", "network"],
  shapes: [
    circle(18, 5, 2.75, { fill: true }),
    circle(6, 12, 2.75, { fill: true }),
    circle(18, 19, 2.75, { fill: true }),
    line([8.4, 10.6], [15.6, 6.4], { tone: "secondary" }),
    line([8.4, 13.4], [15.6, 17.6], { tone: "secondary" }),
  ],
};
