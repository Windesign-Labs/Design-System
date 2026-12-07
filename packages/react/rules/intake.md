# Intake: ask before every build

Before writing any UI with Windesign, in a new project or a new part of an
existing one, the design manager asks these questions and waits for answers.
Show examples for every visual choice, so the person picks by eye.

Record the answers in the project's `windesign.json` under `"project"`.
`npx windesign-ds init` asks them and writes the file. Once recorded, don't ask
again unless the person brings it up or the answers are missing; read them
from the file instead.

## The questions

### 1. Revamp or new (always the first question)
"Do you want to revamp an existing product, or create a new one for now?"
- **New:** go straight to question 2.
- **Revamp:** before anything else, read the existing project and ask the
  revamp questions below. Never start a revamp from a blank page.

#### Revamp questions
Read `package.json` first and tell the person what you found, then ask:
- **Stack:** "You're on React X and Tailwind Y." Windesign needs React 19 and
  Tailwind CSS 4. If either is older, say the upgrade comes first and is part
  of the plan (a Tailwind 3 project can't use the components).
- **Order:** "Which pages first: all at once, or one at a time? Which page
  should go first?" Default: the most-used page first, then one page per pass.
- **Must not change:** "What must stay exactly as it is?" For example data
  and APIs, URLs and routes, sign-in, a flow users rely on, exports or print
  layouts.
- **Old custom components:** "Your app has its own components (list the main
  ones you found). Replace them with system components, add the missing ones
  to the system, or keep a few as they are?" Default: replace where a system
  component exists, add to the system where one doesn't (`AGENTS.md` rule 10).
- **Before and after:** take screenshots of every page before changing it, so
  the person can compare.

#### A reference to follow
If the person shares a reference (a screenshot, template or site), ask what
they like about it, then note in the plan:
- its **layout pattern**: where the logo, navigation, page actions and main
  content container sit, and whether it has a top bar. Keep that pattern
  ([principles.md](principles.md) L2, L3).
- its **contrast and layering**: how many surface steps, which layers are
  lighter or darker, how few places the accent appears, how status and data
  are coloured.
Don't copy its colours or name: Windesign keeps its own palette, and a
third-party screen is re-branded with sample data.

### 2. Branding assets
"Do you have your own branding assets?"
- **Yes:** ask for the logo (SVG preferred, plus a square icon), the brand
  colour or colours, and fonts if any. Map the main colour to the accent
  (`accent-50…950`) through tokens, never hex in components. The brand colour
  becomes the accent only; surfaces stay neutral and charts keep their own
  series colours ([principles.md](principles.md) C2 to C5). Put files in the
  project's assets folder and note their paths in `windesign.json`.
- **No:** use the Smooth design theme defaults (Cobalt accent `#2745F5`, Inter) and
  say so. Never invent a logo or borrow another company's.

### 3. Customizations
"Do you want any customizations on top of the system?"
- Accent colour, if different from the default Cobalt.
- Components that should look or behave differently. Each one is done in the
  system through tokens (`AGENTS.md` rule 9), never as a
  one-off copy in the app.
- Anything that must stay as it is today.

### 4. Corner radius
"Which corner radius do you want?" Show both options side by side first: the
components demo page (Cawar today and Cawar smaller corners columns), or the
person's own screen rendered once per option, in light and dark.

| Option | Rule | 40px button or field | Card | Dialog |
|---|---|---|---|---|
| A. Standard | squircle ≈ 0.42 × height | 17px | 36px | 44px |
| B. Smaller corners (default) | squircle ≈ 0.34 × height | 14px | 24px | 30px |

Recommend B for dense data screens (HR, finance, tables) and A for softer,
marketing-style pages. The person decides.

### 5. Light and dark
"Light, dark, or both with a switch?" Default: both, with a switch in the
page header or the side navigation (not a sticky top bar, principles L3).

There is one theme, the **Smooth design theme**, so never ask which theme or
brand to use. Ask about a theme only when the system offers more than one.

### 6. Density and audience
"Is this a dense work tool or a lighter consumer page?" This sets spacing,
table row height and how much fits on the first screen.

### 7. Deploy target
"Where will it be deployed, and who deploys?" Agents prepare builds; the
person or their pipeline deploys. The URL is needed for the visual check after
deploy.

## `windesign.json` example

```json
{
  "componentsPath": "src/components/windesign",
  "project": {
    "mode": "revamp",
    "revamp": {
      "stack": { "react": "18.3.1", "tailwindcss": "3.4.0", "upgradeFirst": true },
      "order": "one page at a time, Dashboard first",
      "keep": ["API and data", "URLs", "Google sign-in"],
      "oldComponents": "replace"
    },
    "brandAssets": { "has": true, "logo": "src/assets/logo.svg", "accent": "#2745F5" },
    "customizations": ["Tabs: neutral grey hover"],
    "radius": "smaller",
    "themes": ["light", "dark"],
    "density": "dense",
    "deployUrl": "https://example.com"
  },
  "check": { "ignore": [] }
}
```
