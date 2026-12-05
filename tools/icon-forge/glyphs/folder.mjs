import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "folder",
  tags: ["directory", "files"],
  shapes: [
    path([[2.75, 4.25, 3], [9.25, 4.25, 1.5], [11.75, 7.25, 1.5], [21.25, 7.25, 3.5], [21.25, 19.75, 4], [2.75, 19.75, 4]], { closed: true, fill: true }),
    line([2.75, 11.25], [21.25, 11.25], { tone: "secondary", not: ["solid"] }),
  ],
};
