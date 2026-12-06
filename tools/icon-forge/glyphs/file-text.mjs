import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "file-text",
  tags: ["document", "notes", "article"],
  shapes: [
    path([[5, 2.75, 3.5], [13.5, 2.75], [19, 8.25], [19, 21.25, 3.5], [5, 21.25, 3.5]], { closed: true, fill: true }),
    path([[13.5, 2.75], [13.5, 8.25, 1.5], [19, 8.25]], { tone: "secondary", solid: "cut" }),
    line([8.5, 13], [15.5, 13], { tone: "secondary", solid: "cut" }),
    line([8.5, 17], [13, 17], { tone: "secondary", solid: "cut" }),
  ],
};
