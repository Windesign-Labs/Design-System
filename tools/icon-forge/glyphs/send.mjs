import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "send",
  tags: ["paper plane", "submit", "message"],
  shapes: [
    path([[3.25, 3.75, 0.9], [21.25, 12, 0.9], [3.25, 20.25, 0.9], [6.75, 12, 0.6]], { closed: true, fill: true }),
    line([6.75, 12], [12.5, 12], { tone: "secondary", solid: "cut" }),
  ],
};
