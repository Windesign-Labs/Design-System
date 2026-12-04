# Windesign design team rules

These files are the operating manual for anyone, person or AI agent, who builds
UI with the Windesign design system. They ship inside `@windesign-ds/react`
(`node_modules/@windesign-ds/react/rules/`), with the MCP server
(`start_project`, `get_motion_rules`, `get_review_checklist`) and in the repo.

Read them in this order:

| File | What it decides |
|---|---|
| [team.md](team.md) | Who does what: manager, designer, motion designer, content and accessibility reviewer, QA checker. The workflow and its gates. |
| [intake.md](intake.md) | The questions asked **before every build**: revamp or new, brand assets, customizations, corner radius, light and dark, density. |
| [motion.md](motion.md) | How everything moves: tokens, durations, easings, patterns, reduced motion. |
| [visual-qa.md](visual-qa.md) | The check run **after every deploy**: balance, overflow, hover, radius, motion, themes, phones. |
| [new-component.md](new-component.md) | The definition of done for a new component, with motion built in. |

The coding rules (components first, semantic colours, no arbitrary values) are
in the repo's `AGENTS.md` and the MCP's `get_rules`. These files sit on top.

## The short version

1. **Ask first.** Run the intake. Don't build until the answers are in
   `windesign.json`.
2. **Reuse.** Build with `@windesign-ds/react`. Missing pieces go into the
   system first.
3. **Move with tokens.** Every transition uses the motion tokens; tests fail
   otherwise.
4. **Check after deploy.** Run `npx windesign-ds check <url>` in light and
   dark, at desktop and phone width. Ship only with zero failures.
5. **Sign off.** The manager confirms every gate passed and reports to the
   person with screenshots.

These rules can change. Change them here, in one place, through a pull
request; the MCP and CLI read from this folder.
