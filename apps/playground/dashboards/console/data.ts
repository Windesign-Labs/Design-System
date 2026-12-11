import {
  ActivityIcon, ApiIcon, BarChartIcon, BoltIcon, BoxIcon, BrainIcon, ClockIcon, CloudIcon, DatabaseIcon, FileCheckIcon, FileTextIcon, FunctionIcon, GlobeIcon, HardDriveIcon, ImageIcon, KeyIcon,
  LayersIcon, LibraryIcon, LockIcon, MailIcon, MapIcon, MicIcon, NetworkGraphIcon, QueueIcon, SearchIcon, ServerIcon, ShieldCheckIcon, TranslateIcon, UserIcon,
} from "@agenticuix/react";
import type { IconComponent, SideNavSection } from "@agenticuix/react";
import { mix } from "../workspace/kit";
import type { Pop } from "../workspace/parts";

/* Juniper: a made-up cloud console. The project, the services, the keys and every number are sample data. */

export const APP = "Juniper";
export const USER = { name: "Mira Solberg", first: "Mira", initials: "MS", email: "mira@harbor.example" };
export const PROJECTS = [
  { id: "harbor-site", name: "Harbor Site", note: "Production" },
  { id: "harbor-staging", name: "Harbor Staging", note: "Staging" },
  { id: "lantern-lab", name: "Lantern Lab", note: "Experiments" },
] as const;

/* ----------------------------------------------------------------- places */

export type ViewId = "enabled" | "library" | "credentials" | "consent" | "agreements";
export type View = { id: ViewId; label: string; title: string; note: string; icon: IconComponent };
export const VIEWS: Record<ViewId, View> = {
  enabled: { id: "enabled", label: "Enabled APIs", title: "Enabled APIs and services", note: "Traffic, errors and latency for every API this project calls.", icon: ApiIcon },
  library: { id: "library", label: "Library", title: "API library", note: "Every API you can switch on for this project.", icon: LibraryIcon },
  credentials: { id: "credentials", label: "Credentials", title: "Credentials", note: "Keys, clients and service accounts that may call your APIs.", icon: KeyIcon },
  consent: { id: "consent", label: "Consent screen", title: "Consent screen", note: "What people see when your app asks for access to their data.", icon: ShieldCheckIcon },
  agreements: { id: "agreements", label: "Usage agreements", title: "Usage agreements", note: "The terms this project has accepted, and the ones waiting.", icon: FileCheckIcon },
};
export const ORDER: ViewId[] = ["enabled", "library", "credentials", "consent", "agreements"];
export const isView = (value: string | null): value is ViewId => !!value && value in VIEWS;
const leaf = (id: ViewId, badge?: string) => ({ id, label: VIEWS[id].label, href: `?view=${id}`, icon: VIEWS[id].icon, badge });

/* --------------------------------------------------------------- services */

export type Category = "Data" | "Compute" | "Observe" | "Security" | "AI" | "Network";
export const CATEGORIES: Category[] = ["Data", "Compute", "Observe", "Security", "AI", "Network"];
export type Service = {
  id: string;
  name: string;
  note: string;
  category: Category;
  icon: IconComponent;
  pop: Pop;
  /** Requests on a usual day. */
  daily: number;
  /** Share of requests that fail, in percent. */
  errors: number;
  /** Median and 95th percentile latency, in milliseconds. */
  p50: number;
  p95: number;
  /** On when the page opens. */
  on: boolean;
};
const POP_OF: Record<Category, Pop> = { Data: "cyan", Compute: "violet", Observe: "orange", Security: "lime", AI: "pink", Network: "yellow" };
const s = (id: string, name: string, note: string, category: Category, icon: IconComponent, daily: number, errors: number, p50: number, p95: number, on = true): Service => ({ id, name, note, category, icon, pop: POP_OF[category], daily, errors, p50, p95, on });

export const SERVICES: Service[] = [
  s("warehouse", "Warehouse API", "Run SQL over large tables and read the results in pages.", "Data", DatabaseIcon, 184_200, 0.42, 96, 410),
  s("warehouse-transfer", "Warehouse Transfer API", "Load data into the warehouse on a schedule.", "Data", LayersIcon, 6_480, 1.1, 240, 1_260),
  s("objects", "Object Storage API", "Store and serve files of any size.", "Data", HardDriveIcon, 412_900, 0.08, 38, 142),
  s("documents", "Document Store API", "A database of JSON documents with live queries.", "Data", FileTextIcon, 96_300, 0.21, 22, 88),
  s("relational", "Relational Database API", "Create and manage hosted SQL databases.", "Data", ServerIcon, 2_140, 0.6, 180, 720),
  s("search-index", "Search Index API", "Full-text search over your own records.", "Data", SearchIcon, 58_700, 0.33, 44, 196),
  s("functions", "Functions API", "Run a small piece of code when something happens.", "Compute", FunctionIcon, 231_500, 0.74, 61, 380),
  s("containers", "Containers API", "Deploy and scale containers without servers to manage.", "Compute", BoxIcon, 18_900, 0.19, 120, 540),
  s("queues", "Queues API", "Hand work from one service to another, in order.", "Compute", QueueIcon, 147_600, 0.05, 14, 52),
  s("scheduler", "Scheduler API", "Run jobs at a set time, every time.", "Compute", ClockIcon, 3_260, 0.0, 72, 210),
  s("logs", "Logs API", "Write, search and keep the logs of every service.", "Observe", FileTextIcon, 506_400, 0.02, 9, 31),
  s("metrics", "Metrics API", "Record numbers over time and alert on them.", "Observe", BarChartIcon, 288_100, 0.03, 12, 44),
  s("traces", "Traces API", "Follow one request through every service it touches.", "Observe", ActivityIcon, 74_800, 0.11, 18, 76),
  s("identity", "Identity API", "Sign people in and know who is calling.", "Security", UserIcon, 39_400, 1.84, 132, 610),
  s("secrets", "Secrets API", "Keep passwords and tokens out of your code.", "Security", LockIcon, 12_700, 0.0, 27, 94),
  s("key-management", "Key Management API", "Create, rotate and retire encryption keys.", "Security", KeyIcon, 8_150, 0.04, 33, 118),
  s("dns", "DNS API", "Manage the names that point at your services.", "Network", GlobeIcon, 1_020, 0.0, 58, 170),
  s("edge-cache", "Edge Cache API", "Serve pages and files from close to each visitor.", "Network", NetworkGraphIcon, 64_300, 0.27, 16, 71),
  // Off when the page opens: the Library can switch them on.
  s("vision", "Vision API", "Find objects, text and faces in pictures.", "AI", ImageIcon, 21_600, 0.9, 310, 1_480, false),
  s("speech", "Speech API", "Turn speech into text, and text into speech.", "AI", MicIcon, 9_400, 0.7, 420, 1_900, false),
  s("translate", "Translate API", "Translate text between more than a hundred languages.", "AI", TranslateIcon, 33_800, 0.3, 140, 520, false),
  s("models", "Models API", "Call hosted language models from your app.", "AI", BrainIcon, 52_900, 1.3, 880, 3_400, false),
  s("maps", "Maps API", "Maps, places and routes for your pages.", "Network", MapIcon, 44_100, 0.2, 64, 240, false),
  s("email", "Email API", "Send receipts, alerts and newsletters.", "Compute", MailIcon, 15_300, 0.5, 96, 330, false),
  s("streams", "Streams API", "Move events between services as they happen.", "Compute", BoltIcon, 120_800, 0.1, 11, 40, false),
  s("backups", "Backups API", "Copy your data somewhere safe, on a schedule.", "Data", CloudIcon, 640, 0.0, 210, 900, false),
];

/* ------------------------------------------------------------------ spans */

export type Span = "1h" | "6h" | "1d" | "7d" | "30d";
export const SPANS: { id: Span; label: string; short: string; hours: number; buckets: number; said: string }[] = [
  { id: "1h", label: "1 hour", short: "1h", hours: 1, buckets: 12, said: "in the last hour" },
  { id: "6h", label: "6 hours", short: "6h", hours: 6, buckets: 12, said: "in the last 6 hours" },
  { id: "1d", label: "1 day", short: "1d", hours: 24, buckets: 24, said: "in the last day" },
  { id: "7d", label: "7 days", short: "7d", hours: 168, buckets: 14, said: "in the last 7 days" },
  { id: "30d", label: "30 days", short: "30d", hours: 720, buckets: 30, said: "in the last 30 days" },
];
export const spanOf = (id: Span) => SPANS.find((x) => x.id === id)!;
export const isSpan = (value: string | null): value is Span => SPANS.some((x) => x.id === value);

/** The sample's "now": a fixed moment, so the page reads the same on every visit. */
const NOW = new Date(2026, 11, 11, 11, 0);
const hourFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const unit = (i: number, salt: number) => (mix(i, salt) % 1000) / 1000;
/** Busier by day than by night, with a little noise. */
const tide = (at: Date, i: number, salt: number) => {
  const h = at.getHours() + at.getMinutes() / 60;
  return 0.55 + 0.45 * Math.sin(((h - 8) / 24) * 2 * Math.PI) ** 2 + (unit(i, salt) - 0.5) * 0.3;
};

export type Stat = Service & { requests: number; errorRate: number; median: number; tail: number };
/** What one service did over a span. */
export function statOf(service: Service, span: Span, index: number): Stat {
  const { hours } = spanOf(span);
  const salt = hours + index * 7;
  const requests = Math.round(((service.daily * hours) / 24) * (0.86 + unit(index, salt) * 0.28));
  const errorRate = service.errors === 0 ? 0 : Math.max(0, service.errors * (0.8 + unit(index, salt + 1) * 0.4));
  return { ...service, requests, errorRate, median: Math.round(service.p50 * (0.94 + unit(index, salt + 2) * 0.12)), tail: Math.round(service.p95 * (0.92 + unit(index, salt + 3) * 0.16)) };
}

export type Point = { label: string; requests: number; errors: number; median: number; tail: number };
export type Summary = { points: Point[]; requests: number; errorRate: number; median: number; tail: number; change: { requests: number; errors: number; median: number } };
/** The three charts' series for a set of services over a span. */
export function seriesOf(services: Service[], span: Span): Summary {
  const { hours, buckets } = spanOf(span);
  const stepMs = (hours * 3_600_000) / buckets;
  const daily = services.reduce((n, x) => n + x.daily, 0);
  const weight = Math.max(1, daily);
  const errorBase = services.reduce((n, x) => n + x.errors * x.daily, 0) / weight;
  const medianBase = services.reduce((n, x) => n + x.p50 * x.daily, 0) / weight;
  const tailBase = services.reduce((n, x) => n + x.p95 * x.daily, 0) / weight;
  const points: Point[] = Array.from({ length: buckets }, (_, i) => {
    const at = new Date(NOW.getTime() - (buckets - 1 - i) * stepMs);
    const load = hours >= 168 ? 0.85 + unit(i, hours) * 0.3 : tide(at, i, hours);
    const requests = Math.round(((daily * hours) / 24 / buckets) * load);
    return {
      label: hours >= 168 ? dayFormat.format(at) : hourFormat.format(at),
      requests,
      errors: services.length ? Number((errorBase * (0.6 + unit(i, hours + 11) * 0.9)).toFixed(2)) : 0,
      median: services.length ? Math.round(medianBase * (0.88 + unit(i, hours + 23) * 0.24 + (load - 0.8) * 0.12)) : 0,
      tail: services.length ? Math.round(tailBase * (0.85 + unit(i, hours + 31) * 0.3 + (load - 0.8) * 0.2)) : 0,
    };
  });
  const requests = points.reduce((n, p) => n + p.requests, 0);
  const avg = (pick: (p: Point) => number) => (points.length ? points.reduce((n, p) => n + pick(p), 0) / points.length : 0);
  return {
    points,
    requests,
    errorRate: Number(avg((p) => p.errors).toFixed(2)),
    median: Math.round(avg((p) => p.median)),
    tail: Math.round(avg((p) => p.tail)),
    change: { requests: 4 + unit(1, hours) * 9, errors: -(2 + unit(2, hours) * 8), median: -(1 + unit(3, hours) * 5) },
  };
}

/* ------------------------------------------------------------ credentials */

export type CredentialKind = "API key" | "OAuth client" | "Service account";
export const KINDS: CredentialKind[] = ["API key", "OAuth client", "Service account"];
export type Credential = { id: string; name: string; kind: CredentialKind; created: string; used: string; scope: string; live: boolean };
export const CREDENTIALS: Credential[] = [
  { id: "key-web", name: "Web app key", kind: "API key", created: "2026-03-14", used: "2 minutes ago", scope: "Maps, Search Index", live: true },
  { id: "key-ios", name: "iOS app key", kind: "API key", created: "2026-04-02", used: "9 minutes ago", scope: "Identity, Documents", live: true },
  { id: "key-android", name: "Android app key", kind: "API key", created: "2026-04-02", used: "14 minutes ago", scope: "Identity, Documents", live: true },
  { id: "oauth-web", name: "Harbor web sign-in", kind: "OAuth client", created: "2026-01-20", used: "1 minute ago", scope: "Profile, Email", live: true },
  { id: "oauth-desktop", name: "Harbor desktop", kind: "OAuth client", created: "2026-06-08", used: "3 hours ago", scope: "Profile", live: true },
  { id: "sa-deploy", name: "deploy-bot", kind: "Service account", created: "2025-11-30", used: "26 minutes ago", scope: "Containers, Functions", live: true },
  { id: "sa-reports", name: "nightly-reports", kind: "Service account", created: "2026-02-11", used: "8 hours ago", scope: "Warehouse, Object Storage", live: true },
  { id: "sa-backup", name: "backup-runner", kind: "Service account", created: "2026-05-19", used: "Yesterday", scope: "Object Storage", live: true },
  { id: "key-old", name: "Old landing page key", kind: "API key", created: "2025-07-04", used: "5 months ago", scope: "No limits", live: false },
  { id: "sa-trial", name: "trial-importer", kind: "Service account", created: "2026-08-23", used: "Never", scope: "Warehouse Transfer", live: false },
  { id: "oauth-test", name: "Staging sign-in", kind: "OAuth client", created: "2026-09-01", used: "4 days ago", scope: "Profile, Email", live: true },
  { id: "key-partner", name: "Partner feed key", kind: "API key", created: "2026-10-12", used: "1 hour ago", scope: "Search Index", live: true },
];

/* ---------------------------------------------------------------- consent */

export const SCOPES = [
  { id: "profile", label: "Basic profile", note: "Name and picture.", risk: "Low", on: true },
  { id: "email", label: "Email address", note: "The address the person signs in with.", risk: "Low", on: true },
  { id: "files", label: "Files they pick", note: "Only the files a person chooses to share.", risk: "Medium", on: true },
  { id: "calendar", label: "Calendar, read only", note: "See events, never change them.", risk: "Medium", on: false },
  { id: "contacts", label: "Contacts", note: "Names and addresses in their address book.", risk: "High", on: false },
] as const;

/* ------------------------------------------------------------- agreements */

export type Agreement = { id: string; name: string; note: string; version: string; by?: string; on?: string; body: string };
export const AGREEMENTS: Agreement[] = [
  { id: "platform", name: "Platform terms of service", note: "The terms every project agrees to.", version: "2026.2", by: "Mira Solberg", on: "Jan 12, 2026", body: "These sample terms cover how a project may use the platform, what the platform promises in return, and how either side can end the agreement." },
  { id: "data", name: "Data processing addendum", note: "How personal data is handled on your behalf.", version: "4.1", by: "Mira Solberg", on: "Jan 12, 2026", body: "This sample addendum says what personal data is processed, where it is kept, who may see it and how long it stays." },
  { id: "ai", name: "AI services terms", note: "Needed before a project can call the AI APIs.", version: "1.3", body: "These sample terms cover the AI APIs: what you may send, how results may be used, and that your data is not used to train shared models." },
  { id: "maps", name: "Maps content terms", note: "Needed before a project can show map data.", version: "3.0", body: "These sample terms cover map tiles, places and routes: how they may be shown, cached and credited." },
  { id: "sla", name: "Service level agreement", note: "Uptime targets and what happens if they are missed.", version: "2.4", by: "Ezra Whitlock", on: "Mar 3, 2026", body: "This sample agreement sets a monthly uptime target for each service and the credit a project receives when a target is missed." },
];

/* ------------------------------------------------------------------- menu */

/** The counts beside "Enabled APIs" and "Usage agreements" come from the page, since both change as you use it. */
export const NAV: SideNavSection[] = [{ title: "APIs and services", items: ORDER.map((id) => leaf(id)) }];

export const NOTES = [
  { id: "n1", icon: ActivityIcon, pop: "orange" as Pop, title: "Identity API errors rose above 1.5%", when: "8 minutes ago", fresh: true },
  { id: "n2", icon: KeyIcon, pop: "lime" as Pop, title: "Old landing page key was switched off", when: "2 hours ago", fresh: true },
  { id: "n3", icon: FileCheckIcon, pop: "cyan" as Pop, title: "Two agreements are waiting for review", when: "Yesterday", fresh: false },
];
