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
  title: string;
  description: string;
  items: { question: string; answer: string }[];
}

/** Design questions, grouped by topic. Answers are short markdown. */
export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "start",
    title: "Getting started",
    description: "Install, the stack it needs and the quickest first screen.",
    items: [
      {
        question: "What do I need to use the components?",
        answer: "React 19 and Tailwind CSS 4. It works with Vite, Next.js and other React frameworks. Follow [Installation](/docs/installation): add the styles, wrap the app and use the first component in about five minutes.",
      },
      {
        question: "Should I install from npm or copy the source with the CLI?",
        answer: "Use npm (`@agenticuix/react`) when you want updates with a version bump. Use the CLI (`npx agenticuix@latest add <name>`) when you want the source in your project to change freely. You can mix both.",
      },
      {
        question: "Can I use it in an existing product?",
        answer: "Yes. Start with one screen. The styles are scoped to tokens, so they sit beside your current CSS. Ask your AI tool to revamp a page and the design manager asks what must not change before it builds.",
      },
    ],
  },
  {
    id: "theming",
    title: "Colour, theming and dark mode",
    description: "Tokens, the accent, light and dark.",
    items: [
      {
        question: "How do I change the brand colour?",
        answer: "Set one accent and every shade is made from it. The accent stays the same colour in light and dark, so your brand reads as one app. See [Theming](/docs/theming).",
      },
      {
        question: "Do I write dark: classes for dark mode?",
        answer: "No. Light and dark are built in. Components use semantic tokens (canvas, surface, sunken, three text levels), and the tokens change with the theme. Your screens follow without extra classes.",
      },
      {
        question: "How should I use the accent colour?",
        answer: "Sparingly: three to five marks per screen, such as the primary button, the selected item, checked controls, links and focus. Headings, card fills and chart series stay neutral or use the data colours.",
      },
      {
        question: "Why are chart colours different from the brand colour?",
        answer: "Data colours have one job: telling series apart. They are bright and well separated in both themes, and never shades of the accent. Status uses soft chips with a word, never a coloured card.",
      },
    ],
  },
  {
    id: "shape",
    title: "Layout, cards and shape",
    description: "The framed card, corner radius and spacing.",
    items: [
      {
        question: "What is the framed card?",
        answer: "A card shell that holds the title, summary numbers and filters, with the content in an inset panel one step down. It keeps dashboards calm and easy to scan. Use `Card variant=\"framed\"` with `CardPanel`.",
      },
      {
        question: "What are the smooth corners?",
        answer: "Every corner is a squircle sized to the element's height, so small controls never turn into pills. Cards are 36px and controls 17px. Nested corners stay concentric: the inner radius is the outer one minus the gap.",
      },
      {
        question: "Should my app have a sticky top bar?",
        answer: "Not by default. Breadcrumb, title and page actions sit on the canvas, and side navigation is a floating rounded panel. Add a top bar only when your layout really needs one.",
      },
    ],
  },
  {
    id: "motion",
    title: "Motion and accessibility",
    description: "How things move, and who can use them.",
    items: [
      {
        question: "How does motion work?",
        answer: "Nothing changes suddenly. Hover eases in 150 to 200ms, selection indicators slide in 300ms, and new data cross-fades. Every component uses the motion tokens and respects reduced motion. See [Motion](/docs/motion).",
      },
      {
        question: "Are the components accessible?",
        answer: "They are built on React Aria, so keyboard use, focus, labels and screen readers work out of the box. Text meets 4.5:1 contrast and controls 3:1, in light and dark.",
      },
      {
        question: "How do I check a screen before I ship it?",
        answer: "Run `npx windesign-ds check <url>` on the live page. It tests light and dark at 1440 and 390 wide for overflow, clipped text, hover, theme and balance. Ship at zero failures. See [Visual check](/docs/visual-check).",
      },
    ],
  },
  {
    id: "agents",
    title: "Icons, agents and AI",
    description: "Smart Icons, the MCP server and the design team.",
    items: [
      {
        question: "Which icons can I use?",
        answer: "All 1,374 static Smart Icons are free, in line, solid and duotone styles. Copy the SVG or the React component from the [icon library](/icons). Animated icons are coming to Pro.",
      },
      {
        question: "How do I use it with Claude Code, Cursor or VS Code?",
        answer: "Connect the MCP server and your AI tool builds with the real components, tokens and rules instead of guessing. See [Use with AI](/ai).",
      },
      {
        question: "What is the agent design team?",
        answer: "Five roles that every build goes through in order: design manager, product designer, motion designer, content and accessibility reviewer, and QA checker. No gate is skipped. See [The design team](/docs/design-team).",
      },
    ],
  },
];

/** Every question on the page, flat, for the FAQ structured data and llms.txt. */
export const HELP_ITEMS = HELP_TOPICS.flatMap((topic) => topic.items);
