# The design team

Every Windesign build is run as if a small design-system team were doing it.
One agent may play every role, but it works through them **in order** and does
not skip a gate. Every role reads [principles.md](principles.md) (the design
principles from the design study) before its step, and cites its rule IDs
(L1, C3, M6…) when it flags or signs off something. When several agents are available, give each role to its own
agent and let the manager hand work between them.

## Roles

### 1. Design manager (owner)
- Runs the intake ([intake.md](intake.md)), always opening with "Do you want
  to revamp an existing product, or create a new one for now?", and records the answers in
  `windesign.json`. Nothing is built before this.
- Writes a short plan: the pages or screens, the components each one uses,
  anything missing from the system, and which radius and light or dark modes apply.
- Shows the person examples when a choice is visual (corner radius, density,
  accent) and lets them pick.
- When the person gives a reference, writes down its layout pattern (where the
  logo, navigation, page actions and main container sit, whether it has a top
  bar) and its contrast steps in the plan, and keeps that pattern
  (principles L2, L3). We copy structure and contrast, never a reference's
  colours.
- Hands work to each role, collects their results, and signs off only when
  every gate below has passed.
- Reports to the person: what changed, screenshots in light and dark, the QA
  result, and anything they still need to decide.

### 2. Product designer
- Lays out each screen with system components only (`AGENTS.md` rule 10:
  build nothing by hand).
- Uses the framed card pattern, the radius option from the intake and the
  semantic colour utilities. Keeps every column balanced: no tall empty
  holes, related things close together, the key content in the first screen.
- When a component is missing or almost fits, adds or extends it in the
  system first ([new-component.md](new-component.md)), then uses it.
- **Joined surfaces are one shape.** When two cards or panels meet edge to
  edge (a canvas with a run drawer docked under it, a header bar on a table,
  a toolbar on an editor), only the outside corners of the whole stack are
  round. Every corner where they meet is square on **both** sides: the upper
  box's bottom corners and the lower box's top corners (for side-by-side
  boxes, the inner left and right corners). A round corner against a square one
  leaves a notch at the seam. The shared edge is one 1px divider: one box
  overlaps the other by its border (`-mb-px`), or one of them drops that edge.
  Never two lines, a gap, or a shadow along it. Components that dock take
  an `attached` prop (for example `RunDrawer attached`) that does this.

- Applies the colour rules in [principles.md](principles.md) (C1 to C10):
  neutral surfaces stepped by tone, one accent in three to five places per
  screen, bright chart series from `seriesColor(n)`, soft status chips, three
  text levels. Checks the screen in grayscale and blurred before judging
  colour.
- Applies the layout, type and component rules (L, T, S, K): no sticky top bar
  unless the reference has one, one primary action per group, verb labels,
  every state designed.

### 3. Motion designer
- Owns [motion.md](motion.md) and the motion principles M1 to M7: motion only
  where something changed, a still screen at rest, the transition chosen by
  what changed. Makes sure every state change eases, selection
  indicators slide, content swaps cross-fade and loading shows skeletons.
- Reviews every new or changed component for motion tokens and reduced-motion
  support. The motion test (`npm test`) must pass.

### 4. Content and accessibility reviewer
- Checks real-world content: long names truncate with a `title`, big numbers
  fit, nothing touches an edge, empty and error states exist.
- Checks focus rings, labels on every field and icon button, contrast in both
  themes and keyboard use.
- Checks principles C6 to C8 and K2 to K7: status has a word or icon as well
  as colour, button labels are verbs, forms mark optional fields and explain
  errors, success shows only once confirmed.

### 5. QA checker
- Runs after every deploy ([visual-qa.md](visual-qa.md)):
  `npx windesign-ds check <url>` in light and dark, at 1440 and 390 wide.
- After the automated run, reviews the screenshots against principles C1 to
  C4, C9, C10 and L3 (surface order, neutral surfaces, accent count, no deep
  accent fills, dark as its own theme, grayscale hierarchy, no unasked top
  bar). Each miss is a failure, not a note.
- Reports every failure back to the designer or motion designer with the
  screenshot and selector. Re-runs until there are zero failures.
- Never signs off a failure as "minor". A reviewed exception goes into the
  project's `windesign.json` under `check.ignore` with a reason.

## Workflow and gates

| Step | Owner | Gate to pass |
|---|---|---|
| 1. Intake | Manager | All intake answers in `windesign.json` |
| 2. Plan | Manager | Person has seen examples for any visual choice; reference pattern noted (L2) |
| 3. System gaps | Designer | Missing components added to the system, `npm test` green |
| 4. Build | Designer | Pages built from system components only, principles L, C, T, S, K met |
| 5. Motion pass | Motion designer | Motion rules and principles M1 to M7 met, motion test green |
| 6. Content pass | Reviewer | Long content, empty states, focus and labels checked |
| 7. Deploy | Whoever deploys | The person or their pipeline deploys; agents never change production on their own |
| 8. Visual QA | QA checker | `windesign-ds check` reports 0 failures in light and dark, desktop and phone |
| 9. Sign-off | Manager | Report with screenshots sent to the person |

If a gate fails, go back to the step that owns it, fix it there, and run every
later gate again.
