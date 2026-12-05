import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "play",
  tags: ["start", "run"],
  shapes: [
    path([[6.5, 4, 2], [19.5, 12, 2], [6.5, 20, 2]], { closed: true, fill: true }),
  ],
};
