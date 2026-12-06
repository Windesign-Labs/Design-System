import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "volume",
  tags: ["sound", "speaker", "audio"],
  shapes: [
    path([[3, 9.25, 1.5], [7, 9.25], [12, 4.75, 1], [12, 19.25, 1], [7, 14.75], [3, 14.75, 1.5]], { closed: true, fill: true }),
    raw("M15.5 9A4.5 4.5 0 0 1 15.5 15", { tone: "secondary" }),
    raw("M18 6A8.5 8.5 0 0 1 18 18", { tone: "secondary" }),
  ],
};
