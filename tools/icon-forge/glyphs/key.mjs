import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "key",
  kind: "line",
  tags: ["password", "access", "secret"],
  shapes: [
    circle(7.5, 16.5, 4.25),
    line([10.6, 13.4], [20.5, 3.5]),
    line([16.75, 7.25], [19.5, 10], { tone: "secondary" }),
  ],
};
