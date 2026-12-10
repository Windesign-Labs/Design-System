import { useMemo, useState } from "react";
import { Pressable } from "react-aria-components";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Sector, Tooltip, XAxis, YAxis } from "recharts";
import type { PieSectorShapeProps } from "recharts";
import {
  BankIcon, BasketballIcon, CloudIcon, CoffeeIcon, CreditCardIcon, TShirtIcon, MoreVerticalIcon, RefreshIcon, SmartphoneIcon, SofaIcon, TrophyIcon, WalletIcon,
  AnimatedNumber, Button, Card, CardPanel, CardTitle, ChartTooltip, Chip, IconButton, Menu, MenuItem, MenuTrigger, ProgressBar, ProgressCircle, Select, SelectItem,
  Tab, TabList, Tabs, cx, quietAxis, seriesColor, toast, useMarkFocus,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { USER } from "./data";
import { DRAW, Delta, HOVER, Tile, money, moneyFormat, num, shortMoney, swapClass, useGo, useSwap } from "./parts";

const params = new URLSearchParams(location.search);
const SCALE = Number(params.get("scale")) || 1;
const LONG = params.has("long");

const TICK = { fill: "var(--ds-color-text-tertiary)", fontSize: 12 };
const GRID = { vertical: false, stroke: "var(--ds-color-border-default)", strokeDasharray: "3 4" } as const;
const ACTIVE_DOT = { r: 4, strokeWidth: 2, stroke: "var(--ds-color-bg-surface)" };
const CURSOR = { stroke: "var(--ds-color-border-control)", strokeDasharray: "3 3" };
const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];

const H2 = ({ children, className }: { children: React.ReactNode; className?: string }) => <CardTitle level={2} className={cx("min-w-0 truncate", className)}>{children}</CardTitle>;
const Head = ({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) => (
  <div className="flex min-h-11 items-center justify-between gap-3 px-3 py-2">
    <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
  </div>
);

/* --------------------------------------------------------------- welcome */

const BADGE_GOAL = 50_000 * SCALE;
const BADGE_NOW = 36_000 * SCALE;

function Welcome() {
  const go = useGo();
  const share = Math.round((BADGE_NOW / BADGE_GOAL) * 100);
  return (
    <Card variant="framed" className="h-full">
      <div className="flex flex-col gap-3 px-3 pt-2 pb-3">
        <div className="flex min-w-0 flex-col gap-1">
          <H2 className="text-title-md-strong">Good morning, {USER.first}</H2>
          <p className="max-w-xl text-body-md text-pretty text-fg-secondary">Sales today are 72% above a usual Thursday. One more good week earns the next badge on your profile.</p>
        </div>
        <div><Button variant="secondary" size="sm" onPress={() => go("account")}>View profile</Button></div>
      </div>
      <CardPanel className="flex flex-1 items-center gap-4 p-4">
        <Tile icon={TrophyIcon} series={3} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="truncate text-body-md-strong text-fg">Top seller, December</span>
            <span className="text-caption tabular-nums text-fg-secondary">{money(BADGE_NOW)} of {money(BADGE_GOAL)}</span>
          </div>
          <ProgressBar aria-label="Progress to the next badge" size="sm" value={share} maxValue={100} valueLabel={`${share}%`} />
        </div>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------------ kpis */

type Kpi = { label: string; value: number; delta: number; icon: IconComponent; series: number; money?: boolean };
const KPIS: Kpi[] = [
  { label: LONG ? "Profit after returns and fees" : "Profit", value: 18_420 * SCALE, delta: 12.4, icon: WalletIcon, series: 2, money: true },
  { label: "Sales", value: 64_310 * SCALE, delta: 8.26, icon: BankIcon, series: 1, money: true },
  { label: "Payments", value: 9_875 * SCALE, delta: -3.1, icon: CreditCardIcon, series: 5, money: true },
  { label: "Transactions", value: 1_482 * SCALE, delta: 5.75, icon: RefreshIcon, series: 4 },
];

function KpiPair({ items }: { items: Kpi[] }) {
  return (
    <Card variant="framed" className="h-full">
      <div className="grid h-full grid-cols-2 gap-1">
        {items.map((k) => {
          const text = k.money ? money(k.value) : num(k.value);
          return (
            <CardPanel key={k.label} className="flex min-w-0 flex-col justify-between gap-4 p-4">
              <Tile icon={k.icon} series={k.series} />
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="truncate text-caption text-fg-tertiary" title={k.label}>{k.label}</h2>
                <span className="block truncate text-title-lg-strong tabular-nums text-fg" title={text}>
                  <AnimatedNumber value={k.value} format={k.money ? moneyFormat(k.value) : k.value >= 1_000_000 ? { notation: "compact", maximumFractionDigits: 1 } : {}} />
                </span>
                <Delta value={k.delta} tail="on Nov" />
              </div>
            </CardPanel>
          );
        })}
      </div>
    </Card>
  );
}

/* --------------------------------------------------------------- revenue */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YEARS: Record<string, number[]> = {
  "2026": [41, 44, 48, 46, 52, 55, 53, 58, 61, 60, 63, 64],
  "2025": [33, 31, 36, 40, 38, 43, 47, 45, 49, 52, 50, 55],
  "2024": [24, 27, 26, 30, 33, 31, 35, 38, 37, 41, 43, 42],
};
const yearTotal = (y: string) => YEARS[y]!.reduce((n, v) => n + v, 0) * 1000 * SCALE;
const REVENUE_KEYS = ["now", "before"];

function Revenue() {
  const [year, setYear] = useState("2026");
  const [shown, leaving] = useSwap(year);
  const before = String(Number(shown) - 1);
  const data = useMemo(() => MONTHS.map((m, i) => ({ m, now: YEARS[shown]![i]! * 1000 * SCALE, before: YEARS[before]![i]! * 1000 * SCALE })), [shown, before]);
  const total = yearTotal(shown);
  const last = yearTotal(before);
  const growth = ((total - last) / last) * 100;
  // One bar at a time: the bar under the pointer stays lit, the rest fade back, and the tooltip shows that bar alone.
  const focus = useMarkFocus(REVENUE_KEYS);
  return (
    <Card variant="framed" className="h-full">
      <Head
        action={
          <Select aria-label="Year" size="sm" selectedKey={year} onSelectionChange={(k) => k && setYear(String(k))} className="w-28">
            <SelectItem id="2026">2026</SelectItem>
            <SelectItem id="2025">2025</SelectItem>
          </Select>
        }
      >
        <H2>Total revenue</H2>
      </Head>
      <div className="grid flex-1 gap-1 md:grid-cols-3">
        <CardPanel className="flex min-w-0 flex-col md:col-span-2">
          <ul aria-label="Legend" className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pt-3 text-caption text-fg-secondary">
            <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-xs" style={{ background: seriesColor(1) }} />{shown}</li>
            <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-xs" style={{ background: seriesColor(2) }} />{before}</li>
          </ul>
          <div
            className={cx("bui-chart-card min-h-64 flex-1 px-1 pt-2 pb-1", swapClass(leaving))}
            role="img"
            aria-label={`Revenue by month. ${shown}: ${shortMoney(total)} in all. ${before}: ${shortMoney(last)}. Growth of ${growth.toFixed(1)}%.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2} barCategoryGap="24%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
                <CartesianGrid {...GRID} />
                <XAxis dataKey="m" {...quietAxis} tick={TICK} minTickGap={4} />
                <YAxis {...quietAxis} width={52} tick={TICK} tickFormatter={shortMoney} />
                <Tooltip content={<ChartTooltip formatValue={(v) => money(v)} focusKey={focus.focus?.key} />} cursor={false} />
                <Bar dataKey="now" name={shown} fill={seriesColor(1)} radius={BAR_RADIUS} animationDuration={DRAW} onMouseEnter={focus.enter("now")} shape={focus.shape("now")} />
                <Bar dataKey="before" name={before} fill={seriesColor(2)} radius={BAR_RADIUS} animationDuration={DRAW} onMouseEnter={focus.enter("before")} shape={focus.shape("before")} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardPanel>
        <CardPanel className="flex min-w-0 flex-col items-center justify-center gap-4 p-4">
          <div className={cx("flex flex-col items-center gap-2", swapClass(leaving))}>
            <ProgressCircle aria-label="Growth on the year before" size="lg" tone="accent" showValue value={Math.max(0, Math.min(100, Math.round(growth)))} />
            <p className="text-center text-body-sm-strong text-fg">{growth.toFixed(1)}% growth on {before}</p>
          </div>
          <dl className="grid w-full grid-cols-2 gap-3 border-t border-line pt-4">
            {[{ y: shown, v: total, s: 1 }, { y: before, v: last, s: 2 }].map((x) => (
              <div key={x.s} className="flex min-w-0 flex-col gap-0.5">
                <dt className="flex items-center gap-1.5 text-caption text-fg-tertiary"><span aria-hidden className="size-2 rounded-full" style={{ background: seriesColor(x.s) }} />{x.y}</dt>
                <dd className={cx("truncate text-body-md-strong tabular-nums text-fg", swapClass(leaving))} title={money(x.v)}>{shortMoney(x.v)}</dd>
              </div>
            ))}
          </dl>
        </CardPanel>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- report */

const REPORT = [52, 58, 55, 63, 61, 70, 74, 72, 79, 84.686].map((v, i) => ({ m: MONTHS[i + 2]!, v: v * 1000 * SCALE }));

function Report() {
  const value = REPORT[REPORT.length - 1]!.v;
  return (
    <Card variant="framed" className="h-full">
      <Head action={<Chip variant="compact" color="soft">Year 2026</Chip>}>
        <H2>Profile report</H2>
      </Head>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1 px-3 pb-3">
        <span className="block truncate text-display-sm tabular-nums text-fg" title={money(value)}><AnimatedNumber value={value} format={moneyFormat(value)} /></span>
        <Delta value={68.2} tail="on last year" className="pb-1 text-body-sm" />
      </div>
      <CardPanel className="flex-none p-1">
        <div className="h-24 animate-reveal" role="img" aria-label={`Earnings through the year, rising to ${money(value)}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart accessibilityLayer={false} data={REPORT} margin={{ top: 10, right: 10, bottom: 6, left: 10 }}>
              <Tooltip content={<ChartTooltip formatValue={(v) => money(v)} />} cursor={CURSOR} />
              <XAxis dataKey="m" hide />
              <Line dataKey="v" name="Earnings" type="monotone" stroke={seriesColor(3)} strokeWidth={2.5} dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- orders */

const CATEGORIES = [
  { id: "electronics", name: LONG ? "Electronics, phones and home audio equipment" : "Electronics", note: "Phones, earbuds, screens", orders: 3420 * SCALE, icon: SmartphoneIcon, series: 1 },
  { id: "fashion", name: "Fashion", note: "Shirts, denim, shoes", orders: 2180 * SCALE, icon: TShirtIcon, series: 2 },
  { id: "decor", name: "Home decor", note: "Prints, lamps, dining", orders: 1260 * SCALE, icon: SofaIcon, series: 4 },
  { id: "sports", name: "Sports", note: "Balls, kits, mats", orders: 640 * SCALE, icon: BasketballIcon, series: 5 },
];
const ORDERS = CATEGORIES.reduce((n, c) => n + c.orders, 0);

const ORDER_CELLS = CATEGORIES.map((c) => <Cell key={c.id} fill={seriesColor(c.series)} />);
const drawSlice = (p: PieSectorShapeProps) => <Sector {...p} />;

function Orders() {
  // The slice under the pointer stays lit and the rest fade back; the list rows light the same slice (see useMarkFocus).
  const focus = useMarkFocus();
  const active = focus.focus ? CATEGORIES[focus.focus.index] : undefined;
  const hover = active?.id ?? null;
  const centre = active ? `${Math.round((active.orders / ORDERS) * 100)}%` : num(ORDERS);
  const fit = centre.length > 6 ? "text-title-sm-strong" : "text-title-lg-strong";
  return (
    <Card variant="framed" className="h-full">
      <Head>
        <H2>Order statistics</H2>
        <p className="truncate text-body-sm text-fg-secondary">{num(ORDERS)} orders this month</p>
      </Head>
      <CardPanel className="flex flex-1 flex-col" onPointerLeave={focus.leave}>
        <div className="bui-chart-card relative mx-auto my-4 size-40" role="img" aria-label={`Orders by category: ${CATEGORIES.map((c) => `${c.name} ${num(c.orders)}`).join(", ")}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie data={CATEGORIES} dataKey="orders" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={3} cornerRadius={5} stroke="none" startAngle={90} endAngle={-270} animationDuration={DRAW} rootTabIndex={-1} onMouseEnter={focus.enter(null)} shape={focus.shape(null, { draw: drawSlice })}>
                {ORDER_CELLS}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-9 text-center">
            <span key={centre} className={cx("max-w-full animate-reveal truncate tabular-nums text-fg", fit)}>{centre}</span>
            <span key={active?.id ?? "all"} className="line-clamp-2 max-w-full animate-reveal break-words text-caption text-fg-tertiary">{active ? active.name : "Orders"}</span>
          </span>
        </div>
        <ul className="flex flex-col border-t border-line p-1">
          {CATEGORIES.map((c, i) => (
            <li
              key={c.id}
              onPointerEnter={() => focus.setFocus({ key: null, index: i })}
              className={cx("flex items-center gap-3 rounded-item px-3 py-2", HOVER, hover === c.id && "bg-fg/5")}
            >
              <Tile icon={c.icon} series={c.series} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body-sm-strong text-fg" title={c.name}>{c.name}</span>
                <span className="truncate text-caption text-fg-tertiary" title={c.note}>{c.note}</span>
              </span>
              <span className="shrink-0 text-body-sm-strong tabular-nums text-fg">{num(c.orders)}</span>
            </li>
          ))}
        </ul>
      </CardPanel>
    </Card>
  );
}

/* --------------------------------------------------------------- balance */

const FLOWS = {
  income: { label: "Income", series: 1, points: [3.1, 3.4, 3.0, 3.9, 4.2, 4.0, 4.59] },
  expenses: { label: "Expenses", series: 5, points: [2.4, 2.2, 2.6, 2.5, 2.1, 2.3, 2.05] },
  profit: { label: "Profit", series: 2, points: [0.7, 1.2, 0.4, 1.4, 2.1, 1.7, 2.54] },
} as const;
type FlowId = keyof typeof FLOWS;
const WEEKS = ["27 Oct", "3 Nov", "10 Nov", "17 Nov", "24 Nov", "1 Dec", "8 Dec"];

function Balance() {
  const [tab, setTab] = useState<FlowId>("income");
  const [shown, leaving] = useSwap(tab);
  const flow = FLOWS[shown];
  const data = flow.points.map((p, i) => ({ w: WEEKS[i]!, v: p * 1000 * SCALE }));
  const value = data[data.length - 1]!.v;
  const first = data[0]!.v;
  const change = ((value - first) / first) * 100;
  const spent = FLOWS.expenses.points;
  const less = (spent[spent.length - 2]! - spent[spent.length - 1]!) * 1000 * SCALE;
  const color = seriesColor(flow.series);
  return (
    <Card variant="framed" className="h-full">
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(k as FlowId)} className="px-1 pt-1">
        <TabList aria-label="Money in and out" className="px-2">
          {(Object.keys(FLOWS) as FlowId[]).map((id) => <Tab key={id} id={id}>{FLOWS[id].label}</Tab>)}
        </TabList>
      </Tabs>
      <div className={cx("flex flex-wrap items-end gap-x-3 gap-y-1 px-3 pt-3 pb-3", swapClass(leaving))}>
        <div className="flex min-w-0 flex-col">
          <h2 className="text-caption text-fg-tertiary">{flow.label} this week</h2>
          <span className="block truncate text-display-sm tabular-nums text-fg" title={money(value)}>{money(value)}</span>
        </div>
        <Delta value={change} tail="in six weeks" className="pb-1 text-body-sm" />
      </div>
      <CardPanel className="flex flex-1 flex-col">
        <div className={cx("min-h-44 flex-1 px-1 pt-2", swapClass(leaving))} role="img" aria-label={`${flow.label} by week, from ${money(first)} to ${money(value)}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 12, bottom: 0, left: 12 }}>
              <defs>
                <linearGradient id="admin-flow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="w" {...quietAxis} tick={TICK} minTickGap={24} />
              <YAxis hide domain={["dataMin - 400", "dataMax + 200"]} />
              <Tooltip content={<ChartTooltip formatValue={(v) => money(v)} />} cursor={CURSOR} />
              <Area dataKey="v" name={flow.label} type="monotone" stroke={color} strokeWidth={2.25} fill="url(#admin-flow)" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-3 border-t border-line px-4 py-3">
          <ProgressCircle aria-label="Share of the weekly budget spent" size="md" value={65} showValue />
          <p className="min-w-0 text-body-sm text-pretty text-fg-secondary"><span className="text-body-sm-strong text-fg">{money(less)} less</span> spent than last week</p>
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------- transactions */

const MOVES = [
  { id: "t1", icon: CreditCardIcon, series: 1, kind: "Card payment", name: LONG ? "Halcyon Market, weekly groceries and household order" : "Halcyon Market", amount: -84.2 },
  { id: "t2", icon: BankIcon, series: 2, kind: "Bank transfer", name: "Payout received", amount: 1250 },
  { id: "t3", icon: CoffeeIcon, series: 4, kind: "Wallet", name: "Coffee at Tidal", amount: -6.4 },
  { id: "t4", icon: RefreshIcon, series: 3, kind: "Refund", name: "Order 4790", amount: 63.79 },
  { id: "t5", icon: CloudIcon, series: 6, kind: "Card payment", name: "Nimbus cloud plan", amount: -29 },
  { id: "t6", icon: WalletIcon, series: 5, kind: "Bank transfer", name: "Studio rent", amount: -920 },
  { id: "t7", icon: TShirtIcon, series: 2, kind: "Card payment", name: "Vega Outfitters", amount: -148.5 },
].map((m) => ({ ...m, amount: m.amount * SCALE }));

function Moves() {
  const go = useGo();
  const [span, setSpan] = useState("Last 28 days");
  return (
    <Card variant="framed" className="h-full">
      <Head
        action={
          <MenuTrigger>
            <Pressable><IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label="Choose a period" /></Pressable>
            <Menu placement="bottom end" onAction={(key) => { setSpan(String(key)); toast.info(`Showing ${String(key).toLowerCase()}`); }}>
              <MenuItem id="Last 28 days">Last 28 days</MenuItem>
              <MenuItem id="Last month">Last month</MenuItem>
              <MenuItem id="Last year">Last year</MenuItem>
            </Menu>
          </MenuTrigger>
        }
      >
        <H2>Transactions</H2>
        <p key={span} className="animate-reveal truncate text-body-sm text-fg-secondary">{span}</p>
      </Head>
      <CardPanel className="flex-1 p-1">
        <ul className="flex flex-col">
          {MOVES.map((m) => (
            <li key={m.id} className={cx("flex items-center gap-3 rounded-item px-3 py-2.5 hover:bg-fg/5", HOVER)}>
              <Tile icon={m.icon} series={m.series} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-caption text-fg-tertiary">{m.kind}</span>
                <span className="truncate text-body-sm-strong text-fg" title={m.name}>{m.name}</span>
              </span>
              <span className={cx("shrink-0 text-body-sm-strong tabular-nums", m.amount >= 0 ? "text-status-success-text" : "text-fg")} title={money(m.amount, true)}>
                {m.amount >= 0 ? "+" : "−"}{money(Math.abs(m.amount), true)}
              </span>
            </li>
          ))}
        </ul>
      </CardPanel>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="text-caption text-fg-tertiary">{MOVES.length} of 128</span>
        <Button variant="tertiary" size="xs" onPress={() => go("tables")}>See all</Button>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ page */

export function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><Welcome /></div>
        <KpiPair items={KPIS.slice(0, 2)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><Revenue /></div>
        <div className="flex flex-col gap-4">
          <KpiPair items={KPIS.slice(2)} />
          <Report />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Orders />
        <Balance />
        <div className="md:col-span-2 xl:col-span-1"><Moves /></div>
      </div>
    </div>
  );
}
