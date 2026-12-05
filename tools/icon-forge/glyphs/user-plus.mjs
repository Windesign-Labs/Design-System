import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "user-plus",
  tags: ["invite", "add member"],
  shapes: [
    circle(10, 7, 4.25, { fill: true, tone: "secondary" }),
    path([[2.5, 21.25, 1.9], [2.5, 13.75, 5, true], [17.5, 13.75, 5, true], [17.5, 21.25, 1.9]], { closed: true, fill: true }),
    line([19, 3.5], [19, 8.5]),
    line([16.5, 6], [21.5, 6]),
  ],
};
