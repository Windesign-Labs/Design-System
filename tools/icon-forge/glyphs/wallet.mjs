import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "wallet",
  tags: ["money", "payment", "balance"],
  shapes: [
    rect(2.5, 5, 19, 15, 4.5, { fill: true }),
    path([[21.5, 10.5], [16, 10.5, 2], [16, 14.5, 2], [21.5, 14.5]], { tone: "secondary", solid: "cut" }),
  ],
};
