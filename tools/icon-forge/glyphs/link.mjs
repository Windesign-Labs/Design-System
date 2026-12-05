import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "link",
  kind: "line",
  tags: ["url", "chain", "attach"],
  shapes: [
    raw("M10 14A4.25 4.25 0 0 0 16 14L19.25 10.75A4.25 4.25 0 0 0 13.25 4.75L11.75 6.25"),
    raw("M14 10A4.25 4.25 0 0 0 8 10L4.75 13.25A4.25 4.25 0 0 0 10.75 19.25L12.25 17.75", { tone: "secondary" }),
  ],
};
