# Height-jump check

Rule: nothing changes height in one frame (`rules/motion.md`, pattern 24).
These scripts check it on the running playground (`npm run dev -w playground`,
port 5400). They need Playwright with Chromium.

- `node tools/height-check/check.mjs [slug…]` plays each demo (Replay), then
  presses each of its controls, sampling every frame. It flags the demo card,
  a row, a button, a field or an image that steps 3px or more in one frame, and
  a leaf that jumps while its card stands still. No slugs: every Agent UI demo.
  It exits with 1 when anything is flagged.
- `node tools/height-check/painted.mjs <slug> "<control label>"…` records the
  frames the screen actually shows while a control is pressed and reports any
  painted step in the card's height. `check.mjs` reads the layout between
  frames, so a CARD flag right after a press can be a state that is never on
  screen: confirm it here before you chase it.

- `node tools/height-check/dashboards.mjs [name…]` does the same for the
  dashboard templates (Cedar and Fennel): on each page it presses the radios
  and tabs, fills and clears each search box and changes each select, and flags
  a framed card or the page stepping 3px or more in one frame. Set `BASE` to
  the `dashboards/` folder of a running build.

Fixes, in order of preference: put the card in `SmoothHeight` (Frame panels
already ease), open and shut a block with `Expand`, grow and shrink rows with
`rowPresence`, and keep one height across a component's states.
