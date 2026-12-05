import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "sliders",
  kind: "line",
  tags: ["settings", "adjust", "filters"],
  shapes: [
    line([3.5, 7], [12.75, 7]),
    line([17.25, 7], [20.5, 7]),
    circle(15, 7, 2.25, { tone: "secondary" }),
    line([3.5, 17], [6.75, 17]),
    line([11.25, 17], [20.5, 17]),
    circle(9, 17, 2.25, { tone: "secondary" }),
  ],
};
