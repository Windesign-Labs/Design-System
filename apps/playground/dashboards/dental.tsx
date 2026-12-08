import "@fontsource-variable/inter";
import "../src/styles.css";
import { EmbedTheme } from "./embed";
import { createContext, memo, StrictMode, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { getLocalTimeZone, today, type CalendarDate, type DateValue } from "@internationalized/date";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowDownIcon, ArrowUpIcon, ArrowUpRightIcon, BellIcon, BotSparkleIcon, CalendarCheckIcon, CheckIcon, ClipboardPulseIcon, CloseIcon,
  MailIcon, MaximizeIcon, MoonIcon, PlusIcon, SettingsIcon, ShieldCheckIcon, SparkleIcon, SunIcon, ToothIcon, UsersIcon,
  AnimatedNumber, Avatar, Button, Calendar, Card, CardHeader, CardPanel, CardTitle, ChartTooltip, Chip, EmptyState, IconButton, PillTab, PillTabList,
  ProgressBar, SearchField, SegmentedControl, SegmentedControlItem, Select, SelectItem, Skeleton, ThemeProvider, 
  duration, quietAxis, useTheme,
  type IconComponent,
} from "@agenticuix/react";

/* Cawar, option A (standard corners). Teal accent; charts use the system's chart series tokens. */
document.documentElement.dataset.shape = "cawar";
document.documentElement.dataset.radius = "standard";
/* This page's data series use the brighter steps of the system's own green, yellow and cyan ramps. */
/* This page's data series: the green, amber and cyan of the system ramps, one step for both themes. */
const SERIES_TOKENS: Record<string, string> = {
  "--ds-color-chart-1": "var(--ds-color-emerald-600)",
  "--ds-color-chart-2": "var(--ds-color-rose-600)",
  "--ds-color-chart-3": "var(--ds-color-amber-600)",
  "--ds-color-chart-4": "var(--ds-color-cyan-600)",
  "--ds-color-chart-5": "var(--ds-color-lime-700)",
};
for (const [k, v] of Object.entries(SERIES_TOKENS)) document.documentElement.style.setProperty(k, v);

const C = {
  ai: "var(--ds-color-chart-1)",
  staff: "var(--ds-color-text-tertiary)",
  missed: "var(--ds-color-chart-5)",
  quiet: "var(--ds-color-text-tertiary)",
  grid: "var(--ds-color-border-default)",
};
/* Rows answer the pointer with a wash of the text colour, which shows on a white panel and a dark one alike. */
const ROW = "hover:bg-fg/4 transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
/* Opacity may still fade under reduced motion, so a swap never blanks and pops. */
const SWAP = "transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-out";
/* Chart entrances use the movement token, in milliseconds for recharts. */
const DRAW = duration.move * 1000;

const params = new URLSearchParams(location.search);
const SCALE = Number(params.get("scale")) || 1;
const LONG = params.has("long");
/* One number format everywhere: whole numbers up to 9,999, compact from there. */
const isBig = (n: number) => Math.abs(n) >= 10_000;
const COUNT_SHORT = { notation: "compact", maximumFractionDigits: 1 } as const;
const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const USD_SHORT = { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
const num = (n: number) => new Intl.NumberFormat("en-US", isBig(n) ? COUNT_SHORT : {}).format(n);
const usd = (n: number) => new Intl.NumberFormat("en-US", isBig(n) ? USD_SHORT : USD).format(n);
const pct = (a: number, b: number) => Math.round((a / b) * 1000) / 10;

const Loading = createContext(false);

/* ------------------------------------------------------------------ data */
/* The demo runs on the real date, at 2 pm, so the calendar's own "today" agrees with the page.
   The clinic is closed on Sundays; on a Sunday the demo shows the Monday after. */

const dayOfWeek = (d: DateValue) => d.toDate("UTC").getUTCDay();
const isClosed = (d: DateValue) => dayOfWeek(d) === 0;
const fmt = (d: DateValue, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d.toDate("UTC"));
const longDate = (d: DateValue) => fmt(d, { weekday: "long", day: "numeric", month: "long" });

const REAL_TODAY = today(getLocalTimeZone());
const TODAY: CalendarDate = isClosed(REAL_TODAY) ? REAL_TODAY.add({ days: 1 }) : REAL_TODAY;
const LAST_WEEK = TODAY.subtract({ days: 7 });
const WEEKDAY = fmt(TODAY, { weekday: "long" });

const SLOTS = 80 * SCALE;
const BOOKED = 64 * SCALE;
const DONE = 38 * SCALE;
const CANCELLED = 12 * SCALE;
const NEW_PATIENTS = 38 * SCALE;
const NEW_TARGET = 49 * SCALE;
const RECALLS = 12 * SCALE;

/* Bookings for any day, made up from the date so the calendar always has an answer. Today matches the cards. */
function dayStats(d: DateValue) {
  const cmp = d.compare(TODAY);
  if (cmp === 0) return { booked: BOOKED, done: DONE, cancelled: CANCELLED, toCome: BOOKED - DONE };
  if (isClosed(d)) return { booked: 0, done: 0, cancelled: 0, toCome: 0 };
  const booked = (cmp < 0 ? 58 + ((d.day * 7) % 20) : Math.max(18, 60 - cmp * 4 + ((d.day * 5) % 9))) * SCALE;
  const cancelled = (cmp < 0 ? 5 + ((d.day * 3) % 8) : (d.day * 3) % 5) * SCALE;
  return { booked, done: cmp < 0 ? booked : 0, cancelled, toCome: cmp < 0 ? 0 : booked };
}
const BEFORE = dayStats(LAST_WEEK);
const WEEK_VISITS = Array.from({ length: 7 }, (_, i) => dayStats(TODAY.subtract({ days: i + 1 })).booked).reduce((a, b) => a + b, 0);

const KPIS = [
  { label: "New patients this week", value: NEW_PATIENTS, delta: -11 * SCALE, good: false, versus: "vs last week", meter: "Weekly target", of: NEW_TARGET, fill: "var(--ds-color-chart-3)" },
  { label: "Appointments today", value: BOOKED, delta: BOOKED - BEFORE.booked, good: BOOKED >= BEFORE.booked, versus: `vs last ${WEEKDAY}`, meter: "Schedule utilisation", of: SLOTS, fill: "var(--ds-color-chart-1)" },
  { label: "Cancelled today", value: CANCELLED, delta: CANCELLED - BEFORE.cancelled, good: CANCELLED <= BEFORE.cancelled, versus: `vs last ${WEEKDAY}`, meter: "Cancellation rate", of: BOOKED + CANCELLED, fill: "var(--ds-color-chart-4)" },
];

type Patient = { token: number; name: string; initials: string; color: "blue" | "lime" | "pink" | "neutral"; treatment: string; status: "Waiting" | "Booked"; time: string };
const QUEUE: Patient[] = [
  { token: 39, name: LONG ? "Ayesha Chowdhury-Fernandez de la Vega" : "Ayesha Chowdhury", initials: "AC", color: "pink", treatment: "Teeth whitening", status: "Waiting", time: "2:00 pm" },
  { token: 40, name: "Liam Okafor", initials: "LO", color: "blue", treatment: LONG ? "Shade assessment and a full set of impressions for upper and lower aligners" : "Shade assessment", status: "Waiting", time: "2:15 pm" },
  { token: 41, name: "Maya Patel", initials: "MP", color: "lime", treatment: "Routine check-up", status: "Waiting", time: "2:15 pm" },
  { token: 42, name: "Tomas Lindqvist", initials: "TL", color: "neutral", treatment: "Crown fitting", status: "Booked", time: "2:30 pm" },
  { token: 43, name: "Noor Haddad", initials: "NH", color: "pink", treatment: "Scale and polish", status: "Booked", time: "2:45 pm" },
];
const WAITING = QUEUE.filter((p) => p.status === "Waiting").length;

type CallRow = { t: string; ai: number; staff: number; missed: number };
const calls = (rows: [string, number, number, number][]): CallRow[] => rows.map(([t, ai, staff, missed]) => ({ t, ai: ai * SCALE, staff: staff * SCALE, missed: missed * SCALE }));
/* Calls in each full hour. It is 2 pm, so today stops at the hour that began at 1 pm. */
const CALLS: Record<string, { label: string; versus: string; before: number; rows: CallRow[] }> = {
  today: {
    label: "today, 8 am to 2 pm",
    versus: "vs the same hours on the previous day",
    before: 231 * SCALE,
    rows: calls([["8 am", 28, 26, 6], ["9 am", 44, 34, 6], ["10 am", 56, 31, 5], ["11 am", 58, 27, 4], ["12 pm", 53, 23, 3], ["1 pm", 47, 22, 2]]),
  },
  previous: {
    label: "previous working day",
    versus: "vs the day before it",
    before: 322 * SCALE,
    rows: calls([["8 am", 14, 26, 7], ["9 am", 28, 34, 8], ["10 am", 39, 31, 5], ["11 am", 44, 27, 4], ["12 pm", 40, 22, 4], ["1 pm", 33, 19, 3], ["2 pm", 33, 23, 4], ["3 pm", 41, 25, 3], ["4 pm", 37, 21, 3], ["5 pm", 29, 16, 2]]),
  },
};

const RATE = 42; /* staff cost per hour, in dollars */
const tasks = (rows: [string, number, string][]) => rows.map(([name, hours, fill]) => ({ name, hours: hours * SCALE, fill }));
const IMPACT: Record<string, { noShows: number; tasks: { name: string; hours: number; fill: string }[] }> = {
  month: { noShows: 37 * SCALE, tasks: tasks([["Appointment booking", 64, "var(--ds-color-chart-1)"], ["Reminders", 39, "var(--ds-color-chart-5)"], ["Insurance checks", 38, "var(--ds-color-chart-3)"], ["Recall outreach", 22, "var(--ds-color-chart-4)"]]) },
  week: { noShows: 9 * SCALE, tasks: tasks([["Appointment booking", 15, "var(--ds-color-chart-1)"], ["Reminders", 9, "var(--ds-color-chart-5)"], ["Insurance checks", 9, "var(--ds-color-chart-3)"], ["Recall outreach", 5, "var(--ds-color-chart-4)"]]) },
};

const REPORTS: { title: string; caption: string; value: string; icon: IconComponent }[] = [
  { title: "Patient overview", caption: "Booked visits, last 7 days", value: num(WEEK_VISITS), icon: UsersIcon },
  { title: "Booking conversion", caption: "Enquiries that became a booking", value: "58%", icon: CalendarCheckIcon },
  { title: LONG ? "Recall list for patients who are overdue for their six-month check-up" : "Recall list", caption: "Patients due a check-up", value: num(RECALLS), icon: ClipboardPulseIcon },
  { title: "Claims", caption: "Waiting on the insurer", value: num(7 * SCALE), icon: ShieldCheckIcon },
];

const SECTIONS = ["Overview", "Recalls", "Schedule", "Claims", "Supplies"];

/* ---------------------------------------------------------------- pieces */

const H2 = ({ children }: { children: ReactNode }) => <CardTitle level={2}>{children}</CardTitle>;

const Count = ({ value }: { value: number }) => <AnimatedNumber value={value} format={isBig(value) ? COUNT_SHORT : undefined} />;

function Big({ children, className = "text-display-sm", title }: { children: ReactNode; className?: string; title?: string }) {
  const booting = useContext(Loading);
  return (
    <Skeleton isLoaded={!booting} className="h-9 w-24 rounded-item">
      <span className={`block truncate tabular-nums text-fg ${className}`} title={title}>{children}</span>
    </Skeleton>
  );
}

/* A change against an earlier period. Colour says good or bad; the words say which way it moved. */
function Delta({ value, good, tail }: { value: number; good: boolean; tail: string }) {
  const Icon = value >= 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-tertiary">
      <span className={`inline-flex shrink-0 items-center gap-0.5 text-caption-strong tabular-nums ${good ? "text-status-success-text" : "text-status-danger-text"}`}>
        <Icon className="size-3.5" aria-hidden /><span className="sr-only">{value >= 0 ? "up" : "down"}</span>{num(Math.abs(value))}
      </span>
      <span className="truncate" title={tail}>{tail}</span>
    </span>
  );
}

const Swatch = ({ color }: { color: string }) => <span className="size-2.5 shrink-0 rounded-xs" style={{ background: color }} />;

const IconTile = ({ icon: Icon }: { icon: IconComponent }) => (
  <span className="grid size-10 shrink-0 place-items-center rounded-control-md bg-accent-600/15"><Icon className="size-5 text-action-tertiary-fg" aria-hidden /></span>
);

/* Shows `value` after the old view has faded out, so a swap cross-fades instead of snapping. */
function useSwap<T>(value: T) {
  const [shown, setShown] = useState(value);
  const leaving = !Object.is(value, shown);
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setShown(value), duration.base * 1000);
    return () => window.clearTimeout(t);
  }, [value, leaving]);
  return [shown, leaving] as const;
}
const swapClass = (leaving: boolean) => `${SWAP} ${leaving ? "opacity-0 blur-enter" : "opacity-100 blur-none"}`;

/* After a swap replaces the control that had focus, hand focus to the first control of the new view. */
function useFocusAfterSwap(shown: unknown, selector = "button, input") {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (document.activeElement && document.activeElement !== document.body) return;
    ref.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [shown, selector]);
  return ref;
}

const ListSkeleton = ({ rows, tall = false }: { rows: number; tall?: boolean }) => (
  <ul aria-hidden>
    {Array.from({ length: rows }, (_, i) => (
      <li key={i} className={`flex items-center gap-3 px-3 ${tall ? "py-5" : "py-3"} ${i ? "border-t border-line" : ""}`}>
        <Skeleton className="size-10 shrink-0 rounded-control-md" />
        <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3.5 w-2/5 rounded-item" /><Skeleton className="h-3 w-3/5 rounded-item" /></div>
      </li>
    ))}
  </ul>
);

/* ----------------------------------------------------------- recall draft */

const TINTS = [1, 3, 4];

function RecallDraft() {
  const [state, setState] = useState<"draft" | "sent" | "dismissed">("draft");
  const [shown, leaving] = useSwap(state);
  const ref = useFocusAfterSwap(shown);
  return (
    <Card variant="framed">
      <CardHeader title={<H2>Recall draft</H2>} action={<Chip variant="compact" color="cyan">Recall agent</Chip>} />
      <CardPanel className="p-4">
        <div ref={ref} className={`flex min-h-37 flex-col justify-center ${swapClass(leaving)}`}>
          {shown === "draft" ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar size="md" color="blue" initials="JB" alt="" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-body-sm-strong text-fg" title="Jonas Berg">Jonas Berg</span>
                  <span className="truncate text-caption text-fg-tertiary" title="Last visit 14 months ago">Last visit 14 months ago</span>
                </div>
              </div>
              <p className="flex gap-2 text-body-sm text-fg-secondary">
                <SparkleIcon className="mt-0.5 size-4 shrink-0 text-action-tertiary-fg" aria-hidden />
                <span>Hi Jonas, it's been a while. Thursday at <strong className="text-body-sm-strong text-fg">3:15 pm</strong> is open with <strong className="text-body-sm-strong text-fg">Dr. Rahman</strong>. Shall we book it for you?</span>
              </p>
              <div className="flex gap-2">
                <Button variant="primary" size="sm" leadingIcon={MailIcon} className="flex-1" onPress={() => setState("sent")}>Send email</Button>
                <Button variant="secondary" size="sm" onPress={() => setState("dismissed")}>Dismiss</Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3" role="status">
              <IconTile icon={shown === "sent" ? CheckIcon : CloseIcon} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-body-sm-strong text-fg">{shown === "sent" ? "Email sent to Jonas" : "Draft dismissed"}</span>
                <span className="text-caption text-fg-tertiary">{shown === "sent" ? "We'll tell you when he replies." : "Jonas stays on the recall list."}</span>
              </div>
              <Button variant="secondary" size="sm" onPress={() => setState("draft")}>Undo</Button>
            </div>
          )}
        </div>
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------------- queue */

function Queue() {
  const booting = useContext(Loading);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  /* Filter and search go through the same swap, so the list fades whichever one changed. */
  const [shown, leaving] = useSwap(`${filter}\n${query.trim().toLowerCase()}`);
  const [f = "all", q = ""] = shown.split("\n");
  const rows = QUEUE.filter((p) => (f === "all" || p.status.toLowerCase() === f) && (!q || p.name.toLowerCase().includes(q)));
  const top = useRef<HTMLDivElement>(null);
  const clear = () => { setQuery(""); setFilter("all"); top.current?.querySelector("input")?.focus(); };
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Patient queue</H2>} action={<Chip variant="compact" color="neutral">{WAITING} waiting</Chip>} />
      <div ref={top} className="flex flex-col gap-2 px-1 pb-2">
        <SearchField aria-label="Search for a patient" placeholder="Search for a patient" value={query} onChange={setQuery} />
        <SegmentedControl aria-label="Queue filter" selectedKeys={[filter]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setFilter(String(v)); }}>
          <SegmentedControlItem id="all">All</SegmentedControlItem>
          <SegmentedControlItem id="waiting">Waiting</SegmentedControlItem>
          <SegmentedControlItem id="booked">Booked</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <CardPanel className="flex-1">
        {booting ? <ListSkeleton rows={QUEUE.length} tall /> : (
          <div className={`flex min-h-106 animate-reveal flex-col xl:h-full ${swapClass(leaving)}`} aria-live="polite">
            <p className="sr-only">{rows.length} {rows.length === 1 ? "patient" : "patients"} shown</p>
            {rows.length === 0 ? (
              <EmptyState size="sm" icon={UsersIcon} title="No one matches" description="Try another name, or clear the search." headingLevel={3} actions={<Button variant="secondary" size="sm" onPress={clear}>Clear search</Button>} />
            ) : (
              <ul className="flex flex-col gap-1 p-1">
                {rows.map((p, i) => (
                  <li key={p.token} className="bui-card-inset flex items-center gap-3 px-3 py-3" style={{ backgroundColor: `color-mix(in oklab, var(--ds-color-chart-${TINTS[p.token % TINTS.length]}) 16%, transparent)` }}>
                    <Avatar size="md" color={p.color} initials={p.initials} alt="" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-body-sm-strong text-fg" title={p.name}>{p.name}</span>
                      <span className="truncate text-caption text-fg-secondary" title={p.treatment}>{p.treatment}</span>
                      <span className="flex items-center gap-1.5 text-caption text-fg-secondary">
                        <Chip variant="compact" color={p.status === "Waiting" ? "lime" : "neutral"}>{p.status}</Chip>
                        <span className="truncate tabular-nums" title={`Number ${p.token}, ${p.time}`}>No. {p.token}, {p.time}</span>
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center">
                      <IconButton variant="ghost" size="sm" icon={MailIcon} aria-label={`Email ${p.name}`} tooltip="Email" />
                      <IconButton variant="ghost" size="sm" icon={MaximizeIcon} aria-label={`Open ${p.name}'s record`} tooltip="Open record" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {rows.length > 0 && <p className="mt-auto border-t border-line px-4 py-3 text-caption text-fg-secondary">End of the queue. {rows.length} {rows.length === 1 ? "patient" : "patients"} in this view.</p>}
          </div>
        )}
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------------ kpis */

function Kpis() {
  const booting = useContext(Loading);
  return (
    <Card variant="framed">
      <div className="grid grid-cols-1 gap-1 md:grid-cols-3">
        {KPIS.map((k) => {
          const share = pct(k.value, k.of);
          return (
            <CardPanel key={k.label} className="flex min-w-0 flex-col gap-3 p-4">
              <div className="flex flex-col gap-1">
                <h2 className="truncate text-caption text-fg-tertiary" title={k.label}>{k.label}</h2>
                <Big className="text-display-md" title={num(k.value)}><Count value={k.value} /></Big>
                <Delta value={k.delta} good={k.good} tail={k.versus} />
              </div>
              <div className="flex flex-col gap-1.5 border-t border-line pt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-caption">
                  <span className="text-fg-secondary">{k.meter}</span>
                  <span className="tabular-nums text-fg"><span className="text-caption-strong">{share}%</span> <span className="text-fg-tertiary">({num(k.value)} of {num(k.of)})</span></span>
                </div>
                <div style={{ ["--ds-color-progress-fill" as string]: k.fill }}><ProgressBar aria-label={k.meter} size="sm" value={booting ? 0 : share} maxValue={100} valueLabel={`${share}%`} /></div>
              </div>
            </CardPanel>
          );
        })}
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------- calendar */

function Appointments() {
  const booting = useContext(Loading);
  const [day, setDay] = useState<CalendarDate>(TODAY);
  const [focused, setFocused] = useState<CalendarDate>(TODAY);
  const [shown, leaving] = useSwap(day);
  const s = dayStats(shown);
  const when = shown.compare(TODAY);
  const rows = [
    { label: "Completed", value: s.done, color: "var(--ds-color-chart-1)" },
    { label: when === 0 ? "Still to come" : "Booked ahead", value: s.toCome, color: "var(--ds-color-chart-4)" },
    { label: "Cancelled", value: s.cancelled, color: "var(--ds-color-chart-2)" },
  ];
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Appointments calendar</H2>} action={<Button variant="secondary" size="sm" onPress={() => { setDay(TODAY); setFocused(TODAY); }}>Today</Button>} />
      <CardPanel className="flex flex-1 flex-wrap content-start items-start gap-x-6 gap-y-4 p-4">
        <Calendar aria-label="Appointments" value={day} onChange={(d) => setDay(d as CalendarDate)} focusedValue={focused} onFocusChange={(d) => setFocused(d as CalendarDate)} isDateUnavailable={isClosed} className="shrink-0 border-0 bg-transparent p-0" />
        <div className="flex min-w-36 flex-1 flex-col gap-3" aria-live="polite">
          {booting ? <Skeleton className="h-52 w-full rounded-item" /> : (
            <div className={`flex animate-reveal flex-col gap-3 ${swapClass(leaving)}`}>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-body-sm-strong text-fg">{longDate(shown)}</h3>
                <span className="text-caption text-fg-tertiary">{when === 0 ? "Today" : when < 0 ? "Past day" : "Coming up"}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="tabular-nums text-fg"><span className="text-title-lg-strong">{num(s.booked)}</span> <span className="text-body-sm text-fg-secondary">of {num(SLOTS)} booked</span></span>
                <ProgressBar aria-label="Slots booked" size="sm" value={s.booked} maxValue={SLOTS} />
              </div>
              <ul className="flex flex-col">
                {rows.map((r, i) => (
                  <li key={r.label} className={`flex items-center gap-2 py-2 text-body-sm ${i ? "border-t border-line" : ""}`}>
                    <Swatch color={r.color} />
                    <span className="min-w-0 flex-1 truncate text-fg-secondary" title={r.label}>{r.label}</span>
                    <span className="shrink-0 tabular-nums text-fg">{num(r.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardPanel>
      <p className="px-3 pt-2 text-caption text-fg-secondary">Closed on Sundays, shown struck through. Pick a day to see its bookings.</p>
    </Card>
  );
}

/* ----------------------------------------------------------------- calls */

const CHART_MARGIN = { top: 8, right: 12, bottom: 0, left: 0 };
const TICK = { fill: C.quiet, fontSize: 12 };
const LINE_PAD = { left: 12, right: 12 };
const DOT = { r: 4 };
const CURSOR = { stroke: C.quiet, strokeDasharray: "3 3" };
const tipCalls = (n: number) => `${num(n)} calls`;
const axisCount = (n: number) => new Intl.NumberFormat("en-US", COUNT_SHORT).format(n);

/* Memoised so that nothing but a change of data redraws the lines. */
const CallsChart = memo(function CallsChart({ rows }: { rows: CallRow[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart accessibilityLayer={false} data={rows} margin={CHART_MARGIN}>
        <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="3 4" />
        <XAxis dataKey="t" {...quietAxis} tick={TICK} padding={LINE_PAD} minTickGap={16} />
        <YAxis {...quietAxis} width={40} tick={TICK} tickFormatter={axisCount} />
        <Tooltip content={<ChartTooltip formatValue={tipCalls} />} cursor={CURSOR} />
        <Line animationDuration={DRAW} animationEasing="ease-out" dataKey="ai" name="Answered by AI" type="monotone" stroke={C.ai} strokeWidth={2.5} dot={false} activeDot={DOT} />
        <Line animationDuration={DRAW} animationEasing="ease-out" dataKey="staff" name="Answered by staff" type="monotone" stroke={C.staff} strokeWidth={2} dot={false} activeDot={DOT} />
        <Line animationDuration={DRAW} animationEasing="ease-out" dataKey="missed" name="Missed" type="monotone" stroke={C.missed} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={DOT} />
      </LineChart>
    </ResponsiveContainer>
  );
});

function Calls() {
  const booting = useContext(Loading);
  const [range, setRange] = useState("today");
  const [shownRange, leaving] = useSwap(range);
  const c = CALLS[range]!;
  const words = CALLS[shownRange]!;
  const sum = (k: "ai" | "staff" | "missed") => c.rows.reduce((a, r) => a + r[k], 0);
  const ai = sum("ai");
  const all = ai + sum("staff") + sum("missed");
  const change = pct(ai - c.before, c.before);
  const legend = [
    { name: "Answered by AI", value: ai, color: C.ai },
    { name: "Answered by staff", value: sum("staff"), color: C.staff },
    { name: "Missed", value: sum("missed"), color: C.missed },
  ];
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title={<H2>AI call performance</H2>}
        action={
          <Select aria-label="Call range" size="sm" className="w-36" selectedKey={range} onSelectionChange={(k) => { if (k) setRange(String(k)); }}>
            <SelectItem id="today">Today</SelectItem>
            <SelectItem id="previous">Previous day</SelectItem>
          </Select>
        }
      />
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-3 pb-3">
        <div className="flex min-w-0 flex-col">
          <span className={`text-caption text-fg-secondary ${swapClass(leaving)}`}>Calls answered by AI, {words.label}</span>
          <Big title={num(ai)}><Count value={ai} /></Big>
        </div>
        <div className="flex min-w-0 flex-col items-end gap-0.5 text-caption text-fg-secondary">
          <span className="inline-flex items-center gap-1">
            <span className={`inline-flex items-center gap-0.5 text-caption-strong tabular-nums ${change >= 0 ? "text-status-success-text" : "text-status-danger-text"}`}>
              {change >= 0 ? <ArrowUpIcon className="size-3.5" aria-hidden /> : <ArrowDownIcon className="size-3.5" aria-hidden />}
              <span className="sr-only">{change >= 0 ? "up" : "down"}</span>
              <span><AnimatedNumber value={Math.abs(change)} format={{ maximumFractionDigits: 1 }} />%</span>
            </span>
            <span className={swapClass(leaving)}>{words.versus}</span>
          </span>
          <span className="tabular-nums"><AnimatedNumber value={Math.round((ai / all) * 100)} />% of <Count value={all} /> calls</span>
        </div>
      </div>
      <CardPanel className="flex flex-1 flex-col">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-4 pt-3 text-caption text-fg-secondary">
          {legend.map((l) => <li key={l.name} className="flex items-center gap-1.5"><Swatch color={l.color} />{l.name} <span className="text-caption-strong tabular-nums text-fg"><Count value={l.value} /></span></li>)}
        </ul>
        <div className="relative h-60 shrink-0 lg:h-auto lg:min-h-60 lg:flex-1" role="img" aria-label={`Line chart of calls by hour, ${c.label}: ${legend.map((l) => `${l.name} ${num(l.value)}`).join(", ")}.`}>
          {booting ? <Skeleton className="absolute inset-x-4 top-3 bottom-3 h-auto w-auto rounded-item" /> : <div className="absolute inset-x-1 top-2 bottom-2 animate-reveal"><CallsChart rows={c.rows} /></div>}
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- impact */

function Impact() {
  const booting = useContext(Loading);
  const [range, setRange] = useState("month");
  const d = IMPACT[range]!;
  const hours = d.tasks.reduce((a, t) => a + t.hours, 0);
  const cost = hours * RATE;
  const stats: { label: string; node: ReactNode; title: string }[] = [
    { label: "Hours given back", node: <><Count value={hours} /><span className="text-title-sm text-fg-secondary"> hrs</span></>, title: `${num(hours)} hours` },
    { label: `Staff cost saved, at $${RATE} an hour`, node: <AnimatedNumber value={cost} format={isBig(cost) ? USD_SHORT : USD} />, title: usd(cost) },
    { label: "No-shows prevented", node: <Count value={d.noShows} />, title: num(d.noShows) },
  ];
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title={<H2>AI automation impact</H2>}
        action={
          <Select aria-label="Impact range" size="sm" className="w-32" selectedKey={range} onSelectionChange={(k) => { if (k) setRange(String(k)); }}>
            <SelectItem id="month">30 days</SelectItem>
            <SelectItem id="week">7 days</SelectItem>
          </Select>
        }
      />
      <>
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 px-3 pb-3 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col">
              <Big title={s.title}>{s.node}</Big>
              <span className="text-caption text-fg-secondary">{s.label}</span>
            </div>
          ))}
        </div>
        <CardPanel className="flex-1 p-4">
          <h3 className="pb-3 text-body-sm-strong text-fg">Hours saved by task</h3>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-4">
            {d.tasks.map((t) => (
              <li key={t.name} className="flex min-w-0 flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-body-sm">
                  <span className="min-w-0 truncate text-fg" title={t.name}>{t.name}</span>
                  <span className="shrink-0 tabular-nums text-fg-secondary"><Count value={t.hours} /> hrs</span>
                </div>
                <div style={{ ["--ds-color-progress-fill" as string]: t.fill }}><ProgressBar aria-label={`${t.name}: share of hours saved`} size="sm" value={booting ? 0 : t.hours} maxValue={hours} /></div>
              </li>
            ))}
          </ul>
        </CardPanel>
      </>
    </Card>
  );
}

/* --------------------------------------------------------------- reports */

function Reports() {
  const booting = useContext(Loading);
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Reports and insights</H2>} action={<Button variant="secondary" size="sm" leadingIcon={PlusIcon}>New report</Button>} />
      <CardPanel className="flex-1">
        {booting ? <ListSkeleton rows={REPORTS.length} /> : (
          <ul className="animate-reveal">
            {REPORTS.map((r, i) => (
              <li key={r.title} className={`flex items-center gap-3 px-3 py-3 ${ROW} ${i ? "border-t border-line" : ""}`}>
                <IconTile icon={r.icon} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-sm-strong text-fg" title={r.title}>{r.title}</span>
                  <span className="truncate text-caption text-fg-tertiary" title={r.caption}>{r.caption}</span>
                </div>
                <span className="shrink-0 text-title-sm-strong tabular-nums text-fg">{r.value}</span>
                <IconButton variant="ghost" size="sm" icon={ArrowUpRightIcon} aria-label={`Open ${r.title}`} tooltip="Open report" />
              </li>
            ))}
          </ul>
        )}
      </CardPanel>
      <p className="px-3 pt-2 text-caption text-fg-secondary">Reports refresh every morning at 6 am.</p>
    </Card>
  );
}

/* ----------------------------------------------------------------- page */

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  /* The new theme spreads from the switch, as a view transition. */
  const pick = (next: "light" | "dark") => {
    const r = ref.current?.getBoundingClientRect();
    setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };
  return (
    <div ref={ref}>
      <SegmentedControl aria-label="Theme" selectedKeys={[resolvedTheme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) pick(v as "light" | "dark"); }}>
        <SegmentedControlItem id="light" aria-label="Light"><SunIcon className="size-4" /></SegmentedControlItem>
        <SegmentedControlItem id="dark" aria-label="Dark"><MoonIcon className="size-4" /></SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

function TopBar() {
  const [cur, setCur] = useState("Overview");
  return (
    <header className="mx-auto flex w-full max-w-screen-2xl items-center gap-3 px-4 pt-5 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-control-sm bg-fg text-canvas"><ToothIcon className="size-5" aria-hidden /></span>
        <span className="sr-only text-title-sm-strong text-fg sm:not-sr-only">Pearl</span>
      </div>
      <nav aria-label="Main" className="hidden min-w-0 rounded-panel bg-surface p-1 ring ring-inset ring-line lg:block">
        <PillTabList aria-label="Sections">
          {SECTIONS.map((n) => (
            <PillTab key={n} variant="gray" isSelected={cur === n} onSelect={() => setCur(n)}>
              {n}{n === "Recalls" && <Chip variant="compact" color="neutral" className="ms-1">{num(RECALLS)}</Chip>}
            </PillTab>
          ))}
        </PillTabList>
      </nav>
      <Select aria-label="Section" size="sm" className="w-32 lg:hidden" selectedKey={cur} onSelectionChange={(k) => { if (k) setCur(String(k)); }}>
        {SECTIONS.map((n) => <SelectItem key={n} id={n}>{n}</SelectItem>)}
      </Select>
      <div className="ms-auto flex shrink-0 items-center gap-2 lg:justify-self-end">
        <ThemeSwitch />
        <IconButton variant="secondary" icon={BellIcon} aria-label="Notifications" className="hidden sm:inline-flex" tooltip="Notifications" />
        <IconButton variant="secondary" icon={SettingsIcon} aria-label="Settings" className="hidden sm:inline-flex" tooltip="Settings" />
        <Avatar size="sm" color="lime" initials="SR" alt="Dr. Sana Rahman" className="ms-1" />
      </div>
    </header>
  );
}

function Page() {
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 900);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <Loading.Provider value={booting}>
      <div className="flex min-h-screen flex-col bg-canvas text-fg">
        <TopBar />
        <main className="mx-auto flex w-full max-w-screen-2xl min-w-0 flex-col gap-4 px-4 py-6 sm:px-6">
          <h1 className="sr-only">Overview</h1>
          {/* Queue and recall run down the left from under the logo; numbers lead the right column. Below xl everything stacks in the same order. */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="min-w-0 xl:flex-1"><Queue /></div>
              <div className="min-w-0"><RecallDraft /></div>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <Kpis />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(31.75rem,1fr)]">
                <div className="min-w-0 md:col-span-2 xl:col-span-1"><Calls /></div>
                <div className="min-w-0 md:col-span-2 xl:col-span-1"><Appointments /></div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:flex-1 xl:grid-cols-5">
                <div className="min-w-0 xl:col-span-3"><Impact /></div>
                <div className="min-w-0 xl:col-span-2"><Reports /></div>
              </div>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-caption text-fg-secondary"><BotSparkleIcon className="size-4" aria-hidden />{longDate(TODAY)}, 2:00 pm. 4 agents running. Sample data for a design demo; the clinic and people are made up.</p>
        </main>
      </div>
    </Loading.Provider>
  );
}

const START = params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme={START} storageKey={null} defaultAccent="teal" accentStorageKey={null}>
      <EmbedTheme />
      <Page />
    </ThemeProvider>
  </StrictMode>,
);
