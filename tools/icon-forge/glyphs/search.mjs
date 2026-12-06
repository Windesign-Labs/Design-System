import { circle, line, path } from "../forge.mjs";

export default {
  name: "search",
  tags: ["find", "magnifier", "lens"],
  shapes: [
    circle(11, 11, 8.25, { fill: true }),
    line([16.9, 16.9], [21.25, 21.25], { tone: "secondary", solidWidth: 2.5 }),
    // A glint, so the solid lens does not read as a plain dot.
    path([[6.5, 11], [6.5, 6.5, 4.5, true], [11, 6.5]], { only: ["solid"], solid: "cut" }),
  ],
};
