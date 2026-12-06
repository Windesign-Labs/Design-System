import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "clipboard",
  tags: ["paste", "tasks", "list"],
  shapes: [
    rect(4.5, 4, 15, 17.25, 4, { fill: true }),
    rect(8.5, 2.5, 7, 3.5, 1.5),
    line([8.5, 11], [15.5, 11], { tone: "secondary", solid: "cut" }),
    line([8.5, 15], [13, 15], { tone: "secondary", solid: "cut" }),
  ],
};
