# Design knowledge base: UI, UX, colour and motion

The study behind the design team's rules. It condenses eight books and one
measured reference dashboard into what still holds for modern product UI, and
drops what doesn't (skeuomorphic buttons, parallax storytelling, 2014 pattern
libraries, broadcast "2:8" type rules, colour-psychology tables used as law).

The enforceable version is [`packages/react/rules/principles.md`](../packages/react/rules/principles.md).
Every rule there points back to a section here (`KB §n`). When the two
disagree, the rules file wins; change both in the same pull request.

## Sources

| Short name | Book | What we took |
|---|---|---|
| **Mraz** | Jan Mraz, *UX/UI Design Process and Principles* (2022) | Usability qualities, hierarchy, type, spacing, shadows, icons, dark mode |
| **Kuleszo** | Adrian Kuleszo, *How to Design Better UI Components 3.0* | Grids, 8pt spacing, colour basics, shadows, buttons, forms, "bad vs good UI" |
| **Budarina** | Marina Budarina, *UI Design Systems Mastery v3* (2023) | Palettes, tints and shades, limiting shades, tokens, light and dark themes, WCAG used with judgement |
| **UXPin** | Chris Bank and Jerry Cao, *Web UI Design Best Practices* | Scanning patterns, contrast, blur test, navigation orientation, MAYA, defaults, clarity |
| **IDF** | Interaction Design Foundation, *The Basics of UX Design* | Usability qualities (5 Es), the 7 UX factors, mental models, utility + usability |
| **Hilton** | Penny Hilton, *Design in Motion* (2020) | Contrast and affinity, tone vs hue, Bezold effect, stillness, rhythm and pace, transitions |
| **Halas** | John Halas and Roger Manvell, *Design in Motion* (1962) | Motion as composition in time; movement draws the eye first |
| **MoGraph** | *Motion Graphics* lecture notes | Non-linear motion, acceleration, overlapping stages, dynamism vs balance |
| **Reference** | A third-party analytics dashboard template, measured in the browser by the analytics redesign thread (light and dark) | Surface layering, contrast steps, accent restraint, chip formula, layout pattern. **We take its structure and contrast, never its colours.** |

The earlier study (`project-files/design-study/design-principles-reference.md`)
already covers principles P01 to P12, token layers and quality gates. This file
adds to it rather than repeating it.

---

## 1. What good UI is for

- UI answers three questions in this order: **What is this? How do I use it?
  Why should I care?** (usefulness, usability, desirability). (UXPin)
- **Usability** has five qualities: effective, efficient, engaging, error
  tolerant, easy to learn. (IDF; Mraz adds memorability and satisfaction.)
- **Utility + usability = usefulness.** A beautifully usable feature nobody
  needs is waste. Every screen names the job it serves. (IDF)
- An interface is a set of **jobs, each with a beginning, a middle and an
  end**. Design the end too: the confirmation, the new row appearing, the
  toast with Undo. (UXPin, quoting Ryan Singer)
- The better the UI, the less it is noticed. Fancy treatments that impress
  designers don't help users; stick to standards unless the change is worth
  it. (UXPin, Kuleszo)
- **MAYA: most advanced yet acceptable.** New patterns need a familiar
  metaphor, a traditional fallback and a sensible scope. Familiar controls keep
  familiar behaviour (mental models). (UXPin, IDF)

## 2. Layout and hierarchy

- **Scanning.** Text-heavy screens are read in an F (left edge, then across
  at points of interest); sparse screens in a Z (top row, diagonal, bottom
  row). Put the page title and key numbers top left, the primary action where
  the scan ends. (UXPin)
- **Tools of hierarchy: size, colour, space.** Colour and size manage
  attention; space manages relationships. Large type can be read first even
  in a corner. (UXPin)
- **Proximity sets meaning.** Title to description 8–20px; groups of text to
  their buttons 20–40px; container padding 12–20px or more. Bigger space
  around more important things. (Kuleszo)
- **Less is more.** Before adding, ask what can be removed without losing a
  function. Each element adds cognitive load. Typical beginner faults:
  hamburger plus tab bar, avatar plus profile tab, a heading that repeats the
  nav, search in two places. (Kuleszo)
- **Align everything to something.** Elements on a grid and a 4/8px scale;
  similar components share one baseline and height. (Kuleszo, Mraz)
- **Navigation orients.** The user always knows where they are (active nav
  item, breadcrumb, heading) and nav never moves between pages. Navigation is
  muted so content speaks; it reveals content rather than competing with it.
  (UXPin)
- **Blur test.** Blur a screenshot 5–10px: what stands out must be what
  matters. Same idea in grey: strip colour and check focal points. (UXPin,
  Kuleszo, Hilton)
- **Design in grayscale first.** Layout, flow and hierarchy before colour, so
  colour enhances instead of rescuing. (Kuleszo; old masters' grisaille in
  Hilton)
- **Reference pattern** (measured): no sticky top bar. Logo, breadcrumb,
  page heading and page actions sit straight on the canvas. Side navigation
  is a floating rounded panel on the canvas, not a full-height wall. Content
  sits in one central container. Gaps are small and consistent (10px); card
  padding 8 or 16. Jitu's direction: when adapting a reference, keep its
  layout pattern; avoid old-style sticky top bars unless the reference has one.

## 3. Colour: contrast, layering and restraint

### 3.1 How the eye reads colour
- **Tone beats hue.** The eye goes to the brightest, most saturated thing
  first. Saturated yellow always pops; saturated dark blue can go unnoticed.
  As colours darken they attract less. (Hilton)
- **Colour is relative.** The same colour looks different on different
  neighbours (Albers' simultaneous contrast, the Bezold effect): cyan looks
  darker on white than on black; complementary pairs look more saturated
  together. Judge colour in place, in both themes, never as a swatch. (Hilton)
- **Contrast and affinity.** The greater the contrast between elements, the
  more intensity; the greater the affinity, the calmer. A calm page is mostly
  affinity (neutrals) with a few points of contrast. (Hilton, after Bruce Block)
- **Warm advances, cool recedes.** Warm accents pull attention against a cool
  or neutral field. (UXPin, Hilton)
- Colour meanings are cultural and fuzzy ("blue = trust"). Use them as mood,
  never as a rule; the 60-30-10 split is a sketching aid, not a requirement.
  (Kuleszo, Mraz, Budarina; earlier study)

### 3.2 Layering surfaces (the measured reference)
- **Three surfaces only, all neutral and untinted.** Light: canvas white, card
  a light grey one step down, tiles inside the card white again. Dark: canvas
  darkest, card one step lighter, controls and tiles lighter again. **In dark,
  every higher layer is lighter**; it is not an inversion of light.
- Separation comes from **tone steps, not borders**. In light, cards have no
  border. In dark, where tone steps are small, a thin border on controls and
  tables does the work, and the shadow gets stronger (about 5% → 18%).
- A tinted canvas or card shell (a blue cast) makes the whole page look
  dull. Keep neutrals neutral unless the brand asks for a tint, and then keep
  it under the "dash of primary" level (5–15% overlay, Kuleszo).
- **Our neutrals (owner's decision, Dec 2026).** The grey ramp used to lean
  blue at full strength, so a green or orange primary sat on blue-grey
  surfaces. Tints of the primary at 100%, 60%, 40%, 25% and 12% of that
  strength, and a pure grey, were compared on a real screen in light and
  dark. **25% was chosen**: the primary's hue is felt, not seen, and an
  orange primary does not turn dark surfaces brown. The ramp takes its hue
  from the primary and follows it when the primary changes; a grey primary
  gives pure greys. Nothing is tinted by hand (principles C2).
- Our version of this is the **surface order** rule (team.md, AGENTS.md rule
  2, principles C1): page `bg-canvas`. In light, framed card shells keep
  `bg-muted` with white `bg-surface` panels inside. In dark, card shells are
  `bg-surface` (like the top and side bars) with `bg-sunken` panels one step
  down. Controls in a panel are `bg-surface` in both. We keep our own palette;
  we borrow only the stepping.

### 3.3 Accent restraint
- **One accent, very few places.** In the reference the brand colour appears
  in only three places on a whole dashboard: the active nav item, the primary
  button and a checked checkbox. Everything else is neutral. "If everything is
  accent, nothing is."
- **Big areas never take a deep accent shade.** Dark accent shades (700+) on
  large fills read heavy and muddy. Large areas stay neutral; the accent is
  for small, interactive marks.
- **The base colour does not change between themes.** Same colour value,
  same places, in light and dark (reference, and Jitu's standing direction:
  one app, one base colour). Data and status colours stay the same too; they
  are chosen to work on both. Only neutrals (surfaces, text greys, borders)
  change tone between themes.

### 3.4 Data colours are separate from the brand
- Charts use their own bright, clearly separated series colours, not shades of
  the brand. Empty tracks are a neutral one step off the surface.
- Sequential data (heatmaps) uses steps of one hue; in dark the ramp runs the
  other way so the strongest step is still the brightest.
- Dull data colours (brown, navy, olive) make a dashboard look dead. Data
  colours stay bright in both themes.
- Never colour alone: pair status colour with text, an icon or a shape;
  red can look black to colour-blind users. (Budarina, earlier study)

### 3.5 Status chips
- **Light:** pastel background with dark text of the same hue.
- **Dark:** the reference switches to a deep, low-opacity tint with bright
  text. **Our rule:** the chip's base colour stays the same value in both
  themes; it sits at low opacity over the surface with readable text, so only
  the surface under it changes.
- This is what makes a mostly grey page feel lively: a few soft colour
  chips, not coloured cards.
- Status colours: at least danger, warning, success (and info). If the
  accent is green, success needs a different green or hue. (Budarina, Kuleszo)

### 3.6 Text colour
- **Three text greys:** primary, secondary, tertiary. The middle grey can be
  the same in both themes. More greys create a paradox of choice. (Reference,
  Budarina: 6–10 neutral shades in total, used for fixed jobs.)
- **Contrast targets:** body text 4.5:1, large text 3:1, controls and
  meaningful graphics 3:1. Disabled states may be lower; that is the point.
  WCAG is a guide, not dogma: white on a bright button can read better than a
  "passing" black. Check every real pair, in every theme and state. (Kuleszo,
  Budarina)
- **Dark mode:** avoid saturated colours on dark (they vibrate and fail
  contrast); prefer slightly desaturated, lighter tones. Never white shadows.
  Near-black canvas is fine. (Mraz, Kuleszo)

### 3.7 Building a palette (when a brand asks)
- One primary drives tints (lighter) and shades (darker). Raise saturation a
  little as you move away from the middle so ends don't wash out; shift hue
  slightly so ramps stay rich. (Budarina)
- Name by role, not by value: `primary`, `danger`, `text-subdued`, mapped to
  a global ramp. Themes swap the mapping, not the names. (Budarina, earlier
  study)
- Gradients: neighbouring hues only, 2–3 stops, smooth spacing; used rarely.
  (Mraz, Kuleszo)

## 4. Typography

- At most two typefaces; in practice one family for the whole UI. (Mraz)
- A fixed **type scale**; never pick sizes by eye. Inconsistent sizes are the
  first thing that makes a UI look amateur. (Kuleszo)
- Line height 140–170% for body text, tighter for headings; line length
  52–80 characters. (Mraz, UXPin)
- **Weight restraint.** The reference uses medium almost everywhere and no
  bold; big numbers are larger, not heavier. Avoid extremes of bold and thin.
  (Reference, Mraz)
- Left-align text; right-align numbers and dates in tables. (Mraz)
- Uppercase labels get a little extra letter spacing. (Mraz)
- Legibility (can you tell the letters apart) is not readability (is it easy
  and pleasant to read); aim for both. (Hilton)

## 5. Spacing, grid and shape

- **8pt system**, 4 for tight pairs (icon and label). Multiples of 8 for size,
  padding and gaps. Consistency matters more than the base. (Kuleszo, Mraz)
- Desktop frame 1440; content box about 1200–1240 with 20–40px margins;
  12 columns with 20px gutters. Mobile 375/390 with 16px margins, 4 columns.
  (Kuleszo)
- **Radius scale by nesting:** outer panel > card > inner tile/control > chip
  (reference: 24/16/10/6). Inner radius is smaller than outer so corners stay
  concentric. Ours is the Cawar squircle scale (Standard: cards 36, controls
  17).
- Target size: 44×44 touch, at least 24×24 for icon buttons on desktop, 40px
  or taller desktop buttons. Invisible padding counts. (Kuleszo)

## 6. Depth and shadows

- Shadows mark layers and interactivity, not decoration. One light direction
  for the whole screen (x = 0). Blur about 2–3× the y offset. Low opacity,
  never pure black. (Kuleszo, Mraz)
- A hover may grow the shadow slightly to say "you can press this". (Mraz)
- In light, depth comes mostly from tone steps; in dark, from lighter
  surfaces plus borders, with heavier shadows when shadows are used. (Reference,
  Kuleszo)

## 7. Components (the parts that recur)

### Buttons
- Identifiable, findable, clear. One primary per decision group, then
  secondary, then tertiary. Order by importance; the least important is
  furthest from the primary. (Kuleszo)
- Labels are verbs that name the outcome ("Delete invoice", not "Yes").
  No "click here". Same word everywhere for the same action. (Kuleszo, UXPin)
- States: default, hover, pressed, focus, disabled, loading; each
  distinguishable but not loud. (Kuleszo)
- Leading icon for scanning; trailing icon only to show where it leads.
  (Kuleszo)

### Forms
- Visible labels always; placeholders show the format, never replace labels.
  Mark the optional fields, not the required ones. (Kuleszo)
- Pick the control by the choice: many-of → checkboxes; one-of → radio or
  select; stack vertically. Field width matches expected input. (Kuleszo)
- Validate inline and early; errors say what is wrong and how to fix it, with
  an icon, not colour alone. Show a success state. (Kuleszo, Budarina)
- Long forms split into steps with progress; ask only for what is needed.
  (Kuleszo, UXPin: people prefer ten small steps to one big one.)
- Defaults matter because few people change them. Default to what helps the
  user; never pre-tick consent. (UXPin)
- Auto-focus the field when typing is the obvious first step. (UXPin)

### Navigation, menus and overlays
- Controls on demand: secondary actions can appear on hover or in a menu,
  as long as the primary path stays visible. (UXPin)
- Ambiguous icons get a tooltip on hover. (UXPin)
- Dropdown panels get a subtle shadow and stroke so they separate from light
  pages; long lists get search. (Kuleszo)
- Icons: one family, one stroke weight matching the text weight, simple
  shapes, conventional meanings (a cog is settings). (Mraz)

## 8. UX content and states

- **Clarity:** fewer controls, careful wording, no contradictions ("Choose
  file" vs "click browse"), no over-explaining. (UXPin)
- **Feedback for every action:** what happened, and Undo where it can be
  undone. (UXPin)
- **Never show success before it is confirmed.** (Earlier study, P11)
- Empty, loading, error and success states are designed, not left blank.
  (Earlier study; Kuleszo)

## 9. Motion

### 9.1 Why things move
- **The eye goes to movement first.** Motion is the strongest attention cue
  on a screen, so spend it only where attention should go: a change, a
  result, a new arrival. Anything else moving competes with the content.
  (UXPin quoting Val Head; Hilton; Halas)
- Motion has three jobs: **draw attention to a change, connect states**
  (the thing that opened came from the thing you pressed), and **give cues**
  (an item added one way can be removed the same way). (UXPin)
- **Motion is the opposite of balance.** A moving element unsettles the
  composition; a calm screen is mostly still with small, purposeful motion.
  (MoGraph)
- **Stillness is a tool.** A held frame lets the viewer think; a page at
  rest after its entrance is part of the design. (Hilton)

### 9.2 How things should move
- **Never linear.** Constant speed reads mechanical. Everything accelerates
  out and decelerates in; things leaving speed away. (MoGraph)
- **Prefer short over long.** If a motion must be simple, make it brief.
  (MoGraph)
- **Overlap stages.** Start the next part before the previous one finishes
  (staggered rows, content rising in reading order) so a sequence feels like
  one gesture. (MoGraph)
- **Several small moves beat one complex path.** (MoGraph)
- **Change of position comes with a change of shape or tone.** Scale with
  the fade, a slight blur clearing, a shadow growing. Pure translation looks
  rigid. (MoGraph)
- **Simple shapes move well.** Streamlined, clearly hierarchical elements
  feel faster; busy ones feel heavy. (MoGraph)
- Speed: fast enough to catch attention, not so fast it disorients. (UXPin)

### 9.3 Rhythm, pace and transitions (from film editing)
- **Hold time follows information.** A dense view needs longer before the
  next change; a simple one can change faster. Text needs enough time to be
  read; clearer type needs less. (Hilton)
- **A cut is invisible, a dissolve is noticed.** Hard swaps are fine when
  context stays the same; cross-fades signal "same place, new content"; a
  slide or wipe signals moving to another place. Pick the transition by what
  changed, and use each kind for one meaning only. (Hilton)
- **The "lean forward" moment.** People react when something changes, so
  put the one important change where you want attention, not five at once.
  (Hilton)
- Good editing looks undirected; good motion looks inevitable. (Hilton)

## 10. Process habits worth keeping

- Read the reference first: its layout pattern and its contrast mood, then
  build in our own components and colours.
- Study by tracing: rebuild a good screen at low opacity to feel its spacing
  and sizes, then do your own. (Kuleszo)
- Iterate: design, check (blur, grayscale, contrast, real content), fix. Design
  taste outruns skill at first; the checks close the gap. (Kuleszo)

## What we left out, and why

- Colour-psychology tables as rules, the 60-30-10 split as a requirement:
  useful for mood boards, not for a system with a fixed accent.
- Skeuomorphic button depth, inner-shadow "3D" buttons, sharp offset shadows:
  trend styles that clash with the Cawar look.
- Parallax storytelling, decorative page wipes, swarming effects: marketing and
  broadcast techniques; they compete with product content.
- Fixed pixel tables from 2014 sites (11px body text): below modern legibility.
- Any third-party template's actual colour values: Jitu's direction is to study
  its contrast and layering only and keep our own palette.
