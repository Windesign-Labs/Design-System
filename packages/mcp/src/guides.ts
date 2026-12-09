import { readFileSync } from "node:fs";
import { teamRules } from "./licence.js";

/** The rules for writing UI with the system (content/rules.md, shipped with the package). */
export function loadRules(): string {
  return readFileSync(new URL("../content/rules.md", import.meta.url), "utf8");
}

export type TeamRule = "README" | "team" | "intake" | "motion" | "visual-qa" | "new-component" | "principles";

/** The design-team rule files (Agentic DS Pro), from the licence server. */
export async function loadTeamRules(names: TeamRule[]): Promise<{ text?: string[]; error?: string }> {
  const { rules, error } = await teamRules();
  if (!rules) return { error };
  return { text: names.map((name) => rules[`${name}.md`] ?? "") };
}

/** The page that shows the three corner options side by side, in light and dark. */
export const SETUP_URL = "https://agenticuid.dev/setup";

/**
 * The first-install setup questions (free): asked once when the system is
 * installed in a project, before anything is built. Same steps as the CLI's
 * `init` / `setup` and the "First install" block it writes into AGENTS.md.
 */
export function setupQuestions(): string {
    return [
        "# First install: ask the setup questions",
        "",
        "Before building anything, if windesign.json has no `project` answers or `\"setupDone\": false`, ask the person these in chat, in one message, numbered. Every question can be answered now or later: \"I'll give it later\" is a fine answer.",
        "",
        `1. **Corner radius.** "Which corners do you want? See the examples here: ${SETUP_URL}". Three options:`,
        "   - **Soft squircle** (recommended for dense tools): button 14px, card 24px, dialog 30px.",
        "   - **Squircle**: rounder, button 17px, card 36px, dialog 44px.",
        "   - **Sharp**: near-square plain corners, button 4px, card 8px, dialog 8px.",
        "2. **Brand colour.** \"What's your brand colour? Or share your brand book (PDF, link or images) if you have one.\" From a brand book, read the main colour, logo and fonts and confirm them with the person before saving.",
        "3. **Logo.** An SVG, plus a square icon if there is one.",
        "4. **Fonts.** The brand font, or keep Inter.",
        "5. **Light and dark.** Both with a switch (default), light only, or dark only.",
        "6. **Your AI agent.** \"Do you want to connect the Agentic DS MCP server, or set up the agent locally?\" Local (the default) uses the setup steps and rule files in the project (AGENTS.md, .windesign/rules) and works fully on its own. MCP adds live search of components, props and tokens: `claude mcp add agentic-ds -- npx -y @agenticuix/mcp` in Claude Code, `codex mcp add agentic-ds -- npx -y @agenticuix/mcp` in Codex, or an MCP server with command `npx` and args `[\"-y\", \"@agenticuix/mcp\"]` in Cursor, VS Code or Windsurf. If you are already talking to the person through this MCP server, it is connected: say so and save `\"mcp\"`.",
        "",
        "Then:",
        "",
        "7. **Save** the answers in windesign.json under `project`: `radius` (`\"smaller\"`, `\"standard\"` or `\"sharp\"`), `brandAssets` (`accent`, `brandBook`, `logo`, `fonts`), `themes`, `agent` (`\"local\"` or `\"mcp\"`), `\"setupDone\": true`, and in `later` the ids of anything put off (`radius`, `brand`, `logo`, `fonts`, `themes`, `agent`; `brand-book` while a shared brand book is still to be read). The person can also run `npx agenticuix setup`.",
        "8. **Apply** them as tokens, never as one-off styles: on `<html>` put `data-shape=\"cawar\"`, plus `data-radius=\"standard\"` or `data-radius=\"sharp\"` for those options; pass the brand colour as `<ThemeProvider defaultAccent=\"#hex\">` (the same colour in light and dark; white text on it needs 4.5:1, otherwise tell the person); use the font through the font tokens.",
        "9. **Put-off answers** keep the defaults (soft squircle, Cobalt #2745F5, Inter, both themes, local agent setup). Don't ask again on every message: remind the person once, when the first screen is ready to review, of what is still in `later`.",
    ].join("\n");
}

export type Framework = "vite" | "next";
export type Method = "package" | "cli";

/** How to add Windesign to a React app, for the framework and the way it'll be used. */
export function setupGuide(framework: Framework, method: Method): string {
  const css = framework === "next" ? "app/globals.css" : "src/index.css";
  const entry = framework === "next" ? "app/layout.tsx" : "src/main.tsx";
  // Relative to the CSS file: src/index.css and app/globals.css are both one level down.
  const fromCss = "../node_modules";

  const install =
    method === "package"
      ? [
          "## 1. Install",
          "npm install @agenticuix/react @agenticuix/styles",
          "(pnpm add / yarn add / bun add work the same.) Needs React 19 and Tailwind CSS v4.",
        ]
      : [
          "## 1. Add components as source",
          "npx agenticuix@latest add <name>        e.g. npx agenticuix@latest add context-menu",
          "The first run installs @agenticuix/styles, adds the theme to your CSS file and saves windesign.json.",
          "Each component is copied into src/components/windesign with the files it uses, and its npm packages",
          "are installed. Needs React 19 and Tailwind CSS v4.",
        ];

  const styles = [
    "## 2. Styles",
    `In ${css}:`,
    "```css",
    '@import "tailwindcss";',
    '@import "@agenticuix/styles/fonts.css";     /* optional: the brands\' typefaces */',
    '@import "@agenticuix/styles/tailwind.css";',
    ...(method === "package" ? [`@source "${fromCss}/@agenticuix/react/dist";  /* let Tailwind see the components' classes */`] : []),
    "```",
    method === "cli" ? "(The CLI adds the two @agenticuix lines for you. Copied components live in your source, so Tailwind already sees them.)" : "",
  ];

  const provider =
    framework === "next"
      ? [
          "## 3. Theme provider",
          `In ${entry}, wrap the page in ThemeProvider. Components that need the browser carry "use client", so this works in the App Router:`,
          "```tsx",
          'import { ThemeProvider } from "@agenticuix/react";',
          'import "./globals.css";',
          "",
          "export default function RootLayout({ children }: { children: React.ReactNode }) {",
          "  return (",
          '    <html lang="en" suppressHydrationWarning>',
          "      <body>",
          '        <ThemeProvider defaultTheme="light">{children}</ThemeProvider>',
          "      </body>",
          "    </html>",
          "  );",
          "}",
          "```",
        ]
      : [
          "## 3. Theme provider",
          `In ${entry}:`,
          "```tsx",
          'import { createRoot } from "react-dom/client";',
          'import { ThemeProvider } from "@agenticuix/react";',
          'import App from "./App";',
          'import "./index.css";',
          "",
          'createRoot(document.getElementById("root")!).render(',
          '  <ThemeProvider defaultTheme="light">',
          "    <App />",
          "  </ThemeProvider>,",
          ");",
          "```",
        ];

  const use = [
    "## 4. Use a component",
    "```tsx",
    method === "package" ? 'import { Button } from "@agenticuix/react";' : 'import { Button } from "@/components/windesign/components/button/button";',
    "",
    "export function SaveBar({ onSave }: { onSave: () => void }) {",
    "  return <Button onPress={onSave}>Save changes</Button>;",
    "}",
    "```",
    "",
    "TypeScript: set \"lib\" to ES2023 or newer in tsconfig.json (new Vite and Next.js projects already do).",
    "Dark mode: data-theme=\"dark\" on <html> or any element. Corners: data-shape=\"cawar\" on <html>, plus data-radius=\"standard\" or \"sharp\" if the person chose those.",
  ];

  return [setupQuestions(), "", "---", "", `# Set up Windesign in a ${framework === "next" ? "Next.js" : "Vite"} app (${method === "package" ? "npm package" : "CLI, copied source"})`, "", ...install, "", ...styles, "", ...provider, "", ...use]
    .filter((line) => line !== "")
    .join("\n")
    .replace(/\n(## )/g, "\n\n$1");
}
