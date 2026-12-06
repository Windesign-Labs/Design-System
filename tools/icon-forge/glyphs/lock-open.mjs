import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "lock-open",
  tags: ["unlock", "unsecure"],
  shapes: [
    rect(4.5, 10.25, 15, 11, 4, { fill: true }),
    path([[8, 10.25], [8, 2.75, 4, true], [16, 2.75, 4, true], [16, 5.5]], { solidWidth: 2 }),
    line([12, 14.5], [12, 17], { tone: "secondary", solid: "cut" }),
  ],
};
