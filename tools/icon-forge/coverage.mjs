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
ai-01:ai ai-02:ai-circle ai-03:sparkles ai-agent:bot-settings ai-tokens:tokens avatar-ai:user-circle-sparkle cloud-agent:cloud-bot
expand-ai:maximize-sparkle human-in-the-loop:user-loop list-ai-generated:list-sparkle photo-images-ai:images-sparkle
prompt-suggestion:prompt-sparkle search-ai-top:search-sparkle sparkles-three:sparkles-3 speech-to-text:mic-to-text
text-to-speech:text-to-volume vector-database:database-vector voice-ai:audio-bars-sparkle voice-generator:waveform
danger-skull:skull exclamation-mark:alert information-mark:info information-seal:info-seal information-triangle:info-triangle
question-mark:question question-mark-seal:question-seal question-mark-triangle:question-triangle ac-default:ac ac-on-fast:ac-fast
ac-on-slow:ac-slow ceiling-lamp-off:ceiling-lamp floor-lamp-off:floor-lamp table-lamp-off:table-lamp rss-simple:rss 3d-sphere:sphere
arrow-turn-left-down:corner-left-down arrow-turn-left-up:corner-left-up arrow-turn-right-down:corner-right-down
arrow-turn-right-up:corner-right-up chevron-big-down:chevron-down chevron-big-left:chevron-left chevron-big-right:chevron-right
chevron-big-up:chevron-up demerge:split exchange-01:swap-horizontal exchange-02:swap-vertical external-link-circle:arrow-up-right-circle
maximize-four-line-arrow:expand-all maximize-line-arrow:expand maximize-two-arrow:maximize-2 minimize-four-line-arrow:collapse-all
minimize-line-arrow:collapse minimize-two-arrow:minimize-2 swap-halfarrow-horizontal:swap-half-horizontal
swap-halfarrow-vertical:swap-half-vertical airplane-liftoff:airplane-takeoff airplane-seat:seat airplane-touchdown:airplane-landing
bus-front-view:bus bus-front-view-bolt:bus-bolt car-front-view-bolt:car-bolt car-engine:engine car-side-view:car-side cycle-cycling:bicycle
fuel-pump-gas:fuel luggage-trolley:luggage bath-tub:bath building-apartment-big:building-2 building-apartment-two:buildings
building-hotel:hotel home-alt:home-2 home-h-line:home-line home-v-line:home-line-vertical office-desk:desk pool-ladder:pool
store-alt:store-2 table-chair:dining-table barchart-down:bar-chart-down barchart-line:combo-chart barchart-up:bar-chart-up
chart-candlestick:candlestick-chart gauge-speedometer:gauge-chart gauge-speedometer-timer:gauge-chart-clock
graph-bar-line-sankey:sankey-chart graph-bar-line-horizontal:bar-chart-horizontal graph-bubblechart:bubble-chart
graph-chart-average:chart-average graph-chart-candlestick:candlestick-chart graph-chart-combination-chart:combo-chart
graph-chart-funnel:funnel-chart graph-chart-gantt:gantt-chart graph-chart-line:line-chart graph-chart-maximum:chart-maximum
graph-chart-median:chart-median graph-chart-minimum:chart-minimum graph-chart-pyramid:pyramid-chart graph-chart-radar:radar-chart
graph-chart-sankey:sankey-chart graph-chart-scatter:scatter-chart graph-chart-waterfall:waterfall-chart graph-trend-line:multi-line-chart
graph-trend-line-downward:trend-down kpi-default:kpi piechart-02:pie-chart-2 piechart-ring:donut-chart piechart-rose:rose-chart
presentation-bargraph:presentation-chart presentation-trendline-down:presentation-trend-down
presentation-trendline-up:presentation-trend-up trendline-down:trend-down trendline-down-square:trend-down-square
chat-chatting:chats inbox-filled:inbox-full inbox-incoming:inbox-arrow-down inbox-outgoing:inbox-arrow-up mesage-heart:message-heart
send-plane-slant:send-slant code-insert:code-plus code-transform:code-refresh curly-braces-code-check:braces-check
curly-braces-code-dots:braces-dots curly-braces-code-plus:braces-plus curly-braces-code-remove:braces-minus git-fork-01:git-fork
git-fork-02:git-fork-horizontal git-pull-request-arrow:git-pull-request link-broken-slant:link-broken link-chain-horizontal:link-horizontal
package-02:box plugin-addon-default:plugin priority-blocker:ban priority-critical:alert-octagon priority-high:chevron-up
priority-highest:chevrons-up priority-low:chevron-down priority-lowest:chevrons-down priority-major:chevron-up-circle
priority-medium:equals priority-minor:chevron-down-circle priority-trivial:circle svg:bezier token-limit:tokens-alert workflow-02:flow
dock-01:dock dock-02:dock-2 gaming-pad:gamepad keyboard-chevron-down:keyboard-hide landline-phone:landline monitor-02:monitor-2
pendrive:usb-drive pointer-cursor-click:cursor-click pointer-cursor-default:cursor tablet-smartphone:devices
tablet-smartphone-02:devices-2 wifi-router:router wifi-exclamation-mark:wifi-alert cursor-ai:cursor-sparkle
alphabet-abc-lowercase:abc-lower alphabet-abc-uppercase:abc clean-broom:broom command-cmd:command command-cmd-circle:command-circle
command-cmd-k:command-k command-cmd-square:command-square control-ctrl:control delete-backward-left:backspace
delete-forward-right:delete-forward draw-highlighter:highlighter draw-highlighter-angle:highlighter-angle draw-pencil:edit
eraser-line:eraser eyedropper-default:eyedropper eyedropper-fill:eyedropper-droplet eyedropper-add:eyedropper-plus
eyedropper-remove:eyedropper-minus feather-pen:feather font-aa:font-size font-tt:font-case heading-h1:heading-1 heading-h2:heading-2
heading-h3:heading-3 heading-h4:heading-4 heading-h5:heading-5 heading-h6:heading-6 layer-one:layer layer-two:layers-2 note-outline:note
note-outline-add:note-plus number-123:numbers option-alt:option pencil-edit-box:edit-square pencil-edit-line:edit-line
pencil-edit-swoosh:edit-swoosh pencil-eraser-edit:edit pencil-eraser-edit-line:edit-line pencil-eraser-edit-swoosh:edit-swoosh
pencil-scale:pencil-ruler pencil-scale-cross:pencil-ruler scale:ruler scale-pencil-cross:pencil-ruler scissors-right:scissors
scissors-right-cut:scissors-cut text-cursor-alphabet:text-cursor-a text-quotes-close:quote-close text-quotes-open:quote-open
text-quotes-paragraph:blockquote file-02-bar-graph:file-chart file-bar-graph:file-chart file-02-jpg-format:file-jpg file-jpg-format:file-jpg
file-02-music-note:file-music file-music-note:file-music file-02-pdf-format:file-pdf file-pdf-format:file-pdf file-02-png-format:file-png
file-png-format:file-png file-02-svg-format:file-svg file-svg-format:file-svg file-css-format:file-css file-csv-format:file-csv
file-html-format:file-html file-sql-format:file-sql file-xml-format:file-xml folder-default:folder invoice-02:invoice receipt-02:invoice
clipboard-arrow-down-left:clipboard-arrow-down-left bottle-milk:bottle bottle-milk-glass:bottle-glass chocolate-bar:chocolate
coffee-cup-02:coffee-to-go egg-broken:egg-cracked egg-default:egg food-menu-book:menu-book martini-glass:martini wine-glass-empty:wine-glass
bag-sack-pouch:sack balance-scale-law:scales burger-menu-four:menu-4 burger-menu-two:menu-2 camp-fire:campfire card-stack:cards
check-tick-double:check-double check-tick-circle-broken:check-circle-broken check-tick-square-broken:check-square-broken
circle-half-filled:circle-half copy-copied:copy-check delete-dustbin-02:trash-2 download-bar-down:download-bar easel-default:easel
face-evil-smile:face-evil face-sad-disappointed:face-disappointed face-smile-upside-down:face-upside-down face-wink-02:face-wink-tongue
filter-vertical:sliders-vertical floppy-02:save grid-01:grid-3x3 grid-02:grid-dots grid-dashboard-02:dashboard grid-dashboard-03:dashboard-2
grid-dashboard-bento:bento grid-dashboard-circle:grid-circle hand-raised:hand heart-break:heart-broken heart-support:heart-hand
lab-flask-round:flask-round layout-grid-stack-down:layout-stack-down layout-grid-stack-left:layout-stack-left
layout-grid-stack-right:layout-stack-right layout-grid-stack-up:layout-stack-up layout-grid-two-horizontal:columns
layout-grid-two-vertical:rows list-check-box:checklist list-check-double:list-checks list-descending:sort-descending
list-music-note:list-music list-number:list-ordered list-sort-alphabetically:sort-alpha list-text-wrap:text-wrap planet-ring:planet
poll:bar-list project-status-backlog:circle-dashed project-status-canceled:close-circle project-status-completed:check-circle
project-status-in-progress:circle-half search-big:search search-big-zoom-in:zoom-in search-big-zoom-out:zoom-out
search-default-zoom-out:zoom-out settings-02:settings-2 settings-03:sliders share-02:share-2 sidebar-navigation-bar:sidebar-nav
spreadsheet-swap:spreadsheet-refresh star-half-filled:star-half status-duplicate:copy status-in-progress:status-progress
status-in-review:status-review support-heart:heart-hand support-money-donation:donation swipe-default:swipe swipe-left-hand:swipe-left
swipe-right-hand:swipe-right t-shirt-default:t-shirt troubleshoot:wrench-alert upload-bar-up:upload-bar verification-check:badge-check
ticket-token-one:ticket-one certificate-check:certificate-check equals-cancel:not-equal airplay-cast:cast animation-01:animation
animation-02:motion audio-bars-02:waveform media-gif:gif media-play-square:play-square media-skip-backward-10:rewind-10
media-skip-forward-10:forward-10 media-speed-1x:speed-1x mic-microphone:mic-2 pause-small:pause play-small:play stop-small:stop
playlist-default:playlist playlist-add:playlist-plus playlist-download:playlist-arrow-down playlist-upload:playlist-arrow-up
playlist-ai:playlist-sparkle resolution-quality-4k:quality-4k resolution-quality-hd:quality-hd resolution-quality-hq:quality-hq
sticker-corner-folded:sticker voice-recording:audio-bars-dot photo-image-portrait:image-portrait bottle-soap:soap
clipboard-prescription:clipboard-rx file-02-prescription:file-rx file-prescription:file-rx head-side-medical:head-side-plus
head-side-ai:head-side-sparkle medical-facemask:face-mask medical-file:file-medical medical-thermometer:thermometer
medicine-pill-tablets:pills medicine-pills-capsules-tablets:pills prescription-rx:rx staroflife:star-of-life syringe-injection:syringe
currency-franc-circle:franc-circle currency-franc-square:franc-square currency-ruble-circle:ruble-circle
currency-ruble-square:ruble-square currency-sign-franc:franc currency-sign-ruble:ruble money-dollar-bag:money-bag
earth-globe-timezone:globe-clock map-pin-02:map-pin-2 map-pin-02-area:map-pin-2-area map-treasure:treasure-map ban-right:ban-2
encrypted-lock:shield-lock eye-02-off:eye-off eye-02-on:eye fingerprint-alt:fingerprint fingerprint-default:fingerprint
key-bottom-left-02:key-2-slant key-left:key-horizontal-left key-left-02:key-2 key-right:key-horizontal key-right-02:key-2-right
key-top-right-02:key-2-slant-up lock-02-close:lock lock-02-open:lock-open vpn:globe-lock ball-basketball:basketball
ball-cricket:cricket-ball ball-football:football ball-soccer:soccer-ball ball-tennis:tennis-ball fitness-run:run
fitness-run-fast:run-fast fitness-swim:swim fitness-tennis:tennis-racket fitness-walk:walk fitness-walk-fast:walk-fast
fitness-weight-lifting:weight-lifting person-reclined:recline playground:slide calendar-filled:calendar-days
calendar-timer:calendar-clock reminder-clockwise:future alarm-snooze:alarm-snooze community:users-3 id-card-horizontal:id-card
id-card-vertical:id-badge people-female:person-dress people-female-female:people-woman-woman people-male:person
people-male-female:people-man-woman people-male-male:people-man-man user-graduation-hat:user-graduate user-speaking:user-voice
user-three:users-3 user-user-01:users user-user-02:users-2 user-user-03:users-3 plant-pot:plant sunrise-down:sunset
water-double-droplet:droplets water-triple-droplet:droplets-3 crypto-exchange:token-refresh crypto-verification:token-check
smart-contract:contract paint-brush-ai:paint-brush-sparkle brain-ai:brain-sparkle chip-ai:chip-sparkle background-ai:background-sparkle
translate-ai:translate-sparkle upscale-ai:upscale-sparkle scan-text-ai:scan-text-sparkle notification-bell-dot:bell-dot
notification-bell-ringing:bell-ringing notification-bell-snooze:bell-snooze message-user:message-user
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
