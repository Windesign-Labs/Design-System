import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "gift",
  tags: ["present", "reward", "offer"],
  shapes: [
    rect(4, 11, 16, 10.25, 3.5, { fill: true }),
    rect(2.75, 6.75, 18.5, 4.25, 1.5, { fill: true }),
    line([12, 6.75], [12, 21.25], { tone: "secondary", solid: "cut" }),
    raw("M12 6.75C10.5 3 6.5 2.75 6.75 5.25C6.9 6.5 9 6.75 12 6.75C15 6.75 17.1 6.5 17.25 5.25C17.5 2.75 13.5 3 12 6.75Z", { tone: "secondary" }),
  ],
};
