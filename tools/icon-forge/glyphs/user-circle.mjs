import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "user-circle",
  tags: ["account", "profile", "avatar"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    circle(12, 9.5, 3, { tone: "secondary", solid: "cut", fill: true }),
    raw("M6 18.6C7.2 16.4 9.4 15.25 12 15.25C14.6 15.25 16.8 16.4 18 18.6", { tone: "secondary", solid: "cut" }),
  ],
};
