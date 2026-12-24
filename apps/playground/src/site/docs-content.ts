import changelog from "../../../../CHANGELOG.md?raw";
import intake from "../../../../packages/react/rules/intake.md?raw";
import motion from "../../../../packages/react/rules/motion.md?raw";
import newComponent from "../../../../packages/react/rules/new-component.md?raw";
import team from "../../../../packages/react/rules/team.md?raw";
import visualQa from "../../../../packages/react/rules/visual-qa.md?raw";
import { SITE_NAME } from "./meta";

/**
 * The documentation pages, written in Markdown. The rule pages are the same
 * files the npm package and the MCP server ship, so the site can't drift from
 * what agents actually read.
 */

export interface DocPage {
  slug: string;
  title: string;
  lead: string;
  group: "Get started" | "Guides" | "Agents" | "More";
  body: string;
  /** Shows the live design-team demo above the text. */
  demo?: "team";
}

/** Drops a file's own `# Title` line: the page header shows the title. */
const untitled = (markdown: string) => markdown.replace(/^# .*\n+/, "");

const introduction = `
${SITE_NAME} is a React component library made to be used by AI agents as much as by people.
It has three parts that work together.

## What you get

- **Components.** Accessible React components, blocks, charts, templates and effects. Behaviour comes from React Aria, so keyboard and screen reader support are built in.
- **One theme.** The Smooth design theme: squircle corners, framed cards and a Cobalt accent, in light and dark. Every colour, radius, shadow and duration is a token.
- **A design team of agents.** Rules that make an AI coding tool work like a small design team: it asks before it builds, follows the motion rules, and checks the live site after every deploy.

## How people use it

| Way | Best for | Command |
|---|---|---|
| npm package | Apps that want updates with a version bump | \`npm install @agenticuix/react @agenticuix/styles\` |
| CLI | Teams that want to own and edit the source | \`npx agenticuix@latest add button\` |
| MCP server | Building with Claude Code, Cursor or VS Code | \`claude mcp add agentic-ds -- npx -y @agenticuix/mcp\` |

All three give the same components and the same tokens.

## What it needs

- React 19
- Tailwind CSS 4
- Node.js 20.19 or newer

A project on React 18 or Tailwind 3 has to upgrade first. In a revamp, the design manager says so before anything else and puts the upgrade in the plan.

## Where to go next

1. [Installation](/docs/installation): add the styles, wrap the app, use a component.
2. [Theming](/docs/theming): corner radius, light and dark, accent colour.
3. [The design team](/docs/design-team): how agents plan, build and check.
4. [Components](/components): every component, live.
`;

const installation = `
## 1. Install the packages

\`\`\`bash
npm install @agenticuix/react @agenticuix/styles
\`\`\`

You also need Tailwind CSS 4 set up in the project. In a Vite app that is the \`@tailwindcss/vite\` plugin; in Next.js it is \`@tailwindcss/postcss\`.

## 2. Add the styles

Import Tailwind, then the theme. The theme replaces Tailwind's palette with the system's semantic colours, radii, shadows and text styles.

\`\`\`css
@import "tailwindcss";
@import "@agenticuix/styles/fonts.css";
@import "@agenticuix/styles/tailwind.css";

/* Let Tailwind see the classes the components use. */
@source "../node_modules/@agenticuix/react/dist";
\`\`\`

## 3. Turn on the card style

Put \`data-shape="cawar"\` on \`<html>\`. This gives every corner the smooth squircle shape. Add \`data-radius="standard"\` if you chose the larger radius.

\`\`\`html
<html lang="en" data-shape="cawar">
\`\`\`

## 4. Wrap the app

\`ThemeProvider\` applies light or dark and the accent, and remembers each choice between visits.

\`\`\`tsx
import { ThemeProvider } from "@agenticuix/react";
import "./styles.css";

createRoot(root).render(
  <ThemeProvider defaultTheme="light">
    <App />
  </ThemeProvider>,
);
\`\`\`

## 5. Use a component

\`\`\`tsx
import { Button, Card, CardHeader, CardPanel } from "@agenticuix/react";

export function Invoices() {
  return (
    <Card variant="framed">
      <CardHeader title="Invoices" action={<Button size="sm">New invoice</Button>} />
      <CardPanel className="p-4">Your table goes here.</CardPanel>
    </Card>
  );
}
\`\`\`

## Or copy the source

If you would rather own the code, the CLI copies a component and everything it uses into your project.

\`\`\`bash
npx agenticuix@latest init
npx agenticuix@latest add button select date-picker
\`\`\`

\`init\` also asks the project questions and installs the design-team rules. See [CLI](/docs/cli).

## Next.js

Components are marked \`"use client"\` where they need it, so they work in the App Router. Import the stylesheet once in \`app/layout.tsx\` and put \`ThemeProvider\` in a client component around \`{children}\`.

## Check it works

Run the app. A \`<Button>\` should have squircle corners and the Cobalt fill. If it looks like a plain browser button, the \`@source\` line is missing or points at the wrong folder.
`;

const cli = `
The CLI copies components into your project as source, asks the project questions, and checks a deployed site.

\`\`\`bash
npx agenticuix@latest <command>
\`\`\`

## Commands

| Command | What it does |
|---|---|
| \`init\` | Sets up the styles, chooses where components go, asks the project questions and installs the rules. |
| \`add <name...>\` | Copies one or more components, with the files and packages they need. |
| \`list [search]\` | Shows what you can add. \`list chart\` shows only charts. |
| \`intake\` | Asks the project questions again, or for the first time. |
| \`check <url>\` | Opens a deployed site and checks overflow, hover, balance and both themes. |

## init

\`\`\`bash
npx agenticuix@latest init
\`\`\`

It writes \`windesign.json\`, copies the rules to \`.windesign/rules\`, and adds a short block to \`AGENTS.md\` (and \`CLAUDE.md\` if the project has one) so AI tools find the rules by themselves.

The questions, in order:

1. Revamp an existing product, or create a new one?
2. Do you have your own branding assets?
3. Any customizations on top of the system?
4. Which corner radius: standard or smaller?
5. Light, dark, or both?
6. Dense work tool or lighter page?
7. Where will it be deployed?

In a script or CI, pass \`-y\`. The defaults are saved and marked as not confirmed, so an agent still asks the person later.

## add

\`\`\`bash
npx agenticuix@latest add context-menu
npx agenticuix@latest add dynamic-island animated-number
\`\`\`

Files go to \`src/components/windesign\` unless you chose another folder. A file you have changed is never replaced without asking; pass \`-o\` to overwrite.

## check

\`\`\`bash
npx agenticuix@latest check https://your-site.example/ --pages /,/invoices
\`\`\`

It needs Playwright in the project. See [Visual check](/docs/visual-check) for what it tests.

## Options

| Option | Meaning |
|---|---|
| \`--path <dir>\` | Where components go. |
| \`--cwd <dir>\` | Run in another folder. |
| \`-o, --overwrite\` | Replace changed files without asking. |
| \`-y, --yes\` | Don't ask; use the defaults. |
| \`--dry-run\` | Show what would happen and change nothing. |
| \`--pages <list>\` | \`check\`: comma-separated paths. |
| \`--themes <list>\` | \`check\`: \`light,dark\` (both by default). |
| \`--widths <list>\` | \`check\`: \`1440,390\` (both by default). |
| \`--out <dir>\` | \`check\`: where screenshots and the report go. |
`;

const theming = `
There is one theme, the **Smooth design theme**. You don't pick a theme; you pick a few things inside it.

## Corner radius

There are three corner options, and the first install asks which one you want. See them side by side, in light and dark, on the [setup page](/setup). In the two squircle options the radius follows the height of the element, so a short control never becomes a pill.

| Option | Rule | 40px button or field | Card | Dialog |
|---|---|---|---|---|
| Soft squircle (default) | squircle, about 0.34 of the height | 14px | 24px | 30px |
| Squircle | squircle, about 0.42 of the height | 17px | 36px | 44px |
| Sharp | plain corners, near-square | 4px | 8px | 8px |

\`\`\`html
<!-- Soft squircle -->
<html data-shape="cawar">

<!-- Squircle -->
<html data-shape="cawar" data-radius="standard">

<!-- Sharp -->
<html data-shape="cawar" data-radius="sharp">
\`\`\`

Soft squircle suits dense screens such as tables, finance and HR tools. Squircle suits softer, marketing-style pages. Sharp suits crisp, technical products. \`npx agenticuix setup\` asks and sets it for you.

## Light and dark

Dark mode is \`data-theme="dark"\` on \`<html>\` or on any element. The tokens change and the components follow, so you never write \`dark:\` classes.

\`\`\`tsx
const { theme, setTheme } = useTheme();
<Button onPress={() => setTheme(theme === "dark" ? "light" : "dark")}>Switch</Button>
\`\`\`

\`ThemeScope\` pins one region to a mode, for example a dark hero on a light page.

## Accent colour

The default accent is Cobalt (\`#2745F5\`). One ramp, \`accent-50\` to \`accent-950\`, colours every interactive mark: checked controls, switches, focus rings and the primary button.

\`\`\`tsx
const { setAccent } = useTheme();
setAccent("jade"); // a preset
setAccent("#7c3aed"); // or any colour
\`\`\`

The presets are Cobalt, Azure, Teal, Jade, Orange, Magenta and Iris. White button text is 4.5:1 on Cobalt, Azure, Teal and Orange. Jade, Magenta and Iris are brighter brand colours, used as given: white text on them is 3.2:1, 4.0:1 and 4.3:1. A custom colour is not checked, so the \`AccentPicker\` warns when white text on it would be hard to read.

The greys follow the accent. Every neutral (the page, surfaces, borders and text greys) carries a quarter tint of the accent's hue, so a green accent gives faintly green greys and an orange one faintly warm greys. It happens in the tokens: set the accent and the neutrals re-tint with it. A grey accent gives pure greys. Don't tint a surface yourself.

## Framed cards

The card style of the theme. A soft grey shell holds the title row; the content sits in a white inset panel.

\`\`\`tsx
<Card variant="framed">
  <CardHeader title="Revenue" description="Last 30 days" />
  <CardPanel>…</CardPanel>
</Card>
\`\`\`

Put summary numbers, filters and legends in the shell. Put charts, tables and lists in the panel. Anything that sits in the inset beside the panel uses the panel's radius (the \`bui-card-inset\` class), so the inner and outer corners read as one curve.

## Colours and tokens

Use the semantic utilities only: \`bg-canvas\`, \`bg-surface\`, \`text-fg\`, \`text-fg-secondary\`, \`border-line\`. Tailwind's default palette is removed on purpose, so \`bg-blue-500\` does nothing. The full list is on the [Color](/components/color) page.
`;

const mcp = `
The MCP server tells an AI coding tool which components exist, their props and examples, the allowed classes and the rules. The tool then builds with the real system and doesn't guess.

## Connect it

\`\`\`bash
claude mcp add agentic-ds -- npx -y @agenticuix/mcp
\`\`\`

In Codex:

\`\`\`bash
codex mcp add agentic-ds -- npx -y @agenticuix/mcp
\`\`\`

In Cursor, add it to \`.cursor/mcp.json\` (VS Code, Claude Desktop and Windsurf take the same command and args):

\`\`\`json
{ "mcpServers": { "agentic-ds": { "command": "npx", "args": ["-y", "@agenticuix/mcp"] } } }
\`\`\`

More on each tool in [Use with AI](/ai). It runs on your computer through npx: nothing to host and no account.

The MCP server is optional. \`npx agenticuix init\` writes the setup steps into \`AGENTS.md\`, which Claude Code, Codex, Cursor, Copilot and Windsurf all read, so the agent asks the [setup questions](/setup) on first install with or without it.

## Tools

| Tool | What it returns |
|---|---|
| \`get_setup_questions\` | The six first-install questions: corners (with examples), brand colour or brand book, logo, fonts, light and dark, MCP or local. Each can be answered later. |
| \`start_project\` | The intake questions to ask before building anything. Agents call this first. |
| \`search_components\` | Components by what they do: "rolling number", "date range", "file upload". |
| \`get_component\` | One component's import, props with types, a working example and how to add it. |
| \`list_components\` | Every component, or one group. |
| \`get_tokens\` | The classes that exist: semantic colours, text styles, radius roles, shadows. |
| \`get_rules\` | The rules that keep code on the system. |
| \`get_setup\` | Setup steps for Vite or Next.js, with the package or the CLI. |
| \`get_motion_rules\` | How everything moves: durations, easings and the patterns. |
| \`get_review_checklist\` | What the QA checker verifies after a deploy. |

## Ask as usual

- "Add a settings page with a profile form and a theme switch."
- "Show monthly revenue in a card with a rolling number and a sparkline."
- "Revamp this dashboard with ${SITE_NAME}."

For the last one the agent first asks whether this is a revamp or a new product, reads your \`package.json\`, and tells you what it found before it plans anything.
`;

const license = `
## Free

The free tier is MIT licensed. You can use it in personal and commercial projects, change it, and ship it, with no account and no key.

## Pro

A Pro licence is for one developer, on up to three computers. Designers, testers and clients who only use the finished product don't need a seat.

Activate it with \`npx agenticuix login <licence-key>\`, using the key from your purchase email. The same licence unlocks Pro in the MCP server (\`activate_license\`). In CI, set \`AGENTICUIX_LICENSE_KEY\`. \`npx agenticuix logout\` frees a computer's seat.

**You can**

- Build unlimited projects, for yourself or for clients.
- Use it in commercial products and private repositories.
- Change the code as much as you like.
- Keep everything you installed after your update period ends.

**You can't**

- Share or resell the Pro source, or publish it in a public repository.
- Build a competing component library, template shop or UI generator from it.
- Share your licence key.

## Teams

A Team licence covers up to five developers in one company (15 computers). Each developer gets a seat.

## Updates

"One year of updates" means new components and fixes for 12 months. After that, what you have keeps working; you just stop receiving new releases until you renew. "Lifetime" never stops.

## Third-party code

Parts of the library are adapted from other MIT projects. Their notices ship in every package as \`THIRD_PARTY_NOTICES.md\`.
`;

const faq = `
## Is it really free to start?

Yes. Every core component, a starter set of agent UI, charts, blocks, templates and effects, the theme, every Agentic DS icon, the CLI and the basic MCP server are free and MIT licensed. No account and no card.

## What does Pro add?

The agent kit, blocks, the rest of the charts, templates and effects, animated icons, and the agentic setup (design-team rules, intake questions and the visual check for AI agents), plus updates for as long as your plan says.

## What is the agentic setup?

It turns your AI coding tool (Claude Code, Cursor, VS Code) into a small design team. A design manager asks the intake questions first: brand, corners, light and dark, revamp or new. Then a product designer, a motion designer, a content and accessibility reviewer and a QA checker build from the real components, in order, and \`npx agenticuix check\` tests the live site after every deploy. It comes with every Pro plan.

## What is the difference between 1 Year of Updates and Lifetime Access?

Both give you every Pro component and the agentic setup, for one developer. 1 Year of Updates gets new components and fixes for 12 months; after that, everything you installed keeps working. Lifetime Access gets every update for as long as Agentic DS exists.

## Is the launch price permanent?

No. The launch offer is 50% off every Pro plan for now. If you buy at the launch price, you keep everything your plan includes; the price goes up only for people who buy later.

## How do I get Pro into my project?

Buy a plan; your licence key arrives by email. Run \`npx agenticuix login <key>\`, then \`npx agenticuix add <name>\` for any Pro component. The CLI fetches Pro source from the licence server, which checks your key on every download.

## Is it a subscription?

No. Pro is a one-time payment. Nothing renews by itself.

## Can I use it for client work?

Yes. You can build unlimited projects for clients. The client doesn't get a licence to the library itself, only to what you built.

## Do I own the code?

With the CLI the source is copied into your project and it is yours to change. With the npm package you get updates with a version bump.

## Which stack does it need?

React 19 and Tailwind CSS 4. It works with Vite, Next.js and other React frameworks.

## Does it support dark mode?

Yes. Light and dark are built in. You never write \`dark:\` classes; the tokens change and the components follow.

## What makes it "agentic"?

Two things. It has components for agent products (composer, agent thinking, task list, agent progress). And it ships rules and an MCP server that make AI coding tools work like a design team: ask first, build from the system, check after deploy.

## Can agents deploy by themselves?

No. Agents prepare the build. You or your pipeline deploys, then the QA checker tests the live site.

## I have an old dashboard. Can it be revamped?

Yes. Tell your AI tool to revamp it. The design manager reads the project, tells you the stack it found, asks which pages go first and what must not change, and takes before screenshots so you can compare.
`;

export const DOC_PAGES: DocPage[] = [
  { slug: "introduction", title: "Introduction", group: "Get started", lead: `What ${SITE_NAME} is, how people use it and what it needs.`, body: introduction },
  { slug: "installation", title: "Installation", group: "Get started", lead: "Add the styles, wrap the app and use the first component. About five minutes.", body: installation },
  { slug: "cli", title: "CLI", group: "Get started", lead: "Copy components in as source, answer the project questions and check a deployed site.", body: cli },
  { slug: "mcp", title: "MCP server", group: "Get started", lead: "Give your AI coding tool the real components, tokens and rules.", body: mcp },
  { slug: "theming", title: "Theming", group: "Guides", lead: "One theme. Choose the corner radius, light or dark, and the accent.", body: theming },
  { slug: "motion", title: "Motion", group: "Guides", lead: "Nothing changes suddenly. The durations, easings and patterns every component follows.", body: untitled(motion) },
  { slug: "new-components", title: "New components", group: "Guides", lead: "What a new component must meet before it is used.", body: untitled(newComponent) },
  {
    slug: "design-team",
    title: "The design team",
    group: "Agents",
    lead: "Every build runs as if a small design team were doing it: five roles, nine gates, in order.",
    body: untitled(team),
    demo: "team",
  },
  { slug: "intake", title: "Intake questions", group: "Agents", lead: "What the design manager asks before anything is built, starting with revamp or new.", body: untitled(intake) },
  { slug: "visual-check", title: "Visual check", group: "Agents", lead: "After every deploy, the QA checker opens the live site and tests it.", body: untitled(visualQa) },
  { slug: "license", title: "Licence", group: "More", lead: "What you can and can't do with the free tier and with Pro.", body: license },
  { slug: "faq", title: "FAQ", group: "More", lead: "Short answers to the common questions.", body: faq },
  { slug: "changelog", title: "Changelog", group: "More", lead: "What changed in each release.", body: untitled(changelog) },
];

export const DOC_GROUPS: DocPage["group"][] = ["Get started", "Guides", "Agents", "More"];

export const findDoc = (slug: string) => DOC_PAGES.find((page) => page.slug === slug);

/** The FAQ as question and answer pairs, for the home and pricing pages. */
export const FAQ_ITEMS: { question: string; answer: string }[] = faq
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [question = "", ...rest] = block.split("\n");
    return { question: question.trim(), answer: rest.join("\n").trim() };
  });
