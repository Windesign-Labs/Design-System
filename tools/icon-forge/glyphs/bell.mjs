import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "bell",
  tags: ["notification", "alert"],
  shapes: [
    // The dome is part of the drawing, so it stays round in every corner style.
    path([[5.25, 17.5, 2], [5.25, 2.75, 6.75, true], [18.75, 2.75, 6.75, true], [18.75, 17.5, 2]], { closed: true, fill: true }),
    line([3.25, 17.5], [20.75, 17.5]),
    line([10, 21.25], [14, 21.25], { tone: "secondary" }),
  ],
};
