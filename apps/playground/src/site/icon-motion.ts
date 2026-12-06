// @ts-nocheck
/* The motion of the animated icons, ported as it is from the icon forge's own
   library page (tools/icon-forge/showcase.template.html), so an icon moves the
   same on the website as it does there. The forge works out what each icon does
   from the shapes it is drawn with, so this stays plain JavaScript: typing it
   would only restate the geometry. Keep the two in step when a motion changes. */

/** The icon data, in the forge's shape: ICONS[name] = { category, rounded: { stroke: { attrs, body } }, ... }. */
let ICONS = {};
export function setMotionIcons(icons) {
  ICONS = icons;
  planCache.clear();
  animCache.clear();
  moveCache.clear();
}
function attrsWith(v, stroke) {
  const a = { ...v.attrs };
  if (a["stroke-width"]) a["stroke-width"] = String(stroke);
  return a;
}

// ---- Animated icons ----
// Each motion: [duration, easing, keyframes, fill]. A part gets one by class; --o is its pivot,
// --dx/--dy the direction it travels, --deg how far it turns, and animation-delay staggers the parts.
const EASE = "cubic-bezier(.3,0,.2,1)";
const MOTION = {
  ring: [".9s", EASE, "0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}35%{transform:rotate(-12deg)}55%{transform:rotate(8deg)}75%{transform:rotate(-4deg)}"],
  clap: [".9s", EASE, "0%,100%{transform:translateX(0)}15%{transform:translateX(-1.6px)}35%{transform:translateX(1.4px)}55%{transform:translateX(-.9px)}75%{transform:translateX(.5px)}"],
  shake: [".7s", "ease-in-out", "0%,100%{transform:rotate(0)}20%{transform:rotate(-9deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(3deg)}"],
  go: [".7s", EASE, "0%,100%{transform:none}35%{transform:translate(calc(var(--dx)*-1.2px),calc(var(--dy)*-1.2px))}65%{transform:translate(calc(var(--dx)*2.4px),calc(var(--dy)*2.4px))}84%{transform:translate(calc(var(--dx)*-.5px),calc(var(--dy)*-.5px))}"],
  // leaves the way it points and comes back in from behind
  pass: [".75s", "cubic-bezier(.4,0,.2,1)", "0%{transform:none;opacity:1}42%{transform:translate(calc(var(--dx)*var(--d,7px)),calc(var(--dy)*var(--d,7px)));opacity:0}43%{transform:translate(calc(var(--dx)*var(--d,7px)*-1),calc(var(--dy)*var(--d,7px)*-1));opacity:0}100%{transform:none;opacity:1}"],
  lid: [".8s", EASE, "0%,100%{transform:none}35%,60%{transform:translateY(-1.75px) rotate(-12deg)}"],
  lift: [".8s", EASE, "0%,100%{transform:none}35%,60%{transform:translateY(-1.75px)}"],
  press: [".5s", EASE, "0%,100%{transform:none}40%{transform:translateY(1.25px)}"],
  turn: [".8s", EASE, "from{transform:rotate(0)}to{transform:rotate(var(--deg,120deg))}"],
  // a clock hand: whole turns, so it ends where it began
  sweep: ["1.3s", "cubic-bezier(.45,0,.2,1)", "from{transform:rotate(0)}to{transform:rotate(var(--deg,360deg))}"],
  // turns away and comes back
  orbit: ["1.2s", "cubic-bezier(.45,0,.25,1)", "0%,100%{transform:rotate(0)}50%{transform:rotate(var(--deg,180deg))}"],
  twist: [".8s", EASE, "0%,100%{transform:rotate(0)}40%,60%{transform:rotate(var(--deg,-30deg))}"],
  beat: [".8s", "ease-in-out", "0%,100%{transform:scale(1)}20%{transform:scale(1.16)}40%{transform:scale(.95)}60%{transform:scale(1.1)}80%{transform:scale(.98)}"],
  fly: [".8s", "cubic-bezier(.4,0,.2,1)", "0%{transform:none;opacity:1}40%{transform:translate(9px,-4px);opacity:0}41%{transform:translate(-9px,4px);opacity:0}100%{transform:none;opacity:1}"],
  hop: [".7s", EASE, "0%,100%{transform:none}30%{transform:translateY(-2.5px)}55%{transform:translateY(0)}72%{transform:translateY(-1px)}"],
  drop: [".7s", EASE, "0%{transform:translateY(-5px);opacity:0}50%{transform:none;opacity:1}70%{transform:translateY(-1.5px)}100%{transform:none}"],
  twinkle: [".8s", "ease-in-out", "0%,100%{transform:none}35%{transform:scale(.8) rotate(-12deg)}65%{transform:scale(1.15) rotate(10deg)}"],
  flash: [".7s", "ease-in-out", "0%,100%{opacity:1;transform:none}20%{opacity:.25}35%{opacity:1;transform:scale(1.1)}55%{opacity:.4}70%{opacity:1}"],
  pop: [".6s", EASE, "0%{transform:scale(1)}30%{transform:scale(.55)}65%{transform:scale(1.22)}100%{transform:scale(1)}"],
  bloom: [".45s", "cubic-bezier(.2,.8,.2,1)", "0%{transform:scale(.3);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:none;opacity:1}", "both"],
  build: [".5s", "cubic-bezier(.2,.8,.2,1)", "0%{opacity:0;transform:translateY(2.5px)}100%{opacity:1;transform:none}", "both"],
  // a bar grows from its base
  grow: [".5s", "cubic-bezier(.2,.8,.2,1)", "0%{transform:scale(var(--sx,1),var(--sy,0))}100%{transform:none}", "both"],
  eq: [".9s", "ease-in-out", "0%,100%{transform:scaleY(1)}30%{transform:scaleY(.45)}60%{transform:scaleY(1.12)}"],
  wave: [".45s", "ease-out", "0%{opacity:.15}100%{opacity:1}", "both"],
  blink: [".9s", "ease-in-out", "0%,100%{opacity:1}35%{opacity:.2}", "both"],
  slide: [".6s", EASE, "0%,100%{transform:none}45%{transform:translateX(2.5px)}"],
  look: [".9s", "ease-in-out", "0%,100%{transform:none}30%{transform:translateX(-1.6px)}70%{transform:translateX(1.6px)}"],
  wink: [".9s", "ease-in-out", "0%,28%,62%,100%{transform:scaleY(1)}42%,48%{transform:scaleY(.08)}"],
  open: [".9s", EASE, "0%,100%{transform:none}35%,62%{transform:scaleY(-.75)}"],
  swing: [".9s", EASE, "0%,100%{transform:none}40%,62%{transform:scaleX(.6)}"],
  flip: ["1s", "ease-in-out", "0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}"],
  apart: [".8s", EASE, "0%,100%{transform:none}35%,55%{transform:translate(calc(var(--dx)*1.5px),calc(var(--dy)*1.5px))}"],
  flutter: [".9s", "ease-in-out", "0%,100%{transform:none}25%{transform:skewY(-9deg)}55%{transform:skewY(7deg)}80%{transform:skewY(-3deg)}"],
  draw: [".55s", EASE, "0%{stroke-dashoffset:1;opacity:0}8%{opacity:1}100%{stroke-dashoffset:0;opacity:1}", "both"],
  // draws itself, then flickers like a strike of lightning
  strike: ["1s", "linear", "0%{stroke-dashoffset:1;opacity:1}30%{stroke-dashoffset:0;opacity:1}40%{opacity:.15}50%{opacity:1}62%{opacity:.25}74%,100%{stroke-dashoffset:0;opacity:1}", "both"],
  rain: [".6s", "linear", "0%{transform:translate(.7px,-1.75px);opacity:0}35%{opacity:1}100%{transform:translate(-.9px,2.25px);opacity:0}", "backwards", "2"],
  fall: [".9s", "linear", "0%{transform:translateY(-2.5px);opacity:0}35%{opacity:1}100%{transform:translateY(2px);opacity:0}", "backwards", "2"],
  drift: ["1.8s", "ease-in-out", "0%,100%{transform:none}50%{transform:translate(-1.25px,1px) rotate(-14deg)}"],
  float: ["1.6s", "ease-in-out", "0%,100%{transform:none}50%{transform:translateX(1.25px)}"],
  magnet: ["1.7s", "cubic-bezier(.35,0,.25,1)", "0%,100%{transform:rotate(0)}18%{transform:rotate(78deg)}38%{transform:rotate(-52deg)}56%{transform:rotate(30deg)}72%{transform:rotate(-16deg)}86%{transform:rotate(7deg)}"],
  spoke: [".72s", "linear", "0%{opacity:1}100%{opacity:.15}", "backwards", "2"],
  blip: [".5s", "ease-in-out", "0%,100%{opacity:1}50%{opacity:.1}", "none", "2"],
  ray: [".35s", "cubic-bezier(.2,.8,.2,1)", "0%{transform:scale(.45);opacity:0}100%{transform:none;opacity:1}", "both"],
  nod: [".5s", EASE, "0%,100%{transform:none}40%{transform:translateY(-1px)}"],
  scan: ["1s", "ease-in-out", "0%,100%{transform:none}25%{transform:translate(1.5px,-1px)}50%{transform:translate(1.5px,1.5px)}75%{transform:translate(-1px,1px)}"],
};
const motionCss = (keys, when) => keys.map((k) => { const [dur, ease, frames, fill, times] = MOTION[k]; return `@keyframes an-${k}{${frames}}${when} .an-${k}{animation:an-${k} ${dur} ${ease} ${times || ""} ${fill || ""}}`; }).join("");
// Plays on the site's tiles, the preview and the variant buttons; never with reduced motion.
const hostStyle = Object.assign(document.createElement("style"), {
  textContent:
    `[class^="an-"]{transform-origin:var(--o,12px 12px)}` +
    `@media (prefers-reduced-motion:no-preference){${motionCss(Object.keys(MOTION), ":is(.wd-icon-cell:hover,.wd-icon-preview:hover,.wd-icon-preview.play,.wd-icon-tone:hover)")}}`,
});
document.head.appendChild(hostStyle);

// ---- what each icon does ----
// A plan is { g, parts }: g moves the whole icon, parts[i] moves one drawn shape (numbered in
// the order the shapes were drawn). A plan is a function of the shapes' geometry, so a pivot can
// be "the bottom of this bar" without writing numbers for every icon.
const geoHost = document.body.appendChild(Object.assign(document.createElementNS("http://www.w3.org/2000/svg", "svg"), { style: "position:absolute;width:0;height:0;overflow:hidden" }));
geoHost.setAttribute("aria-hidden", "true");
const geoPath = geoHost.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
const geoCache = new Map();
const r2 = (n) => Math.round(n * 100) / 100;
function geo(d) {
  if (geoCache.has(d)) return geoCache.get(d);
  geoPath.setAttribute("d", d);
  const b = geoPath.getBBox(), len = geoPath.getTotalLength(), s = geoPath.getPointAtLength(0), e = geoPath.getPointAtLength(len);
  const g = { x0: b.x, y0: b.y, x1: b.x + b.width, y1: b.y + b.height, w: b.width, h: b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2, sx: s.x, sy: s.y, ex: e.x, ey: e.y, len, closed: /z\s*$/i.test(d) };
  g.straight = !g.closed && Math.abs(len - Math.hypot(e.x - s.x, e.y - s.y)) < 0.05;
  geoCache.set(d, g);
  return g;
}
const px = (x, y) => `${r2(x)}px ${r2(y)}px`;
const W = (c, extra) => () => ({ g: { c, ...extra } });
/** parts by number: { 1: "lift" } or { 1: { c: "pass", dir: [0, 1] } }; shared settings in `all`. */
const at = (map, all = {}, g) => (G) => ({ g, parts: G.map((_, i) => (map[i] ? { ...all, ...(typeof map[i] === "string" ? { c: map[i] } : map[i]) } : null)) });
/** every part from `from` on, one after another. `order` can reverse the sequence. */
const each = (c, from = 0, step = 70, extra = {}) => (G) => ({ parts: G.map((_, i) => (i >= from ? { c, delay: (extra.back ? G.length - 1 - i : i - from) * step, ...extra } : null)) });
/** the two hands of a clock, drawn as one bent line: split at the centre, both turn whole circles. */
const hands = (i, c, dir = 1) => ({ [i]: { hands: c, dir } });
const DASH = new Set(["draw", "strike"]);
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OWN = {
  bell: at({ 2: "clap" }, {}, { c: "ring", o: "12px 3px" }),
  alarm: at({ ...hands(1, [12, 13]), 2: { c: "ring", o: "12px 13px" }, 3: { c: "ring", o: "12px 13px" } }),
  clock: at(hands(1, [12, 12])), history: at(hands(2, [12, 12], -1)), future: at(hands(2, [12, 12])),
  timer: at({ 1: { c: "sweep", o: "12px 13.5px" }, 2: "press" }), hourglass: W("turn", { deg: "180deg" }),
  calendar: at({ 2: "lift", 3: { c: "lift", delay: 90 } }), "calendar-clock": at(hands(5, [18, 18])),
  "activity-rings": at({ 0: { c: "orbit", deg: "150deg" }, 1: { c: "orbit", deg: "-220deg" }, 2: { c: "orbit", deg: "300deg" } }),
  download: at({ 0: "pass", 1: "pass" }, { dir: [0, 1], d: "5px" }), upload: at({ 0: "pass", 1: "pass" }, { dir: [0, -1], d: "5px" }),
  "log-in": at({ 1: "pass", 2: "pass" }, { dir: [1, 0], d: "4px" }), "log-out": at({ 1: "pass", 2: "pass" }, { dir: [1, 0], d: "4px" }),
  "external-link": at({ 1: "pass", 2: "pass" }, { dir: [0.7, -0.7], d: "4px" }),
  trash: at({ 1: "lid", 2: "lid" }, { o: "4px 6.5px" }), box: at({ 0: "lift" }), archive: at({ 0: "lift" }),
  gift: at({ 1: "lid", 3: "lid" }, { o: "4.9px 6.75px" }), lock: at({ 1: "lift" }), mail: at({ 1: { c: "open", o: "12px 9.25px" } }),
  door: (G) => ({ parts: G.map((g, i) => (i === 0 ? { c: "swing", o: px(g.x0, g.cy) } : null)) }),
  eye: at({ 1: "look" }, {}, { c: "wink" }), globe: at({ 1: "flip" }), compass: at({ 1: "magnet" }),
  target: at({ 0: { c: "bloom" }, 1: { c: "bloom", delay: 120 }, 2: { c: "bloom", delay: 240 } }),
  settings: W("turn"), heart: W("beat"), send: W("fly"), search: W("scan"),
  // the disc arrives, then the rays come out one after another
  sun: (G) => ({ parts: G.map((g, i) => (i ? { c: "ray", o: "12px 12px", delay: 250 + (i - 1) * 70 } : { c: "bloom" })) }),
  "cloud-sun": (G) => ({ parts: G.map((g, i) => (i === 0 ? { c: "float" } : i === 1 ? { c: "bloom", o: px(g.cx, g.cy) } : { c: "ray", o: px(G[1].cx, G[1].cy), delay: 250 + (i - 2) * 110 })) }),
  sunrise: (G) => ({ parts: G.map((g, i) => (i === 0 ? { c: "build" } : i >= 2 && g.len < 6 ? { c: "ray", o: "12px 17px", delay: 300 + i * 80 } : null)) }),
  sunset: (G) => ({ parts: G.map((g, i) => (i === 0 ? { c: "press" } : i === 2 || i === 3 ? { c: "pass", dir: [0, 1], d: "3px" } : null)) }),
  "cloud-rain": (G) => ({ parts: G.map((_, i) => (i ? { c: "rain", delay: (i - 1) * 140 } : { c: "float" })) }),
  "cloud-snow": (G) => ({ parts: G.map((_, i) => (i ? { c: "fall", delay: (i - 1) * 190 } : { c: "float" })) }),
  "cloud-lightning": at({ 1: "strike" }), "cloud-moon": (G) => ({ parts: [{ c: "float" }, { c: "drift", o: px(G[1].cx, G[1].cy) }] }),
  "cloud-wind": at({ 0: "float", 1: "draw", 2: { c: "draw", delay: 160 } }),
  "cloud-server": at({ 0: "float", 1: { c: "bloom", o: "18px 16px" }, 2: { c: "bloom", o: "18px 20px", delay: 140 }, 3: { c: "blip", delay: 500 }, 4: { c: "blip", delay: 650 } }),
  snowflake: W("turn", { deg: "60deg" }), umbrella: W("twist", { deg: "-12deg", o: "12px 20px" }),
  thermometer: (G) => ({ parts: G.map((g, i) => (i === 1 ? { c: "grow", o: px(g.cx, Math.max(g.sy, g.ey)) } : null)) }),
  "battery-charging": at({ 2: "strike" }), database: at({ 1: "wave", 2: { c: "wave", delay: 160 } }),
  bot: at({ 1: "lift", 2: "lift", 3: "blip", 4: { c: "blip", delay: 90 } }),
  check: W("draw"), "check-circle": at({ 1: "draw" }), close: W("turn", { deg: "90deg" }), plus: W("turn", { deg: "90deg" }),
  menu: each("slide", 0, 60), wifi: each("wave", 0, 110, { back: true }), volume: each("wave", 1, 130), loader: (G) => ({ parts: G.map((_, i) => ({ c: "spoke", delay: i * 90 })) }),
  signal: (G) => ({ parts: G.map((g, i) => ({ c: "grow", o: px(g.cx, g.y1), delay: i * 80 })) }),
  "audio-bars": (G) => ({ parts: G.map((g, i) => ({ c: "eq", o: px(g.cx, g.cy), delay: i * 70 })) }),
  rocket: W("go", { dir: [0.6, -1] }), bolt: W("flash"), star: W("twinkle"), sparkle: W("twinkle"),
  sparkles: (G) => ({ parts: G.map((g, i) => ({ c: "twinkle", o: px(g.cx, g.cy), delay: i * 140 })) }),
  home: W("hop"), bookmark: W("drop"), pin: W("drop"), "map-pin": at({ 1: { c: "bloom", delay: 300, o: "12px 9.75px" } }, {}, { c: "drop" }),
  flag: at({ 1: { c: "flutter", o: "5px 6.5px" } }), play: W("go", { dir: [1, 0] }), phone: W("shake"),
  camera: at({ 1: { c: "pop", o: "12px 13.25px" }, 2: "press" }), mic: at({ 1: { c: "beat", o: "12px 11.5px" } }),
  "thumbs-up": W("twist", { deg: "-14deg", o: "4px 20px" }), key: W("twist", { deg: "-18deg", o: "7.5px 16.5px" }),
  refresh: W("turn", { deg: "360deg" }), repeat: W("turn", { deg: "180deg" }), "rotate-left": W("turn", { deg: "-360deg" }), "rotate-right": W("turn", { deg: "360deg" }),
  undo: W("go", { dir: [-1, 0] }), redo: W("go", { dir: [1, 0] }),
  moon: W("drift"), cloud: W("float"), droplet: W("drop"), wind: each("slide", 0, 90), bulb: W("flash"),
  fire: W("beat", { o: "12px 21px" }), eraser: W("go", { dir: [-1, 0] }), edit: W("scan"),
  copy: at({ 0: "go" }, { dir: [0.6, 0.6] }), link: at({ 0: { c: "apart", dir: [0.7, -0.7] }, 1: { c: "apart", dir: [-0.7, 0.7] } }),
  share: at({ 3: "draw", 4: { c: "draw", delay: 120 }, 0: { c: "bloom", delay: 380, o: "18px 5px" }, 2: { c: "bloom", delay: 500, o: "18px 19px" } }),
  filter: W("hop"), sliders: each("slide", 0, 80), grid: each("wave", 0, 90), layers: each("build", 0, 110),
  message: (G) => ({ parts: G.map((_, i) => (i ? { c: "hop", delay: (i - 1) * 110 } : null)) }), chat: at({ 1: "draw", 2: { c: "draw", delay: 160 } }),
  user: at({ 0: "hop" }), users: at({ 0: "hop", 2: { c: "hop", delay: 120 } }),
  "pie-chart": at({ 1: "sweep" }), "donut-chart": at({ 2: "sweep", 3: "sweep" }),
};
/** A chart builds itself: bars grow from their base, lines are drawn, dots and slices pop in. */
function chartPlan(G) {
  let n = 0;
  return { parts: G.map((g, i) => {
    if (g.closed && g.w >= 14 && g.h >= 14) return null; // the frame
    if (!g.closed && !g.straight && i === 0 && g.w > 14 && g.h > 14) return null; // the axes
    if (g.straight && g.len >= 16.5) return null; // a base line
    const delay = n++ * 70;
    if (g.straight && g.w < 0.1) return { c: "grow", o: px(g.cx, Math.max(g.sy, g.ey)), delay };
    if (g.straight && g.h < 0.1) return { c: "grow", o: px(Math.min(g.sx, g.ex), g.cy), sx: 0, sy: 1, delay };
    if (!g.closed) return { c: "draw", delay };
    return { c: "bloom", o: px(g.cx, g.cy), delay };
  }) };
}
/** A gauge: the needle swings off its pivot and settles back. */
function gaugePlan(G) {
  const k = G.findIndex((g) => g.straight);
  return k < 0 ? chartPlan(G) : { parts: G.map((g, i) => (i === k ? { c: "twist", deg: "-55deg", o: px(g.sx, g.sy) } : null)) };
}
/** What any icon can do with no plan of its own: lines of text are written one after
 * another, and small dots (lights, eyes) blink. */
function detailPlan(G) {
  if (G.length < 2) return { parts: [] };
  let n = 0;
  return { parts: G.map((g) => {
    if (g.straight && g.h < 0.1 && g.len >= 1.5 && g.len <= 14) return { c: "draw", delay: n++ * 130 };
    if (g.closed && g.w <= 1.3 && g.h <= 1.3) return { c: "blip", delay: n++ * 110 };
    return null;
  }) };
}
const empty = (p) => !p || (!p.g && !(p.parts || []).some(Boolean));
/** The plan for an icon that stands on its own, or null. */
function resolve(name, G) {
  if (/-off$/.test(name)) return null;
  let p = basePlan(name)?.(G);
  if (empty(p)) p = detailPlan(G);
  return empty(p) ? null : p;
}
function basePlan(name) {
  if (OWN[name]) return OWN[name];
  if (/-off$/.test(name)) return null; // an icon that means "off" stays still
  if (/^(arrow|chevron|chevrons|corner)-/.test(name) && !/loop/.test(name)) {
    const dir = name.split("-").filter((w) => DIRS[w]).reduce((v, w) => [v[0] + DIRS[w][0], v[1] + DIRS[w][1]], [0, 0]);
    if (!dir[0] && !dir[1]) return null;
    const c = /^arrow-/.test(name) ? "pass" : "go";
    // A contained arrow moves inside its frame; a plain one moves whole.
    return /-(circle|square)$/.test(name) ? (G) => ({ parts: G.map((_, i) => (i ? { c, dir, d: "4px" } : null)) }) : W(c, { dir });
  }
  if (/^gauge|^sleep-score/.test(name)) return gaugePlan;
  if (ICONS[name]?.category === "Charts") return chartPlan;
  return null;
}
// Families: "alarm-check" is alarm plus a tick. The base keeps its own motion and the added
// mark is drawn after it.
const MARK = /-(plus|check|minus|cancel|alert|info|question|star|heart|lock|settings|sparkle|bolt|search|code|shield|snooze|dot|clock|ringing|arrow-(?:up|down|left|right))$/;
const subsOf = (v) => { const d = v?.body.match(/^<path d="([^"]+)"\/>$/); return d ? d[1].split(/(?=M)/) : null; };
const planCache = new Map();
function planOf(name, corner, subs) {
  const key = name + "/" + corner;
  if (planCache.has(key)) return planCache.get(key);
  const G = subs.map(geo);
  let plan = basePlan(name) ? resolve(name, G) : null;
  if (!plan && !/-off$/.test(name)) {
    // the longest base name this one is built on, with its shapes first and where they sat
    const words = name.split("-");
    for (let k = words.length - 1; k > 0 && !plan; k--) {
      const base = words.slice(0, k).join("-"), bs = ICONS[base] && subsOf(ICONS[base][corner].stroke);
      if (!bs) continue;
      const BG = bs.map(geo), p = resolve(base, BG);
      const same = G.length > BG.length && BG.every((b, i) => Math.abs(b.cx - G[i].cx) < 2.6 && Math.abs(b.cy - G[i].cy) < 2.6);
      if (!same) {
        // the shapes were cut differently, so only the motion of the whole icon carries over
        if (p?.g) { let n = 0; plan = { g: p.g, parts: G.map((g) => (g.x0 >= 13.4 && g.y0 >= 13.4 && !g.closed ? { c: "draw", delay: 450 + n++ * 120 } : null)) }; }
        continue;
      }
      // the base keeps its motion (or gives a small nod), then the added mark arrives
      const twinkle = /-sparkle$/.test(name);
      let n = 0;
      plan = { g: p?.g, parts: G.map((g, i) => (i < BG.length ? p?.parts?.[i] || null : g.closed ? { c: twinkle ? "twinkle" : "bloom", o: px(g.cx, g.cy), delay: 450 + n++ * 120 } : { c: "draw", delay: 450 + n++ * 120 })) };
      if (!p) for (let i = 0; i < BG.length; i++) plan.parts[i] = { c: "nod" };
    }
    if (!plan) plan = resolve(name, G);
    if (!plan && MARK.test(name)) {
      // the base could not be matched: the mark in the corner is drawn
      let n = 0;
      const parts = G.map((g) => (g.x0 >= 13.4 && g.y0 >= 13.4 ? (g.closed ? { c: "bloom", o: px(g.cx, g.cy), delay: n++ * 120 } : { c: "draw", delay: n++ * 120 }) : null));
      if (parts.some(Boolean)) plan = { parts };
    }
  }
  planCache.set(key, plan);
  return plan;
}
/** The outline of an animated icon with each part as its own path, so parts can move on their own. */
function animatedInner(name, v) {
  const subs = subsOf(v);
  if (!subs || !v.attrs.stroke) return null;
  const corner = Object.keys(ICONS[name]).find((c) => ICONS[name][c]?.stroke === v) || "rounded";
  const plan = planOf(name, corner, subs);
  if (!plan) return null;
  const css = (m) => [m.o ? `--o:${m.o}` : "", m.dir ? `--dx:${m.dir[0]};--dy:${m.dir[1]}` : "", m.deg ? `--deg:${m.deg}` : "", m.d ? `--d:${m.d}` : "", m.sx != null ? `--sx:${m.sx};--sy:${m.sy}` : "", m.delay ? `animation-delay:${Math.min(m.delay, 900)}ms` : "", DASH.has(m.c) ? "stroke-dasharray:1" : ""].filter(Boolean).join(";");
  const one = (m, d) => `<path class="an-${m.c}"${DASH.has(m.c) ? ` pathLength="1"` : ""}${css(m) ? ` style="${css(m)}"` : ""} d="${d}"/>`;
  let moved = 0;
  const parts = subs.map((d, i) => {
    const m = plan.parts?.[i];
    if (!m) return `<path d="${d}"/>`;
    moved++;
    if (m.hands) {
      const g = geo(d), [cx, cy] = m.hands, o = px(cx, cy);
      return one({ c: "sweep", o, deg: `${720 * m.dir}deg` }, `M${r2(g.sx)} ${r2(g.sy)}L${cx} ${cy}`) + one({ c: "sweep", o, deg: `${360 * m.dir}deg` }, `M${cx} ${cy}L${r2(g.ex)} ${r2(g.ey)}`);
    }
    return one(m, d);
  }).join("");
  if (!plan.g && !moved) return null;
  if (plan.g?.c === "draw") return `<g>${subs.map((d, i) => one({ c: "draw", delay: i * 120 }, d)).join("")}</g>`;
  return `<g${plan.g ? ` class="an-${plan.g.c}"${css(plan.g) ? ` style="${css(plan.g)}"` : ""}` : ""}>${parts}</g>`;
}
const animCache = new Map();
function animated(name, v, size, stroke = 1.5) {
  if (!animCache.has(v)) animCache.set(v, animatedInner(name, v));
  const inner = animCache.get(v);
  if (!inner) return null;
  const a = Object.entries(attrsWith(v, stroke)).map(([k, x]) => ` ${k}="${x}"`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${a} style="overflow:visible">${inner}</svg>`;
}
/** The animated icon as a file that carries its own motion: it plays when the icon, or the
 * button or link it sits in, is hovered. */
function animatedParts(name, v) {
  const inner = animated(name, v, 24) && animCache.get(v);
  if (!inner) return null;
  const keys = [...new Set([...inner.matchAll(/class="an-([a-z]+)"/g)].map((m) => m[1]))];
  const style = `.wd-anim [class^="an-"]{transform-origin:var(--o,12px 12px)}` + motionCss(keys, ":is(.wd-anim:hover,:is(a,button,[data-wd-hover]):hover .wd-anim)") + `@media (prefers-reduced-motion:reduce){.wd-anim [class^="an-"]{animation:none!important}}`;
  return { inner, style };
}
/** True when the icon really moves: it has a motion and its outline is one path to split. */
const moveCache = new Map();
const moves = (name) => { if (!moveCache.has(name)) moveCache.set(name, !!animated(name, ICONS[name].rounded.stroke, 24)); return moveCache.get(name); };

export { MOTION, motionCss, animated, animatedParts, moves };
