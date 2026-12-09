/** The words of the coming-soon page, shared by the page and its pre-built HTML. */
export const SOON_HEADLINE = "The design system your AI agents build with";
export const SOON_LEAD =
  "React components, design tokens, charts and icons, with a team of AI agents that design, build and check every screen. Plugs into Claude Code and Cursor through MCP.";

/**
 * Register your interest: one press is counted by the licence server. No
 * email and no personal data, only the number of browsers that pressed it.
 */
export const INTEREST_API = `${(import.meta.env.VITE_LICENSE_SERVER_URL || "https://license.agenticuid.dev").replace(/\/$/, "")}/v1/interest`;
