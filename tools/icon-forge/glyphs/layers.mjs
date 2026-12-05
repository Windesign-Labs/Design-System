import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "layers",
  tags: ["stack", "levels"],
  shapes: [
    path([[12, 3, 1], [21.25, 8.25, 1], [12, 13.5, 1], [2.75, 8.25, 1]], { closed: true, fill: true }),
    path([[2.75, 12.5], [12, 17.75, 1], [21.25, 12.5]], { tone: "secondary" }),
    path([[2.75, 16], [12, 21.25, 1], [21.25, 16]], { tone: "secondary" }),
  ],
};
