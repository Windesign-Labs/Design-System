import { SITE_NAME } from "./meta";

/**
 * The blog, written in Markdown (the same Markdown the docs use). Each post
 * answers one question people search for, puts the answer in its first
 * paragraph, and links to the live components it talks about. The build turns
 * every post into its own HTML page, so crawlers and AI search can read it
 * without running the app.
 */

export interface BlogPost {
  slug: string;
  title: string;
  /** About 150 characters: the search snippet and the share text. */
  description: string;
  /** The search phrase the post is written for. */
  keyword: string;
  /** YYYY-MM-DD. */
  published: string;
  updated?: string;
  tags: string[];
  body: string;
}

const designSystemClaudeCode = `
Short answer: Claude Code stays on your design system when it can look up your components, knows which tokens exist, and checks its own screens before it calls the job done. That means three pieces: an MCP server that lists your components and props, a rules file in the project, and a visual check after every change.

We learned this the slow way. Our own website is built by AI agents using ${SITE_NAME}, and early on the same kinds of mistakes kept coming back: a new toggle when we already had one, a green that wasn't our green, a hover that vanished in dark mode. None of it was the model being careless. It simply didn't know what we knew. Here is the setup that fixed it.

## Why AI agents drift from your design system

An AI coding agent writes the most likely code for a request. Without context, the most likely code is generic: a hand-rolled button, a hex colour copied from somewhere, a spacing value that is close but not yours. Each choice looks fine on its own. Together they make a screen that no longer looks like your product.

Three gaps cause most of the drift:

1. **It can't see your components.** If the agent doesn't know a \`DateRangePicker\` exists, it builds one.
2. **It doesn't know your tokens.** It writes \`#2563eb\` because it has seen that value millions of times, not \`bg-accent\`.
3. **It never looks at the result.** Code that type-checks can still clip a label, break a corner or vanish in dark mode.

Fix those three and most of the drift goes away. Not all of it, as you'll see, but most.

## Step 1: Give the agent your components through MCP

MCP is an open protocol that lets an AI tool call outside tools. A design system MCP server answers questions like "which component shows a rolling number?" or "what props does Select take?" with real answers from your library.

${SITE_NAME} ships one. In Claude Code, one command connects it:

\`\`\`bash
claude mcp add agentic-ds -- npx -y @agenticuix/mcp
\`\`\`

It runs on your computer through npx, so there is nothing to host. Once it is connected, the agent can call tools such as these:

| Tool | What the agent gets back |
|---|---|
| \`search_components\` | Components by what they do, for example "date range" or "file upload" |
| \`get_component\` | The import, the props with types and a working example |
| \`get_tokens\` | The classes that exist: semantic colours, text styles, radius roles, shadows |
| \`get_rules\` | The rules that keep code on the system |
| \`get_motion_rules\` | Durations, easings and the motion patterns |

The important part is the order. A good setup makes the agent search before it writes. If a component exists, it uses it. If one almost fits, it extends it with a new variant instead of copying it.

A real example from our repo: an agent building the AI chat kit needed a smaller status label than our \`Chip\` offered. Left alone, it would have written a new \`StatusChip\` inside the block. With the "search, then extend" rule, it added a \`compact\` variant to \`Chip\` instead. One component, one more option, and every other screen that needs a small label gets it for free.

The same server works in Cursor, VS Code, Claude Desktop and Windsurf. See [Use with AI](/ai) for each tool.

## Step 2: Put the rules in the project

MCP answers questions, but the agent still needs standing instructions. Put them in the file your tool reads on every run, such as \`CLAUDE.md\` for Claude Code. Keep the rules short and checkable:

- Use only semantic colour classes such as \`bg-surface\` and \`text-fg\`. Never write a hex value.
- Before writing a control, look it up. Build nothing by hand that the library already has.
- Every hover, selection and content change eases. Nothing jumps.
- Check light mode, dark mode and a 390px phone width before calling a screen done.

${SITE_NAME} removes Tailwind's default palette on purpose, so \`bg-blue-500\` does nothing. That turns a soft rule into a hard one: off-system colours simply don't render. The [Theming](/docs/theming) guide lists the classes that exist.

## Step 3: Make the agent check its own work

The last gap is the one most teams skip, and it was the one that surprised us most. An agent that writes a screen and stops has never seen it. It is like asking someone to paint a wall with their eyes closed and then asking them if it looks good. A visual check closes the loop: it opens the page in a real browser, in both themes and at desktop and phone widths, and reports what is wrong.

\`\`\`bash
npx agenticuix@latest check https://your-site.example/ --pages /,/invoices
\`\`\`

It looks for the problems people notice first: text that is cut off, hover states that are invisible or too loud, corners that don't line up, and colours that disappear in dark mode. The agent reads the report, fixes what it found and runs the check again. See [Visual check](/docs/visual-check) for the full list.

On our own home page, this check is what caught a hover on the agent mascots that was too loud in one theme and fine in the other. No type checker would ever flag that. A person would, eventually. The check flags it in minutes.

## Where Claude Design fits

Claude Design is Anthropic's design tool for prototypes and screens. Since June 2026 it can import a design system from a GitHub repository, design files or uploads, and it checks its output against that system before showing it. Claude Code users can run \`/design-sync\` to pull the same system in, so new designs start from existing components ([Anthropic](https://claude.com/resources/articles/claude-design-stays-on-brand-for-daily-work)).

That makes the source of truth matter even more. If your design system lives in code, with typed components and tokens, both the design tool and the coding agent read the same thing. A system that only exists as pictures gives each tool something different to guess from.

## A checklist for an AI-ready design system

| Question | Why it matters |
|---|---|
| Can an agent list every component with its props? | It can't use what it can't find |
| Are colours, spacing and radii tokens, not values? | Tokens are the only thing that stays consistent |
| Are off-system values impossible, not just discouraged? | Agents follow hard limits better than advice |
| Is there a rules file the agent reads every run? | Standing instructions beat one-off prompts |
| Does a visual check run after every change? | Type checks don't see clipped text or dark mode |
| Is every component accessible by default? | The agent won't add ARIA you didn't ask for |

## Example: one prompt, two results

Ask an agent with no context for "a revenue card with a sparkline". You usually get a white box with a border, a hard-coded green for the change badge, and a chart in the charting library's default colours.

Ask the same agent with the MCP server and rules connected, and it searches first. It finds the framed card, puts the number and the change badge in the shell, the chart in the inset panel, and colours the line with the accent token. In dark mode the card follows, because every colour came from a token.

## Common questions

**Do I need MCP, or is a rules file enough?** A rules file helps, but it can't list 300 components with their props. MCP lets the agent look things up when it needs them, so the rules file can stay short.

**Does this work with Cursor or Codex?** Yes. MCP is supported by most AI coding tools. The server and the rules are the same; only the setup command changes.

**What if my design system is only in Figma?** Start by putting the tokens in code. Tokens are the smallest step that gives an agent something exact to follow. [Design tokens explained](/blog/design-tokens-explained) shows how.

**Will the agent still invent components?** Less often, and the visual check catches what slips through. The reuse rule ("search, then extend, then build new") is what keeps the library from filling with near-copies.

To try it on a real project, follow [Installation](/docs/installation), connect the MCP server and ask your agent to build one screen.
`;

const dashboardDesign = `
Good dashboard design comes down to one rule: show the few numbers that drive a decision first, and keep everything else close by but quiet.

That sounds obvious. It is also the rule we break most often. When we built the sample dashboards for our home page (an analytics view, a finance view, a dental clinic and a user admin), the first drafts all had the same problem: every card shouted. Fourteen numbers, six colours, three charts fighting for attention. The fifteen practices below are what we changed, roughly in the order we learned them.

## Layout and hierarchy

### 1. Start from the decision, not the data

Before you draw a card, write down who opens the dashboard and what they decide with it. A support lead decides where to put people today. A founder decides whether this month is on track. The answer tells you which three or four numbers go at the top. Everything else goes lower or behind a click.

### 2. Put the key numbers in one row

Show the top metrics as one framed card with dividers between them, not as four loose boxes. One shape reads as one group, and the eye moves along it in a line. Keep each metric to a label, a value and a change badge.

### 3. Use a clear grid and keep gutters equal

A 12-column grid with one gutter size (16 or 24 pixels) solves most layouts. Uneven gaps make a dashboard look unfinished even when every card is fine. Wide charts take 8 columns, side lists take 4, and the KPI row spans all 12.

### 4. Group by question, not by chart type

Put the revenue chart next to the revenue table, not next to the other line charts. People scan a dashboard by topic. A section heading per topic ("Revenue", "Customers", "Support") makes the page easy to skim.

## Cards

### 5. Separate the summary from the detail

${SITE_NAME} uses framed cards for this: a soft grey shell holds the title, the summary number, filters and the legend, and an inset white panel holds the chart, table or list. The reader sees the answer in the shell and the evidence in the panel.

### 6. Design for real data, not the sample

Sample data is short and tidy. Real data has a customer with a 40-character company name and revenue of $12,400,000. We now test every card with a long label and a big number on purpose, because the sample will never show you the bug. Labels truncate with a tooltip, numbers shrink to fit or switch to compact notation ($12.4M), and nothing touches the card edge.

### 7. Make change badges mean good or bad, not up or down

Green means good and red means bad. A falling cost or a falling churn rate is good, so it is green even though the arrow points down. Getting this wrong teaches people to distrust every colour on the page.

## Charts

### 8. Pick the chart from the question

| Question | Chart |
|---|---|
| How did one number change over time? | Line or area chart |
| How do a few items compare? | Bar chart, sorted |
| What share does each part have? | Donut or stacked bar, five parts at most |
| How far is a number from its goal? | Progress bar or radial gauge |
| Where do values cluster? | Histogram |

If a chart needs a legend with more than five entries, it is probably the wrong chart.

### 9. Use one accent colour for the main series

Colour the series that matters in the accent, comparison lines in a dashed neutral, and ranges as a light band of the accent. Using every colour in the palette makes nothing stand out.

### 10. Keep axes and gridlines quiet

Axis labels in a muted text colour, few gridlines and no chart borders. The data should be the darkest thing in the card. Tooltips carry the exact values, so the axis doesn't need many ticks.

## Tables

### 11. Align numbers right and text left

Right-aligned numbers line up by digit, so people compare them at a glance. Use tabular figures so every digit has the same width. Put the most-scanned column first and let people sort by it.

### 12. Keep row actions out of the way

Show edit, delete and more as quiet icon buttons that only gain a light wash on hover. Bulk actions appear when rows are selected. A row full of bright buttons is hard to read.

## States

### 13. Load with skeletons, not spinners

A skeleton shaped like the content (a block for the chart, lines for the list, a short bar for the big number) tells people what is coming and stops the layout from jumping. When the data arrives, it fades in. A spinner in place of a whole card says nothing about what will appear. ${SITE_NAME} has a [Skeleton](/components/skeleton) component for this.

### 14. Design the empty and error states

Every card will be empty one day: a new account, a filter with no matches, a failed request. Give each case a short sentence and one action ("No invoices this month. Create an invoice"). An empty white panel looks broken.

## Theme

### 15. Check dark mode on purpose

Light-only colours are the most common dark mode bug we see, in our own work too: a pale blue fill that glows on a dark background, or a grey hover that disappears because it happens to match the surface. Use tokens for every colour, use translucent fills instead of light solids, and look at every screen in both themes before it ships. A hover should be visible in both themes without shouting: a few percent of the text colour over the surface does that.

## A quick review checklist

Run through this list before you ship a dashboard:

- The top row answers the main question in under five seconds
- Long labels and big numbers fit in every card
- Change badges are green for good and red for bad
- Each chart answers one question and uses one accent colour
- Numbers in tables are right-aligned with tabular figures
- Loading shows skeletons and every card has an empty state
- Every screen is checked in light, dark and at a 390px phone width

## Common questions

**How many metrics should a dashboard show?** Three to five at the top. More than that and nothing stands out. Put the rest in sections lower on the page.

**Should a dashboard fit on one screen?** The top row should. The rest can scroll, as long as the sections are clearly labelled.

**What makes an analytics dashboard different from an admin dashboard?** An analytics dashboard explains what happened, so charts lead. An admin dashboard is for acting on records, so tables, filters and bulk actions lead.

See these practices in live examples on the [home page](/), or start from the [templates](/section/templates).
`;

const designTokens = `
Design tokens are named values for the decisions in a design system: colours, spacing, corner radius, type, shadows and motion. Instead of writing \`#2745F5\` in a component, you write \`accent-600\`, and the value lives in one place. Change the token and every button, focus ring and chart that uses it changes with it.

If that still sounds abstract, here is the moment it clicked for us. We wanted to let people pick an accent colour on our site and watch the whole UI follow. Because every interactive mark already used the accent tokens, the feature was mostly a colour picker. The hard part wasn't the code. It was deciding which colours were good enough to offer.

## What a design token looks like

A token is a name and a value. Most teams write them as JSON in the format of the W3C Design Tokens Community Group (DTCG), then build them into CSS custom properties for the browser.

\`\`\`json
{
  "color": {
    "accent": {
      "600": { "$type": "color", "$value": "#2745F5" }
    }
  }
}
\`\`\`

The build turns that into a CSS variable that components can use:

\`\`\`css
:root {
  --ds-color-accent-600: #2745F5;
}
\`\`\`

${SITE_NAME} keeps its tokens in this format in the \`@agenticuix/tokens\` package and builds them to CSS variables and flat JSON.

## The three layers of tokens

Good token sets have layers, each with a different job.

| Layer | Example | What it describes |
|---|---|---|
| Primitive | \`blue-600: #2745F5\` | A raw value in the palette |
| Semantic | \`accent: blue-600\`, \`surface: white\` | The role a value plays |
| Component | \`button-primary-bg: accent\` | One part of one component |

Components should use semantic tokens, not primitives. A button uses \`accent\`, not \`blue-600\`. When the brand colour changes, or dark mode swaps the surface from white to near-black, only the semantic layer changes and every component follows.

## What to make into tokens

Start with the decisions people repeat most:

- **Colour:** the canvas, surfaces, text levels (primary, secondary, tertiary), lines, the accent ramp and status colours for success, warning and danger.
- **Space:** a scale such as 4, 8, 12, 16, 24, 32 and 48 pixels.
- **Radius:** roles, not sizes: controls, cards, dialogs. ${SITE_NAME} ties the radius to the element's height, so a 40px button gets 17px and a card gets 36px.
- **Type:** text styles with size, line height and weight together, such as \`body-md\` or \`display-lg\`.
- **Shadow and motion:** a few elevation levels, and durations with easings such as \`motion-duration-base\`.

## How tokens make dark mode simple

With semantic tokens, dark mode is a second set of values for the same names. The component code never changes.

\`\`\`css
:root {
  --ds-color-surface: #ffffff;
  --ds-color-fg: #0b1220;
}
[data-theme="dark"] {
  --ds-color-surface: #0f1624;
  --ds-color-fg: #e8edf5;
}
\`\`\`

A card with \`bg-surface text-fg\` is right in both themes. In ${SITE_NAME}, dark mode is \`data-theme="dark"\` on any element, and no component has a \`dark:\` class. See [Theming](/docs/theming).

## Using tokens with Tailwind CSS

Tailwind CSS v4 reads design tokens from CSS, so semantic tokens become ordinary utility classes: \`bg-surface\`, \`text-fg-secondary\`, \`border-line\`, \`rounded-card\`. ${SITE_NAME} goes one step further and removes Tailwind's default palette, so an off-system class like \`bg-blue-500\` does nothing. That keeps every colour on a token, whoever writes the code.

## Design tokens and AI agents

Tokens matter more when an AI agent writes the code. An agent with no tokens picks the most common value it has seen. An agent with tokens has an exact list to choose from. The ${SITE_NAME} MCP server has a \`get_tokens\` tool that returns every class that exists, so the agent can look up the right one instead of guessing. [How to use a design system with Claude Code](/blog/design-system-claude-code) covers the full setup.

## Tokens in Figma and code

Figma variables can hold the same tokens as your code, so designers and developers use the same names. The usual flow is to treat one side as the source of truth and sync the other. Many teams keep the source in code, in DTCG JSON, because it is versioned, reviewed and published like the rest of the product.

## Common mistakes

1. **Naming tokens by value.** \`blue-light\` stops making sense when the brand turns green. Name them by role: \`accent-subtle\`.
2. **Skipping the semantic layer.** Components that use primitives directly can't switch theme without a rewrite.
3. **Too many tokens.** A token used once is just a value with a longer name. Make tokens for decisions that repeat.
4. **Tokens that exist only in design files.** If code doesn't use them, they drift within weeks.
5. **No contrast check.** Check every text and background pair, in both themes. When we reviewed our own accent presets, a few looked great as swatches and poor as buttons, with white text that was hard to read or a UI that felt off. We hid them. Seven presets that all work beat thirteen that mostly do.

## Common questions

**Are design tokens the same as CSS variables?** No. Tokens are the design decisions; CSS variables are one way to ship them to the browser. The same tokens can also become Swift, Kotlin or JSON for other platforms.

**What is the DTCG format?** A JSON format for design tokens from the W3C Design Tokens Community Group. Each token has a \`$value\` and a \`$type\`, which lets tools read tokens from any source.

**How many tokens does a design system need?** Fewer than you think: a palette, about 20 semantic colours, a space scale, a few radius roles, eight to twelve text styles, three or four shadows and a handful of motion values.

See every ${SITE_NAME} token live on the [Color](/components/color) page, or install the system with the [installation guide](/docs/installation).
`;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "design-system-claude-code",
    title: "How to use a design system with Claude Code and Claude Design",
    description: "Give Claude Code your components through MCP, your rules in the project and a visual check, so every screen it builds stays on brand.",
    keyword: "claude design system",
    published: "2026-12-08",
    tags: ["AI agents", "Design systems", "MCP"],
    body: designSystemClaudeCode,
  },
  {
    slug: "dashboard-design-best-practices",
    title: "Dashboard design best practices: 15 rules for cards, charts and tables",
    description: "Fifteen practical rules for dashboard design: layout, KPI cards, charts, tables, loading and empty states, and dark mode, with a review checklist.",
    keyword: "dashboard design best practices",
    published: "2026-12-08",
    tags: ["Dashboards", "UI design"],
    body: dashboardDesign,
  },
  {
    slug: "design-tokens-explained",
    title: "Design tokens explained: what they are and how to use them",
    description: "What design tokens are, the three layers (primitive, semantic, component), how they make dark mode simple, and how to use them with Tailwind and AI agents.",
    keyword: "design tokens",
    published: "2026-12-08",
    tags: ["Design tokens", "Design systems"],
    body: designTokens,
  },
];

export const findPost = (slug: string) => BLOG_POSTS.find((post) => post.slug === slug);

/** About how long a post takes to read, at 230 words a minute. */
export const readingMinutes = (post: BlogPost) => Math.max(1, Math.round(post.body.split(/\s+/).length / 230));

/** "8 Dec 2026". */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
