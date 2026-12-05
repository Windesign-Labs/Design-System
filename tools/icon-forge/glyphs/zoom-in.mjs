import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "zoom-in",
  tags: ["magnify", "enlarge"],
  shapes: [
    circle(11, 11, 8.25, { fill: true }),
    line([16.9, 16.9], [21.25, 21.25], { solidWidth: 2.5 }),
    line([11, 8], [11, 14], { tone: "secondary", solid: "cut" }),
    line([8, 11], [14, 11], { tone: "secondary", solid: "cut" }),
  ],
};
