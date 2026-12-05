import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "bolt",
  tags: ["lightning", "flash", "quick"],
  shapes: [
    path([[13.5, 2.75, 0.6], [4.5, 13.5, 0.75], [11, 13.5, 0.6], [10.5, 21.25, 0.6], [19.5, 10.5, 0.75], [13, 10.5, 0.6]], { closed: true, fill: true }),
  ],
};
