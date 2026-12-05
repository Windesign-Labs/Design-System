import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "alert-triangle",
  tags: ["warning", "caution"],
  shapes: [
    path([[12, 3, 1.5], [21.5, 19.75, 1.5], [2.5, 19.75, 1.5]], { closed: true, fill: true }),
    line([12, 9.5], [12, 13.5], { tone: "secondary", solid: "cut" }),
    dot(12, 16.5, { tone: "secondary", solid: "cut" }),
  ],
};
