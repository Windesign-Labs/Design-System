import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "calendar-check",
  tags: ["booked", "scheduled", "event"],
  shapes: [
    rect(3, 4.25, 18, 17.25, 4.5, { fill: true }),
    line([8, 2.5], [8, 6.25]),
    line([16, 2.5], [16, 6.25]),
    path([[8.75, 13.5], [11, 15.75, 0.5], [15.25, 11.25]], { tone: "secondary", solid: "cut" }),
  ],
};
