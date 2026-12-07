# Design principles: the rules every role applies

The working rules distilled from the design study
([`docs/design-knowledge-base.md`](../../../docs/design-knowledge-base.md),
eight books on UI, UX, colour and motion, plus a measured reference
dashboard). Each rule has an ID so reviews can cite it ("fails C3"), and a
`KB §` pointer to the reasoning.

Every role reads this file before its step ([team.md](team.md)). The other
rule files say *how* the system is used; this one says *what good looks like*.

## L. Layout and hierarchy

- **L1. Name the job.** Every screen states the task it serves and what
  happens at the end (confirmation, new row, toast with Undo). No section
  exists without a job. (KB §1)
- **L2. Follow the reference's layout pattern.** When the person gives a
  reference, read its pattern first (where the logo, navigation, page actions
  and main container sit) and keep it. Take its structure and contrast, never
  its colours: we use our own palette. (KB §2, §3.2)
- **L3. No sticky top bar by default.** Breadcrumb, page title and page
  actions sit on the canvas. Use a top bar only when the reference has one or
  the person asks. Side navigation is a floating rounded panel on the canvas,
  not a full-height wall. (KB §2)
- **L4. Scan path.** Page title and the key numbers top left; the primary
  action where the scan ends (top right of the page or the end of the form).
  The most important content is in the first screen. (KB §2)
- **L5. Space shows relationships.** Tight inside a group, wider between
  groups: label to field and title to description 4–8px, items in a group
  8–12px, groups 20–40px. All values from the spacing scale. (KB §2, §5)
- **L6. Remove before adding.** One way to reach each place (no hamburger
  plus tab bar, no avatar plus profile tab, no search twice, no heading that
  repeats the nav). (KB §2)
- **L7. Orientation.** The current place is always visible (selected nav item,
  breadcrumb or title), and navigation stays in the same place on every page.
  Navigation is quieter than content. (KB §2)
- **L8. Marketing sections flow into each other.** (Jitu, Dec 2026) A hero
  card has no hard bottom edge: it fades into the canvas, and what stands on
  it (mascots, a preview) sits on the page. A showcase carousel runs the full
  width of the screen, with neighbours carrying on to the screen edge, never
  clipped by the page column. Names of decorative characters show on hover
  or focus (a tooltip), not as permanent labels.

## C. Colour (contrast, layering, restraint)

- **C1. Surface order.** Page `bg-canvas`. **Light:** framed card shells
  `bg-muted`, panels inside `bg-surface` (white). **Dark:** card shells
  `bg-surface` (the same as the top bar and side bar), panels inside
  `bg-sunken` (one step down). Controls in a panel are `bg-surface` in both.
  `Card variant="framed"` and `CardPanel` do this for you. Separate layers by
  tone steps; add borders only where the step is too small to see (mostly
  dark).
  (KB §3.2)
- **C2. Neutrals stay neutral.** Canvas, cards and panels use the neutral
  surface tokens, never accent tints or `accent-50` washes as page or card
  backgrounds. A blue-grey cast across the page makes it look dull. (KB §3.2)
- **C3. One accent, few places.** The accent marks only interactive emphasis:
  the selected nav item, the primary button, checked or selected controls,
  focus, links and the active data point. Aim for **three to five accent marks
  per screen**. Headings, icons, card fills, borders and chart series are not
  accent. (KB §3.3)
  On marketing pages there can be more colour (Jitu, Dec 2026): group
  icons and labels take the soft tag colours (`bg-tag-*`, one colour per
  category), and the accent stays the same step in light and dark.
- **C4. No deep accent on big areas.** Large fills (banners, hero cards,
  sidebars) never use the accent's dark shades (`accent-700` and darker) or a
  saturated accent. If an area needs emphasis, use a stronger neutral step or
  a single small accent mark. (KB §3.3)
- **C5. Data colours are not brand colours.** Charts use `seriesColor(n)` /
  `color.chart.*` in order, bright and well separated in both themes; empty
  tracks use `chart-track`. Never pick dull series colours (brown, navy,
  olive) or shades of the accent for different series. One-hue steps only for
  sequential data (heatmaps). (KB §3.4)
- **C6. Status by soft chips.** Status is shown with `Chip`/`Badge` status
  variants (soft tint background, same-hue strong text), never as a coloured
  card or row fill. A page gets its liveliness from a few soft chips, not from
  colouring containers. Status always has a word or icon as well as colour.
  (KB §3.5)
- **C7. Three text levels.** `text-fg` for primary text and numbers,
  `text-fg-secondary` for labels and supporting text, `text-fg-tertiary` for
  hints and meta. No fourth grey and no accent-coloured body text. (KB §3.6)
- **C8. Contrast is checked in place.** Body text 4.5:1, large text and
  controls 3:1, in light and dark, in every state. Judge colours on their real
  neighbours (a colour looks different on canvas, surface and sunken). New
  pairs go into `contrast-pairs.json`. (KB §3.1, §3.6)
- **C9. One base colour in both themes.** It is one app, so the accent, the
  chart series and the status colours are the **same colour values in light
  and dark**. Never a darker green in light and a brighter, "poppier" green in
  dark, and no per-theme accent shades. Only the neutrals change between
  themes: surfaces, text greys and borders. In dark each higher layer is
  lighter and borders do the separating; it is never an inverted light theme.
  A status chip is the base colour at low opacity over the surface with
  readable text, built the same way in both themes. All of it through tokens,
  never `dark:` classes. (KB §3.2, §3.3, §3.6)
- **C10. Grayscale first.** Hierarchy must read in grayscale and in a 5–10px
  blur before colour is judged. If the important thing only stands out
  because of colour, fix size, weight or space. (KB §2, §3.1)
- **C11. Accent text has its own step.** Text and icons in the accent colour
  use `text-fg-accent` (a darker step in light, a lighter one in dark), never
  `text-accent-600`, which is for fills and marks. The primary button is one
  flat accent fill, the same in both themes. (Audit, Dec 2026)
- **C12. Disabled is neutral.** A disabled control is grey in both themes,
  never a pale accent: a pale blue button still looks clickable. (Audit)
- **C13. Two looks for selected.** A switcher or picker (segmented control,
  pill tabs, pagination, tags, button group, tool rail) shows its choice as
  the **bordered tile**: surface fill, field edge, ink text. Page-level tabs
  use the **accent underline**. A solid accent fill is only for one strong
  choice, such as the chosen day in a calendar. No pale wash, no fourth look.
  (Audit)
- **C14. Chart colour carries meaning.**
  - One series uses slot 1. Slots go in order; orange and amber are never
    neighbours.
  - Steps of **one measure** (funnel stages, speed bands) are one colour at
    falling strength (`rampOpacity`, `RAMP_SWATCH`), never unrelated hues.
  - A mark with a **label inside** is filled with the active step
    (`seriesActiveColor`, `SERIES_ACTIVE_SWATCH`) and the label is white
    (`ON_FILL`, `text-on-chart`). White on the base step fails 4.5:1.
  - **Text** in a series colour (axis ticks, word clouds) uses
    `seriesTextColor(n)`, which passes 4.5:1 in both themes.
  - **Never hue alone.** Two groups also differ by shape or line: filled and
    ring, solid and dashed. A comparison series is a dashed neutral outline.
  - Totals are neutral; only changes are coloured.
  - Colour that means nothing is removed: a colour is a group with a legend,
    or it is ink.
  (Audit)
- **C15. Text never sits straight on a picture or a pattern.** A caption on
  an image uses `MediaCaption` (its own dark scrim, white text in both
  themes). An animated or textured background keeps a quiet zone behind the
  content (`content-scrim`, on by default in the background effects). (Audit)
- **C16. One colour per category on a screen.** A calendar, a tag or a team
  has one colour everywhere it shows: the dot in a list is the colour of the
  pill in the grid. (Audit)

## T. Type

- **T1. One family, one scale.** Only the composite text styles
  (`text-body-md`, `text-title-md-strong`, `text-display-lg`…). (KB §4)
- **T2. Weight restraint.** Regular and medium for almost everything; big
  numbers get size, not extra weight. No bold paragraphs, no thin text.
  (KB §4)
- **T3. Readable measure.** Body text 52–80 characters per line; left
  aligned. Numbers and dates right-aligned in tables with tabular figures.
  (KB §4)
- **T4. Nothing under 10px.** The smallest text is `text-micro-emphasis`
  (10px), for the smallest marks only: avatar initials, badges, day numbers.
  No 9px text anywhere. Status chips use `Chip variant="compact"` (12px).
  (Audit, Dec 2026)
- **T5. The words that name a thing are never cut.** A tile label wraps to a
  second line; a role or description wraps. In a chart a name is shown whole
  or not at all (hover puts it in the header). Three dots are for long free
  text, with a `title`. (Audit)

## S. Shape, depth and size

- **S1. Concentric corners.** Radius shrinks as elements nest (panel > card >
  tile > control > chip) using the Cawar scale and radius roles. (KB §5)
- **S2. Shadows mark layers, not decoration.** Only `shadow-raised` and
  `shadow-overlay`; one light direction. Cards on the canvas separate by tone,
  not by heavy shadow. (KB §6)
- **S3. Targets.** Icon buttons at least 24×24 (normally a 32×32 tile);
  touch targets 44px; desktop buttons 32–40px tall. A control that looks
  smaller (close, remove, chevron, citation, text link, carousel dot, drag
  grip) keeps its look and gets an **invisible 24×24 hit area**:
  `relative before:absolute before:-inset-0.5 before:content-['']`, sized to
  reach 24px. (KB §5; Audit, Dec 2026)

## K. Components and content

- **K1. Action hierarchy.** One primary per decision group, then secondary,
  then tertiary. Primary sits at the end of the group; destructive actions
  are never primary-coloured unless they are the point of the dialog.
  (KB §7)
- **K2. Verb labels.** Buttons name the outcome ("Save changes", "Delete
  invoice"); dialogs never answer with Yes/No. One word per action across the
  product. (KB §7, §8)
- **K3. Forms.** Visible labels; placeholders only show the format; mark
  optional fields with the word "(optional)" (`isOptional`), never required
  ones with an asterisk; inline errors that say how to fix, with
  an icon; a success state; long forms in steps. Never pre-tick consent.
  (KB §7)
- **K4. Every state is designed.** Empty, loading (skeleton), error, success,
  long content and huge numbers, for every card and table. (KB §8)
- **K5. Truthful feedback.** Every action answers (what happened, Undo where
  possible); success shows only after it is confirmed. (KB §8)
- **K6. Icons.** Smart Icons only, one style per screen, stroke matching the
  text weight, conventional meanings; ambiguous icon buttons get a tooltip
  and an `aria-label`. (KB §7)
- **K7. Familiar first (MAYA).** A new pattern needs a familiar metaphor and
  a fallback; otherwise use the standard component. (KB §1)
- **K8. Every number says what it is.** Two numbers for one measure on a
  screen each name their period or kind ("Orders, this month", "Orders, this
  year"; "14-day average", "Latest"). A zero change is written **No change**,
  never 0%, which reads as the value. A million is $1.0M, not $1,000k. A
  headline that is always 100% leads with the largest part instead. (Audit,
  Dec 2026)
- **K9. Even rows.** In a row of tiles every tile has a sparkline or none
  has. A wide card is filled by its content (a full year, not half), and a
  key sits next to what it explains. (Audit)
- **K10. Order is a shape, not a colour.** A level (priority, strength) is a
  level mark, such as one to three filled bars, with a word for the top
  level. Never a row of coloured dots. (Audit)
- **K11. A strip that scrolls sideways says so.** The cut edge fades
  (`scroll-fade-end`, `scroll-fade-x`) and two arrow buttons move it. A cut
  card with nothing else reads as a mistake. (Audit)
- **K12. Two axes at most.** A chart has one or two scales, each with a
  title in its series colour. A third measure gets its own small chart on the
  same time axis. An unusual chart names its axes on the chart. (Audit)

## M. Motion principles (the "why" behind motion.md)

- **M1. Motion is attention; spend it on change.** Animate only what changed,
  arrived or responded to the person. One change in focus at a time; nothing
  decorative moves in the work area. (KB §9.1)
- **M2. Rest is part of the design.** After entering, a screen is still.
  No idle loops in product UI (decorative effects only on marketing pages).
  Where an ambient effect is used it **rests by default**: it runs only while
  on screen, pauses while the pointer or focus is on it, and a text effect
  stops after three cycles. **One ambient effect per screen.** (KB §9.1;
  Audit, Dec 2026)
- **M2a. Groups open in the flow.** Anything a chevron expands eases its
  height open and shut so the content below glides with it, and its options
  arrive one after another (1, 2, 3) and leave together. See motion pattern
  15. (Jitu, Dec 2026)
- **M3. Never linear.** Every movement eases (the motion tokens); things
  leaving use `exit` and speed away. (KB §9.2)
- **M4. Short and overlapped.** Prefer the shortest token that reads;
  sequences overlap (stagger) so they feel like one gesture. (KB §9.2)
- **M5. Move with a second property.** Position changes pair with opacity,
  scale or a slight blur, never bare translation. (KB §9.2)
- **M6. The transition says what changed.** Same place, new data:
  cross-fade. Something opened from a trigger: grow from the trigger. Going
  to another place: slide. Use each kind for that one meaning. (KB §9.3)
- **M7. Hold time follows information.** Auto-advancing or auto-dismissing
  content (toasts, carousels, tours) stays long enough to read; denser content
  stays longer. (KB §9.3)

## How each role uses this file

| Role | Applies |
|---|---|
| Design manager | L1, L2, L3 in the plan; checks every gate cites these IDs |
| Product designer | L, C, T, S, K while building |
| Motion designer | M (with [motion.md](motion.md)) |
| Content and accessibility reviewer | C6–C8, K2–K7, T3 |
| QA checker | C1–C4, C9, C10 and L3 on the screenshots, after the automated check |
