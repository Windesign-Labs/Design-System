import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "map-pin",
  tags: ["location", "place", "address"],
  shapes: [
    raw("M12 21.5C12 21.5 4.75 15.6 4.75 9.75A7.25 7.25 0 0 1 19.25 9.75C19.25 15.6 12 21.5 12 21.5Z", { fill: true }),
    circle(12, 9.75, 2.5, { tone: "secondary", solid: "cut", fill: true }),
  ],
};
