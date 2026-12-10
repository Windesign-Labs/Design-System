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
   **One base colour in both themes.** The brand colour of an app (primary
   button, logo tile, hero card, selected marks) is the same accent step in
   light and dark: the `action-primary` tokens do this, so use them, or
   `accent-600`, and never a darker step in light and a brighter one in dark.
   Data series and status colours stay the same hue in both themes too; only
   surfaces, text and soft tints change with the theme.
   Charts take series colours from `seriesColor(n)` / `SERIES_SWATCH` (the
   `color.chart.*` tokens) in `@agenticuix/react`, and build cards on `ChartCard`.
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
    - **Check after every deploy** (`visual-qa.md`):
      `npx agenticuix check <url>`, zero failures.
    - **New components** meet `new-component.md` before they are used.
12. **Apply the design principles.** `packages/react/rules/principles.md`
    (served by the MCP's `get_design_principles`) turns the design study in
    `docs/design-knowledge-base.md` into rules every role cites by ID:
    - **Layout:** follow a reference's layout pattern; no sticky top bar
      unless the reference has one; title and key numbers top left; one way to
      reach each place.
    - **Colour:** neutral surfaces stepped by tone (surface order); one accent
      in three to five interactive places per screen, never a deep accent on a
      big area; chart series bright from `seriesColor(n)`, not accent shades;
      status as soft chips plus a word; three text levels. The accent, chart
      and status colours are the same values in light and dark (one app, one
      base colour); only neutral surfaces, text greys and borders change, and
      in dark each higher layer is lighter. We take a reference's
      contrast and layering, never its colours.
    - **Motion:** only what changed moves; a screen at rest is still; the
      transition matches what changed (cross-fade, grow from trigger, slide).
    - **Check:** blur and grayscale the screenshot; the important thing must
      still stand out.
13. **UX rules (principles U1 to U8).** Components ship the right behaviour,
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
    - In apps, `npx agenticuix lint` is the reuse gate (free) and
      `npx agenticuix check <url>` opens every menu and hovers every control
      to check these (`menu-upward`, `tick-first`, `faint-surface`,
      `nested-field`, `hover-square`).
