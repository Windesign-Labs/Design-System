import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "bookmark",
  tags: ["save", "read later"],
  shapes: [
    path([[5.5, 2.75, 3.5], [18.5, 2.75, 3.5], [18.5, 21.25, 1], [12, 17, 1], [5.5, 21.25, 1]], { closed: true, fill: true }),
  ],
};
