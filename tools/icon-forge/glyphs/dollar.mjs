import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "dollar",
  kind: "line",
  tags: ["money", "price", "currency"],
  shapes: [
    line([12, 2.75], [12, 21.25], { tone: "secondary" }),
    raw("M16.5 7.75C16.5 6.1 14.5 5.25 12 5.25C9.5 5.25 7.5 6.3 7.5 8.4C7.5 13 16.5 10.9 16.5 15.6C16.5 17.7 14.5 18.75 12 18.75C9.5 18.75 7.5 17.9 7.5 16.25"),
  ],
};
