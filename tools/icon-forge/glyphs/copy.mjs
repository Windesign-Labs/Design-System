import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "copy",
  tags: ["duplicate", "clipboard"],
  shapes: [
    rect(8.75, 8.75, 12.5, 12.5, 3.5, { fill: true }),
    path([[6, 15.25], [2.75, 15.25, 3], [2.75, 2.75, 3.5], [15.25, 2.75, 3.5], [15.25, 6]], { tone: "secondary" }),
  ],
};
