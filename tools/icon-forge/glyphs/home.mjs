import { path } from "../forge.mjs";

export default {
  name: "home",
  tags: ["house", "dashboard", "start"],
  shapes: [
    path([[12, 2.75, 2.5], [21.25, 10.25, 3], [21.25, 21.25, 4.5], [2.75, 21.25, 4.5], [2.75, 10.25, 3]], { closed: true, fill: true }),
    // The door is a line in the outline tones and a real opening in solid.
    path([[9.25, 21.25], [9.25, 15.5, 2], [14.75, 15.5, 2], [14.75, 21.25]], { tone: "secondary", not: ["solid"] }),
    path([[9.5, 23], [9.5, 15.5, 2], [14.5, 15.5, 2], [14.5, 23]], { only: ["solid"], solid: "cut", fill: true }),
  ],
};
