import { circle, dot, line, path, raw, rect } from "../forge.mjs";

export default {
  name: "droplet",
  tags: ["water", "liquid", "humidity"],
  shapes: [
    raw("M12 2.75C12 2.75 5.25 9.6 5.25 14.5A6.75 6.75 0 0 0 18.75 14.5C18.75 9.6 12 2.75 12 2.75Z", { fill: true }),
  ],
};
