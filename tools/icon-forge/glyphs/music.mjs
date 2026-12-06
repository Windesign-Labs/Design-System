import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "music",
  tags: ["audio", "song", "note"],
  shapes: [
    circle(6.5, 17.5, 2.75, { fill: true }),
    circle(17.5, 15.5, 2.75, { fill: true }),
    path([[9.25, 17.5], [9.25, 5.5, 1], [20.25, 3.5, 1], [20.25, 15.5]], { tone: "secondary" }),
  ],
};
