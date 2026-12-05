import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "grid",
  tags: ["dashboard", "apps", "layout"],
  shapes: [
    rect(3, 3, 7.5, 7.5, 2.5, { fill: true }),
    rect(13.5, 3, 7.5, 7.5, 2.5, { fill: true, tone: "secondary" }),
    rect(3, 13.5, 7.5, 7.5, 2.5, { fill: true, tone: "secondary" }),
    rect(13.5, 13.5, 7.5, 7.5, 2.5, { fill: true }),
  ],
};
