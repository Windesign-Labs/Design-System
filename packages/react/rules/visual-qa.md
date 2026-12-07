# Visual QA: check after every deploy

After every deploy, the QA checker opens the live site and checks it like a
design lead would. Ship only with **zero failures**.

## Run it

```sh
npx windesign-ds check https://your-site.example/ --pages /,/invoices,/settings
```

It needs Playwright (`npm i -D playwright`, then
`npx playwright install chromium` if no browser is installed). For each page it
loads light and dark, at 1440 and 390 wide, then:

| Check | Fails when |
|---|---|
| **Horizontal overflow** | The page scrolls sideways at any width. |
| **Clipped text** | A text element's content is wider than its box and it isn't truncated on purpose (`truncate`, `text-ellipsis`, `line-clamp`). |
| **Touching edges** | Text sits closer than 4px to the edge of a coloured or bordered box. |
| **Hover** | Hovering a button, link, tab or row changes almost nothing (invisible), or changes too much (loud: more than a 12% average change). |
| **Instant hover** | A hoverable element has no transition. |
| **Concentric corners** | A tile in a framed card's inset doesn't use the panel's radius. |
| **Joined seams** | Two bordered boxes meet edge to edge (stacked, or side by side) and any corner where they join is round, or both draw the shared edge so it shows as a double line. |
| **Theme** | The page has light-only fills or text that disappears in dark. |
| **Balance** | Two side-by-side cards in one row end more than 48px apart, or a card has a tall empty area. |
| **Empty controls** | A Select or field shows no value and no placeholder. |
| **Console** | The page logs errors. |

It writes screenshots and `report.json` to `windesign-check/` and exits with
code 1 if anything fails, so it can run in CI after a deploy.

## Design sanity: build it right the first time

These are standing rules. Nobody should have to point them out twice.

- **Equal padding around content.** The space between content and a divider
  (a card footer's rule, a panel edge) equals the space above the content.
  Text never sits on a rule. A card header directly above a footer keeps
  20px below it, the same as above.
- **Centred means both ways.** Content centred in a box that a grid or flex
  row stretches (empty states, stat tiles) keeps equal space above and below.
- **Clip to the rounded edge.** Anything inside a rounded, bordered container
  (rows, dividers, edge rules, media) is clipped by it with `overflow-hidden`:
  no line pokes out past a corner or the outer stroke.
- **Every corner is a squircle.** Pills, chips, summaries and tiles inside
  pickers use the radius tokens (`rounded-control-*`, `rounded-surface`,
  `--shape-icon`), never a fixed small radius.
- **Targets are big enough.** Icon-only controls (calendar arrows, close,
  row actions) are at least 24×24, normally a 32×32 tile with the 16px icon
  centred, and the whole tile washes on hover.
- **Segments size to their words.** Segmented controls and tab rows never
  force equal columns. Each segment is its label plus the same padding; to
  fill a width use `SegmentedControl fill`, which shares the spare room
  equally. A label never spills out of its tile.
- **Avatars breathe.** Initials sit at about 40% of the circle. Two-line list
  rows use a 40px avatar (`size="lg"`); avatars take a photo (`src`) or
  initials, and every list that shows people supports both.
- **Links look like links.** Inline links are accent text with a soft
  underline that firms up on hover (Link, Prose).
- **Saving and deleting show progress.** An action that waits (save, delete,
  send) shows the button's loader and a pending label ("Saving…",
  "Deleting…"), and the dialog waits for it.

### Audit rules to check by eye or script (Dec 2026)

- No text under 10px, and no 9px anywhere.
- Open and close every chevron group: the height eases both ways, the rows
  below glide, and the options arrive one after another. A group that pops is
  a failure.
- Every clickable thing is at least 24×24 to the pointer, counting its
  invisible hit area.
- Selected states use the bordered tile, or the accent underline on page tabs.
- Disabled controls are grey in both themes.
- A zero change reads "No change"; two numbers for one measure name their
  period.
- Captions on images sit on `MediaCaption`; backgrounds keep a quiet zone
  behind text.
- Chart hover and tooltips ease in and out; a card that gains a line grows
  smoothly.
- Ambient effects stop while hovered and off screen; only one per screen.

## What the checker can't see

After the automated run, look at the screenshots yourself and answer. These
come from [principles.md](principles.md); a "no" is a failure:
- **Blur and grayscale (C10):** blurred 5–10px and in grayscale, does the most
  important thing still stand out first?
- **Surface order (C1, C2):** light: canvas, `bg-muted` card shell, white
  panel; dark: canvas, `bg-surface` card shell, `bg-sunken` panel; controls
  `bg-surface` in both? Are the surfaces neutral, with no accent tint on the
  canvas or cards?
- **Accent count (C3, C4):** does the accent appear in about three to five
  places per screen, all interactive? No large area in a deep accent shade?
- **Data and status (C5, C6):** chart series bright and separated in both
  themes? Status shown with soft chips plus a word, never coloured cards?
- **Dark (C9):** each higher layer lighter, and the accent, chart and status
  colours exactly the same values as in light (no brighter or darker version
  per theme), chips readable?
- **Layout (L3, L4, L6):** no sticky top bar unless the reference has one;
  title and key numbers top left; nothing reachable two ways on one screen?
- Is the first screen balanced, with the most important content above 800px?
- Does every page use the same card pattern, radius and spacing?
- Do the numbers make sense, and do long names and big numbers still fit?
- Does motion feel calm (no jumps, nothing slower than 300ms for a response,
  nothing moving at rest; principles M1, M2)?

## Exceptions

A reviewed exception goes into `windesign.json`:

```json
{ "check": { "ignore": [{ "check": "balance", "selector": ".kpi-row", "reason": "intentional staggered layout" }] } }
```
