import "@fontsource-variable/inter";
import "../src/styles.css";
import { useEmbedTheme } from "./embed";
import { createContext, memo, StrictMode, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AirplaneIcon, ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, BarChartIcon, BellIcon, BoltIcon, BookOpenIcon, BuildingIcon, CarIcon, CreditCardPlusIcon,
  DashboardIcon, HandCoinIcon, HeadphonesIcon, HistoryIcon, LineChartIcon, MoonIcon, MoreHorizontalIcon, PiggyBankIcon, PlusIcon, SendIcon,
  ShieldCheckIcon, SlidersIcon, SunIcon, SwapHorizontalIcon, TrendUpIcon, UserIcon, WalletArrowDownIcon, WalletIcon,
  AnimatedNumber, Avatar, Button, Card, CardHeader, CardPanel, CardTitle, ChartTooltip, Chip, EmptyState, IconButton, ProgressBar, SearchField,
  SegmentedControl, SegmentedControlItem, Select, SelectItem, SideNavigation, Skeleton, ThemeProvider, Tooltip as DsTooltip, TooltipTrigger,
  duration, quietAxis,
  type IconComponent,
} from "@agenticuix/react";

/* Cawar, option A (standard corners). Emerald accent; spending and categories use the chart series tokens. */
document.documentElement.dataset.shape = "cawar";
document.documentElement.dataset.radius = "standard";
/* One data palette for both themes: each series keeps its hue and step in light and dark. */
const SERIES_TOKENS: Record<string, string> = {
  "--ds-color-chart-1": "var(--ds-color-teal-600)",
  "--ds-color-chart-2": "var(--ds-color-terracotta-600)",
  "--ds-color-chart-3": "var(--ds-color-yellow-700)",
  "--ds-color-chart-4": "var(--ds-color-sky-600)",
  "--ds-color-chart-5": "var(--ds-color-purple-600)",
  "--ds-color-chart-6": "var(--ds-color-emerald-600)",
};
for (const [k, v] of Object.entries(SERIES_TOKENS)) document.documentElement.style.setProperty(k, v);

const C = {
  savings: "var(--ds-color-accent-600)",
  expenses: "var(--ds-color-chart-2)",
  income: "var(--ds-color-text-secondary)",
  quiet: "var(--ds-color-text-tertiary)",
  grid: "var(--ds-color-border-default)",
  track: "var(--ds-color-chart-track)",
};
const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
const HOVER = "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
const FADE = "transition-[opacity,filter] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
/* Chart entrances use the movement token, in milliseconds for recharts. */
const DRAW = duration.move * 1000;

const params = new URLSearchParams(location.search);
const SCALE = Number(params.get("scale")) || 1;
const LONG = params.has("long");
const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const USD_SHORT = { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
const isBig = (n: number) => Math.abs(n) >= 1_000_000;
const compact = (n: number) => new Intl.NumberFormat("en-US", USD_SHORT).format(n);
const money = (n: number) => (isBig(n) ? compact(n) : new Intl.NumberFormat("en-US", USD).format(n));

const Loading = createContext(false);

/* ------------------------------------------------------------------ data */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
/* Each day: what came in, and what went out. What is left over was saved. */
const WEEK = ([[380, 210], [420, 180], [560, 260], [700, 460], [610, 300], [820, 390], [900, 340]] as const).map(([income, expenses], i) => ({
  day: DAYS[i]!,
  income: income * SCALE,
  expenses: expenses * SCALE,
  savings: (income - expenses) * SCALE,
}));

const INCOME = 15000 * SCALE;
const EXPENSES = 6700 * SCALE;
const SAVED = INCOME - EXPENSES;
const SAVED_SHARE = Math.round((SAVED / INCOME) * 100);

const STATS = [
  { label: "Total income", value: INCOME, change: 5.1, good: true },
  { label: "Total expenses", value: EXPENSES, change: 15.5, good: false },
  { label: "Saved balance", value: SAVED, change: 20.7, good: true },
];

const COST_NAMES = [
  { name: "Housing", color: "var(--ds-color-chart-2)" },
  { name: "Debt payments", color: "var(--ds-color-chart-3)" },
  { name: "Food", color: "var(--ds-color-chart-5)" },
  { name: LONG ? "Transportation, fuel, parking and every kind of ticket" : "Transportation", color: "var(--ds-color-chart-4)" },
  { name: "Healthcare", color: "var(--ds-color-chart-1)" },
  { name: "Investments", color: "var(--ds-color-chart-6)" },
  { name: "Other", color: "var(--ds-color-text-tertiary)" },
];
/* Share of the month's spending by category, in percent. Each row adds up to 100. */
const COST_MONTHS: Record<string, { total: number; shares: number[] }> = {
  dec: { total: EXPENSES, shares: [18, 7, 6, 9, 10, 17, 33] },
  nov: { total: 5800 * SCALE, shares: [21, 8, 7, 8, 6, 18, 32] },
};

const GOALS: { name: string; saved: number; target: number; left: string; icon: IconComponent }[] = [
  { name: "Reserve", saved: 7000, target: 10000, left: "4 months to go", icon: ShieldCheckIcon },
  { name: LONG ? "Travel to the mountains with the whole family next summer" : "Travel", saved: 2500, target: 4000, left: "3 months to go", icon: AirplaneIcon },
  { name: "Car", saved: 1600, target: 20000, left: "3 years 6 months to go", icon: CarIcon },
  { name: "Home", saved: 8300, target: 70000, left: "5 years 8 months to go", icon: BuildingIcon },
].map((g) => ({ ...g, saved: g.saved * SCALE, target: g.target * SCALE }));

const PEOPLE = [
  { name: "Dev", initials: "DK", color: "blue" as const },
  { name: "Elli", initials: "EM", color: "pink" as const },
  { name: "Leo", initials: "LS", color: "lime" as const },
  { name: "Amara", initials: "AO", color: "neutral" as const },
  { name: "Ann", initials: "AN", color: "pink" as const },
];

/* `age` is days before today, for the range filter. */
const HISTORY: { name: string; date: string; age: number; amount: number; status: string; note?: string }[] = [
  { name: "Dividend payout", date: "5 Dec", age: 2, amount: 1100, status: "Completed" },
  { name: LONG ? "Corporate subscriptions for the design and research teams" : "Corporate subscriptions", date: "5 Dec", age: 2, amount: -6400, status: "Declined", note: "over the card limit" },
  { name: "Index fund investment", date: "3 Dec", age: 4, amount: -900, status: "Completed" },
  { name: "Consulting services", date: "1 Dec", age: 6, amount: -2100, status: "Completed" },
  { name: "Equipment purchase", date: "27 Nov", age: 10, amount: -1700, status: "Completed" },
  { name: "Elli Marsh", date: "21 Nov", age: 16, amount: 600, status: "Completed" },
].map((h) => ({ ...h, amount: h.amount * SCALE }));

const NAV = [
  { items: [
    { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
    { id: "accounts", label: "Accounts", icon: UserIcon },
    { id: "transactions", label: "Transactions", icon: SwapHorizontalIcon, items: [
      { id: "history", label: "History", badge: 19 },
      { id: "integration", label: "Integration" },
      { id: "reports", label: "Reports" },
    ] },
    { id: "cashflow", label: "Cash flow", icon: WalletIcon },
    { id: "budget", label: "Budget", icon: PiggyBankIcon },
    { id: "investments", label: "Investments", icon: TrendUpIcon },
  ] },
  { title: "Help", items: [
    { id: "learning", label: "Learning center", icon: BookOpenIcon },
    { id: "support", label: "Support", icon: HeadphonesIcon },
  ] },
];

/* ---------------------------------------------------------------- pieces */

const H2 = ({ children }: { children: ReactNode }) => <CardTitle level={2}>{children}</CardTitle>;

function Delta({ value, good = true, tail }: { value: number; good?: boolean; tail?: string }) {
  const Icon = value >= 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-tertiary">
      <span className={`inline-flex shrink-0 items-center gap-0.5 text-caption-strong tabular-nums ${good ? "text-status-success-text" : "text-status-danger-text"}`}>
        <Icon className="size-3.5" aria-hidden /><span className="sr-only">{value >= 0 ? "up" : "down"}</span>{Math.abs(value)}%
      </span>
      {tail && <span className="truncate">{tail}</span>}
    </span>
  );
}

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return <TooltipTrigger delay={300}>{children}<DsTooltip>{label}</DsTooltip></TooltipTrigger>;
}

/* A money amount that tweens when it changes, and goes compact from a million up. */
const Amount = ({ value }: { value: number }) => <AnimatedNumber value={value} format={isBig(value) ? USD_SHORT : USD} />;

function Big({ value, className = "text-display-sm" }: { value: number; className?: string }) {
  const booting = useContext(Loading);
  return (
    <Skeleton isLoaded={!booting} className="h-9 w-32 rounded-item">
      <span className={`block truncate tabular-nums text-fg ${className}`} title={money(value)}><Amount value={value} /></span>
    </Skeleton>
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
const SWAP = "transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none";

const ListSkeleton = ({ rows }: { rows: number }) => (
  <ul aria-hidden>
    {Array.from({ length: rows }, (_, i) => (
      <li key={i} className={`flex items-center gap-3 px-4 py-3 ${i ? "border-t border-line" : ""}`}>
        <Skeleton className="size-10 shrink-0 rounded-control-md" />
        <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3.5 w-2/5 rounded-item" /><Skeleton className="h-3 w-3/5 rounded-item" /></div>
      </li>
    ))}
  </ul>
);

/* --------------------------------------------------------------- balance */

/* The bars never change props, so recharts keeps their nodes and the dimming can ease.
   The wrapper sets one custom property for the lit day (the one under the pointer, else the chosen one);
   every other bar falls back to the dimmed value. Hover is a mouse-enter: it lights the day under the
   pointer, follows it through the gaps, and the chosen day comes back on leave (motion.md 18). */
const BAR_CELLS = WEEK.map((w) => ({ day: w.day, style: { fillOpacity: `var(--day-${w.day}, 0.3)` } as CSSProperties }));
const LIT = "duration-(--ds-motion-duration-moderate) ease-enter motion-reduce:transition-none";
const BAR_BOTTOM: [number, number, number, number] = [2, 2, 8, 8];
const BAR_TOP: [number, number, number, number] = [8, 8, 2, 2];
const CHART_MARGIN = { top: 8, right: 8, bottom: 0, left: 4 };
const LINE_PAD = { left: 16, right: 16 };
const DOT = { r: 4 };
const TICK = { fill: C.quiet, fontSize: 12 };
const axisMoney = (n: number) => compact(n);
const tipMoney = (n: number) => money(n);

/* Memoised: choosing a day must not re-render the bars, or recharts swaps their nodes and the dimming snaps. */
const WeekBars = memo(function WeekBars({ onPick, onHover }: { onPick: (day: string) => void; onHover: (day: string | null) => void }) {
  return (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart accessibilityLayer={false} data={WEEK} margin={CHART_MARGIN} barCategoryGap="26%" onMouseMove={(st) => { const l = st?.activeLabel; if (l !== undefined && l !== null) onHover(String(l)); }} onMouseLeave={() => onHover(null)}>
                      <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="3 4" />
                      <XAxis dataKey="day" {...quietAxis} tick={TICK} />
                      <YAxis {...quietAxis} width={48} tick={TICK} tickFormatter={axisMoney} />
                      <Tooltip content={<ChartTooltip formatValue={tipMoney} />} cursor={false} />
                      <Bar animationDuration={DRAW} dataKey="expenses" name="Spent" stackId="a" fill={C.expenses} radius={BAR_BOTTOM} className="cursor-pointer" onClick={(e) => { const dd = (e as unknown as { day?: string }).day; if (dd) onPick(dd); }}>
                        {BAR_CELLS.map((c) => <Cell key={c.day} style={c.style} className={`transition-[fill-opacity] ${LIT}`} />)}
                      </Bar>
                      <Bar animationDuration={DRAW} dataKey="savings" name="Saved" stackId="a" fill={C.savings} radius={BAR_TOP} className="cursor-pointer" onClick={(e) => { const dd = (e as unknown as { day?: string }).day; if (dd) onPick(dd); }}>
                        {BAR_CELLS.map((c) => <Cell key={c.day} style={c.style} className={`transition-[fill-opacity] ${LIT}`} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
  );
});

function Balance() {
  const booting = useContext(Loading);
  const [kind, setKind] = useState("bars");
  const [day, setDay] = useState("Wed");
  const [hoverDay, setHoverDay] = useState<string | null>(null);
  const d = WEEK.find((x) => x.day === day)!;
  const layer = (on: boolean) => `absolute inset-x-1 top-2 bottom-1 ${FADE} ${on ? "opacity-100 blur-none" : "pointer-events-none opacity-0 blur-xs"}`;
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title={<H2>Balance overview</H2>}
        action={
          <SegmentedControl aria-label="Chart type" selectedKeys={[kind]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setKind(String(v)); }}>
            <SegmentedControlItem id="bars" aria-label="Bars" tooltip="Bars" icon={BarChartIcon} />
            <SegmentedControlItem id="line" aria-label="Lines" tooltip="Lines" icon={LineChartIcon} />
          </SegmentedControl>
        }
      />
      <div className="flex flex-col px-3 pb-3">
        <span className="text-caption text-fg-tertiary">Available balance</span>
        <Big value={12450 * SCALE} className="text-display-md" />
      </div>
      <div className="grid flex-1 grid-cols-1 gap-1 lg:grid-cols-[minmax(0,1fr)_13rem]">
        <CardPanel className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption tabular-nums text-fg-secondary">
              <span className="flex items-center gap-1.5">Income <span className="text-caption-strong text-fg"><Amount value={d.income} /></span></span>
              <span className="flex items-center gap-1.5"><Swatch color={C.expenses} />Spent <span className="text-caption-strong text-fg"><Amount value={d.expenses} /></span></span>
              <span className="flex items-center gap-1.5"><Swatch color={C.savings} />Saved <span className="text-caption-strong text-fg"><Amount value={d.savings} /></span></span>
            </div>
            <Select aria-label="Day" size="sm" className="w-24" selectedKey={day} onSelectionChange={(k) => { if (k) setDay(String(k)); }}>
              {DAYS.map((x) => <SelectItem key={x} id={x}>{x}</SelectItem>)}
            </Select>
          </div>
          <div className="relative h-64 shrink-0" style={{ [`--day-${hoverDay ?? day}`]: 1 } as CSSProperties}>
            {booting ? <Skeleton className="absolute inset-x-4 top-3 bottom-2 h-auto w-auto rounded-item" /> : (
              <div className="absolute inset-0 animate-reveal">
                <div className={`bui-chart-card ${layer(kind === "bars")}`} inert={kind !== "bars"} role="img" aria-label={`Bar chart of spending and savings for each day this week. ${day}: income ${money(d.income)}, spent ${money(d.expenses)}, saved ${money(d.savings)}.`}>
                  <WeekBars onPick={setDay} onHover={setHoverDay} />
                </div>
                <div className={layer(kind === "line")} inert={kind !== "line"} role="img" aria-label="Line chart of income, spending and savings for each day this week.">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart accessibilityLayer={false} data={WEEK} margin={CHART_MARGIN} onClick={(e) => { const l = (e as { activeLabel?: string } | null)?.activeLabel; if (l) setDay(String(l)); }}>
                      <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="3 4" />
                      <XAxis dataKey="day" {...quietAxis} tick={TICK} padding={LINE_PAD} />
                      <YAxis {...quietAxis} width={48} tick={TICK} tickFormatter={axisMoney} />
                      <Tooltip content={<ChartTooltip formatValue={tipMoney} />} cursor={false} />
                      <ReferenceLine x={day} stroke={C.quiet} strokeDasharray="3 3" />
                      <Line animationDuration={DRAW} dataKey="income" name="Income" type="monotone" stroke={C.income} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={DOT} />
                      <Line animationDuration={DRAW} dataKey="expenses" name="Spent" type="monotone" stroke={C.expenses} strokeWidth={2.25} dot={false} activeDot={DOT} />
                      <Line animationDuration={DRAW} dataKey="savings" name="Saved" type="monotone" stroke={C.savings} strokeWidth={2.25} dot={false} activeDot={DOT} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
          <p className="px-4 pb-3 text-caption text-fg-tertiary">Each bar is a day's income, split into what was spent and what was saved. Pick a day above or on the chart.</p>
        </CardPanel>
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 lg:grid-cols-1">
          {STATS.map((s) => (
            <CardPanel key={s.label} className="flex min-w-0 flex-col justify-center gap-1 px-4 py-3">
              <span className="truncate text-caption text-fg-tertiary">{s.label}</span>
              <Big value={s.value} className="text-title-lg-strong" />
              <Delta value={s.change} good={s.good} tail="from last month" />
            </CardPanel>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------- limit and tips */

function Limit() {
  const booting = useContext(Loading);
  const limit = 10000 * SCALE;
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Monthly spending limit</H2>} action={<Tip label="Change limit"><IconButton variant="ghost" size="sm" icon={SlidersIcon} aria-label="Change limit" /></Tip>} />
      <CardPanel className="flex flex-1 flex-col justify-center gap-3 p-4">
        <div className="[--ds-color-progress-fill:var(--ds-color-chart-2)]"><ProgressBar aria-label="Spent of monthly limit" size="lg" value={booting ? 0 : EXPENSES} maxValue={limit} /></div>
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="min-w-0 truncate tabular-nums text-fg"><span className="text-body-sm-strong">{money(EXPENSES)}</span> spent of {money(limit)}</span>
          <span className="shrink-0 tabular-nums text-fg-tertiary">{money(limit - EXPENSES)} left</span>
        </div>
      </CardPanel>
    </Card>
  );
}

function Tips() {
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Budget tip</H2>} action={<Chip variant="compact" color="lime">New</Chip>} />
      <CardPanel className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2 p-4">
        <IconTile icon={HandCoinIcon} />
        <div className="flex min-w-40 flex-1 flex-col gap-0.5">
          <h3 className="line-clamp-2 text-body-md-strong break-words text-fg">Get ready for tax season early</h3>
          <p className="line-clamp-2 text-body-sm text-fg-secondary">Set aside 10 to 15% of income for deductions now, so nothing lands at once.</p>
        </div>
        <Button variant="secondary" size="sm" trailingIcon={ArrowRightIcon} className="shrink-0">Read more</Button>
      </CardPanel>
    </Card>
  );
}

/* --------------------------------------------------------- cost analysis */

function Costs() {
  const booting = useContext(Loading);
  const [month, setMonth] = useState("dec");
  const [hover, setHover] = useState<string | null>(null);
  const m = COST_MONTHS[month]!;
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title={<H2>Cost analysis</H2>}
        action={
          <Select aria-label="Month" size="sm" className="w-32" selectedKey={month} onSelectionChange={(k) => { if (k) setMonth(String(k)); }}>
            <SelectItem id="dec">December</SelectItem>
            <SelectItem id="nov">November</SelectItem>
          </Select>
        }
      />
      <div className="flex flex-col px-3 pb-3">
        <span className="text-caption text-fg-tertiary">Total spent</span>
        <Big value={m.total} />
      </div>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4" onMouseLeave={() => setHover(null)}>
        {booting ? <Skeleton className="h-6 w-full rounded-item" /> : (
          <div className="flex h-6 animate-reveal gap-0.5 overflow-hidden rounded-control-xs" role="img" aria-label={`Spending by category: ${COST_NAMES.map((c, i) => `${c.name} ${m.shares[i]}%`).join(", ")}.`}>
            {COST_NAMES.map((c, i) => (
              <div key={c.name} title={`${c.name}, ${m.shares[i]}%`} onMouseEnter={() => setHover(c.name)} className={`h-full transition-[flex-grow,opacity] ${MOVE} ${hover && hover !== c.name ? "opacity-40" : "opacity-100"}`} style={{ flexGrow: m.shares[i], flexBasis: 0, background: c.color }} />
            ))}
          </div>
        )}
        <ul className="flex flex-col">
          {COST_NAMES.map((c, i) => (
            <li key={c.name} onMouseEnter={() => setHover(c.name)} className={`-mx-2 flex items-center gap-2 rounded-item px-2 py-1.5 text-body-sm hover:bg-fg/4 ${HOVER}`}>
              <Swatch color={c.color} />
              <span className="min-w-0 flex-1 truncate text-fg-secondary" title={c.name}>{c.name}</span>
              <span className="shrink-0 tabular-nums text-fg"><AnimatedNumber value={m.shares[i]!} />%</span>
            </li>
          ))}
        </ul>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------ financial health */

const GAUGE = [{ v: SAVED_SHARE }, { v: 100 - SAVED_SHARE }];
const GAUGE_MARGIN = { top: 0, right: 0, bottom: 0, left: 0 };

function Health() {
  const booting = useContext(Loading);
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Financial health</H2>} />
      <div className="flex flex-col gap-1 px-3 pb-3">
        <span className="text-caption text-fg-tertiary">Total savings</span>
        <Big value={15780 * SCALE} />
        <Delta value={17.5} tail="from last month" />
      </div>
      <CardPanel className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
        <div className="relative aspect-[2/1] w-full max-w-64" role="img" aria-label={`${SAVED_SHARE}% of this month's income saved.`}>
          {booting ? <Skeleton className="size-full rounded-item" /> : (
            <div className="size-full animate-reveal">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer={false} margin={GAUGE_MARGIN}>
                  <Pie data={GAUGE} dataKey="v" cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius="130%" outerRadius="190%" paddingAngle={3} cornerRadius={6} stroke="none" animationDuration={DRAW} rootTabIndex={-1}>
                    <Cell fill={C.savings} />
                    <Cell fill={C.track} />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-display-sm tabular-nums text-fg">{SAVED_SHARE}%</span>
            </div>
          )}
        </div>
        <p className="text-center text-caption text-fg-tertiary">of this month's income saved: {money(SAVED)} of {money(INCOME)}</p>
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------------- goals */

function Goals() {
  const booting = useContext(Loading);
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>Goal tracker</H2>} action={<Button variant="secondary" size="sm" leadingIcon={PlusIcon}>Add goal</Button>} />
      <CardPanel className="flex-1">
        {booting ? <ListSkeleton rows={GOALS.length} /> : (
          <ul className="animate-reveal">
            {GOALS.map((g, i) => (
              <li key={g.name} className={`flex items-center gap-3 px-4 py-3 hover:bg-fg/4 ${HOVER} ${i ? "border-t border-line" : ""}`}>
                <IconTile icon={g.icon} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="truncate text-body-sm-strong text-fg" title={g.name}>{g.name}</span>
                  <div className="[--ds-color-progress-fill:var(--ds-color-accent-600)]"><ProgressBar aria-label={`${g.name}: saved against target`} size="sm" value={g.saved} maxValue={g.target} /></div>
                  <div className="flex items-baseline justify-between gap-2 text-caption text-fg-tertiary">
                    <span className="shrink-0 tabular-nums"><span className="text-caption-strong text-fg">{money(g.saved)}</span> of {money(g.target)}</span>
                    <span className="min-w-0 truncate" title={g.left}>{g.left}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------ right rail */

const ACTIONS: { label: string; icon: IconComponent }[] = [
  { label: "Top up", icon: WalletArrowDownIcon },
  { label: "Send", icon: SendIcon },
  { label: "Request", icon: HandCoinIcon },
  { label: "History", icon: HistoryIcon },
  { label: "More", icon: MoreHorizontalIcon },
];

function MyCard() {
  return (
    <Card variant="framed" className="h-full">
      <CardHeader title={<H2>My card</H2>} action={<Button variant="secondary" size="sm" leadingIcon={CreditCardPlusIcon}>Add card</Button>} />
      <div className="bui-card-inset flex h-48 flex-col justify-between bg-accent-600 p-5 text-on-action">
        <div className="flex items-center justify-between text-body-sm-strong">
          <span>Debit card</span>
          <WalletIcon className="size-5" aria-hidden />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-title-sm-strong tabular-nums tracking-wide">•••• •••• •••• 7890</span>
          <div className="flex items-center justify-between gap-3 text-body-sm">
            <span className="min-w-0 truncate">Mihir Joshi</span>
            <span className="shrink-0 tabular-nums">03/30</span>
          </div>
        </div>
      </div>
      <CardPanel className="mt-1 flex flex-1 flex-col gap-4 p-4">
        <div className="grid grid-cols-5 gap-1">
          {ACTIONS.map((a) => (
            <div key={a.label} className="flex min-w-0 flex-col items-center gap-1.5">
              <IconButton icon={a.icon} aria-label={a.label} />
              <span className="max-w-full truncate text-caption text-fg-secondary" aria-hidden>{a.label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <h3 className="text-body-sm-strong text-fg">Quick payment</h3>
          <div className="grid grid-cols-5 gap-1">
            {PEOPLE.map((p) => (
              <div key={p.name} className="flex min-w-0 flex-col items-center gap-1.5">
                <Button variant="tertiary" size="md" aria-label={`Pay ${p.name}`} className="px-1 pointer-coarse:min-w-11 data-[hovered]:not-data-[pressed]:bg-fg/8 data-[pressed]:bg-fg/12">
                  <Avatar size="sm" color={p.color} initials={p.initials} alt="" />
                </Button>
                <span className="max-w-full truncate text-caption text-fg-secondary" aria-hidden>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </CardPanel>
    </Card>
  );
}

const TONE: Record<string, "lime" | "rose"> = { Completed: "lime", Declined: "rose" };
const RANGE_DAYS: Record<string, number> = { today: 0, week: 7, month: 30 };

function History() {
  const booting = useContext(Loading);
  const [range, setRange] = useState("month");
  const [shown, leaving] = useSwap(range);
  const rows = HISTORY.filter((h) => h.age <= RANGE_DAYS[shown]!);
  return (
    <Card variant="framed" className="h-full">
      <CardHeader
        title={<H2>Transaction history</H2>}
        action={
          <Select aria-label="History range" size="sm" className="w-28" selectedKey={range} onSelectionChange={(k) => { if (k) setRange(String(k)); }}>
            <SelectItem id="today">Today</SelectItem>
            <SelectItem id="week">7 days</SelectItem>
            <SelectItem id="month">30 days</SelectItem>
          </Select>
        }
      />
      <CardPanel className="flex-1">
        {booting ? <ListSkeleton rows={HISTORY.length} /> : (
          <div className={`${SWAP} ${leaving ? "opacity-0 blur-xs" : "opacity-100 blur-none"}`}>
            {rows.length === 0 ? (
              <EmptyState size="sm" icon={HistoryIcon} title="Nothing today yet" description="New payments show up here as soon as they go through." headingLevel={3} actions={<Button variant="secondary" size="sm" onPress={() => setRange("week")}>Show 7 days</Button>} />
            ) : (
              <ul>
                {rows.map((h, i) => (
                  <li key={h.name} className={`flex items-center gap-3 px-4 py-2.5 hover:bg-fg/4 ${HOVER} ${i ? "border-t border-line" : ""}`}>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-body-sm-strong text-fg" title={h.name}>{h.name}</span>
                      <span className="truncate text-caption text-fg-tertiary">{h.date}{h.note ? `, ${h.note}` : ""}</span>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5">
                      <span className={`text-body-sm-strong tabular-nums ${h.amount > 0 ? "text-status-success-text" : "text-fg"}`}>{h.amount > 0 ? "+" : "-"}{money(Math.abs(h.amount))}</span>
                      <Chip variant="compact" color={TONE[h.status]}>{h.status}</Chip>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardPanel>
      <div className="flex justify-end px-1 pt-2">
        <Button variant="secondary" size="sm" trailingIcon={ArrowRightIcon}>View all transactions</Button>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------- page */

function Sidebar() {
  const [cur, setCur] = useState("dashboard");
  const [promo, setPromo] = useState(true);
  return (
    <aside className="hidden w-60 shrink-0 p-3 lg:block">
      <div className="sticky top-16 flex flex-col gap-6">
        <SideNavigation aria-label="Main" sections={NAV} currentId={cur} onNavigate={(id, e) => { e.preventDefault(); setCur(id); }} />
        <div inert={!promo} className={`grid transition-[grid-template-rows,opacity] ${MOVE} ${promo ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="overflow-hidden">
            <Card variant="framed">
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="grid size-8 place-items-center rounded-control-xs bg-accent-600 text-on-action"><BoltIcon className="size-4" aria-hidden /></span>
                <Button variant="tertiary" size="xs" className="data-[hovered]:not-data-[pressed]:bg-fg/8 data-[pressed]:bg-fg/12" onPress={() => setPromo(false)}>Dismiss</Button>
              </div>
              <CardPanel className="flex flex-col gap-3 p-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-body-md-strong text-fg">Upgrade to Pro</h2>
                  <p className="text-caption text-fg-secondary">Full insights with deeper analytics and graphs.</p>
                </div>
                <Button variant="primary" size="sm">Upgrade now</Button>
              </CardPanel>
            </Card>
          </div>
        </div>
      </div>
    </aside>
  );
}

function TopBar({ theme, setTheme }: { theme: "light" | "dark"; setTheme: (t: "light" | "dark") => void }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface px-4 py-2">
      <div className="flex shrink-0 items-center gap-2.5 lg:w-56">
        <span className="grid size-9 place-items-center rounded-control-sm bg-accent-600 text-on-action"><PiggyBankIcon className="size-5" aria-hidden /></span>
        <span className="hidden text-title-sm-strong text-fg sm:inline">Sprout</span>
      </div>
      <SearchField aria-label="Quick search" placeholder="Quick search" className="hidden max-w-sm flex-1 md:block" />
      <div className="ms-auto flex shrink-0 items-center gap-2">
        <SegmentedControl aria-label="Theme" selectedKeys={[theme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTheme(v as "light" | "dark"); }}>
          <SegmentedControlItem id="light" aria-label="Light"><SunIcon className="size-4" /></SegmentedControlItem>
          <SegmentedControlItem id="dark" aria-label="Dark"><MoonIcon className="size-4" /></SegmentedControlItem>
        </SegmentedControl>
        <Tip label="Notifications"><IconButton variant="ghost" icon={BellIcon} aria-label="Notifications" className="hidden sm:inline-flex" /></Tip>
        <div className="flex items-center gap-3 rounded-control-md py-2 ps-2 pe-3 ring ring-inset ring-line">
          <Avatar size="sm" color="lime" initials="MJ" alt="" />
          <div className="hidden min-w-0 flex-col xl:flex">
            <span className="truncate text-body-sm-strong text-fg">Mihir Joshi</span>
            <span className="truncate text-caption text-fg-tertiary">Personal account</span>
          </div>
        </div>
        <Button variant="primary" size="md" leadingIcon={PlusIcon} className="hidden sm:inline-flex">Add widget</Button>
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
  const [theme, setTheme] = useState<"light" | "dark">(() => (params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light"));
  useEmbedTheme(setTheme);
  return (
    <ThemeProvider theme={theme} storageKey={null} defaultAccent="emerald" accentStorageKey={null}>
      <Loading.Provider value={booting}>
        <div className="flex min-h-screen flex-col bg-canvas text-fg">
          <TopBar theme={theme} setTheme={setTheme} />
          <div className="flex flex-1">
            <Sidebar />
            <main className="flex w-full min-w-0 flex-col gap-4 px-4 py-6 sm:px-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h1 className="text-title-lg-strong text-fg">Dashboard</h1>
                <p className="text-body-sm text-fg-tertiary">December 2026, updated today</p>
              </div>
              <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-4">
                  <Balance />
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Limit />
                    <Tips />
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <div className="min-w-0"><Costs /></div>
                    <div className="min-w-0"><Health /></div>
                    <div className="min-w-0 md:col-span-2 xl:col-span-1"><Goals /></div>
                  </div>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 2xl:flex 2xl:flex-col">
                  <div className="min-w-0"><MyCard /></div>
                  <div className="min-w-0 2xl:flex-1"><History /></div>
                </div>
              </div>
              <footer className="border-t border-line pt-4 pb-2 text-caption text-fg-tertiary">
                Sample data for a design demo. The people, accounts and amounts are made up.
              </footer>
            </main>
          </div>
        </div>
      </Loading.Provider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>);
