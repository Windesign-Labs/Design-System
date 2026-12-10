# Chart hover check

Rule: hovering a chart lights one mark at a time and never blinks
(`rules/motion.md`, pattern 18; principle K13). This script checks it on the
running playground (`npm run dev -w playground`, port 5400). It needs
Playwright with Chromium.

- `node tools/hover-check/check.mjs [slug…]` opens each chart page, sweeps a
  real pointer across the first chart card's plot at two heights, 6px per
  frame, and reads the opacity of every mark, the tooltip and the hover band
  on each frame. No slugs: every chart in the showcase. It exits with 1 when
  anything is flagged.
- A page path checks charts outside the showcase (dashboards, templates):
  `node tools/hover-check/check.mjs /dashboards/admin.html@0` sweeps the
  page's first `.bui-chart-card`, `@1` the second, and so on. Give a chart's
  plot wrapper that class so it gets the eased fades from base.css.
  - **BLINK**: most of the dimmed marks light up together and dim again while
    the pointer is still inside the plot. A mark's own mouse-leave fired in a
    gap between bars.
  - **SNAP**: a mark's opacity jumps by half or more in one frame and is
    already settled at the next: it changed instead of easing. Usually recharts
    rebuilt the element (a changed Bar prop, a `<Cell>` prop, `activeBar`).
  - **TOOLTIP**: the tooltip card hides and shows again mid-sweep.
  - **CURSOR**: the hover band behind a group fades out and in again.
  - "header changed Nx" is information, not a fault: how often the headline
    followed the pointer.
- Run it on an idle machine: under load the frames spread out, and SNAP
  only counts samples under 60ms apart, so a busy run checks less.
- Env: `BASE` (default `http://127.0.0.1:5400`), `STEP` (px per frame),
  `WORKERS` (pages in parallel, default 3), `DEBUG` (print examples for every
  chart), `PROGRESS` (count charts on stderr).

Fixes: use `useMarkFocus` for bars, slices and candles (`focus.track` and
`focus.leave` on the chart, `focus.enter(key)` and `focus.shape(key)` on the
series), and `state.layer` / `state.enter` / `state.leave` from
`useSeriesState` for whole lines and areas. Keep every recharts prop stable
(memoise `<Cell>` lists) and never use `activeBar`.
