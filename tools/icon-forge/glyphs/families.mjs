// Icons made from other icons. Nothing here is drawn by hand: each entry is a
// base icon plus a badge, a slash or a container.
import * as single from "./index.mjs";
import pack from "./pack.mjs";
import { badge, contained, slashed } from "../compose.mjs";

const base = Object.fromEntries([...Object.values(single), ...pack].map((g) => [g.name, g]));
const ARROWS = ["arrow-up", "arrow-down", "arrow-left", "arrow-right"];
const EDIT = ["plus", "minus", "cancel", "check"];

const BADGES = {
  file: [...ARROWS, ...EDIT, "bolt", "code", "alert", "heart", "info", "lock", "question", "search", "settings", "shield", "star", "sparkle"],
  "file-text": ["sparkle"],
  folder: [...ARROWS, ...EDIT, "bolt", "heart", "lock", "question", "search", "settings", "shield", "sparkle"],
  archive: [...ARROWS, ...EDIT, "alert", "bolt", "code", "heart", "info", "lock", "shield", "sparkle"],
  bookmark: EDIT,
  clipboard: [...ARROWS, ...EDIT, "sparkle"],
  calendar: [...EDIT, "alert", "info", "settings", "sparkle"],
  camera: [...EDIT, "refresh", "sparkle"],
  chat: [...EDIT, "question"],
  "chat-bubble": [...EDIT, "question"],
  message: [...ARROWS, ...EDIT, "search", "heart", "sparkle"],
  mail: [...ARROWS, ...EDIT, "settings", "sparkle"],
  annotation: [...EDIT, "alert", "info", "star"],
  database: [...EDIT, "arrow-up", "arrow-down", "bolt", "lock", "refresh", "search", "settings", "sparkle"],
  server: [...EDIT, "alert", "refresh", "settings"],
  package: [...EDIT, "search", "sparkle"],
  "credit-card": ["arrow-left", "arrow-right", "lock", "plus", "minus", "settings", "sparkle", "refresh"],
  bag: [...EDIT, "heart", "info"],
  wallet: [...ARROWS, ...EDIT, "alert", "refresh", "settings"],
  user: [...ARROWS, "minus", "cancel", "check", "question", "search", "settings", "shield", "heart", "sparkle"],
  phone: ["plus", "minus", "cancel", "arrow-up", "arrow-down"],
  video: ["plus", "minus", "cancel", "arrow-up", "arrow-down", "sparkle"],
  image: [...ARROWS, ...EDIT, "settings", "sparkle"],
  bell: EDIT,
  alarm: ["plus", "minus", "check"],
  timer: ["plus", "minus", "check"],
  shield: ["plus", "minus", "settings", "sparkle"],
  cloud: ["check", "alert", "lock", "arrow-up", "arrow-down", "sparkle"],
  "git-branch": ["plus", "minus", "cancel"],
  monitor: ["plus", "minus", "check", "arrow-up"],
  music: ["plus", "minus", "sparkle"],
  home: ["settings", "sparkle"],
  list: ["arrow-up", "arrow-down", ...EDIT, "heart", "search", "code", "sparkle"],
  bot: ["sparkle"], code: ["sparkle"], eye: ["sparkle"], mic: ["sparkle"], edit: ["sparkle"], refresh: ["sparkle"],
  search: ["sparkle"], settings: ["sparkle"], terminal: ["sparkle"], book: ["sparkle"], window: ["sparkle", "code"],
  notebook: ["sparkle"], note: ["plus", "sparkle"], spreadsheet: ["sparkle"], crop: ["sparkle"], bulb: ["sparkle", "bolt"],
  thermometer: ["plus", "minus", "arrow-up", "arrow-down"], eraser: ["sparkle"],
};
const OFF = ["bell", "mic", "volume", "wifi", "bolt", "headphones", "clock", "battery", "bluetooth", "video", "cloud", "shield", "calendar", "alarm", "timer", "music", "camera", "bulb", "captions", "power", "sparkle", "link"];
const BOXED = ["arrow-up", "arrow-down", "arrow-left", "arrow-right", "more-horizontal", "more-vertical", "dollar", "rupee", "euro", "pound", "yen", "divide", "equals", "percent", "arrow-up-right"];
const SQUARE_ONLY = ["play", "pause", "activity", "trend-up", "bell"];

const out = [];
for (const [name, marks] of Object.entries(BADGES)) for (const m of marks) out.push(badge(base[name], m));
for (const name of OFF) out.push(slashed(base[name]));
for (const name of BOXED) out.push(contained("circle", base[name]), contained("square", base[name]));
for (const name of SQUARE_ONLY) out.push(contained("square", base[name], undefined, name === "play" || name === "pause" || name === "bell" ? 0.5 : 0.56));
out.push({ ...contained("circle", base.terminal, "terminal-circle"), shapes: contained("circle", { ...base.terminal, shapes: base.terminal.shapes.slice(1) }, "x", 1).shapes });
out.push({ ...contained("square", base["alert-circle"], "alert-square"), shapes: contained("square", { ...base["alert-circle"], shapes: base["alert-circle"].shapes.slice(1) }, "x", 1).shapes });
out.push({ ...contained("square", base["info-circle"], "info-square"), shapes: contained("square", { ...base["info-circle"], shapes: base["info-circle"].shapes.slice(1) }, "x", 1).shapes });
out.push({ ...contained("square", base["question-circle"], "question-square"), shapes: contained("square", { ...base["question-circle"], shapes: base["question-circle"].shapes.slice(1) }, "x", 1).shapes });

export default out;
