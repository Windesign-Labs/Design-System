import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "credit-card",
  tags: ["payment", "card", "billing"],
  shapes: [
    rect(2.5, 4.75, 19, 14.5, 4, { fill: true }),
    line([2.5, 9.75], [21.5, 9.75], { tone: "secondary", not: ["solid"] }),
    line([0, 9.75], [24, 9.75], { only: ["solid"], solid: "cut" }),
    line([6.5, 15], [10, 15], { solid: "cut" }),
  ],
};
