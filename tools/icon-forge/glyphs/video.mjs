import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "video",
  tags: ["camera", "call", "record"],
  shapes: [
    rect(2.5, 5.75, 13, 12.5, 4, { fill: true }),
    path([[15.5, 10.5], [21.5, 7.25, 1], [21.5, 16.75, 1], [15.5, 13.5]], { closed: true, fill: true, tone: "secondary" }),
  ],
};
