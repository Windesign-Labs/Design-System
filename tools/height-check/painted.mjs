// Painted-frame check for the height-jump check. It records every frame the
// screen actually shows (a screencast) while a control is pressed, finds the
// demo card's top and bottom edge in each frame, and reports any frame where
// the card's height steps 3px or more with still frames either side.
// Use it to confirm a CARD flag from check.mjs: that check reads the layout
// between frames, which can catch a state that is never painted.
//
//   node tools/height-check/painted.mjs <slug> "<control label>" ["<label>"…]
// "Replay" as a label records the demo playing. Options (environment): BASE
// (default http://127.0.0.1:5400), WAIT (ms to let the demo play before the
// first press, default 9000), HOLD (ms recorded after each press, default 800).
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("painted.mjs needs Playwright: npm i -D playwright (and npx playwright install chromium).");
  process.exit(2);
}

const BASE = process.env.BASE || "http://127.0.0.1:5400";
const [slug, ...labels] = process.argv.slice(2);
if (!slug || !labels.length) {
  console.error('Usage: node tools/height-check/painted.mjs <slug> "<control label>" ["<label>"…]');
  process.exit(2);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 1100 } });
const page = await context.newPage();
await page.goto(`${BASE}/components/${slug}`, { waitUntil: "networkidle" });
await page.waitForTimeout(Number(process.env.WAIT || 9000));
const cdp = await context.newCDPSession(page);
let frames = [];
cdp.on("Page.screencastFrame", async (f) => {
  frames.push(f.data);
  await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});

// A blank page that reads the frames back: the card's height in each, scanning one column.
const reader = await context.newPage();
const heightsOf = (data, geo) =>
  reader.evaluate(
    async ({ data, geo }) => {
      const close = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= 6;
      const out = [];
      for (const src of data) {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const canvas = new OffscreenCanvas(img.width, img.height);
        const g = canvas.getContext("2d");
        g.drawImage(img, 0, 0);
        const col = g.getImageData(geo.x, 0, 1, img.height).data;
        const px = (y) => [col[y * 4], col[y * 4 + 1], col[y * 4 + 2]];
        const start = Math.max(0, geo.top - 12);
        const stage = px(start);
        let y = start;
        while (y < img.height - 1 && close(px(y), stage)) y++;
        const top = y;
        y = top + 20;
        while (y < img.height - 9) {
          let run = true;
          for (let k = 0; k < 8; k++) if (!close(px(y + k), stage)) { run = false; break; }
          if (run) break;
          y++;
        }
        out.push(y - top);
      }
      return out;
    },
    { data, geo },
  );

let bad = 0;
for (const label of labels) {
  const geo = await page.evaluate(() => {
    const stage = [...document.querySelectorAll("div.rounded-panel.bg-sunken")].find((d) => d.style.minHeight);
    const root = [...stage.children].find((c) => !(c.tagName === "BUTTON" && /Replay/.test(c.textContent || "")));
    const r = root.getBoundingClientRect();
    return { x: Math.round(r.left + 40), top: Math.round(r.top) };
  });
  frames = [];
  await cdp.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });
  await page.waitForTimeout(250);
  const byLabel = page.locator(`[aria-label="${label.replace(/"/g, '\\"')}"]`).first();
  const target = (await byLabel.count()) ? byLabel : page.locator("div.rounded-panel.bg-sunken").first().getByText(label, { exact: true }).first();
  await target.click();
  await page.waitForTimeout(Number(process.env.HOLD || 800));
  await cdp.send("Page.stopScreencast");
  const hs = await heightsOf(frames, geo);
  const jumps = [];
  for (let k = 1; k < hs.length; k++) {
    const d = hs[k] - hs[k - 1];
    const before = k >= 2 ? hs[k - 1] - hs[k - 2] : 0;
    const after = k + 1 < hs.length ? hs[k + 1] - hs[k] : 0;
    if (Math.abs(d) >= 3 && Math.abs(before) < 1 && Math.abs(after) < 1) jumps.push(`${hs[k - 1]}->${hs[k]}`);
  }
  if (jumps.length) bad++;
  console.log(`${label}: ${hs.length} frames, card ${hs[0]}->${hs[hs.length - 1]}px, ${jumps.length ? "painted jumps " + jumps.join(" ") : "smooth"}`);
}
await browser.close();
process.exit(bad ? 1 : 0);
