import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "save",
  tags: ["floppy", "disk", "store"],
  shapes: [
    path([[3, 3, 4], [16, 3, 1], [21, 8, 1.5], [21, 21, 4], [3, 21, 4]], { closed: true, fill: true }),
    path([[8, 3], [8, 7.5, 1], [14.5, 7.5, 1], [14.5, 3]], { tone: "secondary", solid: "cut" }),
    path([[7.5, 21], [7.5, 14.5, 1.5], [16.5, 14.5, 1.5], [16.5, 21]], { tone: "secondary", solid: "cut" }),
  ],
};
