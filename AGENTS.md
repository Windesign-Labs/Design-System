# Rules for AI coding agents

These rules keep generated code on the design system instead of producing
look-alikes. They apply to `packages/react`, `packages/styles` and any app that
consumes them.

1. **Use the components.** Import from `@agenticuix/react`; the full list is in
   `packages/react/src/index.ts` (free) and `src/pro.ts` (Pro, from the
   private `pro` repo, see `tools/pro/README.md`) and the showcase at `#/components` in the
   playground. Don't rebuild a control with raw elements and classes.
   Motion values for the `motion` library come from `easing` and
   `layoutSpring` in `@agenticuix/react`, never inline bezier arrays.
2. **Colors only from semantic utilities:** `bg-canvas`, `bg-surface`,
   `bg-sunken`, `bg-muted`, `text-fg`, `text-fg-secondary`, `border-line`,
   `outline-focus` and the rest listed in `packages/styles/src/tailwind.css`.
   Tailwind's default palette is removed on purpose; never write hex, `rgb()`,
   `oklch()` or `bg-blue-500`-style classes. The one ramp exposed directly is
   `accent-50…950`, for interactive emphasis (checked controls, slider fill,
   selection); it follows the accent when it is re-pointed.
   **Surface order of a card.** Light: the shell of a framed card is
   `bg-muted` and the panels inside are `bg-surface` (white). Dark: the shell
   is `bg-surface`, the same as the top bar and side bar, and the panels are
   `bg-sunken`, one step down, so they read as wells. Controls in a panel are
   `bg-surface` in both. `<Card variant="framed">` and `<CardPanel>` do this by
   default: don't set a background on a card shell or a panel yourself.
   A change asked for one theme stays in that theme: never carry a dark fix
   over to light, or a light fix to dark, unless it was asked for both. Before
   publishing, compare each theme with its last approved screenshot.
   **Neutrals follow the primary, lightly.** Every grey (canvas, surfaces,
   borders, text greys: the `color.paper.*` ramp) carries a quarter-strength
   tint and takes its hue from the primary. It follows `--ds-color-accent-600`
   by itself when the primary is re-pointed on `:root` (`ThemeProvider`,
   `setAccent`): a green primary gives faintly green greys, a grey one pure
   grey. So use the surface and text tokens and never tint a surface
   yourself, never reach for another grey family (`slate`, `gray`, `zinc`),
   and never raise the tint: a stronger one makes the surfaces read as
   coloured.
   **One base colour in both themes.** The brand colour of an app (primary
   button, logo tile, hero card, selected marks) is the same accent step in
   light and dark: the `action-primary` tokens do this, so use them, or
   `accent-600`, and never a darker step in light and a brighter one in dark.
   Data series and status colours stay the same hue in both themes too; only
   surfaces, text and soft tints change with the theme.
   Charts take series colours from `seriesColor(n)` / `SERIES_SWATCH` (the
   `color.chart.*` tokens) in `@agenticuix/react`, and build cards on `ChartCard`.
   **Pop colours are for decoration.** Six bright hues (`color.pop.*`):
   `bg-pop-{pink,orange,yellow,lime,cyan,violet}` with `text-on-pop-*` ink,
   and `bg-pop-*-soft` with `text-pop-*-text`. Use them on icon tiles, picture
   art, heat grids and playful marks. Never for status, never as chart series,
   never on a card shell or another big area. The hue is the same in light
   and dark. Don't edit `color.chart.*` to make a chart brighter.
3. **No arbitrary design values.** No `p-[13px]`, `rounded-[7px]`,
   `shadow-[...]`, `text-[15px]`. Use the spacing scale (`p-2`, `gap-1.5`),
   radius roles (`rounded-control-md`), elevation (`shadow-raised`,
   `shadow-overlay`) and text styles (`text-body-md`, `text-body-md-strong`).
   Prefer radius roles (`rounded-control-md`, `rounded-surface`); the size
   scale (`rounded-xs` … `rounded-3xl`) is for component internals where no
   role fits. Component-specific colors and effects live in
   `packages/tokens/src/component/` under the `component.*` namespace.
   Allowed exceptions: `transition-[...]` property lists and `calc()` layout
   constraints such as `max-w-[calc(100vw-32px)]`.
4. **No `dark:` in components.** Themes remap tokens (`data-theme="dark"`);
   components never branch on theme.
5. **One focus style.** Use `focusRing` / `focusRingNative` /
   `focusRingInset` from `@agenticuix/react` (recipes). Never `outline-none` without
   a replacement.
6. **React Aria for behavior.** Interactive pieces wrap
   `react-aria-components`; style states with its data attributes
   (`data-[hovered]`, `data-[pressed]`, `data-[disabled]`,
   `data-[focus-visible]`).
7. **New tokens go through `packages/tokens/src`**, never straight into CSS.
   Add any new contrast pairing to `src/contrast-pairs.json` and run
   `npm test -w @agenticuix/tokens`.
8. **Register new text, radius, shadow or size names in
   `packages/react/src/utils/cx.ts`** so tailwind-merge doesn't drop them.
   A name that isn't registered can be dropped by order alone: the side width
   `border-s-emphasis` is lost when it comes before `border-current`. Write
   the width after the colour, and look at the result.
9. **The theme restyles through tokens first.** There is one theme, the Smooth
   design theme. When a part needs to change shape, which tokens can't do, give
   the part a `bui-*` class and put the rule in
   `packages/styles/src/theme-smooth.css`. Components never branch on theme.
   Floating panels use the `glass-panel` utility, which is a solid surface.
10. **Build nothing by hand. Reuse first, list before you build.**
    - Before writing any control, look it up in
      `tools/reuse-check/base-components.json` (every base component with a
      one-line summary) and `packages/react/src/index.ts`. If one does the job,
      use it, even when a quick `<button>` or `<input>` feels faster.
    - If it almost fits, extend the base component (a new variant, size or
      slot), not a copy in your block. Example: the AI kit needed a smaller
      status label, so `Chip` got a `compact` variant.
    - Only if nothing fits, add a new base component under
      `packages/react/src/components/<name>/`: export it from `index.ts`,
      add it to the playground catalog and to `base-components.json` with a
      summary, and only then use it. Ask first whether an existing one is the
      same type: a new toggle when `SegmentedControl` exists is a duplicate.
    - Whole cards, panels and dashboards are composites, not base
      components. They live in `blocks/` or a kit folder listed in `COMPOSITE`
      in `tools/reuse-check/scan.mjs`, and are built only from base components.
    - The checker runs with `npm test` (`packages/react/src/reuse-check.test.ts`).
      It fails on raw `button`, `input`, `textarea` and `select`, hand-written
      ARIA widgets (`role="tab"`, `"radio"`, `"switch"`, `"progressbar"`…),
      look-alike local components (`…Chip`, `…Dot`, `…Toggle`), and base
      folders not listed in `base-components.json`. See every finding with
      `node tools/reuse-check/scan.mjs`. Legacy blocks have a baseline that
      may only go down. A reviewed exception carries `// reuse-ok: <reason>`.
11. **Work as the design team.** The rules in `packages/react/rules/` (Agentic DS
    Pro: copied in from the private `pro` repo by `npm install`, see
    `tools/pro/README.md`; served by the MCP's `start_project`,
    `get_motion_rules` and `get_review_checklist`, and copied into projects by
    `npx agenticuix init`) apply to every build:
    - **Ask first** (`intake.md`): on first install the setup questions
      (corner radius with examples of sharp, squircle and soft squircle at
      `/setup`; brand colour or brand book; logo; fonts; light and dark;
      MCP or local agent setup),
      each answerable now or later, then revamp or new, customizations,
      density and deploy target. No building until answered.
    - **Roles and gates** (`team.md`): manager, product designer, motion
      designer, content and accessibility reviewer, QA checker, in order.
    - **Motion** (`motion.md`): durations and easings only from the motion
      tokens, reduced motion on anything that moves. `npm test`
      (`packages/react/src/motion-check.test.ts`) fails on raw values; see
      every finding with `node tools/motion-check/scan.mjs`.
    - **Height never jumps** (`motion.md` 24): anything that changes height
      while the person watches eases there. Cards go in `SmoothHeight`
      (Frame panels already do), a block that comes and goes in `Expand`,
      rows that join or leave use `rowPresence`, and a component keeps one
      height across its states. Check every changed demo with
      `node tools/height-check/check.mjs <slug>`: zero flags. A dashboard
      template is checked with `node tools/height-check/dashboards.mjs`: a
      list eases when a filter, a search or a page changes its rows, a card
      head eases when its action wraps, and tab pages ease between lengths.
    - **Chart hover: one mark at a time** (`motion.md` 18, principle K13):
      only the bar, slice or point under the pointer is lit, the rest fade,
      and the tooltip shows that mark alone. Marks report enter, only the
      chart reports leave, so gaps never make the chart blink. Use
      `useMarkFocus` / `useSeriesState` from `charts/shared/chart-kit`;
      never recharts' `activeBar` or hover state in `<Cell>` props. Check
      every changed chart with `node tools/hover-check/check.mjs <slug>`:
      zero flags.
    - **Check after every deploy** (`visual-qa.md`):
      `npx agenticuix check <url>`, zero failures.
    - **New components** meet `new-component.md` before they are used.
12. **Apply the design principles.** `packages/react/rules/principles.md`
    (served by the MCP's `get_design_principles`) turns the design study in
    `docs/design-knowledge-base.md` into rules every role cites by ID:
    - **Layout:** follow a reference's layout pattern; no sticky top bar
      unless the reference has one; title and key numbers top left; one way to
      reach each place.
    - **Colour:** neutral surfaces stepped by tone (surface order), with a
      quarter tint of the primary's hue that follows the primary (C2); one accent
      in three to five interactive places per screen, never a deep accent on a
      big area; chart series bright from `seriesColor(n)`, not accent shades;
      status as soft chips plus a word; three text levels. The accent, chart
      and status colours are the same values in light and dark (one app, one
      base colour); only neutral surfaces, text greys and borders change, and
      in dark each higher layer is lighter. We take a reference's
      contrast and layering, never its colours.
    - **Type (T1b):** Inter everywhere, labels included. A section label is
      `text-eyebrow uppercase` (Inter semibold, 12px, tracked); `font-mono`
      is the label face and maps to Inter. A monospace face (`font-code`,
      JetBrains Mono) is only for code, commands and terminal output.
    - **Motion:** only what changed moves; a screen at rest is still; the
      transition matches what changed (cross-fade, grow from trigger, slide).
    - **Check:** blur and grayscale the screenshot; the important thing must
      still stand out.
13. **Calendars come from `Schedule` and `MonthCalendar`.** Never build a
    time grid or a month by hand.
    - **A day or a week is `Schedule`.** Events are neutral cards:
      `appearance="card"` with `density="comfortable"`, a surface card on a
      sunken grid, so the card is the lighter layer in both themes. The kind
      of event is a small dot in the corner: no coloured fill and no stripe
      down the side. The tinted blocks are the compact default, for small
      previews.
    - **A team's day** has one column per person or room: pass `resources`.
      The week and the month show one person's own events.
    - **Held time** (lunch, travel, focus) is an event with `blocked`:
      hatched, neutral and not a button.
    - **The open event** is outlined with `selectedId`. The now line runs
      behind the cards; `showNowLabel` puts the time in the hour column.
    - **An empty slot opens a menu, not a form.** `slotMenu` returns a `Menu`
      ("Add an event", "Block time"); the slot is held as a dashed block while
      it is open. Keep the same two actions as page buttons, because slots are
      not keyboard targets.
    - **A month is `MonthCalendar variant="grid"`:** every day ruled off,
      events as neutral rows with a dot and a time. With `showAgenda={false}`,
      open the pressed day from `onSelectDate` in a `Drawer` at the end, with
      its events in detail. A press on the selected day is reported again.
    - **Each line is drawn once.** In any ruled grid a cell draws its top and
      start edge only; two neighbours never both draw the edge they share
      (`npx agenticuix check` fails it as `joined-seam`).
    - **A narrow row keeps its title.** The time wraps under it and is
      clipped; a title never shrinks to one letter.
    - **Labels over a chart or a grid are `pointer-events-none`,** or they
      swallow the hover under them.
14. **UX rules (principles U1 to U12).** Components ship the right behaviour,
    and agents keep it:
    - **Selected mark at the end.** Menus, pickers and lists keep icon and
      label at the same start on every row; the tick sits at the end of the
      row (`Menu`, `Select`, `ComboBox` do this).
    - **Menus open down, or beside.** `Menu` opens `bottom start` by default;
      a trigger at the bottom of a side bar uses `placement="end bottom"`.
      Never force `top`.
    - **Every surface shows in both themes.** In light `bg-sunken` and
      `bg-canvas` are the same colour (`paper.50`), so a sunken box on the
      canvas vanishes. Columns and stages are framed shells
      (`bui-card-framed`) with panels inside (`bui-card-panel`).
    - **Hover takes the control's shape**, **one field has one edge**, and a
      redesign **keeps the reference's density**.
    - **Hover stays light (U5).** An edge never turns the text colour on
      hover. A field (`Input`, `Select`, the `ColorPicker` and `FillPicker`
      triggers) is drawn as `ring ring-inset ring-line-field`, and the theme
      gives it the one field hover: a light accent edge and wash. An outlined
      button keeps its edge and takes a 5% wash. In dark a tertiary button
      fills with a wash of the accent (`bg-action-tertiary`), which lifts the
      surface it sits on; never a solid deep accent step.
    - In apps, `npx agenticuix lint` is the reuse gate (free) and
      `npx agenticuix check <url>` opens every menu and hovers every control
      to check these (`menu-upward`, `tick-first`, `faint-surface`,
      `nested-field`, `hover-square`, `hover-ink`, `slider-tight`).
    - **The slider fits its space (U9).** `Slider` and `RangeSlider` keep two
      looks. Soft (the thick track with the inset knob) is the first choice
      wherever there is room. Line (the thin rail with a ringed thumb) is for
      tight places. `variant="auto"`, the default, turns to the line under
      12rem wide by itself; set `variant="line"` in rows of 40px or less, in
      table cells, and under charts or timelines. One look per group.
    - **A list's title is dimmer than its rows (T6).** `SideNavigation` uses
      `text-nav-heading` and `text-nav-item`; only the current row is
      `text-fg`. When two levels look alike, dim the quieter one: never turn
      every row pure white or black.
    - **One height scale (S4), one line (S5).** Controls are 40, 36 or 24px,
      the selected one included. Every box has one 1px edge.
    - **Whole previews (U11).** A demo, card or bento tile shows the whole
      component; a chart is never cropped.
    - **Uploads show the file (U12).** Thumbnail inside its tile, progress
      round the edge on top, percent over a soft gradient, both gone when done.
15. **A changed component is checked where it is used (U10).** Before you ship
    a change to a base component, find every use in this repo and in the Pro
    repo, open each one in light and dark, and make it fit. If one look can't
    fit every place, add a second look and the rule for choosing it; don't
    delete the old one.
16. **Pro stays private.** A Pro entry's files live only in the private repo.
    With Pro checked out the registry build fails if a Pro entry's own files
    are public source: move them, or list the entry in `free` in
    `tools/pro/tier.json`. Classes used only by Pro code must be generated in
    the site build too (`@source` in `apps/playground/src/styles.css`):
    check a changed Pro component on the live site, not only locally.
