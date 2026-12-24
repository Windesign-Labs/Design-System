@AGENTS.md

# Agentic DS: project context

The rules above are for every agent and every change. This part is what a new
session needs to know about the project.

## What this is

**Agentic DS** (https://agenticds.dev) is a React design system for product
teams and AI coding agents: tokens, styles, components, an MCP server and a
CLI, with a free tier and a paid Pro tier. There is one theme, the Smooth
design theme, in light and dark, with the Cawar squircle shape. The primary
is Cobalt by default and can be re-pointed; the neutral greys carry a
quarter tint of the primary's hue and follow it (AGENTS.md rule 2).

- `packages/tokens`: design tokens (source in `src/`, built CSS in `dist/`).
- `packages/styles`: the Tailwind v4 theme, `theme-smooth.css` and the shape
  (`shape-cawar.css`).
- `packages/react`: components, blocks, charts, effects and icons
  (`icons/generated` comes from `tools/icon-forge`; never edit it by hand).
- `packages/cli` and `packages/mcp`: the registry and the MCP server.
- `apps/playground`: the site (docs, components, templates, pricing).
- `pro/`: the private repo with Pro source and the design-team rules
  (`tools/pro/README.md`).

## Where the rules live

One rule, every place an agent reads it. Change a design rule in all of them,
in the same pull request round:

| Who reads it | File |
|---|---|
| Agents working on this repo | `AGENTS.md` (this file imports it) |
| The design team: manager, designer, motion, content, QA | `rules/` in the Pro repo (`principles.md`, `motion.md`, `visual-qa.md`, `role-*.md`) |
| Agents in a user's app | `BUILD_BLOCK` in `packages/cli/bin/agenticuix.mjs` (written by `init`) |
| Agents on the MCP server | `packages/mcp/content/rules.md` |
| The automatic check | `packages/cli/bin/check.mjs` and `lint.mjs`: a rule a tool can see gets a check |

What we have and what we still lack, compared with other libraries, is one list:
`docs/library-coverage.md` in the Pro repo. Read it before building something new,
and update its row when something is built.

## How we work

1. Branch from the latest `main`. Never push to `main`, never force-push.
   Squash-merge only after the owner's OK.
2. Before a pull request: `npm run typecheck` and `npm test` pass, and the
   change was looked at in a real browser, light and dark, 1440 and 390 wide.
3. Show a visual choice before building it everywhere: a live demo, with old
   and new side by side when something is replaced.
4. A fix goes into the base component, so every place gets it. Then check
   every place that uses it (rule 15).
5. A change that touches both repos: merge the public pull request first, then
   Pro. When files move from public to Pro, merge Pro first.
6. The site and the licence server build from `main`. One deploy at a time,
   always the latest `main`, and check the live page afterwards.
7. Never type, commit or paste keys, tokens or passwords.
8. No real people, brands or third-party logos in demos; sample data only.
