import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "question-circle",
  tags: ["help", "support", "faq"],
  shapes: [
    circle(12, 12, 9.25, { fill: true }),
    raw("M9.5 9.5A2.5 2.5 0 1 1 13.2 11.7C12.5 12.1 12 12.6 12 13.5", { tone: "secondary", solid: "cut" }),
    dot(12, 16.5, { tone: "secondary", solid: "cut" }),
  ],
};
