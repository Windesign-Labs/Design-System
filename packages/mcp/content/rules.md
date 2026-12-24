# Writing UI with Windesign

Rules for code that uses the Agentic DS design system (`@agenticuix/react`
and `@agenticuix/styles`). Follow them so what you build looks and behaves
like the rest of the system, in light and dark.

## 1. Use the components

- This is strict, not advice: a screen made of raw HTML and Tailwind is a
  failed task even when it looks right. Before building a control, search for
  it (`search_components`) and use the component: Button, Select, Dialog,
  Menu, Tabs, DatePicker, Toast and the rest. Don't rebuild one from `<div>`s
  and classes, and never write a raw `<button>`, `<input>`, `<select>`,
  `<textarea>` or a hand-written `role="menu"`.
- For a screenshot or reference, write a component map before any code: each
  region (side bar, account menu, metric cards, filters, board columns,
  settings panel, fields) and the component that builds it. Prefer whole
  blocks: `DashboardSidebar`, `StatCards`, `KanbanBoard`, `SettingsModal`.
- Before showing work, run `npx agenticuix@latest lint`: it must report 0
  issues. Fix findings by rebuilding with components, never by hiding them.
- Import everything from `@agenticuix/react`, or from the copied source if
  the project added components with `npx agenticuix@latest add <name>`.
- Wrap the app once in `<ThemeProvider defaultTheme="light">`. It applies the
  theme and accent and remembers them.

- Many options in a narrow panel (formats, frameworks, sizes): show each
  option's full name, never a code or abbreviation ("React Native", not "RN"),
  in an even grid of 2 to 4 columns that wraps (a `SegmentedControl` with
  `className="grid grid-cols-3"`). Nothing may spill out or truncate.
- A download or export flow is one choice and one clear primary button that
  names what you get ("Download React component"). The copy action is secondary.
- A free colour choice uses the browser's standard `<input type="color">`,
  not a design-system styled picker. Preset swatches may sit beside it.

## 2. Colours only from the semantic utilities

- Surfaces: `bg-canvas` (the page), `bg-surface` (cards, panels),
  `bg-sunken`, `bg-muted`, `bg-strong`.
- Surface order of a card. Light: the shell of a framed card is `bg-muted`
  and its panels are `bg-surface` (white). Dark: the shell is `bg-surface`,
  like the bars, and its panels are `bg-sunken`, one step down. `<Card
  variant="framed">` with `<CardPanel>` does this by default, so don't set a
  background on the shell or the panel.
- One base colour in both themes: the brand colour (primary button, logo
  tile, hero card, selected marks) is the same accent step in light and dark.
  Use the `action-primary` tokens or `accent-600`; never a darker step in
  light and a brighter one in dark. Data and status hues stay the same too;
  only surfaces, text and soft tints change with the theme.
- The greys follow the primary, lightly: every neutral (canvas, surfaces,
  borders, text greys) carries a quarter tint of the primary's hue and
  re-tints by itself when `defaultAccent` or `setAccent` changes the primary.
  A grey primary gives pure greys. Never tint a surface yourself, never use
  another grey family, and never make the tint stronger.
- Text: `text-fg`, `text-fg-secondary`, `text-fg-tertiary`,
  `text-fg-disabled`, and `text-on-action` on filled buttons.
- Borders: `border-line`, `border-line-control`; focus: `outline-focus`.
- Status: `bg-status-danger-solid`, `text-status-success` and the rest
  listed by `get_tokens`.
- `accent-50` … `accent-950` is the one colour ramp exposed directly, for
  interactive emphasis (checked controls, slider fill, selection). It follows
  the accent.
- Never write hex, `rgb()`, `oklch()` or Tailwind palette classes like
  `bg-blue-500` or `text-gray-600`. The palette is removed; they won't work.
- For charts, take series colours from `seriesColor(n)` and build cards on
  `ChartCard`.

## 3. No made-up values

- No arbitrary values: no `p-[13px]`, `rounded-[7px]`, `shadow-[…]` or
  `text-[15px]`.
- Spacing: Tailwind's scale (`p-2`, `gap-1.5`, `mt-6`).
- Corners: radius roles first (`rounded-control-md` for controls,
  `rounded-surface` for cards, `rounded-overlay` for popovers), then the size
  scale (`rounded-sm` … `rounded-3xl`) only where no role fits.
- Shadows: `shadow-raised`, `shadow-overlay`.
- Text: composite styles that set size, line height and weight together:
  `text-body-md`, `text-body-md-strong`, `text-body-sm`, `text-caption`,
  `text-title-md-strong`, `text-display-lg`.
- Allowed exceptions: `transition-[…]` property lists and `calc()` layout
  limits such as `max-w-[calc(100vw-32px)]`.

## 4. Light and dark come from tokens

- Don't write `dark:` classes. Dark mode is `data-theme="dark"` on any
  element; the tokens change and the components follow.
- There is one theme, the Smooth design theme, so there is no brand to set.
  Components never check the theme.

## 5. Accessibility

- Use the system's focus styles: `focusRing`, `focusRingNative` and
  `focusRingInset` from `@agenticuix/react`. Never remove an outline
  (`outline-none`) without one of them.
- Interactive pieces are built on React Aria. Style their states with its data
  attributes: `data-[hovered]`, `data-[pressed]`, `data-[selected]`,
  `data-[disabled]`, `data-[focus-visible]`.
- Give icon-only buttons an `aria-label`, and every form field a visible
  label or `aria-label`.

## 6. Motion

- For the `motion` library, take easing and springs from `easing` and
  `layoutSpring` in `@agenticuix/react`, not inline bezier arrays.
- Respect reduced motion: the components already do.
- Durations and easings only from the motion tokens (`duration-(--ds-motion-duration-*)`,
  `ease-standard`, `ease-enter`, `ease-glide`…); never `duration-300` or
  `ease-[cubic-bezier(…)]`. The full rules are in `get_motion_rules`.

## 7. Design principles

- Read `get_design_principles` before laying out a screen. In short:
  neutral surfaces stepped by tone (canvas, card shell, sunken panel,
  control), carrying a quarter tint of the primary's hue; one accent in three to five interactive places per screen, never
  a deep accent on a big area; chart series from `seriesColor(n)`, bright in
  both themes; status as soft chips plus a word; three text levels; accent, chart and
  status colours identical in light and dark (only neutrals change); no sticky
  top bar unless the reference has one; only what changed moves.
- Follow a reference's layout pattern and contrast, never its colours.

## 7a. UX rules (principles U2 to U12)

- **Selected mark at the end.** In menus, pickers and lists the icon and label
  start at the same place on every row; the tick goes at the end of the row.
- **Menus open down, or beside.** Below the trigger, start-aligned; a trigger
  at the bottom of a side bar opens beside it (`placement="end bottom"`).
  Never force `top`. One job per menu.
- **Every surface shows in both themes.** A column, stage or panel differs
  from what it sits on: `bg-sunken` on `bg-canvas` is the same colour in
  light. Use `Card variant="framed"` with `CardPanel`.
- **Hover takes the control's shape.** Never a square hover fill.
- **Hover stays light.** An edge never turns the text colour on hover (no
  `hover:border-fg`). A field takes the theme's hover, a light accent edge
  and wash; an outlined button keeps its edge and takes a soft fill; in dark
  a tertiary button fills with a wash of the accent, not a deep accent block.
- **One field, one edge.** A label and one `Input`, never an input inside a
  second bordered box.
- **Keep the reference's density.** Same information, order and number of
  controls; no extra labels, captions, sections or a card around each
  control. Section headers stay small headings with a chevron.
- **The slider fits its space.** `Slider` and `RangeSlider` have two looks.
  The soft, thick track is the first choice wherever there is room. In a
  column under 12rem wide it turns into the thin line by itself (`variant`
  stays `auto`). Set `variant="line"` in rows of 40px or less (toolbars,
  player bars, table cells) and under charts or timelines, where a thick bar
  reads as data. One look per group.
- **A list's title is dimmer than its rows** (`text-nav-heading` over
  `text-nav-item` in a side bar). When two levels look alike, dim the quieter
  one; never turn every row pure white or black. Only the current row is
  `text-fg`.
- **One height scale, one line.** Controls are 40, 36 or 24px tall, selected
  ones included. Every box has one 1px edge, never two and never a thinner one.
- **Whole previews.** A chart or component is never cropped in its card.
- **Uploads show the file:** the thumbnail inside its tile, the progress round
  the edge on top, the percent over a soft gradient, both gone when done.
- **A changed component is checked where it is used:** every screen, in light
  and dark, not only its own page.

## 8. Ask first, check after

- On first install, call `get_setup_questions` and ask the person its
  numbered setup questions: corner radius (sharp, squircle or soft squircle,
  with the examples at https://agenticds.dev/setup), brand colour or brand
  book, logo, fonts, light and dark, and whether to connect the MCP server or set up the agent locally. Each can be answered now or later.
- Before building, call `start_project` and ask the person the rest of its
  intake questions: revamp or new, customizations, density, deploy target.
- After every deploy, run `npx agenticuix check <url>` and fix every failure
  (`get_review_checklist`).
