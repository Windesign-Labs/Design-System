# New component: definition of done

A component is added to the system only when nothing existing does the job
(`AGENTS.md` rule 10). Before it is used anywhere it must meet all of this.

## Design
- [ ] Built on React Aria; states styled with its data attributes.
- [ ] Colours, radius, spacing, text and shadows from tokens only.
- [ ] Works in every brand (windesign, moon, glass) and both themes without
      `dark:` classes or brand checks. Brand differences go in
      `packages/styles/src/brands/<brand>.css`.
- [ ] Follows the Cawar radius rule and both radius options (no fixed
      `rounded-[…]`).

## Motion (built in, not added later)
- [ ] Hover, press, focus and selection all ease with the motion tokens
      ([motion.md](motion.md)).
- [ ] Moving parts use `move` + `glide` (or `layoutSpring` in JS) and have a
      reduced-motion fallback.
- [ ] Overlays enter with `enter` and leave with `exit`.
- [ ] `node tools/motion-check/scan.mjs` shows nothing for the new files.

## Content and accessibility
- [ ] Long labels truncate with a `title`; numbers don't wrap.
- [ ] Visible focus ring (`focusRing` recipes); labels on fields and icon
      buttons.
- [ ] Keyboard works; screen-reader names are right.

## Registration
- [ ] Exported from `packages/react/src/index.ts`.
- [ ] Listed in `tools/reuse-check/base-components.json` with a summary.
- [ ] Added to the playground catalog with an example.
- [ ] Tests for its behaviour; `npm test` and `npm run typecheck` pass.

## Review
- [ ] Screenshots in light and dark, at 1440 and 390 wide.
- [ ] Hover check: 0 invisible or loud hovers.
- [ ] The design manager signs off.
