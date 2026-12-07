# New component: definition of done

A component is added to the system only when nothing existing does the job
(`AGENTS.md` rule 10). Before it is used anywhere it must meet all of this.

## Design
- [ ] Built on React Aria; states styled with its data attributes.
- [ ] Colours, radius, spacing, text and shadows from tokens only.
- [ ] Works in the Smooth design theme in light and dark without `dark:`
      classes.
- [ ] Follows the Cawar radius rule and both radius options (no fixed
      `rounded-[…]`).
- [ ] Meets [principles.md](principles.md): neutral surfaces, accent only on
      interactive emphasis (C3), status with soft chips plus text (C6), three
      text levels (C7), concentric corners (S1), targets big enough (S3).
- [ ] If it can dock against another surface, it has an `attached` mode:
      square corners on the joined side, no shadow there, one 1px divider
      ([team.md](team.md), "Joined surfaces are one shape").

## Motion (built in, not added later)
- [ ] Hover, press, focus and selection all ease with the motion tokens
      ([motion.md](motion.md)).
- [ ] Moving parts use `move` + `glide` (or `layoutSpring` in JS) and have a
      reduced-motion fallback.
- [ ] Overlays enter with `enter` and leave with `exit`.
- [ ] Nothing moves at rest, and each transition matches what changed
      (principles M1, M2, M6).
- [ ] `node tools/motion-check/scan.mjs` shows nothing for the new files.

## Content and accessibility
- [ ] Long labels truncate with a `title`; numbers don't wrap.
- [ ] Visible focus ring (`focusRing` recipes); labels on fields and icon
      buttons.
- [ ] Keyboard works; screen-reader names are right.
- [ ] Empty, loading, error and long-content states exist (K4); action labels
      are verbs (K2).

## Registration
- [ ] Exported from `packages/react/src/index.ts`.
- [ ] Listed in `tools/reuse-check/base-components.json` with a summary.
- [ ] Added to the playground catalog with an example.
- [ ] Tests for its behaviour; `npm test` and `npm run typecheck` pass.

## Review
- [ ] Screenshots in light and dark, at 1440 and 390 wide.
- [ ] Hover check: 0 invisible or loud hovers.
- [ ] The design manager signs off.
