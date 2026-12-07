# @agenticuix/styles

The CSS half of the design system, in the Smooth design theme: a Tailwind CSS v4 theme that
replaces Tailwind's palette, radii, shadows and type sizes with the system's
semantic utilities (`bg-surface`, `text-fg-secondary`, `rounded-control-md`,
`shadow-overlay`, `text-body-md`…), plus base styles, and shared utilities.

```sh
npm install @agenticuix/styles
```

```css
@import "tailwindcss";
@import "@agenticuix/styles/fonts.css"; /* optional: Inter, JetBrains Mono */
@import "@agenticuix/styles/tailwind.css";
```

Use it with [`@agenticuix/react`](https://www.npmjs.com/package/@agenticuix/react),
or on its own to build in the system's language. Light and dark switch with
`data-theme="dark"` on any element.

| Entry | What it is |
| --- | --- |
| `@agenticuix/styles/tailwind.css` | The theme, base styles, and utilities |
| `@agenticuix/styles/fonts.css` | The typefaces, self-hosted |
| `@agenticuix/styles/base.css` | Base element styles only |
| `@agenticuix/styles/utilities.css` | Shared utilities only |

MIT licence.
