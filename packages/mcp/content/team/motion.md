# Motion rules

Nothing in Windesign changes suddenly. Every visual change eases, and every
timing comes from the motion tokens. These rules are built into the
components and enforced by `npm test` (`packages/react/src/motion-check.test.ts`),
so a new component gets them by default.

## 1. Tokens: the only allowed values

### Durations

| Token | Value | Use it for | Tailwind |
|---|---|---|---|
| `motion.duration.fast` | 100ms | Tiny feedback: day-cell fades, chip focus, press scale | `duration-(--ds-motion-duration-fast)` |
| `motion.duration.base` | 150ms | Colour changes on buttons and rows, popover enter and exit | `duration-(--ds-motion-duration-base)` |
| `motion.duration.moderate` | 200ms | Hover washes, chevron turns, tooltips, select triggers | `duration-(--ds-motion-duration-moderate)` |
| `motion.duration.slow` | 250ms | Small slides: footers, summaries, sidebar width | `duration-(--ds-motion-duration-slow)` |
| `motion.duration.move` | 300ms | Selection highlights sliding, panels expanding, content cross-fades | `duration-(--ds-motion-duration-move)` |
| `motion.duration.row-enter` / `row-exit` | 400 / 225ms | List rows growing in and collapsing away | `duration-(--ds-motion-duration-row-enter)` |
| `motion.duration.reveal` | 600ms | Text fading up out of a blur | `animate-reveal` |
| `press-in` / `press-out` | 220 / 420ms | The press-and-release scale on pressable surfaces | built into the components |
| `shimmer`, `sweep`, `loop`, `ambient`, `marquee` | 2.4s–40s | Decorative effects only, never interface feedback | effect components |

Rule of thumb: **colour 150–200ms, movement 300ms, decorative 400ms and up.**
Longer than 300ms for an interface response feels slow; shorter than 100ms
reads as a jump.

### Easings

| Token | Curve | Use it for | Tailwind |
|---|---|---|---|
| `standard` | 0.4, 0, 0.2, 1 | In-place changes: colour, size of something that stays put | `ease-standard` |
| `enter` | 0.22, 1, 0.36, 1 | Things arriving or changing state: popovers, toasts, revealed content | `ease-enter` |
| `out` | 0, 0, 0.2, 1 | Simple fades and hover washes | `ease-out` |
| `exit` | 0.4, 0, 1, 1 | Things leaving: they speed away instead of easing to a stop | `ease-exit` |
| `glide` | 0.2, 0.8, 0.2, 1 | Sliding selection highlights, expanding panels | `ease-glide` |
| `sheet` | 0.32, 0.72, 0, 1 | Sheets and modals moving in from an edge | `ease-sheet` |
| `overshoot` | 0.34, 1.2, 0.64, 1 | A small settle past the target: thumbs, toggles | `ease-overshoot` |

In JavaScript (the `motion` library) use `easing`, `duration`, `layoutSpring`
and `effectDuration` from `@windesign-ds/react`. `layoutSpring` is for layout
moves: rows reordering and shared elements gliding between places.

### Not allowed (the test fails)
- Raw durations: `duration-200`, `duration-300`.
- Arbitrary easings: `ease-[cubic-bezier(…)]`,
  `[transition-timing-function:…]`, inline `cubic-bezier(…)` strings,
  inline bezier arrays such as `ease: [0.22, 1, 0.36, 1]`.
- `transition-all`. List the properties: `transition-colors`,
  `transition-[transform,opacity]`.
- Inline `transition: "opacity 450ms …"` styles. Use
  `var(--ds-motion-duration-*)` and `var(--ds-motion-easing-*)`.

A reviewed exception (a one-off effect with its own curve) carries
`// motion-ok: <reason>` on the same or the previous line.

## 2. Patterns: what moves and how

1. **Hover eases in and out.** Every hoverable row, tile, link and button uses
   a colour transition (`transition-[background-color,color]
   duration-(--ds-motion-duration-moderate) ease-out`). Never an instant or
   unstyled hover.
2. **Selection indicators slide.** Tabs, segmented controls, sidebar nav,
   metric tabs and filter pills use one highlight that moves with
   `transform`, `width` and `height` over `move` with `glide`. Measure the
   active item in a layout effect, re-measure with a ResizeObserver, and turn
   the transition on only after the first measure so nothing flies in from
   0,0. Copy `SegmentedControl` or `SideNavigation`.
3. **Content swaps cross-fade.** When data changes (filter, metric, page),
   fade the old view out and the new one in: opacity plus a 2px blur over
   `move`.
4. **Loading shows skeletons.** Anything waiting for data shows `<Skeleton>`
   shaped like the content, and loaded content enters with `animate-reveal`.
   Never a blank card or a spinner in place of content.
5. **Overlays enter and exit.** Popovers, menus and tooltips fade and scale
   from 96% over `base` with `enter`; they leave with `exit`. Sheets and
   dialogs slide with `sheet`.
6. **Expanding panels** animate `grid-template-rows` from `0fr` to `1fr` with
   opacity, over `move` with `glide`. Chevrons turn over `moderate`.
7. **Presses give feedback.** Pressable surfaces scale slightly
   (`press-in` / `press-out`); never more than 4%.
8. **Numbers tween.** A changing headline number counts to its new value over
   `move` with `out`.

## 3. Reduced motion

- Anything that moves (transform, size, position, grid rows) adds
  `motion-reduce:transition-none`, or checks `useReducedMotion()` in JS and
  sets the duration to 0.
- Colour and opacity fades may stay; they are not motion.
- Spinners and progress slow down rather than stop, so the control still
  reads as busy.
- The test fails when a new file moves things with no reduced-motion fallback.
  Older files are listed in `tools/motion-check/baseline.json`; that list only
  shrinks.

## 4. Stability

- Never define a component inside another component's render; it remounts and
  kills transitions.
- Keep animated state in a stable parent, and key lists by id, not index.
- Animate `transform` and `opacity` where possible. Never animate a filtered
  or blended element continuously; it stalls phones.

## 5. Changing these rules

Change a value in `packages/tokens/src` first (primitives, then
`semantic/base.json`), mirror it in `packages/react/src/motion/tokens.ts`,
expose new easings in `packages/styles/src/tailwind.css` and register them in
`utils/cx.ts`. `npm test` checks that the mirror matches.
