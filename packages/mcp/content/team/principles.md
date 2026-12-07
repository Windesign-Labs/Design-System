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

## T. Type

- **T1. One family, one scale.** Only the composite text styles
  (`text-body-md`, `text-title-md-strong`, `text-display-lg`…). (KB §4)
- **T2. Weight restraint.** Regular and medium for almost everything; big
  numbers get size, not extra weight. No bold paragraphs, no thin text.
  (KB §4)
- **T3. Readable measure.** Body text 52–80 characters per line; left
  aligned. Numbers and dates right-aligned in tables with tabular figures.
  (KB §4)

## S. Shape, depth and size

- **S1. Concentric corners.** Radius shrinks as elements nest (panel > card >
  tile > control > chip) using the Cawar scale and radius roles. (KB §5)
- **S2. Shadows mark layers, not decoration.** Only `shadow-raised` and
  `shadow-overlay`; one light direction. Cards on the canvas separate by tone,
  not by heavy shadow. (KB §6)
- **S3. Targets.** Icon buttons at least 24×24 (normally a 32×32 tile);
  touch targets 44px; desktop buttons 32–40px tall. (KB §5)

## K. Components and content

- **K1. Action hierarchy.** One primary per decision group, then secondary,
  then tertiary. Primary sits at the end of the group; destructive actions
  are never primary-coloured unless they are the point of the dialog.
  (KB §7)
- **K2. Verb labels.** Buttons name the outcome ("Save changes", "Delete
  invoice"); dialogs never answer with Yes/No. One word per action across the
  product. (KB §7, §8)
- **K3. Forms.** Visible labels; placeholders only show the format; mark
  optional fields, not required ones; inline errors that say how to fix, with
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

## M. Motion principles (the "why" behind motion.md)

- **M1. Motion is attention; spend it on change.** Animate only what changed,
  arrived or responded to the person. One change in focus at a time; nothing
  decorative moves in the work area. (KB §9.1)
- **M2. Rest is part of the design.** After entering, a screen is still.
  No idle loops in product UI (decorative effects only on marketing pages).
  (KB §9.1)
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
