import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "shopping-cart",
  tags: ["cart", "buy", "checkout"],
  shapes: [
    path([[5.75, 7], [20.75, 7, 2], [18.75, 15.5, 2], [7.5, 15.5, 2]], { closed: true, fill: true }),
    path([[2.5, 3.5], [4.75, 3.5, 1], [5.75, 7]]),
    dot(9, 19.5, { tone: "secondary" }),
    dot(17, 19.5, { tone: "secondary" }),
  ],
};
