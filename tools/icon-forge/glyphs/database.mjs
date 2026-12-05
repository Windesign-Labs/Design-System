import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "database",
  tags: ["storage", "data", "sql"],
  shapes: [
    raw("M4 6.25C4 4.3 7.6 2.75 12 2.75C16.4 2.75 20 4.3 20 6.25V17.75C20 19.7 16.4 21.25 12 21.25C7.6 21.25 4 19.7 4 17.75Z", { fill: true }),
    raw("M4 6.25C4 8.2 7.6 9.75 12 9.75C16.4 9.75 20 8.2 20 6.25", { tone: "secondary", solid: "cut" }),
    raw("M4 12C4 13.95 7.6 15.5 12 15.5C16.4 15.5 20 13.95 20 12", { tone: "secondary", solid: "cut" }),
  ],
};
