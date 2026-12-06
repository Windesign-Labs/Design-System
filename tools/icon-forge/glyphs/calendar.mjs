import { line, rect } from "../forge.mjs";

export default {
  name: "calendar",
  tags: ["date", "schedule", "event", "day"],
  shapes: [
    rect(3, 4.25, 18, 17.25, 4.5, { fill: true }),
    line([3, 10.5], [21, 10.5], { tone: "secondary", not: ["solid"] }),
    line([7.25, 10.5], [16.75, 10.5], { only: ["solid"], solid: "cut" }),
    line([8, 2.5], [8, 6.25]),
    line([16, 2.5], [16, 6.25]),
  ],
};
