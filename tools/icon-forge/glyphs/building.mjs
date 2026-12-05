import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "building",
  tags: ["office", "company", "organisation"],
  shapes: [
    rect(5, 2.75, 14, 18.5, 3, { fill: true }),
    dot(9.5, 7.5, { tone: "secondary", solid: "cut" }),
    dot(14.5, 7.5, { tone: "secondary", solid: "cut" }),
    dot(9.5, 12, { tone: "secondary", solid: "cut" }),
    dot(14.5, 12, { tone: "secondary", solid: "cut" }),
    path([[10, 21.25], [10, 17, 1], [14, 17, 1], [14, 21.25]], { tone: "secondary", solid: "cut" }),
  ],
};
