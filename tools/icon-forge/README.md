# Icon forge

Draw an icon once, get it in every Windesign style.

```
npm install        # once, inside tools/icon-forge
npm run build      # writes out/svg/<corner>/<tone>/<name>.svg, out/icons.json, out/showcase.html
```

## The system

| | |
|---|---|
| Grid | 24 x 24. Centre lines stay between 2.25 and 21.75. |
| Stroke | 1.5, adjustable in the outline tones. Solid is baked at 1.5. |
| Corners | `rounded` (full radius, smoothed), `standard` (40% of the radius), `sharp` (no radius, square ends, mitred joins) |
| Tones | `stroke`, `duotone` (body filled at 40%), `twotone` (secondary shape at 40%), `solid` (one filled path, details cut out) |

Every glyph gives 3 x 4 = 12 icons.

## Adding an icon

Add `glyphs/<name>.mjs` and export it from `glyphs/index.mjs`. A glyph is a
list of shapes built with `rect`, `circle`, `line` and `path` from `forge.mjs`.

- A point is `[x, y, radius, fixed]`. The radius is the `rounded` value; the
  forge scales it for the other corner styles. `fixed` keeps a curve that is
  part of the drawing (a shoulder, an arc) the same in every style.
- `fill: true` marks a body: filled in duotone and solid.
- `tone: "secondary"` marks the shape that fades in twotone. Each glyph needs one.
- `solid: "cut"` cuts the shape out of the solid body instead of adding it.
- `only: [...]` / `not: [...]` show a shape in some tones only, for the few
  cases where solid needs a different detail (the home door, the search glint).

`npm run build` fails if a glyph leaves the live area, has no body or has no
secondary shape.
