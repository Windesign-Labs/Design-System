import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "chat",
  tags: ["message", "comment", "bubble"],
  shapes: [
    path([[2.75, 4, 4.5], [21.25, 4, 4.5], [21.25, 17.25, 4.5], [12.5, 17.25], [7.5, 21.25, 1], [7.5, 17.25], [2.75, 17.25, 4.5]], { closed: true, fill: true }),
    line([8, 9], [16, 9], { tone: "secondary", solid: "cut" }),
    line([8, 13], [13, 13], { tone: "secondary", solid: "cut" }),
  ],
};
