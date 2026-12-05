import { circle, path } from "../forge.mjs";

export default {
  name: "user",
  tags: ["person", "account", "profile", "avatar"],
  shapes: [
    circle(12, 7, 4.25, { fill: true, tone: "secondary" }),
    // The shoulder curve is part of the drawing, so it stays round even in sharp.
    path([[4.5, 21.25, 1.9], [4.5, 13.75, 5, true], [19.5, 13.75, 5, true], [19.5, 21.25, 1.9]], { closed: true, fill: true }),
  ],
};
