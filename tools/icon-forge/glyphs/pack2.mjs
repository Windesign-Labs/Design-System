// Second batch of base icons: alerts, appliances, spatial, arrows, transport, buildings.
import { C, D, L, P, W, R, S, SC, SCF, F, FS, CF, CFS, ring, sq, card, arc, poly, star, maker, label, rotated, mirrored, flipped, scaled } from "./kit.mjs";
import airplane from "./pack.mjs";
import home from "./home.mjs";
import bell from "./bell.mjs";
const old = Object.fromEntries(airplane.map((x) => [x.name, x]));
const { out, g, ln } = maker();

// Signs: an outline with a mark inside
const MARK = {
  alert: () => [L([12, 7.5], [12, 12.5], SC), D(12, 16.25, SC)],
  info: () => [D(12, 7.75, SC), L([12, 11.5], [12, 16.5], SC)],
  question: () => [W("M9.5 9.5A2.5 2.5 0 1 1 13.2 11.7C12.5 12.1 12 12.6 12 13.5", SC), D(12, 16.75, SC)],
};
const OUTLINE = {
  diamond: () => P([[12, 2.5, 1.5], [21.5, 12, 1.5], [12, 21.5, 1.5], [2.5, 12, 1.5]], CF),
  octagon: () => P(poly(12, 12, 10, 8, 1.5, 22.5), CF),
  seal: () => P(star(12, 12, 9.75, 8.1, 10, 1.2), CF),
  triangle: () => P([[12, 3, 1.5], [21.5, 19.75, 1.5], [2.5, 19.75, 1.5]], CF),
};
g("octagon", ["shape", "stop"], [OUTLINE.octagon()]);
g("seal", ["shape", "badge", "verified"], [OUTLINE.seal()]);
for (const [o, m] of [["diamond", "alert"], ["octagon", "alert"], ["seal", "alert"], ["seal", "info"], ["triangle", "info"], ["seal", "question"], ["triangle", "question"], ["diamond", "info"], ["octagon", "info"]])
  g(`${m}-${o}`, [m === "alert" ? "warning" : m, o, "sign"], [OUTLINE[o](), o === "triangle" ? scaled(MARK[m](), 0.85, [12, 12], [12, 13.25]) : scaled(MARK[m](), 0.9)]);
ln("alert", ["exclamation", "warning", "mark"], [L([12, 3.5], [12, 14]), D(12, 19.75)]);
ln("info", ["information", "mark", "about"], [D(12, 4.25), L([12, 9.5], [12, 20.5])]);
ln("question", ["help", "mark", "ask"], [scaled([W("M9.5 9.5A2.5 2.5 0 1 1 13.2 11.7C12.5 12.1 12 12.6 12 13.5")], 1.9, [12, 11], [12, 9.75]), D(12, 20)]);
g("skull", ["danger", "death", "poison"], [W("M12 2.75A8 8 0 0 0 4 10.75C4 13.3 5.1 15.3 7 16.6V19.25A2 2 0 0 0 9 21.25H15A2 2 0 0 0 17 19.25V16.6C18.9 15.3 20 13.3 20 10.75A8 8 0 0 0 12 2.75Z", F), C(9, 11, 1.5, SCF), C(15, 11, 1.5, SCF), L([10.5, 18], [10.5, 21.25], SC), L([13.5, 18], [13.5, 21.25], SC)]);
g("bell-ringing", ["notification", "alert", "ring"], [scaled(bell.shapes, 0.85, [12, 12], [12, 12.75]), W("M4.75 3.25C3.5 4.6 2.75 6.4 2.75 8.5", S), W("M19.25 3.25C20.5 4.6 21.25 6.4 21.25 8.5", S)]);
g("siren", ["alarm", "emergency", "police"], [P([[6.5, 17], [6.5, 7.5, 5.5, true], [17.5, 7.5, 5.5, true], [17.5, 17]], CF), R(4, 17, 16, 4, 1.5, F), L([12, 11.5], [12, 17], SC), L([12, 2.5], [12, 4.25], S), L([4, 4.5], [5.25, 5.75], S), L([20, 4.5], [18.75, 5.75], S)]);

// Appliances
const acBody = () => [R(2.5, 5, 19, 9, 3, F), L([6, 10.5], [18, 10.5], SC)];
g("ac-unit", ["air conditioner", "cooling", "ac"], [acBody()]);
g("ac", ["air conditioner", "cooling"], [acBody(), W("M7 17.5C7 19 6.5 20 5.5 20.75", S), L([12, 17.5], [12, 21], S), W("M17 17.5C17 19 17.5 20 18.5 20.75", S)]);
g("ac-fast", ["air conditioner", "cooling", "high"], [acBody(), L([7, 17.5], [5.5, 21.25], S), L([10.3, 17.5], [9.8, 21.25], S), L([13.7, 17.5], [14.2, 21.25], S), L([17, 17.5], [18.5, 21.25], S)]);
g("ac-slow", ["air conditioner", "cooling", "low"], [acBody(), L([12, 17.5], [12, 21], S)]);
const lampRays = (y) => [L([12, y], [12, y + 2], S), L([6.5, y - 0.75], [5.25, y + 1], S), L([17.5, y - 0.75], [18.75, y + 1], S)];
const ceiling = () => [L([12, 2.5], [12, 7.5]), W("M4.5 15A7.5 7.5 0 0 1 19.5 15Z", F), W("M9.5 15A2.5 2.5 0 0 0 14.5 15", S)];
g("ceiling-lamp", ["light", "lamp", "off"], [ceiling()]);
g("ceiling-lamp-on", ["light", "lamp"], [ceiling(), lampRays(19.5)]);
const floorLamp = () => [P([[8, 3, 1], [16, 3, 1], [18.5, 10.5, 1], [5.5, 10.5, 1]], CF), L([12, 10.5], [12, 21]), L([8, 21.25], [16, 21.25], S)];
g("floor-lamp", ["light", "lamp", "off"], [floorLamp()]);
g("floor-lamp-on", ["light", "lamp"], [floorLamp(), L([6.5, 13.5], [5.5, 15.5], S), L([17.5, 13.5], [18.5, 15.5], S)]);
const tableLamp = () => [P([[8.5, 3, 1], [15.5, 3, 1], [18.5, 11.5, 1], [5.5, 11.5, 1]], CF), L([12, 11.5], [12, 17]), R(7.5, 17, 9, 4.25, 1.5, FS)];
g("table-lamp", ["light", "lamp", "off"], [tableLamp()]);
g("table-lamp-on", ["light", "lamp"], [tableLamp(), L([4.5, 14], [3.25, 15.75], S), L([19.5, 14], [20.75, 15.75], S)]);
g("kettle", ["tea", "boil", "kitchen"], [P([[7, 6.5, 1], [17, 6.5, 1], [19, 20.75, 2.5], [5, 20.75, 2.5]], CF), W("M8.5 6.5A3.5 3.5 0 0 1 15.5 6.5"), W("M17.4 9.5H19.5A2 2 0 0 1 21.5 11.5V14", S), L([6.3, 11.5], [3, 8.5], S)]);
g("microwave", ["oven", "kitchen", "heat"], [R(2.5, 5, 19, 14, 3.5, F), R(5.5, 8, 9, 8, 1.5, SC), D(18, 9.5, SC), D(18, 14.5, SC)]);
g("projector", ["presentation", "beam", "cinema"], [R(2.5, 7.5, 19, 10, 3.5, F), C(15, 12.5, 2.75, SC), D(6.5, 12.5, SC), L([6, 17.5], [6, 20], S), L([18, 17.5], [18, 20], S)]);
g("refrigerator", ["fridge", "kitchen", "cold"], [R(5, 2.5, 14, 19, 3.5, F), L([5, 10], [19, 10], SC), L([8.5, 5.5], [8.5, 7.5], SC), L([8.5, 13], [8.5, 16], SC)]);
g("torch", ["flashlight", "light"], [P([[7, 3, 1], [17, 3, 1], [17, 7, 1], [14.5, 10.5, 1], [14.5, 21, 2], [9.5, 21, 2], [9.5, 10.5, 1], [7, 7, 1]], CF), L([12, 13], [12, 15.5], SC)]);
g("tv-old", ["television", "retro", "crt"], [R(2.5, 7, 19, 13.5, 4, F), P([[8, 2.75], [12, 7, 0.3], [16, 2.75]]), L([14.5, 7], [14.5, 20.5], SC), D(18, 11.5, SC), D(18, 15.5, SC)]);
g("washing-machine", ["laundry", "wash", "appliance"], [R(4, 2.5, 16, 19, 3.5, F), C(12, 13.5, 4.25, SC), D(8, 6, SC), L([11.5, 6], [16, 6], SC)]);
ln("rss", ["feed", "subscribe", "blog"], [D(5, 19), W("M4.5 12.5A7 7 0 0 1 11.5 19.5"), W("M4.5 5A14.5 14.5 0 0 1 19 19.5", S)]);

// Spatial
g("sphere", ["3d", "globe", "ball"], [ring(), W("M2.75 12C2.75 14.2 6.9 16 12 16C17.1 16 21.25 14.2 21.25 12", SC), W("M12 2.75C9.8 2.75 8 6.9 8 12C8 17.1 9.8 21.25 12 21.25", SC)]);
g("spatial-screen", ["ar", "vr", "panel"], [P([[3, 5.5, 2], [21, 7.5, 2], [21, 16.5, 2], [3, 18.5, 2]], CF), L([8, 21.25], [16, 21.25], S)]);
g("spatial-curved-screen", ["ar", "vr", "panel"], [W("M3 6.5C8.8 8.3 15.2 8.3 21 6.5V17.5C15.2 15.7 8.8 15.7 3 17.5Z", F), W("M7 20.75C10.2 20 13.8 20 17 20.75", S)]);
g("spatial-environment", ["ar", "vr", "world", "immersive"], [ring(), W("M3.5 15.5C8.5 13 15.5 13 20.5 15.5", SC), C(12, 8.75, 2, SCF)]);
g("spatial-mark", ["ar", "vr", "anchor", "pin"], [P([[12, 14.75, 1], [21, 17.75, 1], [12, 20.75, 1], [3, 17.75, 1]], CF), W("M12 13C12 13 8.25 9.9 8.25 6.75A3.75 3.75 0 0 1 15.75 6.75C15.75 9.9 12 13 12 13Z", FS)]);

// Arrows
const alignH = [L([12, 2.75], [12, 21.25], S), R(5, 5.5, 14, 5, 1.5, F), R(7.5, 13.5, 9, 5, 1.5, F)];
g("align-horizontal-center", ["align", "centre", "distribute"], [alignH]);
g("align-vertical-center", ["align", "centre", "distribute"], [rotated(alignH, 90)]);
const bigUp = [P([[12, 2.75, 1], [20.5, 11.5, 1], [15.5, 11.5, 0.5], [15.5, 20.5, 1.5], [8.5, 20.5, 1.5], [8.5, 11.5, 0.5], [3.5, 11.5, 1]], CF)];
for (const [n, d] of [["up", 0], ["up-right", 45], ["right", 90], ["down-right", 135], ["down", 180], ["down-left", 225], ["left", 270], ["up-left", 315]])
  g(`arrow-big-${n}`, ["arrow", "block", "direction"], [d % 90 ? scaled(rotated(bigUp, d), 0.95) : rotated(bigUp, d)]);
const bigTurn = [P([[13, 3, 1], [21.25, 10, 1], [13, 17, 1], [13, 13, 0.5], [10, 13, 2], [10, 20.5, 1], [4, 20.5, 1], [4, 7, 3], [13, 7, 0.5]], CF)];
g("arrow-big-turn-right", ["arrow", "block", "turn", "forward"], [bigTurn]);
g("arrow-big-turn-left", ["arrow", "block", "turn", "reply"], [mirrored(bigTurn)]);
ln("arrow-loop", ["loop", "cycle", "arrow"], [W("M3 15.5H14.5A4.25 4.25 0 1 0 10.25 11.25V20.5"), P([[7, 17.5], [10.25, 20.75, 0.5], [13.5, 17.5]], S)]);
const cLD = rotated(old["corner-down-right"].shapes, 90);
ln("corner-left-down", ["turn", "arrow"], [cLD]);
ln("corner-right-down", ["turn", "arrow"], [mirrored(cLD)]);
ln("corner-left-up", ["turn", "arrow"], [flipped(cLD)]);
ln("corner-right-up", ["turn", "arrow"], [flipped(mirrored(cLD))]);
const merge = [W("M5 3.5C5 9 12 9 12 14.5V20.5"), W("M19 3.5C19 9 12 9 12 14.5", S), P([[8.5, 17], [12, 20.5, 0.5], [15.5, 17]])];
ln("merge", ["join", "combine", "arrow"], [merge]);
ln("split", ["demerge", "fork", "divide", "arrow"], [flipped(merge)]);
const divert = [L([6, 13], [6, 3.5], S), W("M6 20.5V14C6 10 9 8 13 8H19.5"), P([[16, 4.5], [19.5, 8, 0.5], [16, 11.5]])];
ln("divert-right", ["turn", "detour", "arrow"], [divert]);
ln("divert-left", ["turn", "detour", "arrow"], [mirrored(divert)]);
ln("expand", ["maximize", "enlarge", "arrow"], [L([4, 20], [20, 4], S), P([[13.5, 4], [20, 4, 0.75], [20, 10.5]]), P([[4, 13.5], [4, 20, 0.75], [10.5, 20]])]);
ln("collapse", ["minimize", "shrink", "arrow"], [L([14, 10], [20.5, 3.5], S), P([[14, 4], [14, 10, 0.75], [20, 10]]), L([10, 14], [3.5, 20.5], S), P([[4, 14], [10, 14, 0.75], [10, 20]])]);
const quad = (shapes) => [0, 90, 180, 270].flatMap((d) => rotated(shapes, d));
ln("expand-all", ["maximize", "fullscreen", "arrows"], [quad([L([3.5, 3.5], [9.5, 9.5], S), P([[3.5, 8.5], [3.5, 3.5, 0.75], [8.5, 3.5]])])]);
ln("collapse-all", ["minimize", "arrows"], [quad([L([9.5, 9.5], [3.5, 3.5], S), P([[4.5, 9.5], [9.5, 9.5, 0.75], [9.5, 4.5]])])]);
ln("maximize-2", ["expand", "fullscreen"], [P([[14, 3.5], [20.5, 3.5, 2], [20.5, 10]]), P([[10, 20.5], [3.5, 20.5, 2], [3.5, 14]])]);
ln("minimize-2", ["shrink", "exit fullscreen"], [P([[14.5, 3.5], [14.5, 9.5, 2], [20.5, 9.5]]), P([[3.5, 14.5], [9.5, 14.5, 2], [9.5, 20.5]])]);
const half = [P([[3.5, 9], [20.5, 9, 0.5], [16, 4.5]]), P([[20.5, 15], [3.5, 15, 0.5], [8, 19.5]], S)];
ln("swap-half-horizontal", ["exchange", "switch", "transfer"], [half]);
ln("swap-half-vertical", ["exchange", "switch", "sort"], [rotated(half, 90)]);
ln("uturn-down", ["turn", "back", "arrow"], [rotated(old.undo.shapes, -90)]);
ln("uturn-up", ["turn", "back", "arrow"], [rotated(old.undo.shapes, 90)]);

// Transport
g("airplane-flying", ["flight", "travel", "plane"], [scaled(rotated(old.airplane.shapes, 45), 0.92)]);
g("airplane-takeoff", ["flight", "departure", "liftoff"], [scaled(rotated(old.airplane.shapes, 60), 0.72, [12, 12], [12, 10.5]), L([3, 20.75], [21, 20.75], S)]);
g("airplane-landing", ["flight", "arrival", "touchdown"], [scaled(rotated(old.airplane.shapes, 120), 0.72, [12, 12], [12, 10.5]), L([3, 20.75], [21, 20.75], S)]);
g("seat", ["chair", "airplane", "passenger"], [P([[6, 3, 1.5], [10, 3, 1.5], [11.5, 13, 1], [18, 13, 2], [18, 17, 2], [8, 17, 2]], CF), L([9, 17], [9, 21], S), L([17, 17], [17, 21], S), L([13, 9.5], [17, 9.5], S)]);
g("bus", ["transport", "vehicle", "public"], [R(4, 2.75, 16, 16, 3.5, F), L([4, 11.5], [20, 11.5], SC), D(7.5, 15, SC), D(16.5, 15, SC), L([7, 18.75], [7, 21.25], S), L([17, 18.75], [17, 21.25], S)]);
g("engine", ["car", "motor", "mechanic"], [R(6, 8, 11, 10, 2, F), L([9, 5], [14, 5]), L([11.5, 5], [11.5, 8]), P([[17, 11], [19.5, 11, 1], [21.25, 13, 1], [21.25, 16.5, 1], [17, 16.5]], S), L([2.75, 10.5], [2.75, 16], S), L([2.75, 13.25], [6, 13.25], S)]);
g("car-side", ["vehicle", "drive", "auto"], [P([[2.5, 12.5, 1.5], [6, 11.5, 1], [8.5, 7, 1.5], [15.5, 7, 1.5], [18.5, 11.5, 1], [21.5, 12.5, 1.5], [21.5, 16.5, 1.5], [2.5, 16.5, 1.5]], CF), C(7, 17, 2.25, FS), C(17, 17, 2.25, FS)]);
ln("bicycle", ["cycle", "bike", "ride"], [C(6, 15.5, 3.75), C(18, 15.5, 3.75), P([[6, 15.5], [10, 8.5, 0.3], [15.5, 8.5, 0.3], [18, 15.5]], S), L([8.5, 6], [11.5, 6]), L([15.5, 8.5], [14.5, 5.5])]);
g("fuel", ["gas", "petrol", "pump"], [R(3.5, 3, 11, 18, 2.5, F), R(6.5, 6, 5, 4, 1, SC), W("M14.5 12H16A1.5 1.5 0 0 1 17.5 13.5V17A1.75 1.75 0 0 0 21 17V9L18.5 6.5", S), L([2.5, 21.25], [15.5, 21.25])]);
g("luggage", ["suitcase", "travel", "trolley"], [R(5, 6.5, 14, 13, 3, F), P([[9, 6.5], [9, 2.75, 1.5], [15, 2.75, 1.5], [15, 6.5]]), L([9.5, 10.5], [9.5, 15.5], SC), L([14.5, 10.5], [14.5, 15.5], SC), L([8, 19.5], [8, 21.5], S), L([16, 19.5], [16, 21.5], S)]);
g("steering-wheel", ["drive", "car", "control"], [ring(), C(12, 12, 2.25, SC), L([2.75, 11], [9.75, 11.6], SC), L([21.25, 11], [14.25, 11.6], SC), L([12, 14.25], [12, 21.25], SC)]);
g("train", ["rail", "metro", "transport"], [R(5, 2.75, 14, 15.5, 4, F), L([5, 10.5], [19, 10.5], SC), D(8.5, 14.25, SC), D(15.5, 14.25, SC), L([8, 18.25], [6, 21.25], S), L([16, 18.25], [18, 21.25], S)]);

// Buildings and home
g("bath", ["bathtub", "bathroom", "wash"], [P([[3, 12, 0.5], [21, 12, 0.5], [21, 19, 5], [3, 19, 5]], CF), L([6.5, 19], [5.5, 21.25], S), L([17.5, 19], [18.5, 21.25], S), P([[6, 12], [6, 4.5, 2], [10, 4.5, 2], [10, 6.5]], S)]);
g("bed", ["sleep", "bedroom", "hotel"], [P([[2.75, 18.5], [2.75, 12, 2.5], [21.25, 12, 2.5], [21.25, 18.5]], CF), P([[5, 12], [5, 5.5, 2.5], [19, 5.5, 2.5], [19, 12]], S), L([2.75, 18.5], [2.75, 21]), L([21.25, 18.5], [21.25, 21])]);
g("buildings", ["apartment", "city", "office"], [R(3, 7, 10, 14.25, 2.5, F), P([[13, 10.5], [21, 10.5, 2.5], [21, 21.25, 2.5], [13, 21.25]], CFS), D(6.5, 11, SC), D(9.5, 11, SC), D(6.5, 15, SC), D(9.5, 15, SC), D(17, 14.5, SC), D(17, 17.75, SC)]);
g("building-2", ["apartment", "tower", "office"], [R(4, 2.75, 16, 18.5, 3, F), ...[8, 12, 16].flatMap((x) => [D(x, 7, SC), D(x, 11, SC)]), P([[10, 21.25], [10, 16, 1], [14, 16, 1], [14, 21.25]], SC)]);
g("hotel", ["building", "stay", "travel"], [R(5, 2.75, 14, 18.5, 3, F), label("H", 12, 8.5, 5, SC), P([[10, 21.25], [10, 16.5, 1], [14, 16.5, 1], [14, 21.25]], SC)]);
g("control-tower", ["airport", "tower", "air traffic"], [P([[7, 3, 1], [17, 3, 1], [18.5, 9, 1], [5.5, 9, 1]], CF), P([[9.5, 9], [14.5, 9], [15.5, 21.25, 1], [8.5, 21.25, 1]], CFS)]);
g("door", ["entry", "exit", "room"], [R(5.5, 2.75, 13, 18.5, 2.5, F), D(15, 12.5, SC), L([3, 21.25], [21, 21.25])]);
g("door-open", ["entry", "exit", "room"], [P([[4.5, 21.25], [4.5, 2.75, 2], [19.5, 2.75, 2], [19.5, 21.25]], S), P([[4.5, 2.75, 0.5], [13.5, 5.5, 1.5], [13.5, 21.25, 0.5], [4.5, 21.25, 0.5]], CF), D(10.5, 13, SC), L([2.75, 21.25], [21.25, 21.25])]);
g("factory", ["industry", "plant", "manufacturing"], [P([[3, 21, 2], [3, 10, 1], [9, 13.5, 0.5], [9, 10, 0.5], [15, 13.5, 0.5], [15, 4, 1], [21, 4, 1], [21, 21, 2]], CF), L([7, 17], [9, 17], SC), L([13, 17], [15, 17], SC)]);
g("fence", ["garden", "boundary", "barrier"], [...[5, 12, 19].map((x) => P([[x - 2.25, 20.5, 0.5], [x - 2.25, 6.5, 0.5], [x, 3.5, 0.5], [x + 2.25, 6.5, 0.5], [x + 2.25, 20.5, 0.5]], CF)), ...[9.5, 16].flatMap((y) => [L([7.25, y], [9.75, y], S), L([14.25, y], [16.75, y], S)])]);
const house = () => home.shapes[0];
g("home-simple", ["house", "start"], [house()]);
g("home-2", ["house", "window"], [house(), R(9.25, 11.5, 5.5, 5.5, 1.25, SC)]);
g("home-line", ["house", "start"], [house(), L([8.5, 16.5], [15.5, 16.5], SC)]);
g("home-line-vertical", ["house", "start"], [house(), L([12, 13], [12, 17.5], SC)]);
g("home-smile", ["house", "happy"], [house(), W("M8.5 14.5C10.2 17 13.8 17 15.5 14.5", SC)]);
g("home-wifi", ["house", "smart home", "network"], [house(), W("M8.25 13A5.5 5.5 0 0 1 15.75 13", SC), D(12, 16.75, SC)]);
g("desk", ["office", "table", "work"], [L([2.5, 7.5], [21.5, 7.5]), R(12.5, 7.5, 7, 9.5, 1.5, F), L([12.5, 12.25], [19.5, 12.25], SC), L([4.5, 7.5], [4.5, 20.5]), L([19.5, 17], [19.5, 20.5])]);
ln("pool", ["swimming", "ladder", "water"], [W("M8 16.5V6A2.5 2.5 0 0 1 13 6"), W("M15 16.5V6A2.5 2.5 0 0 1 20 6"), L([8, 9.5], [15, 9.5], S), L([8, 13], [15, 13], S), W("M2.75 20C4.5 18.5 6 18.5 7.5 20C9 21.5 10.5 21.5 12 20C13.5 18.5 15 18.5 16.5 20C18 21.5 19.5 21.5 21.25 20", S)]);
g("sofa", ["couch", "furniture", "living room"], [P([[5.5, 11], [5.5, 7.5, 3], [18.5, 7.5, 3], [18.5, 11]], S), P([[2.75, 11, 2], [6.5, 11, 1.5], [6.5, 14.5, 0.5], [17.5, 14.5, 0.5], [17.5, 11, 1.5], [21.25, 11, 2], [21.25, 18.5, 2], [2.75, 18.5, 2]], CF), L([6, 18.5], [6, 20.75], S), L([18, 18.5], [18, 20.75], S)]);
g("store-2", ["shop", "market", "awning"], [P([[4.25, 10], [4.25, 21, 3], [19.75, 21, 3], [19.75, 10]], CF), W("M2.75 8L4.5 3.25H19.5L21.25 8A3.1 3.1 0 0 1 15.1 8A3.1 3.1 0 0 1 8.9 8A3.1 3.1 0 0 1 2.75 8Z", F), P([[9.5, 21], [9.5, 15.5, 1], [14.5, 15.5, 1], [14.5, 21]], SC)]);
ln("dining-table", ["furniture", "table", "chair"], [L([2.75, 7], [21.25, 7]), L([5, 7], [5, 20]), L([19, 7], [19, 20]), L([5, 13], [19, 13], S)]);

export default out;
