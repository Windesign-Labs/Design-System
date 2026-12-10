import {
  BankIcon, BellIcon, BotIcon, BuildingIcon, CalendarIcon, ChatBubbleIcon, FolderIcon, HeadphonesIcon, HomeSmileIcon, InvoiceIcon, KanbanIcon, MegaphoneIcon, PlugIcon,
  PlusIcon, SettingsIcon, ShieldCheckIcon, SlidersIcon, ActivityIcon, UserCircleIcon, UsersIcon,
} from "@agenticuix/react";
import type { IconComponent, SideNavSection } from "@agenticuix/react";
import { LONG, SCALE } from "./parts";
import type { Period } from "./parts";

export const APP = "Cedar";
export const TEAM = { name: "Cedar team", email: "team@cedar.example", initials: "CT" };
export const USER = { name: LONG ? "Tara Venkataraghavan Iyer-Castellanos" : "Tara Iyer", first: "Tara", initials: "TI", role: "Workspace owner" };

/* ------------------------------------------------------------------ views */

/** The three faces of the side menu. */
export type Mode = "home" | "chat" | "team";
export const MODES: Mode[] = ["home", "chat", "team"];
export const isMode = (v: string | null): v is Mode => MODES.includes(v as Mode);

type View = { label: string; icon: IconComponent; mode: Mode; note: string };
/** Every place the side menu can lead. Only Home is built; the rest say so. */
export const VIEWS = {
  home: { label: "Home", icon: HomeSmileIcon, mode: "home", note: "" },
  projects: { label: "Project board", icon: KanbanIcon, mode: "home", note: "Cards by stage, with owners and due dates." },
  marketing: { label: "Marketing", icon: MegaphoneIcon, mode: "home", note: "Campaigns, reach and spend." },
  calendar: { label: "Calendar", icon: CalendarIcon, mode: "home", note: "The team's week, with events and time off." },
  finance: { label: "Finance", icon: BankIcon, mode: "home", note: "Balances, invoices and payouts." },
  reports: { label: "Reports", icon: ActivityIcon, mode: "home", note: "Saved reports and the numbers behind them." },
  profile: { label: "Profile", icon: UserCircleIcon, mode: "home", note: "Your details and how others see you." },
  "new-agent": { label: "New agent", icon: PlusIcon, mode: "chat", note: "Start an agent with a task and the tools it may use." },
  automations: { label: "Automations", icon: BotIcon, mode: "chat", note: "Tasks that run on a schedule or when something changes." },
  customize: { label: "Customize", icon: SlidersIcon, mode: "chat", note: "Tone, memory and the tools an agent may use." },
  "chat-copy": { label: "Landing page copy", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Launch week folder." },
  "chat-hero": { label: "Hero image ideas", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Launch week folder." },
  "chat-pricing": { label: "Pricing table", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Launch week folder." },
  "chat-venue": { label: "Venues by the lake", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Team offsite folder." },
  "chat-agenda": { label: "Two-day agenda", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Team offsite folder." },
  "chat-roles": { label: "Roles for next quarter", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Hiring plan folder." },
  "chat-interview": { label: "Interview questions", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Hiring plan folder." },
  "chat-floor": { label: "Floor plan options", icon: ChatBubbleIcon, mode: "chat", note: "A chat from the Office move folder." },
  billing: { label: "Billing", icon: InvoiceIcon, mode: "team", note: "The plan, seats and past invoices." },
  people: { label: "People", icon: UsersIcon, mode: "team", note: "Members, roles and invitations." },
  company: { label: "Company", icon: BuildingIcon, mode: "team", note: "Name, address and tax details." },
  integrations: { label: "Integrations", icon: PlugIcon, mode: "team", note: "The tools this workspace is connected to." },
  notifications: { label: "Notifications", icon: BellIcon, mode: "team", note: "What reaches you, and where." },
  account: { label: "Account", icon: ShieldCheckIcon, mode: "team", note: "Sign-in, sessions and security." },
  support: { label: "Support", icon: HeadphonesIcon, mode: "home", note: "Guides, and a way to reach the team." },
  settings: { label: "Settings", icon: SettingsIcon, mode: "home", note: "Language, theme and shortcuts." },
} satisfies Record<string, View>;
export type ViewId = keyof typeof VIEWS;
export const isView = (v: string | null): v is ViewId => v !== null && v in VIEWS;
export const viewOf = (id: ViewId): View => VIEWS[id];

const leaf = (id: ViewId, extra: { badge?: string; plain?: boolean } = {}) => ({ id, label: VIEWS[id].label, href: `?view=${id}`, icon: extra.plain ? undefined : VIEWS[id].icon, badge: extra.badge });

export const NAV: Record<Mode, SideNavSection[]> = {
  home: [{ items: [leaf("home", { badge: "152" }), leaf("projects"), leaf("marketing"), leaf("calendar"), leaf("finance"), leaf("reports"), leaf("profile")] }],
  chat: [
    { items: [leaf("new-agent"), leaf("automations"), leaf("customize")] },
    {
      title: "Recents",
      items: [
        { id: "g:launch", label: "Launch week", icon: FolderIcon, items: [leaf("chat-copy", { plain: true, badge: "34m" }), leaf("chat-hero", { plain: true, badge: "now" }), leaf("chat-pricing", { plain: true, badge: "now" })] },
        { id: "g:offsite", label: "Team offsite", icon: FolderIcon, items: [leaf("chat-venue", { plain: true }), leaf("chat-agenda", { plain: true })] },
        { id: "g:hiring", label: "Hiring plan", icon: FolderIcon, items: [leaf("chat-roles", { plain: true }), leaf("chat-interview", { plain: true })] },
        { id: "g:move", label: "Office move", icon: FolderIcon, items: [leaf("chat-floor", { plain: true })] },
      ],
    },
  ],
  team: [{ items: [leaf("billing"), leaf("people"), leaf("company"), leaf("integrations"), leaf("notifications"), leaf("account")] }],
};
export const FOOT: SideNavSection[] = [{ items: [leaf("support"), leaf("settings")] }];
export const SEARCHABLE: ViewId[] = ["home", "projects", "marketing", "calendar", "finance", "reports", "profile", "automations", "customize", "billing", "people", "company", "integrations", "notifications", "account", "support", "settings"];

/** A steady scramble of a row number, so the sample rows do not fall into a visible pattern. */
const mix = (i: number, salt: number) => {
  let x = Math.imul(i + 1, 2654435761) ^ Math.imul(salt, 40503);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return (x ^ (x >>> 16)) >>> 0;
};

/* ------------------------------------------------------------------ hires */

export const GROUPS = ["Engineering", "Design", "Research", "Operations"] as const;
export type Group = (typeof GROUPS)[number];
const ROLES: Record<Group, string[]> = {
  Engineering: ["Backend engineer", "Frontend engineer", "Platform engineer", "Data engineer"],
  Design: ["Product designer", "Brand designer", "Motion designer"],
  Research: ["User researcher", "Data analyst"],
  Operations: ["People partner", "Finance lead", "Support lead"],
};
const FIRST = ["Elio", "Priya", "Jonas", "Amara", "Mateo", "Sana", "Lukas", "Ines", "Kenji", "Freya", "Rohan", "Zofia", "Idris", "Nadia", "Tobias", "Leila"];
const LAST = ["Marchetti", "Nair", "Weber", "Okoye", "Alvarez", "Qureshi", "Lindholm", "Duarte", "Sato", "Halvorsen", "Bhatt", "Kowalska", "Bello", "Haddad", "Brandt", "Farahani"];
const WHEN = ["Joined today", "2 days ago", "5 days ago", "A week ago", "9 days ago", "2 weeks ago", "3 weeks ago", "A month ago"];
export type Hire = { id: string; name: string; initials: string; role: string; group: Group; when: string };
export const HIRES: Hire[] = Array.from({ length: 56 }, (_, i) => {
  const group = GROUPS[mix(i, 9) % GROUPS.length]!;
  const first = FIRST[(i * 7) % FIRST.length]!;
  const last = LAST[(i * 5 + 3) % LAST.length]!;
  const roles = ROLES[group];
  return {
    id: `h${i}`,
    name: i === 0 && LONG ? "Maximiliana Oluwaseun-Fitzgerald the Third" : `${first} ${last}`,
    initials: i === 0 && LONG ? "MO" : `${first[0]}${last[0]}`,
    role: roles[mix(i, 10) % roles.length]!,
    group,
    when: WHEN[Math.min(WHEN.length - 1, Math.floor(i / 2))]!,
  };
});

/* ----------------------------------------------------------------- charts */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YEARS = ["2021", "2022", "2023", "2024", "2025", "2026"];
export const LABELS: Record<Period, string[]> = { weekly: DAYS, monthly: MONTHS, yearly: YEARS };
export const SPAN: Record<Period, string> = { weekly: "this week", monthly: "this year", yearly: "in six years" };

type Series = { points: number[]; change: number };
const series = (points: number[], change: number): Series => ({ points: points.map((p) => p * SCALE), change });
export const EARNED: Record<Period, Series> = {
  weekly: series([820, 1140, 960, 1380, 1210, 640, 932], 12.4),
  monthly: series([3100, 7200, 9400, 6900, 3600, 2200, 3800, 4900, 6700, 4400, 11200, 8100], 9.1),
  yearly: series([21400, 30800, 38200, 47600, 58900, 71500], 21.4),
};
export const REVENUE: Record<Period, Series> = {
  weekly: series([1900, 2350, 2200, 2800, 2650, 3100, 3440], 7.8),
  monthly: series([1500, 2100, 2800, 2500, 3600, 3300, 2900, 4100, 4900, 4500, 3900, 5600], 11.2),
  yearly: series([52000, 61000, 78000, 96000, 121000, 158000], 30.6),
};
export const total = (s: Series) => s.points.reduce((n, v) => n + v, 0);

/** How far back the activity grid looks, in weeks. */
export const RANGES = [{ id: "13", label: "Quarter" }, { id: "26", label: "Half year" }, { id: "52", label: "Year" }] as const;
export type Range = (typeof RANGES)[number]["id"];

/** Deterministic daily activity for a year: weekday-heavy, with a few busy streaks. */
export const ACTIVITY: { date: Date; count: number }[] = (() => {
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const end = new Date(2026, 11, 13);
  return Array.from({ length: 364 }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (363 - i));
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const streak = Math.sin(i / 11) > 0.5 ? 5 : 0;
    return { date, count: Math.max(0, Math.round(rand() * (weekend ? 3 : 8) + streak - (rand() < 0.2 ? 8 : 0))) };
  });
})();

/* -------------------------------------------------------------- customers */

export const PURCHASE = ["Waiting", "Processing", "Completed"] as const;
export type Purchase = (typeof PURCHASE)[number];
export const DELIVERY = ["Shipped", "Confirmed", "Delivery waiting", "Delivery failed"] as const;
export type Delivery = (typeof DELIVERY)[number];
export const PRODUCTS = ["Trail sneakers", "Canvas backpack", "Field watch", "Studio headphones", "Round sunglasses", "Card wallet"] as const;
export const REGIONS = ["North America", "Europe", "Asia", "Oceania"] as const;
export const PRICES = [
  { id: "under-100", label: "Under $100", test: (p: number) => p < 100 },
  { id: "100-500", label: "$100 to $500", test: (p: number) => p >= 100 && p <= 500 },
  { id: "500-1000", label: "$500 to $1,000", test: (p: number) => p > 500 && p <= 1000 },
  { id: "over-1000", label: "Over $1,000", test: (p: number) => p > 1000 },
] as const;

const C_FIRST = ["Aiko", "Bruno", "Camila", "Darius", "Esme", "Farid", "Greta", "Hugo", "Isla", "Jarrah", "Kavya", "Luca", "Mina", "Nico", "Oona", "Pavel", "Quinn", "Rhea", "Soren", "Talia", "Umar", "Vera"];
const C_LAST = ["Tanaka", "Ferreira", "Rojas", "Ahmadi", "Whitlock", "Mansour", "Nyberg", "Laurent", "Macrae", "Watego", "Reddy", "Bianchi", "Park", "Petrov", "Virtanen", "Novak", "Okafor", "Kapoor", "Dahl", "Moreno", "Siddiqui", "Sokolova"];
export type Customer = { id: string; name: string; initials: string; purchase: Purchase; delivery: Delivery; date: string; day: number; price: number; product: string; region: string };
export const CUSTOMERS: Customer[] = Array.from({ length: 648 }, (_, i) => {
  const first = C_FIRST[mix(i, 1) % C_FIRST.length]!;
  const last = C_LAST[mix(i, 2) % C_LAST.length]!;
  const date = new Date(2026, 11, 10 - (i === 0 ? 0 : mix(i, 3) % 330));
  const purchase = PURCHASE[Math.min(2, mix(i, 4) % 5)]!;
  const roll = mix(i, 5) % 6;
  const delivery: Delivery = purchase === "Completed" ? (roll < 2 ? "Confirmed" : "Shipped") : purchase === "Processing" ? (roll === 0 ? "Delivery failed" : "Delivery waiting") : roll < 2 ? "Delivery failed" : "Delivery waiting";
  return {
    id: `c${i}`,
    name: i === 0 && LONG ? "Aiko Wilhelmina Tanaka-Montgomery of the Northern Trading Company" : `${first} ${last}`,
    initials: i === 0 && LONG ? "AT" : `${first[0]}${last[0]}`,
    purchase,
    delivery,
    date: date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    day: date.getTime(),
    price: (24 + (mix(i, 6) % 2400)) * SCALE,
    product: PRODUCTS[mix(i, 7) % PRODUCTS.length]!,
    region: REGIONS[mix(i, 8) % REGIONS.length]!,
  };
});
