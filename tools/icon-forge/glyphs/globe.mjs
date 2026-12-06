import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "globe",
  tags: ["world", "web", "language"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    raw("M12 2.75C9.5 5.3 8.25 8.4 8.25 12C8.25 15.6 9.5 18.7 12 21.25C14.5 18.7 15.75 15.6 15.75 12C15.75 8.4 14.5 5.3 12 2.75Z", { tone: "secondary", solid: "cut" }),
    line([2.75, 12], [21.25, 12], { tone: "secondary", solid: "cut" }),
  ],
};
