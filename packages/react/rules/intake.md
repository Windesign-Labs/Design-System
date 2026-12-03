# Intake: ask before every build

Before writing any UI with Windesign, in a new project or a new part of an
existing one, the design manager asks these questions and waits for answers.
Show examples for every visual choice, so the person picks by eye.

Record the answers in the project's `windesign.json` under `"project"`.
`npx windesign-ds init` asks them and writes the file. Once recorded, don't ask
again unless the person brings it up or the answers are missing; read them
from the file instead.

## The questions

### 1. Branding assets
"Do you have your own branding assets?"
- **Yes:** ask for the logo (SVG preferred, plus a square icon), the brand
  colour or colours, and fonts if any. Map the main colour to the accent
  (`accent-50…950`) through tokens, never hex in components. Put files in the
  project's assets folder and note their paths in `windesign.json`.
- **No:** use the Windesign default brand (Cobalt accent `#2745F5`, Inter) and
  say so. Never invent a logo or borrow another company's.

### 2. Customizations
"Do you want any customizations on top of the system?"
- Brand: `windesign` (default), `moon` or `glass`.
- Accent colour, if different from the brand's.
- Components that should look or behave differently. Each one is done in the
  system through tokens or a brand rule (`AGENTS.md` rule 9), never as a
  one-off copy in the app.
- Anything that must stay as it is today.

### 3. Corner radius
"Which corner radius do you want?" Show both options side by side first: the
components demo page (Cawar today and Cawar smaller corners columns), or the
person's own screen rendered once per option, in light and dark.

| Option | Rule | 40px button or field | Card | Dialog |
|---|---|---|---|---|
| A. Standard | squircle ≈ 0.42 × height | 17px | 36px | 44px |
| B. Smaller corners (default) | squircle ≈ 0.34 × height | 14px | 24px | 30px |

Recommend B for dense data screens (HR, finance, tables) and A for softer,
marketing-style pages. The person decides.

### 4. Themes
"Light, dark, or both with a switch?" Default: both, with a switch in the top
bar.

### 5. Density and audience
"Is this a dense work tool or a lighter consumer page?" This sets spacing,
table row height and how much fits on the first screen.

### 6. Deploy target
"Where will it be deployed, and who deploys?" Agents prepare builds; the
person or their pipeline deploys. The URL is needed for the visual check after
deploy.

## `windesign.json` example

```json
{
  "componentsPath": "src/components/windesign",
  "project": {
    "brandAssets": { "has": true, "logo": "src/assets/logo.svg", "accent": "#2745F5" },
    "brand": "windesign",
    "customizations": ["Tabs: neutral grey hover"],
    "radius": "smaller",
    "themes": ["light", "dark"],
    "density": "dense",
    "deployUrl": "https://example.com"
  },
  "check": { "ignore": [] }
}
```
