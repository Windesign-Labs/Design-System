import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "edit",
  tags: ["pencil", "write", "modify"],
  shapes: [
    path([[4, 20, 0.5], [4.75, 15.5, 1], [15.75, 4.5, 1.5], [19.5, 8.25, 1.5], [8.5, 19.25, 1]], { closed: true, fill: true }),
    line([13.5, 6.75], [17.25, 10.5], { tone: "secondary", solid: "cut" }),
  ],
};
