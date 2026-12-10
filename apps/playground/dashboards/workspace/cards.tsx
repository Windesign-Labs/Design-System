import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowLeftIcon, ArrowRightIcon, BagIcon, ChatBubbleIcon, PackageIcon, UserPlusIcon, UsersIcon,
  AnimatedNumber, Avatar, Button, Card, CardPanel, ChartTooltip, Chip, EmptyState, SegmentedControl, SegmentedControlItem, Select, SelectItem, SmoothHeight, cx, quietAxis, useMarkFocus,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { ACTIVITY, EARNED, GROUPS, HIRES, LABELS, RANGES, REVENUE, SPAN, total } from "./data";
import type { Range } from "./data";
import { ACTIVE_DOT, CURSOR, Change, DRAW, GRID, Head, HOVER, PERIODS, SCALE, TICK, Tile, money, moneyFormat, num, numFormat, shortMoney, swapClass, useSwap, seriesColor } from "./parts";
import type { Period } from "./parts";

const BIG = "block min-w-0 truncate text-display-sm tabular-nums text-fg";

function PeriodSwitch({ label, value, onChange }: { label: string; value: Period; onChange: (p: Period) => void }) {
  return (
    <SegmentedControl aria-label={label} size="sm" selectedKeys={[value]} onSelectionChange={(k) => { const next = [...k][0]; if (next) onChange(next as Period); }}>
      {PERIODS.map((p) => <SegmentedControlItem key={p.id} id={p.id}>{p.label}</SegmentedControlItem>)}
    </SegmentedControl>
  );
}

/* ------------------------------------------------------------------ hires */

const PER_PAGE = 4;

export function Hires({ group, onGroup }: { group: string; onGroup: (group: string) => void }) {
  const [page, setPage] = useState(0);
  const people = useMemo(() => HIRES.filter((h) => group === "all" || h.group === group), [group]);
  const pages = Math.max(1, Math.ceil(people.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const view = useMemo(() => ({ rows: people.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE), at, pages }), [people, at, pages]);
  const [shown, leaving] = useSwap(view);
  return (
    <Card variant="framed" className="h-full">
      <Head
        title="Recent hires"
        action={
          <Select aria-label="Team" size="sm" className="w-40" selectedKey={group} onSelectionChange={(k) => { if (k) { onGroup(String(k)); setPage(0); } }}>
            <SelectItem id="all">All teams</SelectItem>
            {GROUPS.map((g) => <SelectItem key={g} id={g}>{g}</SelectItem>)}
          </Select>
        }
      >
        <span className={BIG}><AnimatedNumber value={people.length} /></span>
      </Head>
      <CardPanel className="flex flex-1 flex-col">
        {shown.rows.length === 0 ? (
          <div className={cx("flex flex-1 items-center justify-center px-4 py-8", swapClass(leaving))}>
            <EmptyState icon={UserPlusIcon} headingLevel={3} title="No one joined this team lately" description="Pick another team to see its newest people." />
          </div>
        ) : (
        <ul aria-label="People who joined lately" className={cx("grid flex-1 grid-cols-1 sm:grid-cols-2", swapClass(leaving))}>
          {shown.rows.map((h, i) => (
            <li key={h.id} className={cx("flex min-w-0 flex-col gap-3 border-line p-4", i > 0 && "border-t", i === 1 && "sm:border-t-0", i % 2 === 0 && "sm:border-e")}>
              <span className="flex min-w-0 items-center gap-3">
                <Avatar size="md" initials={h.initials} alt="" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-body-md-strong text-fg" title={h.name}>{h.name}</span>
                  <span className="truncate text-caption text-fg-tertiary">{h.when}</span>
                </span>
              </span>
              <Chip variant="compact" color="soft" className="self-start">{h.role}</Chip>
            </li>
          ))}
        </ul>
        )}
      </CardPanel>
      <div className="flex items-center justify-between gap-3 px-3 py-2">
        <span className={cx("text-caption tabular-nums text-fg-secondary", swapClass(leaving))}>Page {shown.at + 1} of {shown.pages}</span>
        <span className="flex items-center gap-2">
          <Button variant="secondary" size="sm" leadingIcon={ArrowLeftIcon} isDisabled={at === 0} onPress={() => setPage(at - 1)}>Previous</Button>
          <Button variant="secondary" size="sm" trailingIcon={ArrowRightIcon} isDisabled={at >= pages - 1} onPress={() => setPage(at + 1)}>Next</Button>
        </span>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------------- earned */

const TRACK = { fill: "var(--ds-color-chart-track)", radius: 6 };

export function Earned({ period, onPeriod }: { period: Period; onPeriod: (p: Period) => void }) {
  // One bar at a time: the bar under the pointer stays lit, the rest fade back, and the tooltip shows that bar alone (motion.md 18).
  const focus = useMarkFocus(["v"]);
  const [shown, leaving] = useSwap(period);
  const set = EARNED[shown];
  const data = useMemo(() => set.points.map((v, i) => ({ label: LABELS[shown][i]!, v })), [set, shown]);
  const sum = total(set);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Earned so far" action={<PeriodSwitch label="Earned, by" value={period} onChange={onPeriod} />}>
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
          <span className={BIG} title={money(sum)}><AnimatedNumber value={sum} format={moneyFormat(sum)} /></span>
          <Change value={set.change} className={swapClass(leaving)} />
        </span>
      </Head>
      <CardPanel className="flex flex-1 flex-col">
        <div className={cx("bui-chart-card min-h-56 flex-1 px-1 pt-3 pb-1", swapClass(leaving))} role="img" aria-label={`Earned ${SPAN[shown]}: ${money(sum)} in all, ${set.change}% up on the period before.`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
              <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={4} />
              <YAxis {...quietAxis} width={52} tick={TICK} tickFormatter={shortMoney} />
              <Tooltip content={<ChartTooltip formatValue={(v) => money(v)} />} cursor={false} />
              <Bar dataKey="v" name="Earned" fill={seriesColor(4)} radius={6} background={TRACK} animationDuration={DRAW} onMouseEnter={focus.enter("v")} shape={focus.shape("v")} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- revenue */

export function Revenue({ period, onPeriod }: { period: Period; onPeriod: (p: Period) => void }) {
  const [shown, leaving] = useSwap(period);
  const set = REVENUE[shown];
  const data = useMemo(() => set.points.map((v, i) => ({ label: LABELS[shown][i]!, v })), [set, shown]);
  const sum = total(set);
  const color = seriesColor(1);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Revenue" action={<PeriodSwitch label="Revenue, by" value={period} onChange={onPeriod} />}>
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
          <span className={BIG} title={money(sum)}><AnimatedNumber value={sum} format={moneyFormat(sum)} /></span>
          <Change value={set.change} className={swapClass(leaving)} />
        </span>
      </Head>
      <CardPanel className="flex flex-1 flex-col">
        <div className={cx("min-h-56 flex-1 px-1 pt-3 pb-1", swapClass(leaving))} role="img" aria-label={`Revenue ${SPAN[shown]}: ${money(sum)} in all, ${set.change}% up on the period before.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="cedar-revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={8} />
              <YAxis {...quietAxis} width={52} tick={TICK} tickFormatter={shortMoney} />
              <Tooltip content={<ChartTooltip formatValue={(v) => money(v)} />} cursor={CURSOR} />
              <Area dataKey="v" name="Revenue" type="monotone" stroke={color} strokeWidth={2.25} fill="url(#cedar-revenue)" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------- contributions */

const FACTS = [
  { label: "Lifetime tokens", value: "8.4B" },
  { label: "Peak tokens", value: "512.3M" },
  { label: "Longest task", value: "11h 20m" },
  { label: "Top streak", value: "48 days" },
];
const HEAT = seriesColor(4);
const SHADE = [0, 28, 52, 76, 100].map((pct) => (pct === 0 ? "var(--ds-color-chart-track)" : `color-mix(in oklch, ${HEAT} ${pct}%, var(--ds-color-chart-track))`));
const dayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short" });
const MAX = Math.max(1, ...ACTIVITY.map((d) => d.count));
const level = (count: number) => (count === 0 ? 0 : Math.min(4, Math.ceil((count / MAX) * 4)));
/** The grid needs room for its cells: a year of weeks scrolls sideways on a phone. */
const ROOM: Record<Range, string> = { "13": "", "26": "min-w-72", "52": "min-w-136" };

export function Contributions() {
  const [range, setRange] = useState<Range>("26");
  const [shown, leaving] = useSwap(range);
  const [hover, setHover] = useState<number | null>(null);
  const days = useMemo(() => ACTIVITY.slice(ACTIVITY.length - Number(shown) * 7), [shown]);
  const sum = useMemo(() => days.reduce((n, d) => n + d.count, 0), [days]);
  const year = useMemo(() => ACTIVITY.reduce((n, d) => n + d.count, 0) * SCALE, []);
  const weeks = Number(shown);
  const hovered = hover !== null ? days[hover] : undefined;
  return (
    <Card variant="framed" className="h-full">
      <Head title="Contributions this year">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
          <span className={BIG} title={num(year)}><AnimatedNumber value={year} format={numFormat(year)} /></span>
          <Change value={11.6} />
        </span>
      </Head>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-3 pb-3 sm:grid-cols-4">
        {FACTS.map((f) => (
          <div key={f.label} className="flex min-w-0 flex-col-reverse">
            <dt className="truncate text-caption text-fg-tertiary" title={f.label}>{f.label}</dt>
            <dd className="truncate text-body-md-strong tabular-nums text-fg">{f.value}</dd>
          </div>
        ))}
      </dl>
      <CardPanel className="flex flex-1 flex-col">
        {/* A longer range is a taller grid: the panel eases to it. */}
        <SmoothHeight className="flex flex-1 flex-col" innerClassName="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-col">
            <h3 className="text-body-sm-strong text-fg">Activity</h3>
            <p key={hover ?? "all"} className="animate-reveal truncate text-caption tabular-nums text-fg-secondary">
              {hovered ? `${dayFormat.format(hovered.date)}: ${hovered.count} ${hovered.count === 1 ? "contribution" : "contributions"}` : `${num(sum)} in the last ${weeks} weeks`}
            </p>
          </div>
          <SegmentedControl aria-label="Activity, how far back" size="sm" selectedKeys={[range]} onSelectionChange={(k) => { const next = [...k][0]; if (next) { setRange(next as Range); setHover(null); } }}>
            {RANGES.map((r) => <SegmentedControlItem key={r.id} id={r.id}>{r.label}</SegmentedControlItem>)}
          </SegmentedControl>
        </div>
        <div className={cx("overflow-x-auto pb-1", swapClass(leaving))} role="img" aria-label={`Daily activity over the last ${weeks} weeks: ${num(sum)} contributions, busiest day ${MAX}.`}>
          <div className={cx("flex flex-col gap-1.5", ROOM[shown])}>
            <div aria-hidden className="grid grid-flow-col grid-rows-7 gap-1 auto-cols-fr" onMouseLeave={() => setHover(null)}>
              {days.map((d, i) => (
                <span
                  key={i}
                  onMouseEnter={() => setHover(i)}
                  className={cx("aspect-square rounded-xs outline-offset-1 transition-[outline-color,background-color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none", hover === i ? "outline-2 outline-fg" : "outline-2 outline-transparent")}
                  style={{ background: SHADE[level(d.count)] }}
                />
              ))}
            </div>
            <div aria-hidden className="grid h-4 grid-flow-col gap-1 auto-cols-fr">
              {Array.from({ length: weeks }, (_, w) => {
                const first = days[w * 7]!.date;
                const starts = first.getDate() <= 7 && w < weeks - 2;
                return <span key={w} className="text-caption whitespace-nowrap text-fg-tertiary">{starts ? monthFormat.format(first) : ""}</span>;
              })}
            </div>
          </div>
        </div>
        <div aria-hidden className="mt-auto flex items-center justify-end gap-1.5 text-caption text-fg-tertiary">
          Less
          {SHADE.map((c) => <span key={c} className="size-3 rounded-xs" style={{ background: c }} />)}
          More
        </div>
        </SmoothHeight>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------------- kpis */

type Kpi = { label: string; value: number; change: number; icon: IconComponent; series: number };

export function Kpis({ tickets }: { tickets: number }) {
  const items: Kpi[] = [
    { label: "Customers", value: 12480 * SCALE, change: 4.6, icon: UsersIcon, series: 4 },
    { label: "Units sold", value: 412 * SCALE, change: -1.8, icon: PackageIcon, series: 2 },
    { label: "Orders", value: 1268 * SCALE, change: 0, icon: BagIcon, series: 1 },
    { label: "Support tickets", value: tickets, change: 9.2, icon: ChatBubbleIcon, series: 3 },
  ];
  return (
    <Card variant="framed">
      <div className="grid grid-cols-2 gap-1 lg:grid-cols-4">
        {items.map((k) => (
          <CardPanel key={k.label} className={cx("flex min-w-0 flex-col gap-4 p-4", HOVER)}>
            <Tile icon={k.icon} series={k.series} />
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="truncate text-body-sm text-fg-secondary" title={k.label}>{k.label}</h2>
              <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
                <span className="block min-w-0 truncate text-title-lg-strong tabular-nums text-fg" title={num(k.value)}><AnimatedNumber value={k.value} format={numFormat(k.value)} /></span>
                <Change value={k.change} />
              </span>
            </div>
          </CardPanel>
        ))}
      </div>
    </Card>
  );
}
