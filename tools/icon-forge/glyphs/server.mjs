import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "server",
  tags: ["hosting", "rack"],
  shapes: [
    rect(3, 3, 18, 7.5, 3, { fill: true }),
    rect(3, 13.5, 18, 7.5, 3, { fill: true, tone: "secondary" }),
    dot(7, 6.75, { solid: "cut" }),
    dot(7, 17.25, { solid: "cut" }),
  ],
};
