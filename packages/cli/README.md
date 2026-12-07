# windesign-ds

Add Windesign design-system components to your React project **as source**.
The CLI copies a component, and the files it uses inside the system, into your
project, and installs any npm packages it needs. The code is then yours to
change.

```sh
npx windesign-ds@latest add context-menu
```

```sh
pnpm dlx windesign-ds@latest add context-menu
yarn dlx windesign-ds@latest add context-menu
bunx --bun windesign-ds@latest add context-menu
```

Your app needs React 19 and Tailwind CSS v4. Browse every component at
https://galactic-deepskyblue-toad-85.hostingersite.com. Each page shows its
`add` command.

## Commands

| Command | What it does |
| --- | --- |
| `init` | Installs `@windesign-ds/styles`, adds its theme to your main CSS file, and saves where components go in `windesign.json`. `add` runs it for you the first time. |
| `add <name...>` | Copies components, and the files they use, into your project. It installs or upgrades the npm packages they need, then prints the import lines. |
| `list [search]` | Shows every component you can add, by group. |
| `login <key>` | Activates Smart UI Pro on this computer with the licence key from your purchase email (one developer, up to 3 computers). In CI, set `WINDESIGN_LICENSE_KEY` instead. |
| `logout` | Frees this computer's Pro seat. |
| `whoami` | Shows the licence on this computer and whether it is still valid. |
| `intake` (Pro) | Asks the project questions every build starts with: branding assets, customizations, corner radius, themes, density, deploy URL. A licensed `init` asks them too. Answers are saved in `windesign.json` under `project`. |
| `check <url>` (Pro) | The visual check after every deploy: opens each page in light and dark, at 1440 and 390 wide, and fails on sideways scroll, clipped text, text touching edges, invisible, loud or instant hovers, non-concentric corners, round or doubled seams between joined cards, unbalanced card rows, bright fills in dark, empty pickers and console errors. Needs Playwright. |

## Smart UI Pro

Free components (`list` shows them without a badge) work with no account. Entries
marked **PRO** (the AI kit, blocks, advanced charts, templates and effects), the
design-team rules, `intake` and `check` need a Smart UI Pro licence: see the
pricing page on the site. After `login`, `add` fetches Pro source from the
licence server, which checks the key with Dodo Payments on every download.
Pro files are never part of this npm package.

To update a component you added, run `add <name> --overwrite`. A one-year
licence keeps the code you installed after the year; only new downloads stop.

## The design-team rules (Pro)

A licensed `init` copies the design-team rules into `.windesign/rules/` and links them
from `AGENTS.md` (and `CLAUDE.md`, if you have one), so any person or AI agent
building in the project next follows them: ask the intake questions first,
reuse components, move with the motion tokens, and run `check` after every
deploy. With `--yes`, or without a terminal, the answers are saved as defaults
with `"confirmed": false`, and the next builder must ask them.

```sh
npx windesign-ds@latest check https://your-site.example --pages /,/invoices,/settings
```

A name is a component's page name (`context-menu`, `dynamic-island`), another
name it's known by (`modal`), or any single export (`AnimatedNumber`).

## Options

| Option | |
| --- | --- |
| `--path <dir>` | Where components go (default `src/components/windesign`) |
| `--cwd <dir>` | Run in another folder |
| `-o, --overwrite` | Replace files you've changed without asking |
| `-y, --yes` | Don't ask; use the defaults |
| `--dry-run` | Show what would happen without changing anything |

## What gets copied

Components keep the system's folder layout under your components folder, so
their imports between each other keep working. For example,
`add context-menu` writes:

```
src/components/windesign/
  components/menu/context-menu.tsx
  components/menu/menu.tsx
  components/button/button.tsx
  recipes/menu.ts
  recipes/focus-ring.ts
  utils/cx.ts
```

Files shared between components, like `utils/cx.ts`, are written once. If you
run `add` again after changing a file, you're asked before it's replaced.

Prefer to keep the components in `node_modules`? Install the package instead:
`npm install @windesign-ds/react @windesign-ds/styles`.

MIT licence.
