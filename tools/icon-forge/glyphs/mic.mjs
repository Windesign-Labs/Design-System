import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "mic",
  tags: ["microphone", "voice", "record"],
  shapes: [
    rect(8.5, 2.5, 7, 12, 3.5, { fill: true }),
    raw("M5 11.5A7 7 0 0 0 19 11.5", { tone: "secondary" }),
    line([12, 18.5], [12, 21.5]),
  ],
};
