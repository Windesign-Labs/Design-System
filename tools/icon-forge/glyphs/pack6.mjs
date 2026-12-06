// Leftovers that are flips of existing icons, plus the ear.
import { W, F, SC, maker, mirrored } from "./kit.mjs";
import pack from "./pack.mjs";
import toggle from "./toggle.mjs";
const old = Object.fromEntries(pack.map((x) => [x.name, x]));
const { out, g, ln } = maker();
g("ear", ["hearing", "listen", "audio"], [W("M7 9.5A5.5 5.5 0 0 1 18 9.5C18 13 15 13.5 14.5 16.5C14.2 19 12.5 20.75 10.5 20.75C8.5 20.75 7.25 19.5 7.25 17.75C7.25 15 7 12.5 7 9.5Z", F), W("M10 10A2.5 2.5 0 0 1 15 10C15 11.5 13.5 12 13 13", SC)]);
g("toggle-off", ["switch", "off", "disabled"], [mirrored(toggle.shapes)]);
ln("ban-2", ["block", "forbidden", "no"], [mirrored(old.ban.shapes)]);
ln("future", ["redo", "later", "reminder", "clockwise"], [mirrored(old.history.shapes)]);
export default out;
