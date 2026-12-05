import { path, rect } from "../forge.mjs";

export default {
  name: "mail",
  tags: ["email", "envelope", "inbox", "message"],
  shapes: [
    rect(2.5, 4.25, 19, 15.5, 4.5, { fill: true }),
    path([[6.75, 9.25], [12, 13.25, 2.5], [17.25, 9.25]], { tone: "secondary", solid: "cut" }),
  ],
};
