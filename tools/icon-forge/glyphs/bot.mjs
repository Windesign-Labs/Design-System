import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "bot",
  tags: ["robot", "ai", "assistant"],
  shapes: [
    rect(3.5, 8, 17, 12.5, 4.5, { fill: true }),
    line([12, 4], [12, 8]),
    dot(12, 3.5),
    dot(9, 14.25, { tone: "secondary", solid: "cut" }),
    dot(15, 14.25, { tone: "secondary", solid: "cut" }),
  ],
};
