// More icons made from other icons: badges, labels, scans, containers.
import * as single from "./index.mjs";
import pack from "./pack.mjs";
import pack2 from "./pack2.mjs";
import pack3 from "./pack3.mjs";
import pack4 from "./pack4.mjs";
import pack5 from "./pack5.mjs";
import pack6 from "./pack6.mjs";
import pack7 from "./pack7.mjs";
import health from "./health.mjs";
import charts from "./charts.mjs";
import { MARKS, badge, badgeWith, labelled, contained, slashed, scaled } from "../compose.mjs";
import { line, path } from "../forge.mjs";

export const drawn = [...Object.values(single), ...pack, ...pack2, ...pack3, ...pack4, ...pack5, ...pack6, ...pack7, ...health, ...charts];
const base = Object.fromEntries(drawn.map((g) => [g.name, g]));
const [bx, by] = [18, 18];
const diag = (sx) => [line([bx + 2.5 * sx, by - 2.5], [bx - 2.5 * sx, by + 2.5]), path([[bx - 2.5 * sx, by - 1.25], [bx - 2.5 * sx, by + 2.5, 0.4], [bx + 1.25 * sx, by + 2.5]])];
Object.assign(MARKS, {
  "arrow-down-left": diag(1),
  "arrow-down-right": diag(-1),
  droplet: scaled(base.droplet.shapes, 0.4, [12, 12], [bx, by]),
});

const BADGES = {
  bell: ["dot", "snooze"], alarm: ["snooze"], "user-circle": ["sparkle"], background: ["sparkle"], brain: ["sparkle"], chip: ["sparkle"],
  cursor: ["sparkle"], maximize: ["sparkle"], "head-side": ["sparkle", "plus"], "paint-brush": ["sparkle"], images: ["sparkle"],
  playlist: ["sparkle", "plus", "check", "arrow-down", "arrow-up", "pause", "play", "search", "user"], prompt: ["sparkle"],
  translate: ["sparkle"], "audio-bars": ["sparkle", "dot"], bot: ["settings"], upscale: ["sparkle"], inbox: ["arrow-down", "arrow-up"],
  message: ["user"], code: ["plus", "refresh"], container: ["arrow-down", "arrow-up"], braces: ["check", "plus", "minus"],
  wifi: ["alert"], eyedropper: ["plus", "minus", "droplet"], clipboard: ["arrow-down-left", "arrow-down-right"], file: ["chart"],
  copy: ["check"], gift: ["star"], spreadsheet: ["refresh"], wrench: ["alert"], certificate: ["check"], globe: ["clock", "lock"],
  calendar: ["clock"], token: ["refresh", "check"], tokens: ["alert"], shield: ["lock"], bus: ["bolt"], car: ["bolt"], "gauge-chart": ["clock"],
};
const WITH = [
  ["file", "video"], ["shield", "star"], ["message", "video"],
  ["ac-unit", "sun", "ac-heat"], ["ac-unit", "leaf", "ac-leaf"], ["ac-unit", "droplet", "ac-water"], ["cloud", "bot"], ["database", "hexagon", "database-vector"],
  ["truck", "trash"], ["cloud", "server"], ["code", "translate"], ["globe", "sitemap", "globe-network"], ["file", "music"], ["folder", "cloud"],
  ["folder", "git-branch", "folder-git"], ["message", "bot"], ["map", "map-pin", "map-location"], ["lock", "link"], ["shield", "bug"], ["user", "bot"],
  ["user", "edit"], ["wallet", "link"], ["list", "music"],
];
const out = [];
for (const [name, marks] of Object.entries(BADGES)) for (const m of marks) out.push(badge(base[name], m));
for (const [a, b, name] of WITH) out.push(badgeWith(base[a], base[b], name));
for (const t of ["PDF", "JPG", "PNG", "SVG", "CSS", "CSV", "HTML", "SQL", "XML", "ZIP", "RX"]) out.push(labelled(base.file, t, `file-${t.toLowerCase()}`, 16.5, t.length > 3 ? 3.6 : 4.4));
out.push(labelled(base.folder, "ZIP", "folder-zip", 14.5), labelled(base.clipboard, "RX", "clipboard-rx", 14.5));
out.push(slashed(base.siren));
for (const n of ["franc", "ruble", "command"]) out.push(contained("circle", base[n]), contained("square", base[n]));
for (const n of ["rss", "repeat", "trend-down"]) out.push(contained("square", base[n]));
for (const n of ["power", "chevron-up", "chevron-down"]) out.push(contained("circle", base[n]));

const hasBody = (shapes) => shapes.some((s) => s.fill && s.solid !== "cut");
const frame = base.scan.shapes.slice(0, 4);
/** The icon inside scan corners, e.g. scanned(file) is file-scan. */
function scanned(b, name = `${b.name}-scan`) {
  const shapes = [...frame, ...scaled(b.shapes.filter((s) => !s.only), 0.58)];
  return { name, tags: [...b.tags, "scan", "detect", b.name], made: `scanned(${b.name})`, shapes, ...(hasBody(shapes) ? {} : { kind: "line" }) };
}
for (const n of ["camera", "file", "eye", "fingerprint"]) out.push(scanned(base[n]));
out.push(scanned(base.text, "scan-text"));
out.push(badge(out.at(-1), "sparkle"));

/** One thing turned into another, e.g. text to image. */
function convert(a, b) {
  const part = (x, to) => scaled(x.shapes.filter((s) => !s.only), 0.5, [12, 12], to);
  const shapes = [...part(a, [7.5, 7.5]), ...part(b, [16.5, 16.5]), path([[13.5, 6], [18, 6, 2.5], [18, 10.5]], { tone: "secondary" }), path([[15.75, 8.5], [18, 10.75, 0.3], [20.25, 8.5]], { tone: "secondary" })];
  return { name: `${a.name}-to-${b.name}`, tags: ["ai", "convert", "generate", a.name, b.name], made: `convert(${a.name}, ${b.name})`, shapes, ...(hasBody(shapes) ? {} : { kind: "line" }) };
}
for (const [a, b] of [["image", "video"], ["text", "image"], ["text", "video"], ["text", "volume"], ["mic", "text"]]) out.push(convert(base[a], base[b]));

export default out;
