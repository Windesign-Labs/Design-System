# Smart Icons generator (icon forge)

Draw an icon once, get it in every Smart Icons style.

```
npm install        # once, inside tools/icon-forge
npm run icons      # categories, out/ (SVG, icons.json, the library page) and the React icons
npm run build      # out/ only
```

`npm run icons` also works from the repository root. It writes one file per
icon to `packages/react/src/icons/generated`, each with four components:
`MailIcon`, `MailDuotoneIcon`, `MailTwotoneIcon` and `MailSolidIcon`. They are
exported from `@windesign-ds/react`, and a bundler keeps only the ones used.
`node react.mjs --corner pillow` (or `standard`, `sharp`) emits another corner style.

## When a design needs an icon

```
npm run icons:need -- user-lock invoice bell-off dragon     # from the root
npm run icons:need -- --from names.txt --add
```

For each name it answers one of four things: it is in the set, it is in the
set under another name, it can be composed from icons that exist
(`base-off`, `base-circle`, `base-square`, `base-<mark>`, `base-<other icon>`),
or it has to be drawn. `--add` writes the composable ones to
`glyphs/requested.json`; `npm run icons` then builds all sixteen variants and the
React components. An icon that has to be drawn is added as a glyph, as below.

`replace-remix.mjs` moved the components off Remix Icon. It holds the name
map and can be run again on code that still imports `@remixicon/react`.

## The system

| | |
|---|---|
| Grid | 24 x 24. Centre lines stay between 2.25 and 21.75. |
| Stroke | 1.5, adjustable in the outline tones. Solid is baked at 1.5. |
| Corners | `rounded` (full radius; a square corner of a closed shape is a squircle), `pillow` (the same, with softer corners and sides that bow a little), `standard` (40% of the radius), `sharp` (no radius, square ends, mitred joins) |
| Tones | `stroke`, `duotone` (body filled at 40%), `twotone` (secondary shape at 40%), `solid` (one filled path, details cut out) |

Every glyph gives 4 x 4 = 16 icons.

## Adding an icon

Add `glyphs/<name>.mjs` and export it from `glyphs/index.mjs`. A glyph is a
list of shapes built with `rect`, `circle`, `line`, `path`, `dot` and `raw` from
`forge.mjs`. `raw` takes free path data for curves a point list cannot describe
(a heart, a cloud) and is the same in every corner style.

- A point is `[x, y, radius, fixed]`. The radius is the `rounded` value; the
  forge scales it for the other corner styles. `fixed` keeps a curve that is
  part of the drawing (a shoulder, an arc) the same in every style.
- `kind: "line"` on the glyph marks an icon with no body (an arrow, a tick).
  Its duotone equals its stroke, and its solid is the same lines at 2.25.
- `fill: true` marks a body: filled in duotone and solid.
- `tone: "secondary"` marks the shape that fades in twotone. Without one,
  twotone equals stroke.
- `solid: "cut"` cuts the shape out of the solid body instead of adding it.
- `only: [...]` / `not: [...]` show a shape in some tones only, for the few
  cases where solid needs a different detail (the home door, the search glint).

`npm run build` fails if a glyph leaves the live area, or has no body and is
not marked `kind: "line"`.

All glyphs are our own drawings. Other libraries are references for which
icons a set needs, never a source of paths.

## Where the icons live

- `glyphs/*.mjs` (one file each) and `glyphs/pack.mjs` to `pack7.mjs`: hand-drawn base icons, one line per icon.
- `glyphs/charts.mjs`: one icon for every chart card in `packages/react/src/charts`, named after the chart folder.
- `glyphs/families.mjs`, `glyphs/families2.mjs`: icons composed from bases (badge, slash, container, label, scan, convert).
- `glyphs/kit.mjs`: short names and helpers shared by the pack files.
- `coverage.mjs` checks a reference name list against the build. Brand and trademark logos are never drawn.
- `glyphs/categories.json`: one category per icon. `node categorize.mjs <coverage-report.md>` rebuilds it; the build fails if an icon has none.
