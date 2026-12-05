import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "eye-off",
  tags: ["hide", "hidden", "invisible"],
  shapes: [
    raw("M2.5 12C4.6 7.9 8.1 5.5 12 5.5C15.9 5.5 19.4 7.9 21.5 12C19.4 16.1 15.9 18.5 12 18.5C8.1 18.5 4.6 16.1 2.5 12Z", { fill: true }),
    circle(12, 12, 3, { tone: "secondary", solid: "cut" }),
    line([4, 4], [20, 20], { not: ["solid"] }),
    line([3, 3], [21, 21], { only: ["solid"], solid: "cut", solidWidth: 2.5 }),
  ],
};
