# Motion rules

Nothing in Windesign changes suddenly. Every visual change eases, and every
timing comes from the motion tokens. These rules are built into the
components and enforced by `npm test` (`packages/react/src/motion-check.test.ts`),
so a new component gets them by default.

## 0. Principles: when to move at all

From the design study ([principles.md](principles.md) M1 to M7, reasoning in
`docs/design-knowledge-base.md` §9):
- **Motion is attention.** The eye goes to movement before anything else, so
  animate only what changed, arrived or answered the person. One change in
  focus at a time.
- **Rest is part of the design.** After its entrance a screen is still; no
  idle loops in product UI.
- **Never linear, short and overlapped.** Everything eases; prefer the
  shortest token that reads; sequences stagger so they read as one gesture.
- **Pair position with a second property** (opacity, scale, a slight blur);
  bare translation looks rigid.
- **The transition says what changed.** Same place, new data: cross-fade.
  Opened from a trigger: grow from it. Another place: slide. One meaning per
  kind.
- **Hold time follows information.** Toasts and anything that auto-advances
  stay long enough to read.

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
   unstyled hover. A hover must also be **seen**: on a white surface it moves
   one step down (`bg-surface-hover` is the muted tone in light).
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
9. **Nothing jumps when a word changes.** A button whose label changes
   (Start / Pause / Resume, Save / Saving…) keeps the width of its longest
   word with `StableLabel`, so it and its neighbours stay put. If something
   must move (chips joining a row, a panel growing), it eases with `move`,
   never snaps.
10. **Rows wash in and out; only selections travel.** Menu, dropdown, list
    and option rows fade a light wash of the text colour (`MENU_ITEM_ACTIVE`,
    `bg-fg/5`) in and out over `moderate`. Hover never slides from row to row
    (Command palette, side navigation); a sliding tile is only for the
    selected item.
11. **Submenus sit a gap away.** A submenu opens 6px from its panel, its
    first row level with the row that opened it, with an invisible bridge
    across the gap so the pointer can cross without it closing. Menu does
    this for every SubmenuTrigger.
12. **One sliding tile per single-choice group.** In a segmented or toggle
    group the tile alone shows the choice: the items keep no face of their
    own and don't press-scale, or two tiles show mid-switch and the text
    wobbles. The tile uses the SegmentedControl face (white, `ring-line-field`).
13. **Copy confirms with the tick.** Every copy action uses `CopyButton`, or
    `CopiedTick` for a custom control: the icon gives way to the system tick,
    which pops in and draws, the label reads "Copied" (or "Link copied"), the
    result is announced, and it all returns after 2 seconds. Never a toast
    alone, never a static check.
14. **Overlays grow from their trigger.** Tooltips scale from 90% and fade in
    from the side facing the trigger, and shrink a little as they leave.
15. **Everything a chevron opens, opens smoothly and in order.** This holds
    for every group that expands in the flow of the page: a navigation group
    in a sidebar, a tree branch, an accordion, a list of sources, steps or
    tools. Three things happen together, and no group may skip one:
    - **The height eases open and shut** (the grid-rows 0fr to 1fr track,
      `duration.move`, `ease-glide`), so everything below glides down and
      comes back up. Nothing jumps and nothing is covered.
    - **The options arrive one after another**: first, second, third, each
      35ms after the one before, fading in and dropping 4px into place. They
      leave together, faster than they came.
    - **The chevron turns** with the same timing.
    Use `<Expand open>` from `motion/expand` (or `.bui-stagger` with
    `data-open` on an existing list); do not write a new open-and-close by
    hand, and never show or hide a group with a bare conditional. With reduced
    motion the group opens at once. (Jitu, Dec 2026)
16. **Loaded content rises in.** When a `SkeletonGroup` finishes loading, its
    text, images and avatars fade up out of a slight blur in reading order.
17. **Chips grow and shrink.** Chips joining or leaving a row (TagGroup,
    MultiSelect) animate their width with `useChipMotion`, so the chips
    beside them slide over.
18. **Chart hover eases in and out.** Dimming the other bars, slices and
    rows takes 250ms on `standard` (`CHART_HOVER`, and the same rule in
    base.css for recharts marks). The tooltip card **fades in and out**; it
    never pops or vanishes (`ChartTooltip` keeps its last point so it fades
    out full). The hover band fades in.
19. **A card that gains a line grows.** When a list gets a row, a detail or a
    notice while the person watches (thinking steps, a search trail, a spend
    notice), the height eases: wrap the growing part in
    `<AutoSize axis="height">`, or open a single line with the grid-rows
    pattern. New text enters with `animate-reveal`. Never a height jump.
20. **Reordered rows glide.** A list that can be reordered (drag, arrow keys)
    moves its rows with `motion` `layout` on `layoutSpring`. Put native
    `draggable` on an inner element; `motion` keeps `onDrag*` for itself.
21. **Done ticks draw in.** A finished step shows `AnimatedTick` on the
    success tint (`bg-status-success text-status-success-text`), not a static
    check. A selected tag opens room for its tick and the tick draws in; the
    tag never jumps wider.
22. **Ambient loops rest.** A decorative loop takes `bui-ambient` (pauses on
    its own hover and focus) or `bui-ambient-bg` (a background: pauses with
    its parent), and `useAmbientRest()` so it pauses off screen. Canvas loops
    that react to nothing pass `ambient: true` to `useCanvasEffect`. Text
    effects run three cycles (`cycles`, `turns`) and stop. One ambient effect
    per screen.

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
