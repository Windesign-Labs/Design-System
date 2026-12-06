import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "refresh",
  kind: "line",
  tags: ["reload", "sync", "retry"],
  shapes: [
    raw("M20.25 12A8.25 8.25 0 0 1 5.3 16.8"),
    raw("M3.75 12A8.25 8.25 0 0 1 18.7 7.2", { tone: "secondary" }),
    path([[18.75, 2.75], [18.75, 7.25, 0.5], [14.25, 7.25]], { tone: "secondary" }),
    path([[5.25, 21.25], [5.25, 16.75, 0.5], [9.75, 16.75]]),
  ],
};
