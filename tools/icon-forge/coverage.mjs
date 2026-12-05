// node coverage.mjs <names.csv> [report.md]
// Checks a reference list of icon names (Category,Icon name) against what the forge builds.
import { readFileSync, writeFileSync } from "node:fs";
import glyphs from "./glyphs/all.mjs";

const have = new Set(glyphs.map((g) => g.name));
const rows = readFileSync(process.argv[2], "utf8").trim().split("\n").slice(1).map((l) => l.split(",").map((c) => c.replace(/"/g, "").trim()));

// Reference name -> our name, where the two differ.
const A = `
sparkle-ai-01:sparkle sparkle-ai-02:sparkle ai-off:sparkle-off information-circle:info-circle information-square:info-square
question-mark-circle:question-circle question-mark-square:question-square notification-bell-on:bell notification-bell-off:bell-off
notification-bell-add:bell-plus notification-bell-remove:bell-minus notification-bell-cancel:bell-cancel notification-bell-check:bell-check
notification-square:bell-square bulb-default:bulb bulb-on:bulb bulb-ai:bulb-sparkle tv:monitor 3d-object-cube:package cube:package
align-up:align-top arrow-left-down:arrow-down-left arrow-left-up:arrow-up-left arrow-right-down:arrow-down-right arrow-right-up:arrow-up-right
arrow-turn-down-left:corner-down-left arrow-turn-down-right:corner-down-right arrow-turn-up-left:corner-up-left arrow-turn-up-right:corner-up-right
chevron-sort-horizontal:chevrons-left-right chevron-sort-vertical:chevrons-up-down double-chevron-down:chevrons-down double-chevron-up:chevrons-up
double-chevron-left:chevrons-left double-chevron-right:chevrons-right exchange:swap-horizontal swap-arrow-horizontal:swap-horizontal
swap-arrow-vertical:swap-vertical external-link-square:external-link maximize-four-arrow:maximize minimize-four-arrow:minimize
repeat-rectangular:repeat uturn-left:undo uturn-right:redo airplane-default:airplane car-front-view:car truck-default:truck
building-apartment-one:building home-default:home store-default:store graph-bar-line:bar-chart barchart-default:bar-chart
graph-trend-line-upward:trend-up trendline-up:trend-up trendline-up-square:trend-up-square piechart-01:pie-chart at-mark:at chat-default:chat
chat-bubble-text:chat-bubble message-default:message annotation-default:annotation contacts-book:contacts envelope-default:mail
envelop-check:mail-check inbox-default:inbox megaphone-announcement-shout:megaphone phone-default:phone phone-incoming:phone-arrow-down
phone-outgoing:phone-arrow-up qr-default:qr-code send-plane-horizontal:send video-call-default:video video-call-off:video-off
video-call-incoming:video-arrow-down video-call-outgoing:video-arrow-up cloud-arrow-download:cloud-arrow-down cloud-arrow-upload:cloud-arrow-up
cloud-disabled:cloud-off cloud-exclamation:cloud-alert curly-braces-code-default:braces database-ai:database-sparkle link-chain-slant:link
link-slant:link package-01:package package-ai:package-sparkle plugin-addon-puzzle:puzzle terminal-console-square:terminal
terminal-console-circle:terminal-circle browser-code:window-code battery-one-cell:battery-low battery-two-cell:battery-half
battery-three-cell:battery bluetooth-on:bluetooth camera-default:camera hardrive:hard-drive iphone:smartphone ipad:tablet
keyboard-wireless:keyboard macbook:laptop monitor-01:monitor mouse-default:mouse wifi-on:wifi window-browser:window
window-fullscreen:maximize window-picture-in-picture:picture-in-picture strike-through:strikethrough eraser-default:eraser
color-palette:palette scissors-default:scissors pencil-edit:edit pencil-edit-ai:edit-sparkle layer-three:layers note-default:note
note-add:note-plus note-outline-ai:note-sparkle text-paragraph:text-align-left archive-default:archive archive-add:archive-plus
archive-locked:archive-lock archive-information:archive-info bookmark-default:bookmark bookmark-add:bookmark-plus clipboard-default:clipboard
clipboard-text:clipboard file-default:file file-02-default:file file-02-text:file-text file-02-ai:file-sparkle invoice-01:receipt receipt-01:receipt
paperclip-slant:paperclip coffee-cup-01:coffee briefcase-job:briefcase burger-menu-three:menu check-tick-circle:check-circle
check-tick-single:check check-tick-square:check-square copy-default:copy crown-winner-king:crown delete-dustbin-01:trash
diamond-component:diamond download-down:download draggable-six-dots:grip face-annoyed-bored:face-neutral filter-funnel:filter
filter-horizontal:sliders fire-default:fire floppy-default:save focus-target:target gift-default:gift grid-dashboard-01:grid
kanban-board:kanban lab-flask-conical:flask list-default:list log-in-right:log-in log-out-right:log-out pin-default:pin
power-default:power power-off:power-off rocket-ship:rocket search-default:search search-default-zoom-in:zoom-in settings-01:settings
share-01:share sidebar-default:sidebar spinner:loader spreadsheet-default:spreadsheet template:layout
three-dots-menu-horizontal:more-horizontal three-dots-menu-horizontal-circle:more-horizontal-circle
three-dots-menu-horizontal-square:more-horizontal-square three-dots-menu-vertical:more-vertical
three-dots-menu-vertical-circle:more-vertical-circle three-dots-menu-vertical-square:more-vertical-square
thumb-reaction-like:thumb-up thumb-reaction-dislike:thumb-down ticket-token:ticket toggle-on:toggle upload-up:upload grid-table:table
divide-default:divide equals-default:equals minus-default:minus multiple-cross-cancel-circle:close-circle
multiple-cross-cancel-default:close multiple-cross-cancel-square:close-square plus-default:plus audio-bars-01:audio-bars
caption-on:captions caption-off:captions-off mic-on:mic music-beam-note:music music-beam-note-off:music-off pause-big:pause
play-big:play playlist-next:skip-forward playlist-previous:skip-back speaker-on:volume speaker-off:volume-off stop-big:stop
video-recording:video volume-one:volume-low volume-two:volume medicine-pill-capsule:pill barcode-scan:barcode
credit-card-locked:credit-card-lock credit-card-arrow-repeat:credit-card-refresh card-sparkle:credit-card-sparkle card-ai:credit-card-sparkle
currency-dollar-circle:dollar-circle currency-dollar-square:dollar-square currency-euro-circle:euro-circle currency-euro-square:euro-square
currency-pound-circle:pound-circle currency-pound-square:pound-square currency-rupees-circle:rupee-circle currency-rupees-square:rupee-square
currency-yuan-circle:yen-circle currency-yuan-square:yen-square currency-sign-dollar:dollar currency-sign-euro:euro currency-sign-pound:pound
currency-sign-rupees:rupee currency-sign-yuan:yen discount-ticket:ticket discount-badge:percent-circle purse-bag:bag paper-bag:bag
earth-globe:globe magnetic-compass:compass navigation-slant:navigation target-center:target ban-left:ban eye-on:eye key-slant:key
lock-close:lock shield-remove:shield-minus shield-ai:shield-sparkle award-medal:award alarm-default:alarm alarm-remove:alarm-minus
calendar-default:calendar calendar-ai:calendar-sparkle clock-default:clock reminder-anticlockwise:history timer-default:timer
user-default:user user-two:users user-remove:user-minus user-ai:user-sparkle user-love-heart:user-heart cloud-default:cloud
lightning-thunder-electric-on:bolt lightning-thunder-electric-off:bolt-off sunrise-up:sunrise thermometer-add:thermometer-plus
thermometer-down:thermometer-arrow-down thermometer-up:thermometer-arrow-up water-droplet:droplet wallet-default:wallet
wallet-reload:wallet-refresh message-ai:message-sparkle envelope-ai:mail-sparkle photo-image-ai:image-sparkle photo-image-default:image
book-ai:book-sparkle browser-ai:window-sparkle spreadsheet-ai:spreadsheet-sparkle settings-ai:settings-sparkle search-ai:search-sparkle
refresh-ai:refresh-sparkle terminal-ai:terminal-sparkle video-ai:video-sparkle mic-ai:mic-sparkle eye-ai:eye-sparkle crop-ai:crop-sparkle
eraser-ai:eraser-sparkle code-ai:code-sparkle cloud-ai:cloud-sparkle clipboard-ai:clipboard-sparkle camera-ai:camera-sparkle
home-ai:home-sparkle folder-ai:folder-sparkle file-ai:file-sparkle file-text-ai:file-text-sparkle notebook-ai:notebook-sparkle
bot-ai:bot-sparkle music-quaver-note-ai:music-sparkle music-quaver-note:music music-quaver-note-off:music-off
music-quaver-note-plus:music-plus music-quaver-note-remove:music-minus home-settings:home-settings screen-upload:monitor-arrow-up
`.trim().split(/\s+/).map((p) => p.split(":"));
const ALIAS = Object.fromEntries(A);
const BASE = { "file-02": "file", envelope: "mail", "photo-image": "image", "notification-bell": "bell", "purse-bag": "bag", "video-call": "video", screen: "monitor", "chat-bubble": "chat-bubble" };
const MARK = { add: "plus", remove: "minus", "exclamation-mark": "alert", exclamation: "alert", information: "info", locked: "lock", "question-mark": "question", ai: "sparkle", reload: "refresh" };
const BRAND = /^(apple-|remote-apple|imac$|vision-pro|google-cardboard|cyber-truck|kubernetes|crypto-currency|poap$|nft)/;

function resolve(name) {
  if (ALIAS[name] && have.has(ALIAS[name])) return ALIAS[name];
  if (have.has(name)) return name;
  const parts = name.split("-");
  for (let i = parts.length - 1; i > 0; i--) {
    const b = parts.slice(0, i).join("-"), m = parts.slice(i).join("-");
    const candidate = `${BASE[b] || ALIAS[b] || b}-${MARK[m] || m}`;
    if (have.has(candidate)) return candidate;
  }
  return null;
}

const byCat = {};
const used = new Set();
for (const [cat, name] of rows) {
  const c = (byCat[cat] ??= { total: 0, done: [], missing: [], brand: [] });
  c.total++;
  if (cat === "Apps & Social" && !/^(hashtag|rss)/.test(name) || BRAND.test(name)) { c.brand.push(name); continue; }
  const ours = resolve(name);
  if (ours) { c.done.push(`${name} → ${ours}`); used.add(ours); } else c.missing.push(name);
}
const sum = (k) => Object.values(byCat).reduce((a, c) => a + c[k].length, 0);
const total = rows.length, done = sum("done"), brand = sum("brand"), missing = sum("missing");
let md = `# Coverage of the reference icon list\n\n${total} names in the list. **${done} covered**, ${missing} still to draw, ${brand} brand or trademark logos that we do not draw.\nThe forge builds ${have.size} icons in total; ${have.size - used.size} of them are extras the list does not have.\n\n| Category | In list | Covered | To draw | Brand logos |\n|---|---|---|---|---|\n`;
for (const [cat, c] of Object.entries(byCat)) md += `| ${cat} | ${c.total} | ${c.done.length} | ${c.missing.length} | ${c.brand.length} |\n`;
md += `\n## Still to draw\n`;
for (const [cat, c] of Object.entries(byCat)) if (c.missing.length) md += `\n**${cat}** (${c.missing.length}): ${c.missing.join(", ")}\n`;
md += `\n## Covered (reference name → our name)\n`;
for (const [cat, c] of Object.entries(byCat)) if (c.done.length) md += `\n**${cat}**: ${c.done.join(", ")}\n`;
if (process.argv[3]) writeFileSync(process.argv[3], md);
console.log(`${done} covered, ${missing} to draw, ${brand} brand, of ${total}. Forge total ${have.size}.`);
