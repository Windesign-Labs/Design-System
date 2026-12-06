import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "monitor",
  tags: ["screen", "desktop", "display"],
  shapes: [
    rect(2.5, 3.5, 19, 13.5, 4, { fill: true }),
    line([12, 17], [12, 20.5]),
    line([8, 20.75], [16, 20.75], { tone: "secondary" }),
  ],
};
