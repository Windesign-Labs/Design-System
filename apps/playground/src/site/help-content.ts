/**
 * The Help page's content, in one place: the contact addresses and the design
 * questions. The page (help-page.tsx), its structured data (seo.ts) and the
 * pre-built HTML for crawlers (seo/static-content.ts) all read it from here.
 */

/** Where people write to us. Email only: there is no contact form. */
export const SUPPORT_EMAIL = "support@agenticds.dev";
export const SALES_EMAIL = "hello@agenticds.dev";

export interface HelpContact {
  id: "support" | "sales";
  title: string;
  text: string;
  email: string;
  subject: string;
  /** What to put in the email, so the first reply can solve it. */
  include: string;
}

export const HELP_CONTACTS: HelpContact[] = [
  {
    id: "support",
    title: "Support",
    text: "Help with installing, a component that behaves oddly, your licence key or the MCP server.",
    email: SUPPORT_EMAIL,
    subject: "Help with Agentic DS",
    include: "Your package version, your framework, and a screenshot or the steps that show the problem.",
  },
  {
    id: "sales",
    title: "Demo and sales",
    text: "A walkthrough for your team, a quote for many seats, or a question before you buy Pro.",
    email: SALES_EMAIL,
    subject: "Demo request",
    include: "Your team size, what you are building, and two or three times that suit you.",
  },
];

export interface HelpTopic {
  id: string;
  /** The tab label: one or two words. */
  title: string;
  description: string;
  items: { question: string; answer: string }[];
}

/**
 * The questions, one tab per topic. Every answer is short and links straight
 * to the page that has the detail. Aim for about ten per topic.
 */
export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "setup",
    title: "Setup",
    description: "Install, frameworks and the first screen.",
    items: [
      {
        question: "What do I need before I install?",
        answer: "React 19 and Tailwind CSS 4, with Node.js 20 or newer. It works in Vite, Next.js and other React frameworks. See [Introduction](/docs#what-it-needs).",
      },
      {
        question: "How do I install it?",
        answer: "Run `npm install @agenticuix/react @agenticuix/styles`, import the styles, put `data-shape=\"cawar\"` on `<html>` and wrap the app in `ThemeProvider`. The five steps take about five minutes: [Installation](/docs/installation).",
      },
      {
        question: "Should I install from npm or copy the source with the CLI?",
        answer: "npm (`@agenticuix/react`) gives you updates with a version bump. The CLI (`npx agenticuix@latest add <name>`) copies the source into your project so you can change it freely. You can mix both. See [Or copy the source](/docs/installation#or-copy-the-source) and [CLI](/docs/cli).",
      },
      {
        question: "Does it work with Next.js?",
        answer: "Yes. Components are marked `\"use client\"` where they need it, so they work in the App Router. Import the stylesheet once in `app/layout.tsx` and put `ThemeProvider` in a client component. See [Next.js](/docs/installation#next-js).",
      },
      {
        question: "What does npx agenticuix init do?",
        answer: "It sets up the styles, picks the folder for components, asks the project questions, writes `windesign.json` and adds the rules to `AGENTS.md`. See [init](/docs/cli#init).",
      },
      {
        question: "Which questions does the first install ask?",
        answer: "Corner style, brand colour or brand book, logo, fonts, light and dark, and whether to use the MCP server. Every answer can change later. See the [setup page](/setup).",
      },
      {
        question: "My buttons look like plain browser buttons. What's wrong?",
        answer: "Tailwind can't see the component classes. Check the `@source` line in your CSS points at `node_modules/@agenticuix/react/dist`. See [Check it works](/docs/installation#check-it-works).",
      },
      {
        question: "Can I add it to an existing product?",
        answer: "Yes. Start with one screen; the styles sit beside your current CSS. To revamp, ask your AI tool and the design manager first asks what must not change. See [Intake questions](/docs/intake).",
      },
      {
        question: "How do I update to a new version?",
        answer: "With npm, bump `@agenticuix/react` and `@agenticuix/styles` together. With the CLI, run `add` again; files you changed are never replaced without asking. See the [Changelog](/docs/changelog).",
      },
      {
        question: "Can I see what is in a release before updating?",
        answer: "Every release is listed with what changed in the [Changelog](/docs/changelog), and each component page shows its live example.",
      },
    ],
  },
  {
    id: "code",
    title: "Code",
    description: "Components, props and writing screens.",
    items: [
      {
        question: "Where do I find a component's props and code?",
        answer: "Every component has a page with live examples, the import and its props. Start from [Components](/components), or search the docs with Ctrl K.",
      },
      {
        question: "How do I build a dashboard card?",
        answer: "Use `Card variant=\"framed\"` with `CardHeader` for the title and `CardPanel` for the content. Numbers and filters go in the shell, charts and tables in the panel. See [Framed cards](/docs/theming#framed-cards) and [Card](/components/card).",
      },
      {
        question: "Which colour classes can I use?",
        answer: "Only the semantic utilities, such as `bg-canvas`, `bg-surface`, `text-fg`, `text-fg-secondary` and `border-line`. Tailwind's default palette is removed, so `bg-blue-500` does nothing. See [Color](/components/color).",
      },
      {
        question: "Can I write my own button or input?",
        answer: "Please don't. Use `Button`, `Input`, `Select` and the rest, and extend one with a variant if it almost fits. Hand-made controls drift from the system. See [New components](/docs/new-components).",
      },
      {
        question: "How do I add a table with sorting and selection?",
        answer: "Use [Data Table](/components/data-table) for sorting, selection and pagination, or [Table](/components/table) for a simple list. [Table Card](/components/table-card) puts one in a framed card.",
      },
      {
        question: "How do I show a toast after saving?",
        answer: "Call `toast.success(\"Saved\")` anywhere; one `Toaster` in the app shows it. See [Toast](/components/toast).",
      },
      {
        question: "How do I build a form with validation?",
        answer: "Use [Form](/components/form) with [Input](/components/input), [Select](/components/select) and [Date Picker](/components/date-picker). Every field takes a label, a description and an error message.",
      },
      {
        question: "Can I use spacing and text sizes outside the scale?",
        answer: "No arbitrary values such as `p-[13px]` or `text-[15px]`. Use the spacing scale and text styles like `text-body-md`. See [Spacing](/components/spacing) and [Typography](/components/typography).",
      },
      {
        question: "How do I add a chart?",
        answer: "Chart cards share one shell and one palette, and each comes with a written description of its data. Browse [Charts](/section/charts) and copy the one you need.",
      },
      {
        question: "Are there whole screens I can start from?",
        answer: "Yes. [Templates](/section/templates) are complete screens built from blocks and charts, and they fit whatever space they get.",
      },
    ],
  },
  {
    id: "theming",
    title: "Theming",
    description: "Colour, light and dark, and the accent.",
    items: [
      {
        question: "How do I change the brand colour?",
        answer: "Call `setAccent(\"emerald\")` for a preset or `setAccent(\"#7c3aed\")` for any colour, and every shade is made from it. See [Accent colour](/docs/theming#accent-colour).",
      },
      {
        question: "Does the accent change between light and dark?",
        answer: "No. It is one app, so the brand colour stays exactly the same in both themes. Only the neutral surfaces and text change. See [Theming](/docs/theming).",
      },
      {
        question: "Do I write dark: classes?",
        answer: "No. Set `data-theme=\"dark\"` and the tokens change; the components follow. See [Light and dark](/docs/theming#light-and-dark).",
      },
      {
        question: "How do I add a light and dark switch?",
        answer: "Use `useTheme()` and call `setTheme`. A [Segmented Control](/components/segmented-control) with a sun and a moon is the usual switch.",
      },
      {
        question: "Can one part of the page stay dark?",
        answer: "Yes. Wrap it in `ThemeScope` to pin it to one mode, for example a dark hero on a light page. See [Light and dark](/docs/theming#light-and-dark).",
      },
      {
        question: "How much should I use the accent?",
        answer: "Sparingly: three to five marks per screen, such as the primary button, the selected item, checked controls, links and focus. Headings, card fills and chart series stay neutral.",
      },
      {
        question: "Why are chart colours different from the brand colour?",
        answer: "Data colours tell series apart, so they are bright and well separated in both themes and never shades of the accent. See [Charts](/section/charts).",
      },
      {
        question: "How do I show status like Paid or Failed?",
        answer: "Use a soft [Chip](/components/chip) or [Badge](/components/badge) with a word, never a coloured card or row. The word keeps it readable without colour.",
      },
      {
        question: "Is my custom accent checked for contrast?",
        answer: "Presets are checked for readable button text in both themes. For a custom colour, the `AccentPicker` warns when white text on it would be hard to read. See [Accent colour](/docs/theming#accent-colour).",
      },
      {
        question: "Can I use my own fonts?",
        answer: "Yes. The first install asks about fonts, and the text styles keep their sizes and weights with your font. See the [setup page](/setup) and [Typography](/components/typography).",
      },
    ],
  },
  {
    id: "layout",
    title: "Layout",
    description: "Cards, corners and spacing.",
    items: [
      {
        question: "What is the framed card?",
        answer: "A shell that holds the title, numbers and filters, with the content in an inset panel one step down. It keeps dashboards calm and easy to scan. See [Framed cards](/docs/theming#framed-cards).",
      },
      {
        question: "Which corner style should I pick?",
        answer: "Soft squircle (the default) suits dense tools, Squircle suits softer marketing pages, and Sharp suits crisp technical products. Compare them on the [setup page](/setup).",
      },
      {
        question: "How do I change the corner radius?",
        answer: "Add `data-radius=\"standard\"` or `data-radius=\"sharp\"` next to `data-shape=\"cawar\"` on `<html>`, or run `npx agenticuix setup`. See [Corner radius](/docs/theming#corner-radius).",
      },
      {
        question: "Why don't small controls turn into pills?",
        answer: "The radius follows each element's height and always stays under half of it, so short controls keep a squircle. See [Radius](/components/radius).",
      },
      {
        question: "What are concentric corners?",
        answer: "A shape inside another uses the outer radius minus the gap, so both curves read as one. Anything beside a card's panel uses the `bui-card-inset` class for this. See [Framed cards](/docs/theming#framed-cards).",
      },
      {
        question: "Should my app have a sticky top bar?",
        answer: "Not by default. Breadcrumb, title and page actions sit on the canvas, and side navigation is a floating rounded panel. Add a top bar only when the layout needs one.",
      },
      {
        question: "Where do the page title and main action go?",
        answer: "Title and key numbers top left, the primary action where the eye ends: top right of the page or the end of the form.",
      },
      {
        question: "How much space goes between things?",
        answer: "Tight inside a group, wider between groups: 4 to 8px from label to field, 8 to 12px between items, 20 to 40px between groups. See [Spacing](/components/spacing).",
      },
      {
        question: "How do I handle long names and big numbers?",
        answer: "Truncate one-line labels with a `title` showing the full text, give flex children `min-w-0`, and switch to compact numbers past eight digits ($12.4M).",
      },
      {
        question: "Do the layouts work on phones?",
        answer: "Yes. Components and templates fit the space they get, and every page is checked at 390px wide. See [Visual check](/docs/visual-check).",
      },
    ],
  },
  {
    id: "motion",
    title: "Motion and access",
    description: "How things move, and who can use them.",
    items: [
      {
        question: "How does motion work?",
        answer: "Nothing changes suddenly. Hover eases in 150 to 200ms, selection slides in 300ms and new data cross-fades. Every component uses the motion tokens. See [Motion](/docs/motion).",
      },
      {
        question: "Does it respect reduced motion?",
        answer: "Yes. Every transition turns off when the system asks for reduced motion. See [Motion](/docs/motion).",
      },
      {
        question: "Which durations and easings can I use?",
        answer: "Only the motion tokens, such as `--ds-motion-duration-base` and `ease-standard`. A test fails on raw values. See [Motion](/components/motion).",
      },
      {
        question: "What should show while data loads?",
        answer: "A [Skeleton](/components/skeleton) shaped like the content, never a spinner or a blank card. Loaded content fades in.",
      },
      {
        question: "What should an empty screen show?",
        answer: "An [Empty State](/components/empty-state) that says what is missing and offers the next action.",
      },
      {
        question: "Are the components accessible?",
        answer: "They are built on React Aria, so keyboard use, focus, labels and screen readers work out of the box. See [Introduction](/docs).",
      },
      {
        question: "What contrast do the colours meet?",
        answer: "Body text meets 4.5:1 and large text and controls 3:1, in light and dark. See [Color](/components/color).",
      },
      {
        question: "Can I use everything with a keyboard?",
        answer: "Yes. Every control has a visible focus ring, menus and tabs move with the arrow keys, and dialogs keep focus inside. Try the [Command Palette](/components/command-palette) with Ctrl K.",
      },
      {
        question: "Do icon buttons need labels?",
        answer: "Yes. Give every [Icon Button](/components/icon-button) a label; it becomes the accessible name and the tooltip.",
      },
      {
        question: "How do I check a screen before I ship it?",
        answer: "Run `npx agenticuix@latest check <url>`. It tests light and dark at 1440 and 390 wide for overflow, clipped text, hover, theme and balance. Ship at zero failures. See [Visual check](/docs/visual-check).",
      },
    ],
  },
  {
    id: "ai",
    title: "AI and agents",
    description: "The MCP server and the design team.",
    items: [
      {
        question: "How do I use it with Claude Code?",
        answer: "Run `claude mcp add agentic-ds -- npx -y @agenticuix/mcp`. Your agent then builds with the real components and tokens. See [MCP server](/docs/mcp).",
      },
      {
        question: "How do I use it with Cursor, VS Code or Windsurf?",
        answer: "Add the same `npx -y @agenticuix/mcp` command to the tool's MCP settings, for example `.cursor/mcp.json`. Every tool is covered in [Use with AI](/ai).",
      },
      {
        question: "Do I need the MCP server?",
        answer: "No. `npx agenticuix init` writes the rules into `AGENTS.md`, which most AI tools read. The server adds live lookups of components and tokens. See [MCP server](/docs/mcp).",
      },
      {
        question: "What can the MCP server look up?",
        answer: "Components by what they do, each one's props and example, the tokens, the rules, the motion rules and the review checklist. See [Tools](/docs/mcp#tools).",
      },
      {
        question: "What is the agent design team?",
        answer: "Five roles every build goes through in order: design manager, product designer, motion designer, content and accessibility reviewer, and QA checker. No gate is skipped. See [The design team](/docs/design-team).",
      },
      {
        question: "What does the agent ask before it builds?",
        answer: "Revamp or new, brand assets, customizations, corner style, themes, density and where it will deploy. See [Intake questions](/docs/intake).",
      },
      {
        question: "Can agents deploy by themselves?",
        answer: "No. Agents prepare the build; you or your pipeline deploys, then the QA checker tests the live site. See [Visual check](/docs/visual-check).",
      },
      {
        question: "Which AI components are there?",
        answer: "A [Composer](/components/composer), [Agent Thinking](/components/agent-thinking), [Task List](/components/task-list) and more for chat and agent products. Browse [Components](/components).",
      },
      {
        question: "What should I ask my AI tool?",
        answer: "Ask as usual and mention Agentic DS, for example \"Add a settings page with a profile form and a theme switch\". More examples in [Use with AI](/ai).",
      },
      {
        question: "Does the MCP server need an account?",
        answer: "No. It runs on your computer through npx, with nothing to host. Pro tools unlock with your licence key. See [MCP server](/docs/mcp).",
      },
    ],
  },
  {
    id: "icons",
    title: "Icons",
    description: "Smart Icons: styles, formats and use.",
    items: [
      {
        question: "Which icons are free?",
        answer: "All 1,374 static Smart Icons are free, in line, solid and duotone styles. Browse them in the [icon library](/icons).",
      },
      {
        question: "How do I use an icon in React?",
        answer: "Import it from `@agenticuix/react`, for example `MailIcon`, or copy the component from the [icon library](/icons).",
      },
      {
        question: "Can I download SVG or PNG?",
        answer: "Yes. Pick an icon in the [icon library](/icons), choose the format and size, and download it or copy the SVG.",
      },
      {
        question: "Which frameworks can I export for?",
        answer: "React, React Native, Vue, Svelte, Angular, Astro, Flutter and Swift, besides plain SVG. Choose one in the [icon library](/icons).",
      },
      {
        question: "Can I change the stroke and size?",
        answer: "Yes. The icon library lets you set the size, stroke and corner style before you copy or download. See the [icon library](/icons).",
      },
      {
        question: "How are the icons drawn?",
        answer: "On one grid with keylines, a shared stroke and corners, and optical sizes. See [Icon design guidelines](/icons/guidelines).",
      },
      {
        question: "Are there animated icons?",
        answer: "Animated icons are coming soon, as part of Pro. See [Pricing](/pricing).",
      },
      {
        question: "How do I find the right icon?",
        answer: "Search by name or tag, or browse by category, in the [icon library](/icons).",
      },
      {
        question: "Can I recolour icons?",
        answer: "Yes. Icons inherit the text colour, so `text-fg-secondary` or any token class colours them. Downloads take a colour too.",
      },
      {
        question: "Can I use the icons in commercial work?",
        answer: "Yes. The static icons are free to use in personal and commercial projects. See [Licence](/docs/license).",
      },
    ],
  },
  {
    id: "licence",
    title: "Licence and billing",
    description: "Free, Pro and teams.",
    items: [
      {
        question: "Is it really free to start?",
        answer: "Yes. The base components, the theme, every static icon, the CLI and the basic MCP server are free and MIT licensed. No account and no card. See [Licence](/docs/license).",
      },
      {
        question: "What does Pro add?",
        answer: "Pro components, blocks, templates, the agentic setup (design-team rules, intake and visual check), animated icons and updates. Compare plans on [Pricing](/pricing).",
      },
      {
        question: "Is Pro a subscription?",
        answer: "No. Pro is a one-time payment and nothing renews by itself. See [Pricing](/pricing).",
      },
      {
        question: "How do I activate Pro?",
        answer: "Run `npx agenticuix login <licence-key>` with the key from your purchase email. In CI, set `AGENTICUIX_LICENSE_KEY`. See [Licence](/docs/license#pro).",
      },
      {
        question: "How many computers can I use?",
        answer: "A Pro licence is for one developer on up to three computers. `npx agenticuix logout` frees a seat. See [Licence](/docs/license#pro).",
      },
      {
        question: "Is there a team plan?",
        answer: "Yes. A Team licence covers up to five developers in one company. For more seats, email hello@agenticds.dev. See [Teams](/docs/license#teams).",
      },
      {
        question: "Can I use it for client work?",
        answer: "Yes, for unlimited client projects. The client gets what you built, not a licence to the library. See [Licence](/docs/license).",
      },
      {
        question: "What happens when my updates end?",
        answer: "Everything you installed keeps working. You stop getting new releases until you renew. See [Updates](/docs/license#updates).",
      },
      {
        question: "What can't I do with Pro?",
        answer: "Share or resell the Pro source, publish it in a public repository, build a competing library from it, or share your key. See [Licence](/docs/license).",
      },
      {
        question: "Do I own the code?",
        answer: "Code you copy with the CLI is yours to change. With the npm package you get updates with a version bump. See [CLI](/docs/cli).",
      },
    ],
  },
];

/** Every question on the page, flat, for the FAQ structured data and llms.txt. */
export const HELP_ITEMS = HELP_TOPICS.flatMap((topic) => topic.items);
