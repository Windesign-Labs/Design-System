import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "shield-check",
  tags: ["secure", "verified", "safe"],
  shapes: [
    raw("M12 2.75L19.5 5.75V11.5C19.5 16.1 16.4 19.6 12 21.25C7.6 19.6 4.5 16.1 4.5 11.5V5.75Z", { fill: true }),
    path([[8.5, 12], [11, 14.5, 0.5], [15.5, 9.5]], { tone: "secondary", solid: "cut" }),
  ],
};
