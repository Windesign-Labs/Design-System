import "@fontsource-variable/inter";
import "../src/styles.css";
import { useEmbedTheme } from "./embed";
import { createContext, StrictMode, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { ToggleButton as AriaToggleButton } from "react-aria-components";
import { Area, Bar, BarChart, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, BarChartIcon, BulbIcon, ChecklistIcon, CompassIcon, CursorClickIcon, FileIcon,
  HomeIcon, HomeSettingsIcon, MegaphoneIcon, MoonIcon, NoteIcon, PieChartIcon, QuestionCircleIcon, SearchSparkleIcon, SunIcon,
  TrendUpIcon, ThumbDownIcon, ThumbUpIcon,
  Avatar, Badge, Button, Card, CardHeader, CardPanel, ChartTooltip, Chip, EmptyState, IconButton, SearchField, SegmentedControl,
  SegmentedControlItem, Select, SelectItem, SideNavigation, Skeleton, Switch, ThemeProvider, Tooltip as DsTooltip, TooltipTrigger, WorldMap,
  quietAxis, useMarkFocus,
} from "@agenticuix/react";

/* Cawar, option A (standard corners), chosen for this page. */
document.documentElement.dataset.shape = "cawar";
document.documentElement.dataset.radius = "standard";

const C = {
  accent: "var(--ds-color-accent-600)",
  quiet: "var(--ds-color-text-tertiary)",
  grid: "var(--ds-color-border-default)",
};
const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
const HOVER = "transition-[background-color,color] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none";

/** URL knobs for the content-sanity check: ?scale=1000 grows every number, ?long=1 stretches labels. */
const params = new URLSearchParams(location.search);
const SCALE = Number(params.get("scale")) || 1;
const LONG = params.has("long");
const fmt = (n: number) => (n >= 10_000 ? new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n) : n.toLocaleString("en-US"));

/* ---------------------------------------------------------------- motion */

type Box = { x: number; y: number; w: number; h: number };
/** Measures the item with data-key={active}, so a highlight can glide to it instead of jumping. */
function useSlider<T extends HTMLElement>(active: string) {
  const ref = useRef<T>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const root = ref.current;
    const el = root?.querySelector<HTMLElement>(`[data-key="${active}"]`);
    if (!root || !el) return;
    const measure = () => setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [active]);
  useEffect(() => {
    if (!box || ready) return;
    const f = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(f);
  }, [box, ready]);
  return { ref, box, ready };
}

function Highlight({ box, ready, className }: { box: Box | null; ready: boolean; className: string }) {
  return (
    <span
      aria-hidden
      data-slot="highlight"
      className={`pointer-events-none absolute top-0 left-0 bg-surface shadow-raised ring ring-inset ring-line ${ready ? `transition-[transform,width,height] ${MOVE}` : ""} ${className}`}
      style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : { opacity: 0 }}
    />
  );
}

/** True until the first data arrives; cards show skeletons meanwhile. */
const Loading = createContext(false);

/* ------------------------------------------------------------------ data */

type MetricId = "users" | "views" | "new" | "events";
type Metric = { id: MetricId; label: string; value: number; change: number | null; series: number[]; prev: number[] };
const METRICS: Metric[] = ([
  { id: "users", label: "Active users", value: 477, change: -0.4, series: [78, 70, 72, 54, 80, 66, 58], prev: [66, 69, 74, 71, 76, 70, 68] },
  { id: "views", label: LONG ? "Views across every page and screen in the app" : "Views", value: 0, change: null, series: [0, 0, 0, 0, 0, 0, 0], prev: [0, 0, 0, 0, 0, 0, 0] },
  { id: "new", label: "New users", value: 478, change: 0.2, series: [79, 70, 71, 55, 81, 65, 57], prev: [67, 70, 73, 71, 75, 70, 67] },
  { id: "events", label: "Event count", value: 1612, change: 0.7, series: [251, 236, 240, 205, 262, 224, 194], prev: [228, 232, 247, 239, 251, 236, 229] },
] as Metric[]).map((m) => ({ ...m, value: m.value * SCALE, series: m.series.map((v) => v * SCALE), prev: m.prev.map((v) => v * SCALE) }));
const DAYS = ["30 Nov", "1 Dec", "2 Dec", "3 Dec", "4 Dec", "5 Dec", "6 Dec"];

const MINUTE_RADIUS: [number, number, number, number] = [2, 2, 0, 0];
const MINUTE_TRACK = { fill: "var(--ds-color-bg-sunken)", radius: 2 };
const PER_MINUTE = Array.from({ length: 30 }, (_, i) => ({ m: `${30 - i} min ago`, v: [0, 1, 0, 0, 2, 1, 0, 0, 1, 3, 1, 0, 0, 0, 1, 2, 0, 1, 0, 0, 1, 0, 2, 1, 0, 0, 1, 0, 1, 2][i]! * SCALE }));
const LIVE_CITIES = [
  { name: LONG ? "Thiruvananthapuram, Kerala, India" : "Pune", users: 2 * SCALE },
  { name: "Surat", users: 1 * SCALE },
  { name: "Lahore", users: 1 * SCALE },
];

type Row = { name: string; users: number; change?: number; lat?: number; lon?: number };
const COUNTRIES: Row[] = [
  { name: "India", users: 100, change: -9.9, lat: 21, lon: 78 },
  { name: LONG ? "United Kingdom of Great Britain and Northern Ireland" : "United States", users: 66, change: 83.3, lat: 39, lon: -98 },
  { name: "Indonesia", users: 27, change: 12.5, lat: -2, lon: 118 },
  { name: "Pakistan", users: 25, change: 38.9, lat: 30, lon: 70 },
  { name: "Brazil", users: 21, change: 0, lat: -10, lon: -52 },
  { name: "United Kingdom", users: 13, change: 44.4, lat: 54, lon: -2 },
  { name: "Germany", users: 10, change: 25.0, lat: 51, lon: 10 },
].map((r) => ({ ...r, users: r.users * SCALE }));
const CITIES: Row[] = [
  { name: "Bengaluru", users: 14, change: 16.7 },
  { name: "Karachi", users: 10, change: 42.9 },
  { name: "Hyderabad", users: 7, change: -22.2 },
  { name: "Mumbai", users: 7, change: 16.7 },
  { name: "Jakarta", users: 7, change: 133.3 },
  { name: "Ahmedabad", users: 5, change: -44.4 },
  { name: "Chennai", users: 3, change: -62.5 },
].map((r) => ({ ...r, users: r.users * SCALE }));

const INSIGHTS = [
  { kind: "Trend", icon: TrendUpIcon, title: "Visitors from the United States are up 83%", body: "66 active users this week, against 36 the week before. Most arrived on the portfolio page.", action: "See the trend" },
  { kind: "Anomaly", icon: BulbIcon, title: "Views stopped reporting on 30 November", body: "Users and events still arrive, so the page view event is probably missing from the site tag.", action: "Check setup" },
  { kind: "Tip", icon: ChecklistIcon, title: "Mark a key event to measure sign-ups", body: "Key events let you compare channels by the actions that matter, not only by visits.", action: "Choose an event" },
];

/* ------------------------------------------------------------- pieces */

function Delta({ value }: { value: number | null }) {
  if (value == null) return <span className="text-caption text-fg-tertiary">No data</span>;
  if (value === 0) return <span className="text-caption-strong tabular-nums text-fg-tertiary">0%</span>;
  const up = value > 0;
  const Icon = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={`inline-flex shrink-0 items-center gap-0.5 text-caption-strong tabular-nums ${up ? "text-status-success-text" : "text-status-danger-text"}`}>
      <Icon className="size-3.5" aria-hidden />
      {Math.abs(value)}%
    </span>
  );
}

const Eyebrow = ({ children }: { children: ReactNode }) => <span className="text-caption-strong tracking-wide text-fg-tertiary uppercase">{children}</span>;

function Healthy() {
  return (
    <TooltipTrigger delay={200}>
      <Badge className="cursor-default">
        <span className="me-1 inline-block size-1.5 rounded-full bg-status-success-solid align-middle" />
        Data healthy
      </Badge>
      <DsTooltip>Every tag fired in the last hour</DsTooltip>
    </TooltipTrigger>
  );
}

function RangeSelect({ label = "Date range" }: { label?: string }) {
  return (
    <Select aria-label={label} size="sm" className="w-36" defaultSelectedKey="7">
      <SelectItem id="7">Last 7 days</SelectItem>
      <SelectItem id="28">Last 28 days</SelectItem>
      <SelectItem id="90">Last 90 days</SelectItem>
    </Select>
  );
}

function FooterLink({ children }: { children: ReactNode }) {
  return (
    <Button variant="tertiary" size="sm" trailingIcon={ArrowRightIcon}>
      {children}
    </Button>
  );
}

/** Shell footer under a panel: range on the left, the way out on the right. */
function ShellFooter({ link, range = true }: { link: string; range?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 pb-1">
      {range ? <RangeSelect /> : <span />}
      <FooterLink>{link}</FooterLink>
    </div>
  );
}

/** Fades the old view out and the new one in while data swaps. */
function Swap({ busy, children, className = "" }: { busy: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`transition-[opacity,filter] ${MOVE} ${busy ? "opacity-0 blur-[2px]" : "opacity-100 blur-0"} ${className}`}>{children}</div>
  );
}

/* --------------------------------------------------------------- cards */

function MetricTile({ m, on, onPick }: { m: (typeof METRICS)[number]; on: boolean; onPick: () => void }) {
  const text = fmt(m.value);
  return (
    <AriaToggleButton
      data-key={m.id}
      isSelected={on}
      onChange={onPick}
      className={({ isHovered, isFocusVisible }) =>
        `bui-card-inset relative z-10 flex min-w-36 flex-1 cursor-pointer flex-col items-start gap-1 px-4 py-3 text-start outline-none ${HOVER} ${
          !on && isHovered ? "bg-fg/5" : ""
        } ${isFocusVisible ? "ring-2 ring-focus" : ""}`
      }
    >
      <span className={`w-full truncate text-body-sm-strong ${HOVER} ${on ? "text-action-tertiary-fg" : "text-fg-tertiary"}`} title={m.label}>
        {m.label}
      </span>
      <span className="text-display-sm tabular-nums text-fg">{text}</span>
      <Delta value={m.change} />
    </AriaToggleButton>
  );
}

function Overview() {
  const [metric, setMetric] = useState<MetricId>("users");
  const [switching, setSwitching] = useState(false);
  const [peer, setPeer] = useState(true);
  const booting = useContext(Loading);
  const slider = useSlider<HTMLDivElement>(metric);
  const pick = (id: MetricId) => {
    if (id === metric) return;
    setMetric(id);
    setSwitching(true);
    window.setTimeout(() => setSwitching(false), 420);
  };
  const loading = booting || switching;
  const m = METRICS.find((x) => x.id === metric)!;
  const data = DAYS.map((d, i) => {
    const v = m.series[i]!;
    return { day: d, current: v, previous: m.prev[i]!, peer: [Math.round(v * 0.7), Math.round(v * 1.6 + 6 * SCALE)] as [number, number] };
  });
  return (
    <Card variant="framed" className="h-full">
      <div ref={slider.ref} role="group" aria-label="Metric" className="relative flex flex-wrap items-stretch gap-1">
        <Highlight {...slider} className="bui-card-inset" />
        {METRICS.map((x) => <MetricTile key={x.id} m={x} on={x.id === metric} onPick={() => pick(x.id)} />)}
      </div>
      <CardPanel className="mt-1">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
          <span className="min-w-0 truncate text-body-sm-strong text-fg" title={`${m.label}, last 7 days`}>{m.label}, last 7 days</span>
          <div className="flex items-center gap-3">
            <Switch size="sm" isSelected={peer} onChange={setPeer}>Benchmark</Switch>
            <Healthy />
          </div>
        </div>
        <div className="relative h-60 px-1 pt-2">
          {loading && <Skeleton className="absolute inset-x-4 top-3 bottom-2 h-auto w-auto rounded-item" />}
          <Swap busy={loading} className="h-full">
            {m.value === 0 && !loading ? (
              <div className="grid h-full place-items-center">
                <EmptyState icon={FileIcon} size="sm" title="No views in this range" description="Views appear once the page view event reaches this property." />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                  <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="3 4" />
                  <XAxis dataKey="day" {...quietAxis} interval="preserveStartEnd" tick={{ fill: C.quiet, fontSize: 12 }} padding={{ left: 24, right: 20 }} />
                  <YAxis orientation="right" {...quietAxis} width={44} tick={{ fill: C.quiet, fontSize: 12 }} tickFormatter={(n: number) => fmt(n)} />
                  <Tooltip content={<ChartTooltip formatValue={(n) => (Number.isFinite(n) ? n.toLocaleString("en-US") : "")} />} cursor={{ stroke: C.quiet, strokeDasharray: "3 3" }} />
                  {peer && <Area dataKey="peer" name="Peer range" stroke="none" fill={C.accent} fillOpacity={0.09} isAnimationActive={false} activeDot={false} />}
                  <Line dataKey="previous" name="Previous period" stroke={C.quiet} strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                  <Line dataKey="current" name="Last 7 days" stroke={C.accent} strokeWidth={2.25} dot={false} activeDot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </Swap>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pb-3 text-caption text-fg-tertiary">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full bg-accent-600" />Last 7 days</span>
          <span className="flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed border-fg-tertiary" />Previous period</span>
          <span className={`flex items-center gap-1.5 transition-opacity ${MOVE} ${peer ? "opacity-100" : "opacity-40"}`}><span className="h-2.5 w-4 rounded-xs bg-accent-600/15" />Peer range, arts and design</span>
        </div>
      </CardPanel>
      <ShellFooter link="View reports snapshot" />
    </Card>
  );
}

function Realtime() {
  // One bar at a time: the minute under the pointer stays lit and the rest fade back (see useMarkFocus).
  const focus = useMarkFocus(["v"]);
  const booting = useContext(Loading);
  const total = LIVE_CITIES.reduce((s, r) => s + r.users, 0);
  const max = Math.max(...LIVE_CITIES.map((r) => r.users));
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title="Realtime"
        action={
          <span className="flex items-center gap-1.5 text-caption-strong text-status-success-text">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-status-success-solid opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-status-success-solid" />
            </span>
            Live
          </span>
        }
      />
      <CardPanel className="flex flex-1 flex-col">
        <div className="flex flex-col gap-1 px-4 pt-4">
          <Eyebrow>Active users, last 30 minutes</Eyebrow>
          <Skeleton isLoaded={!booting} className="h-10 w-14 rounded-item">
            <span className="animate-reveal text-display-md tabular-nums text-fg">{fmt(total)}</span>
          </Skeleton>
        </div>
        <div className="px-4 pt-3">
          <span className="text-caption text-fg-tertiary">Active users per minute</span>
          <div className="bui-chart-card h-16">
            {booting ? <Skeleton className="mt-1.5 h-14 w-full rounded-item" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PER_MINUTE} margin={{ top: 6, right: 0, bottom: 0, left: 0 }} barCategoryGap={2} onMouseMove={focus.track} onMouseLeave={focus.leave}>
                  <YAxis hide domain={[0, 3 * SCALE]} />
                  <Tooltip content={<ChartTooltip />} cursor={false} />
                  <Bar dataKey="v" name="Active users" fill={C.accent} radius={MINUTE_RADIUS} minPointSize={2} background={MINUTE_TRACK} onMouseEnter={focus.enter("v")} shape={focus.shape("v")} />
                  <XAxis dataKey="m" hide />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="mt-4 border-t border-line">
          <div className="flex justify-between px-4 py-2 text-caption-strong text-fg-tertiary">
            <span>Town or city</span>
            <span>Active users</span>
          </div>
          <RankRows rows={LIVE_CITIES} max={max} />
        </div>
      </CardPanel>
      <ShellFooter link="View realtime" range={false} />
    </Card>
  );
}

function RankRows({ rows, max }: { rows: Row[]; max: number }) {
  if (useContext(Loading))
    return (
      <ul aria-hidden>
        {rows.map((r) => (
          <li key={r.name} className="flex flex-col gap-2 border-t border-line px-4 py-3">
            <Skeleton shape="text" className="h-3.5 w-2/3" />
            <Skeleton shape="text" className="h-1 w-full" />
          </li>
        ))}
      </ul>
    );
  return (
    <ul className="animate-reveal">
      {rows.map((r) => (
        <li key={r.name} className={`flex flex-col gap-1.5 border-t border-line px-4 py-2.5 hover:bg-surface-hover/55 ${HOVER}`}>
          <div className="flex min-w-0 items-center gap-2 text-body-sm">
            <span className="min-w-0 flex-1 truncate text-fg" title={r.name}>{r.name}</span>
            <span className="shrink-0 text-end tabular-nums text-fg">{fmt(r.users)}</span>
            {r.change != null && <span className="w-16 shrink-0 text-end"><Delta value={r.change} /></span>}
          </div>
          <div className="h-1 rounded-full bg-sunken"><div className="h-1 rounded-full bg-accent-500" style={{ width: `${(r.users / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function RankHead({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between px-4 py-2 text-caption-strong text-fg-tertiary">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Countries() {
  const max = Math.max(...COUNTRIES.map((r) => r.users));
  const total = COUNTRIES.reduce((s, r) => s + r.users, 0);
  return (
    <Card variant="framed" className="h-full md:col-span-2">
      <CardHeader title="Active users by country" action={<Healthy />} />
      <CardPanel className="grid flex-1 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-center gap-3 px-6 py-4">
          <WorldMap aria-label={`Active users by country: ${COUNTRIES.map((c) => `${c.name} ${c.users}`).join(", ")}`} places={COUNTRIES.slice(0, 5).map((c) => ({ lat: c.lat!, lon: c.lon! }))} />
          <span className="text-caption text-fg-tertiary">India is {Math.round((COUNTRIES[0]!.users / total) * 100)}% of active users in the top 7 countries.</span>
        </div>
        <div className="md:border-s md:border-line">
          <RankHead label="Country" value="Active users" />
          <RankRows rows={COUNTRIES} max={max} />
        </div>
      </CardPanel>
      <ShellFooter link="View countries" />
    </Card>
  );
}

function Pages() {
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title="Views by page title" action={<Healthy />} />
      <CardPanel className="grid flex-1 place-items-center py-6">
        <EmptyState icon={FileIcon} size="sm" title="No page views yet" description="Views show up here once the page view event reaches this property." actions={<Button variant="secondary" size="sm">Check setup</Button>} />
      </CardPanel>
      <ShellFooter link="View pages" />
    </Card>
  );
}

function Cities() {
  const max = Math.max(...CITIES.map((r) => r.users));
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title="Active users by city" action={<Healthy />} />
      <CardPanel className="flex-1">
        <RankHead label="Town or city" value="Active users" />
        <RankRows rows={CITIES} max={max} />
      </CardPanel>
      <ShellFooter link="View cities" />
    </Card>
  );
}

function Insight({ kind, icon: Icon, title, body, action, isNew }: (typeof INSIGHTS)[number] & { isNew?: boolean }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  return (
    <Card variant="framed" className="h-full">
      <div className="flex items-center justify-between gap-2 px-3 pt-1 pb-2">
        <span className="flex items-center gap-1.5"><Icon className="size-4 text-icon-tertiary" aria-hidden /><Eyebrow>{kind}</Eyebrow></span>
        {isNew && <Chip variant="compact" color="blue">New</Chip>}
      </div>
      <CardPanel className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-body-md-strong break-words text-fg" title={title}>{title}</h3>
        <p className="line-clamp-3 text-body-sm text-fg-secondary">{body}</p>
      </CardPanel>
      <div className="flex items-center justify-between gap-2 px-2 pt-2 pb-1">
        <div className="flex gap-1">
          <IconButton variant="ghost" size="sm" icon={ThumbUpIcon} aria-label="Helpful" aria-pressed={vote === "up"} onClick={() => setVote(vote === "up" ? null : "up")} className={vote === "up" ? "text-accent-600" : ""} />
          <IconButton variant="ghost" size="sm" icon={ThumbDownIcon} aria-label="Not helpful" aria-pressed={vote === "down"} onClick={() => setVote(vote === "down" ? null : "down")} className={vote === "down" ? "text-accent-600" : ""} />
        </div>
        <FooterLink>{action}</FooterLink>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- page */

const NAV = [
  { title: undefined, items: [
    { id: "home", label: "Home", icon: HomeIcon },
    { id: "reports", label: "Reports", icon: BarChartIcon },
    { id: "explore", label: "Explore", icon: CompassIcon },
    { id: "advertising", label: "Advertising", icon: MegaphoneIcon },
  ] },
  { title: "Workspace", items: [
    { id: "tasks", label: "Tasks", icon: ChecklistIcon, badge: 7 },
    { id: "admin", label: "Admin", icon: HomeSettingsIcon },
  ] },
];

function Sidebar() {
  const [cur, setCur] = useState("home");
  return (
    <aside className="hidden w-60 shrink-0 p-3 lg:block">
      <div className="sticky top-3">
        <SideNavigation aria-label="Main" sections={NAV} currentId={cur} onNavigate={(id, e) => { e.preventDefault(); setCur(id); }} />
      </div>
    </aside>
  );
}

function TopBar({ theme, setTheme }: { theme: "light" | "dark"; setTheme: (t: "light" | "dark") => void }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
      <div className="flex shrink-0 items-center gap-2.5 lg:w-56">
        <span className="grid size-9 place-items-center rounded-control-sm bg-accent-600 text-on-action">
          <PieChartIcon className="size-5" aria-hidden />
        </span>
        <span className="hidden text-title-sm-strong text-fg sm:inline">Lumen</span>
      </div>
      <div className="hidden min-w-0 flex-col md:flex">
        <span className="text-caption text-fg-tertiary">All accounts / Studio</span>
        <Select aria-label="Property" size="sm" className="w-48" defaultSelectedKey="studio">
          <SelectItem id="studio">Studio website</SelectItem>
          <SelectItem id="shop">Online shop</SelectItem>
          <SelectItem id="app">Mobile app</SelectItem>
        </Select>
      </div>
      <SearchField aria-label="Search" placeholder='Try "traffic by country"' className="ms-2 hidden max-w-md flex-1 sm:block" />
      <div className="ms-auto flex items-center gap-2">
        <SegmentedControl aria-label="Theme" selectedKeys={[theme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTheme(v as "light" | "dark"); }}>
          <SegmentedControlItem id="light" aria-label="Light"><SunIcon className="size-4" /></SegmentedControlItem>
          <SegmentedControlItem id="dark" aria-label="Dark"><MoonIcon className="size-4" /></SegmentedControlItem>
        </SegmentedControl>
        <IconButton variant="ghost" icon={SearchSparkleIcon} aria-label="Ask about your data" className="hidden sm:inline-flex" />
        <IconButton variant="ghost" icon={QuestionCircleIcon} aria-label="Help" className="hidden sm:inline-flex" />
        <Avatar size="md" color="blue" initials="AS" alt="Your account" />
      </div>
    </header>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-title-sm-strong text-fg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Page() {
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 900);
    return () => window.clearTimeout(t);
  }, []);
  const [theme, setTheme] = useState<"light" | "dark">(() => (params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light"));
  useEmbedTheme(setTheme);
  return (
    <ThemeProvider theme={theme} storageKey={null} accentStorageKey={null}>
      <Loading.Provider value={booting}>
        <div className="flex min-h-screen flex-col bg-canvas text-fg">
          <TopBar theme={theme} setTheme={setTheme} />
          <div className="flex flex-1">
            <Sidebar />
            <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-8 px-4 py-6 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col">
                  <h1 className="text-display-sm text-fg">Home</h1>
                  <span className="text-body-sm text-fg-tertiary">Studio website, 30 Nov to 6 Dec</span>
                </div>
                <div className="flex gap-2">
                  <TooltipTrigger delay={300}><IconButton icon={NoteIcon} aria-label="Notes" /><DsTooltip>Notes</DsTooltip></TooltipTrigger>
                  <TooltipTrigger delay={300}><IconButton icon={TrendUpIcon} aria-label="Insights" /><DsTooltip>Insights</DsTooltip></TooltipTrigger>
                </div>
              </div>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
                <Overview />
                <Realtime />
              </div>
              <Section title="Recently accessed">
                <Card variant="framed">
                  <CardPanel>
                    <EmptyState icon={CursorClickIcon} size="sm" title="Nothing here yet" description="Reports and pages you visit will appear here." />
                  </CardPanel>
                </Card>
              </Section>
              <Section title="Suggested for you">
                <div className="grid gap-4 md:grid-cols-2">
                  <Countries />
                  <Pages />
                  <Cities />
                </div>
              </Section>
              <Section title="Insights and recommendations" action={<FooterLink>View all insights</FooterLink>}>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {INSIGHTS.map((x, i) => <Insight key={x.title} {...x} isNew={i === 0} />)}
                </div>
              </Section>
              <footer className="border-t border-line pt-4 pb-2 text-caption text-fg-tertiary">
                Sample data for a design demo. Not connected to a real analytics property.
              </footer>
            </main>
          </div>
        </div>
      </Loading.Provider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>);
