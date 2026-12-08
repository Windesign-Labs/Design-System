import {
  BarChartIcon, BoltIcon, BrainIcon, BriefcaseIcon, ChecklistIcon, CodeIcon, CursorIcon, DatabaseIcon, FileTextIcon, GlobeIcon, ImageIcon, LayersIcon,
  MailIcon, MessageIcon, MicIcon, MonitorIcon, PaletteIcon, PresentationIcon, ShapesIcon, TableIcon, VideoIcon, WindowIcon,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";

/**
 * Sample data for Mica, a made-up AI assistant workspace. Every project,
 * session, plugin, person and number here is invented for the demo.
 */

export const APP = "Mica";
export const USER = { name: "Jun Castell", first: "Jun", initials: "JC", email: "jun.castell@example.com", plan: "Studio" };

export type Tone = "blue" | "lime" | "rose" | "orange" | "purple" | "cyan" | "yellow";

/** Soft tinted tiles for icons, the same tag colours the rest of the system uses. */
export const TILE: Record<Tone, string> = {
  blue: "bg-tag-blue text-tag-blue-fg",
  lime: "bg-tag-lime text-tag-lime-fg",
  rose: "bg-tag-rose text-tag-rose-fg",
  orange: "bg-tag-orange text-tag-orange-fg",
  purple: "bg-tag-purple text-tag-purple-fg",
  cyan: "bg-tag-cyan text-tag-cyan-fg",
  yellow: "bg-tag-yellow text-tag-yellow-fg",
};

export interface Session {
  id: string;
  title: string;
  project: string;
}

export interface Project {
  id: string;
  name: string;
  icon: IconComponent;
  tone: Tone;
  updated: string;
  pinned?: boolean;
  sessions: Session[];
}

const sessions = (project: string, titles: string[]): Session[] =>
  titles.map((title, i) => ({ id: `${project}-${i + 1}`, title, project }));

export const PROJECTS: Project[] = [
  { id: "harbor", name: "Harbor Studio", icon: GlobeIcon, tone: "blue", updated: "1m ago", pinned: true, sessions: sessions("harbor", ["Harbor website", "Launch video storyboard"]) },
  { id: "reels", name: "Reel Creator", icon: VideoIcon, tone: "lime", updated: "2h ago", pinned: true, sessions: sessions("reels", ["Template video studio"]) },
  { id: "system", name: "Design System", icon: ShapesIcon, tone: "purple", updated: "2h ago", pinned: true, sessions: sessions("system", ["Component audit", "Blog plan and SEO"]) },
  {
    id: "storefront",
    name: "Storefront",
    icon: BriefcaseIcon,
    tone: "orange",
    updated: "3d ago",
    pinned: true,
    sessions: sessions("storefront", ["Marketplace submission", "Agent testing site", "Portfolio template", "Clinic website", "Agency and portfolio template"]),
  },
  { id: "components", name: "Motion components", icon: LayersIcon, tone: "rose", updated: "6d ago", pinned: true, sessions: sessions("components", ["Floating navigation"]) },
  { id: "garage", name: "Northside Auto website", icon: WindowIcon, tone: "cyan", updated: "1 Dec", pinned: true, sessions: sessions("garage", ["Homepage hero options"]) },
];

export const ALL_SESSIONS = PROJECTS.flatMap((p) => p.sessions);
export const findSession = (id: string) => ALL_SESSIONS.find((s) => s.id === id);
export const findProject = (id: string) => PROJECTS.find((p) => p.id === id);

export const MODELS = [
  { id: "large", label: "Mica Large" },
  { id: "swift", label: "Mica Swift" },
];

/* ── Artifacts ───────────────────────────────────────────────────────────── */

export const ARTIFACT_KINDS: { id: string; label: string; icon: IconComponent; tone: Tone; beta?: boolean }[] = [
  { id: "docs", label: "Docs", icon: FileTextIcon, tone: "blue" },
  { id: "slides", label: "Slides", icon: PresentationIcon, tone: "orange" },
  { id: "sheets", label: "Sheets", icon: TableIcon, tone: "lime", beta: true },
  { id: "design", label: "Design", icon: PaletteIcon, tone: "purple" },
  { id: "data", label: "Data", icon: BarChartIcon, tone: "rose" },
  { id: "whiteboard", label: "Whiteboard", icon: ShapesIcon, tone: "cyan", beta: true },
];

export interface Artifact {
  id: string;
  name: string;
  kind: string;
  when: string;
  mine: boolean;
  shared?: boolean;
  /** How the little preview is drawn. */
  preview: "doc" | "dashboard" | "video" | "grid" | "slides" | "table";
}

export const ARTIFACTS: Artifact[] = [
  { id: "a1", name: "Harbor promo video", kind: "Design", when: "35m ago", mine: true, preview: "video" },
  { id: "a2", name: "Harbor teaser", kind: "Design", when: "53m ago", mine: true, preview: "video" },
  { id: "a3", name: "Blog plan and SEO", kind: "Docs", when: "4h ago", mine: true, preview: "doc" },
  { id: "a4", name: "Motion components: demand research", kind: "Docs", when: "11h ago", mine: true, shared: true, preview: "doc" },
  { id: "a5", name: "Personal finance dashboard", kind: "Design", when: "11h ago", mine: true, preview: "dashboard" },
  { id: "a6", name: "User management screens", kind: "Design", when: "11h ago", mine: false, shared: true, preview: "table" },
  { id: "a7", name: "Floating navigation", kind: "Design", when: "Yesterday", mine: true, preview: "slides" },
  { id: "a8", name: "Component audit", kind: "Data", when: "Yesterday", mine: false, shared: true, preview: "grid" },
  { id: "a9", name: "Homepage hero options", kind: "Slides", when: "2 days ago", mine: true, preview: "slides" },
];

/* ── Plugins ─────────────────────────────────────────────────────────────── */

export interface Plugin {
  id: string;
  name: string;
  text: string;
  type: "Connector" | "Skill" | "Built in";
  icon: IconComponent;
  tone: Tone;
  installed?: boolean;
  expired?: boolean;
  tag?: string;
}

export const PLUGINS: Plugin[] = [
  { id: "hosting", name: "Hosting panel", text: "Deploy sites and manage domains", type: "Connector", icon: GlobeIcon, tone: "purple", installed: true, expired: true },
  { id: "browser", name: "Built-in browser", text: "Open and read web pages inside the app", type: "Built in", icon: WindowIcon, tone: "blue", installed: true, tag: "This computer" },
  { id: "extension", name: "Your browser", text: "Work in the tabs you already have open", type: "Built in", icon: CursorIcon, tone: "cyan", installed: true },
  { id: "computer", name: "Desktop apps", text: "Open and use the apps on this computer", type: "Built in", icon: MonitorIcon, tone: "lime", installed: true, tag: "This computer" },
  { id: "mail", name: "Mail and calendar", text: "Connect your mail, calendar and files", type: "Connector", icon: MailIcon, tone: "blue" },
  { id: "design", name: "Design canvas", text: "Search, create and export designs", type: "Connector", icon: PaletteIcon, tone: "purple" },
  { id: "chat", name: "Team chat", text: "Send messages, create notes and fetch channel history", type: "Connector", icon: MessageIcon, tone: "rose" },
  { id: "notes", name: "Team notes", text: "Search, update and organise your workspace pages", type: "Connector", icon: FileTextIcon, tone: "yellow" },
  { id: "issues", name: "Issue tracker", text: "Search, read and update issues, docs and pull requests", type: "Connector", icon: ChecklistIcon, tone: "cyan" },
  { id: "tdd", name: "Test-first coding", text: "A core skills library for coding: tests first, careful debugging", type: "Skill", icon: CodeIcon, tone: "lime" },
  { id: "database", name: "Database", text: "Manage databases, sign-in and storage", type: "Connector", icon: DatabaseIcon, tone: "lime" },
  { id: "shop", name: "Online store", text: "Build, manage and analyse your store", type: "Connector", icon: BriefcaseIcon, tone: "orange" },
  { id: "frontend", name: "Frontend design", text: "A skill for careful interface and layout work", type: "Skill", icon: ImageIcon, tone: "rose" },
  { id: "voice", name: "Voice agents", text: "Manage voice agents from a session", type: "Connector", icon: MicIcon, tone: "purple" },
];

/* ── Scheduled ───────────────────────────────────────────────────────────── */

export const SCHEDULED = [
  { id: "t1", name: "Morning brief", when: "Weekdays, 8:00 AM", next: "Tomorrow, 8:00 AM", on: true, icon: BoltIcon },
  { id: "t2", name: "Check search rankings", when: "Mondays, 9:30 AM", next: "Mon, 9:30 AM", on: true, icon: BarChartIcon },
  { id: "t3", name: "Summarise new issues", when: "Every day, 6:00 PM", next: "Today, 6:00 PM", on: false, icon: BrainIcon },
];
