import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "image",
  tags: ["photo", "picture"],
  shapes: [
    rect(2.75, 3.75, 18.5, 16.5, 4.5, { fill: true }),
    circle(8.25, 9, 1.5, { tone: "secondary", solid: "cut", fill: true }),
    path([[3.5, 17.5], [8.5, 13, 1.5], [12, 16, 1.5], [15.5, 13, 1.5], [20.5, 17]], { tone: "secondary", solid: "cut" }),
  ],
};
