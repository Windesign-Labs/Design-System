import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "terminal",
  tags: ["console", "command", "cli"],
  shapes: [
    rect(2.5, 3.5, 19, 17, 4.5, { fill: true }),
    path([[7, 9], [10.5, 12, 0.5], [7, 15]], { tone: "secondary", solid: "cut" }),
    line([12.5, 15.5], [16.5, 15.5], { tone: "secondary", solid: "cut" }),
  ],
};
