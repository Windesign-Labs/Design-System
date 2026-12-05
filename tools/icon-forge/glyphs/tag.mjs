import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "tag",
  tags: ["label", "price", "category"],
  shapes: [
    path([[3, 3, 3], [12.25, 3, 1.5], [21, 11.75, 3], [11.75, 21, 3], [3, 12.25, 1.5]], { closed: true, fill: true }),
    dot(8, 8, { tone: "secondary", solid: "cut" }),
  ],
};
