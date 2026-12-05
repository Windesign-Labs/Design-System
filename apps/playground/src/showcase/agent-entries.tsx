import type { CatalogEntry } from "./catalog";
import { KnowledgeSourcesDemo, RecurringJobsDemo, TeamMemoryDemo, ToolsConnectionsDemo } from "./agent-demos-ops";
import { AskPaletteDemo, FileExplorerDemo, RunDrawerDemo, ToolRailDemo, ZoomBarDemo } from "./agent-demos";

/**
 * Agent UI: the pieces an agent-powered product needs, from the chat to the
 * agent's status, review, sources and the workspace around it. Each page
 * plays a short scripted run; Replay starts it again.
 */
export const AGENT_ENTRIES: CatalogEntry[] = [
  {
    slug: "tool-rail",
    isNew: true,
    name: "Tool Rail",
    group: "Agent UI",
    summary: "A board's tools in one vertical rail: pick one, and its name and key show on hover.",
    imports: ["ToolRail", "TOOL_RAIL_GROUPS"],
    aliases: ["Canvas tools", "Whiteboard toolbar", "Drawing tools"],
    preview: () => <ToolRailDemo />,
  },
  {
    slug: "zoom-bar",
    isNew: true,
    name: "Zoom Bar",
    group: "Agent UI",
    summary: "Undo, redo, zoom and fit in one floating bar for a canvas.",
    imports: ["ZoomBar"],
    aliases: ["Canvas zoom", "View controls"],
    preview: () => <ZoomBarDemo />,
  },
  {
    slug: "run-drawer",
    isNew: true,
    name: "Run Drawer",
    group: "Agent UI",
    summary: "A workflow's run under its canvas: the steps, the log and the data, live.",
    imports: ["RunDrawer"],
    aliases: ["Workflow run", "Execution log", "Run console"],
    preview: () => <RunDrawerDemo />,
  },
  {
    slug: "ask-command-palette",
    isNew: true,
    name: "Command Palette with Ask",
    group: "Agent UI",
    summary: "Jump anywhere or hand a task to the agent from one box.",
    imports: ["CommandMenu", "CommandGroup", "CommandItem"],
    aliases: ["Command menu", "Ask the agent", "Spotlight"],
    preview: () => <AskPaletteDemo />,
  },
  {
    slug: "file-explorer",
    isNew: true,
    name: "File Explorer",
    group: "Agent UI",
    summary: "Project files, with the ones the agent touched marked M, A or D.",
    imports: ["FileExplorer"],
    aliases: ["File tree", "Changed files", "Diff tree"],
    preview: () => <FileExplorerDemo />,
  },
  {
    slug: "team-memory",
    isNew: true,
    name: "Team Memory",
    group: "Agent UI",
    summary: "What the agent remembers, by kind and source: edit or forget any of it.",
    imports: ["MemoryList"],
    aliases: ["Agent memory", "Memories", "Knowledge notes"],
    preview: () => <TeamMemoryDemo />,
  },
  {
    slug: "tools-and-connections",
    isNew: true,
    name: "Tools and Connections",
    group: "Agent UI",
    summary: "Off, Ask or Allow for each tool the agent can reach, with test and reconnect.",
    imports: ["ToolAccess"],
    aliases: ["Integrations", "Connectors", "Permissions"],
    preview: () => <ToolsConnectionsDemo />,
  },
  {
    slug: "knowledge-sources",
    isNew: true,
    name: "Knowledge Sources",
    group: "Agent UI",
    summary: "Files, sites and folders the agent reads: queued, indexing, ready or failed with a fix.",
    imports: ["SourceIndex"],
    aliases: ["Knowledge base", "Indexing", "Data sources"],
    preview: () => <KnowledgeSourcesDemo />,
  },
  {
    slug: "recurring-jobs",
    isNew: true,
    name: "Recurring Jobs",
    group: "Agent UI",
    summary: "Work the agent does on a schedule: run now, pause, fix a failure or add a new one.",
    imports: ["AutomationList"],
    aliases: ["Automations", "Schedules", "Cron jobs"],
    preview: () => <RecurringJobsDemo />,
  },
];
