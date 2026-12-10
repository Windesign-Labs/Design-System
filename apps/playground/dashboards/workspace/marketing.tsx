import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Sector, Tooltip, XAxis, YAxis } from "recharts";
import type { PieSectorShapeProps } from "recharts";
import {
  CoinsIcon, CursorClickIcon, EyeIcon, PlusIcon, TrashIcon, UserPlusIcon,
  Button, Card, CardPanel, ChartTooltip, Chip, Dialog, IconButton, Input, Meter, Modal, Select, SelectItem, StatusDot, Tab, TabList, TabPanel, Tabs, cx, quietAxis, toast, useMarkFocus,
} from "@agenticuix/react";
import type { ChipColor, StatusDotColor } from "@agenticuix/react";
import { Figure, KpiRow, Legend, PageActions, mix, useSpan, vary } from "./kit";
import { CELL, Listing, TwoLine } from "./listing";
import type { ListColumn, ListFilter } from "./listing";
import { ACTIVE_DOT, CURSOR, DRAW, GRID, Head, SCALE, TICK, money, num, shortMoney, swapClass, seriesColor } from "./parts";

/* Marketing: what was spent, what it reached, and the campaigns behind it. */

const SPANS = [{ id: "30", label: "Last 30 days" }, { id: "90", label: "Last 90 days" }, { id: "365", label: "This year" }] as const;
const YEARS = [{ id: "now", label: "This year" }, { id: "last", label: "Last year" }] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const short = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/* ----------------------------------------------------------------- funnel */

const STAGES = ["Visits", "Sign-ups", "Trials", "Customers"];
const FUNNEL = [[118200, 44900, 16500, 6100], [342000, 121800, 47200, 18300], [1284000, 462000, 171000, 68400]];

function Funnel() {
  const { at, leaving, select } = useSpan("Funnel, time span", SPANS);
  const values = FUNNEL[at]!.map((v) => v * SCALE);
  const top = values[0]!;
  // Heights on a square-root scale, so the last stage is still a band and not a hairline.
  const heights = values.map((v) => Math.max(0.08, Math.sqrt(v / top)));
  return (
    <Card variant="framed" className="h-full">
      <Head title="Acquisition funnel" action={select}>
        <Figure value={top} change={[5.8, 4.1, 9.7][at]} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className={cx("relative min-h-40 flex-1", swapClass(leaving))} role="img" aria-label={`Of ${num(top)} visits, ${STAGES.slice(1).map((s, i) => `${Math.round((values[i + 1]! / top) * 100)}% reach ${s.toLowerCase()}`).join(", ")}.`}>
          <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            {heights.map((h, i) => {
              const next = heights[i + 1] ?? h * 0.82;
              const x = i * 100;
              const a = 50 - h * 50, b = 50 + h * 50, c = 50 - next * 50, d = 50 + next * 50;
              return <path key={i} d={`M${x} ${a} L${x + 52} ${a} C${x + 78} ${a} ${x + 76} ${c} ${x + 100} ${c} L${x + 100} ${d} C${x + 76} ${d} ${x + 78} ${b} ${x + 52} ${b} L${x} ${b} Z`} fill={seriesColor(i + 1)} />;
            })}
          </svg>
          <div aria-hidden className="absolute inset-0 grid grid-cols-4 items-center">
            {values.map((v, i) => (
              <span key={i} className="justify-self-start ps-2 sm:ps-3">
                <span className="rounded-control-xs bg-surface px-1.5 py-0.5 text-caption-strong tabular-nums text-fg shadow-hairline">{Math.round((v / top) * 100)}%</span>
              </span>
            ))}
          </div>
        </div>
        <Legend items={STAGES.map((label, i) => ({ label, value: short(values[i]!), series: i + 1 }))} />
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------- spend by channel */

const CHANNEL_SPEND = [
  { name: "Paid search", value: 13920, series: 1 },
  { name: "Paid social", value: 9480, series: 4 },
  { name: "Email", value: 4410, series: 3 },
  { name: "Affiliates", value: 3840, series: 2 },
];

const SPEND_CELLS = CHANNEL_SPEND.map((c) => <Cell key={c.name} fill={seriesColor(c.series)} />);
const drawSlice = (p: PieSectorShapeProps) => <Sector {...p} />;

function SpendByChannel() {
  const { at, leaving, select } = useSpan("Spend by channel, time span", SPANS);
  // The slice under the pointer stays lit and the rest fade back; the gaps never reset it (see useMarkFocus).
  const slices = useMarkFocus();
  const hover = slices.focus?.index ?? null;
  const data = useMemo(() => CHANNEL_SPEND.map((c, i) => ({ ...c, value: Math.round(c.value * [1, 2.9, 11.4][at]! * (0.9 + ((mix(i, at + 3) % 100) / 100) * 0.2)) * SCALE })), [at]);
  const sum = data.reduce((n, d) => n + d.value, 0);
  const focus = data[hover ?? 0]!;
  return (
    <Card variant="framed" className="h-full">
      <Head title="Spend by channel" action={select}>
        <Figure value={sum} options={{ style: "currency", currency: "USD", notation: sum >= 1e6 ? "compact" : "standard", maximumFractionDigits: sum >= 1e6 ? 1 : 0 }} change={[8.4, 6.2, 12.9][at]} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className={cx("bui-chart-card relative mx-auto aspect-2/1 w-full max-w-80", swapClass(leaving))} role="img" aria-label={data.map((d) => `${d.name} ${Math.round((d.value / sum) * 100)}%`).join(", ")} onMouseLeave={slices.leave}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius="130%" outerRadius="196%" paddingAngle={3} cornerRadius={8} stroke="none" animationDuration={DRAW} onMouseEnter={slices.enter(null)} shape={slices.shape(null, { draw: drawSlice })}>
                {SPEND_CELLS}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center">
            <span key={focus.name} className="animate-reveal text-title-lg-strong tabular-nums text-fg">{Math.round((focus.value / sum) * 100)}%</span>
            <span key={`${focus.name}-label`} className="animate-reveal max-w-28 truncate text-caption text-fg-secondary">{focus.name}</span>
          </div>
        </div>
        <Legend className="mt-auto sm:grid-cols-2" items={data.map((d) => ({ label: d.name, value: money(d.value), series: d.series }))} />
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------------- shares */

const SHARES = {
  channels: { label: "Channels", unit: "of sessions", rows: [["Search ads", 37], ["Social ads", 26], ["Newsletter", 15], ["Partner sites", 12], ["Podcasts", 6]] },
  campaigns: { label: "Campaigns", unit: "of sessions", rows: [["Winter launch", 31], ["Founder story", 22], ["Gift guide", 19], ["Cart reminder", 14], ["Webinar week", 9]] },
  pages: { label: "Landing pages", unit: "of sessions", rows: [["/pricing", 34], ["/winter", 27], ["/stories/founder", 16], ["/gift-guide", 13], ["/webinars", 8]] },
} as const;
type ShareId = keyof typeof SHARES;

function Shares() {
  return (
    <Card variant="framed" className="h-full">
      <Tabs defaultSelectedKey="channels" className="flex flex-1 flex-col">
        <div className="px-2 pt-2 pb-2">
          <TabList aria-label="Where sessions come from">
            {(Object.keys(SHARES) as ShareId[]).map((id) => <Tab key={id} id={id}>{SHARES[id].label}</Tab>)}
          </TabList>
        </div>
        <CardPanel className="flex flex-1 flex-col p-4">
          {(Object.keys(SHARES) as ShareId[]).map((id) => (
            <TabPanel key={id} id={id} className="flex animate-reveal flex-col gap-4 outline-none">
              <h2 className="sr-only">{SHARES[id].label}, share of sessions</h2>
              {SHARES[id].rows.map(([name, pct]) => <Meter key={name} label={name} value={pct} valueLabel={`${pct}%`} thresholds={null} />)}
            </TabPanel>
          ))}
        </CardPanel>
      </Tabs>
    </Card>
  );
}

/* ------------------------------------------------------- spend and return */

const SPEND = [14200, 15100, 16400, 15800, 17300, 18900, 18100, 19600, 20400, 19900, 21800, 22900];
const RETURN = [2.9, 3.0, 3.2, 3.1, 3.3, 3.4, 3.4, 3.6, 3.7, 3.6, 3.9, 4.1];

function SpendAndReturn() {
  // The month under the pointer stays lit and the rest fade back; the tooltip keeps spend and return together (motion.md 18).
  const focus = useMarkFocus();
  const { at, leaving, select } = useSpan("Ad spend, which year", YEARS);
  const data = useMemo(() => vary(SPEND, at * 7, 0.3).map((v, i) => ({ label: MONTHS[i]!, spend: v * SCALE, back: Number((RETURN[i]! - at * 0.4).toFixed(1)) })), [at]);
  const sum = data.reduce((n, d) => n + d.spend, 0);
  const mean = data.reduce((n, d) => n + d.back, 0) / data.length;
  return (
    <Card variant="framed" className="h-full">
      <Head title={`Ad spend, with ${mean.toFixed(1)}x back on average`} action={select}>
        <Figure value={sum} options={{ style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }} change={at ? 4.8 : 9.4} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className={cx("bui-chart-card min-h-56 flex-1", swapClass(leaving))} role="img" aria-label={`Ad spend by month, ${money(sum)} in all, with the return on each dollar rising from ${data[0]!.back}x to ${data[11]!.back}x.`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={4} />
              <YAxis yAxisId="spend" {...quietAxis} width={52} tick={TICK} tickFormatter={shortMoney} />
              <YAxis yAxisId="back" orientation="right" {...quietAxis} width={40} tick={TICK} domain={[0, 6]} tickFormatter={(v: number) => `${v}x`} />
              <Tooltip content={<ChartTooltip formatValue={(v) => (v < 10 ? `${v}x` : money(v))} />} cursor={false} />
              <Bar yAxisId="spend" dataKey="spend" name="Ad spend" fill={seriesColor(4)} radius={6} animationDuration={DRAW} onMouseEnter={focus.enter(null)} shape={focus.shape(null)} />
              <Line yAxisId="back" dataKey="back" name="Return" type="monotone" stroke={seriesColor(2)} strokeWidth={2} dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <Legend className="sm:grid-cols-2" items={[{ label: "Ad spend, total", value: shortMoney(sum), series: 4 }, { label: "Return, average", value: `${mean.toFixed(1)}x`, series: 2 }]} />
      </CardPanel>
    </Card>
  );
}

/* --------------------------------------------------------------- visitors */

const VISITS = { Organic: [4100, 4400, 4900, 5300, 5600, 6100, 6400, 6800, 7100, 7500, 8000, 8600], Paid: [2200, 2300, 2600, 2700, 3000, 3200, 3500, 3600, 3900, 4000, 4300, 4700], Social: [1100, 1200, 1300, 1500, 1600, 1700, 1900, 2000, 2200, 2300, 2500, 2800] };
const VISIT_SERIES = { Organic: 1, Paid: 4, Social: 3 } as const;

function Visitors() {
  const { at, leaving, select } = useSpan("Visitors, which year", YEARS);
  const data = useMemo(() => MONTHS.map((label, i) => ({ label, Organic: vary(VISITS.Organic, at * 5)[i]! * SCALE, Paid: vary(VISITS.Paid, at * 9)[i]! * SCALE, Social: vary(VISITS.Social, at * 11)[i]! * SCALE })), [at]);
  const sums = (Object.keys(VISITS) as (keyof typeof VISITS)[]).map((k) => ({ key: k, sum: data.reduce((n, d) => n + d[k], 0) }));
  const sum = sums.reduce((n, s) => n + s.sum, 0);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Visitors" action={select}>
        <Figure value={sum} change={at ? 3.9 : 8.8} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className={cx("min-h-56 flex-1", swapClass(leaving))} role="img" aria-label={`Visitors by month and source: ${sums.map((s) => `${s.key} ${num(s.sum)}`).join(", ")}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={4} />
              <YAxis {...quietAxis} width={48} tick={TICK} tickFormatter={short} />
              <Tooltip content={<ChartTooltip formatValue={(v) => num(Number(v))} />} cursor={CURSOR} />
              {(Object.keys(VISITS) as (keyof typeof VISITS)[]).map((k) => (
                <Area key={k} dataKey={k} name={k} stackId="all" type="monotone" stroke={seriesColor(VISIT_SERIES[k])} strokeWidth={2} fill={seriesColor(VISIT_SERIES[k])} fillOpacity={0.22} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <Legend className="grid-cols-3 sm:grid-cols-3" items={sums.map((s) => ({ label: s.key, value: num(s.sum), series: VISIT_SERIES[s.key] }))} />
      </CardPanel>
    </Card>
  );
}

/* -------------------------------------------------------------- campaigns */

const CHANNELS = ["Search ads", "Social ads", "Newsletter", "Partner sites", "Podcasts"] as const;
const OBJECTIVES = ["Conversions", "Traffic", "Awareness", "Leads", "Retargeting"] as const;
const DELIVERY = ["Active", "Paused", "Draft"] as const;
type Delivery = (typeof DELIVERY)[number];
const DELIVERY_DOT: Record<Delivery, StatusDotColor> = { Active: "green", Paused: "yellow", Draft: "gray" };
const OBJECTIVE_COLOR: Record<(typeof OBJECTIVES)[number], ChipColor> = { Conversions: "lime", Traffic: "blue", Awareness: "purple", Leads: "orange", Retargeting: "cyan" };
const NAMES = ["Winter launch", "Founder story film", "Gift guide", "Cart reminder", "Webinar week", "Brand search", "Newsletter push", "Case study series", "Spring preview", "Referral bonus"];
const PLACES = ["Global", "North America", "Europe", "Asia", "Oceania"];
type Campaign = { id: string; name: string; place: string; channel: string; objective: (typeof OBJECTIVES)[number]; delivery: Delivery; date: string; day: number; spend: number };
const CAMPAIGNS: Campaign[] = Array.from({ length: 84 }, (_, i) => {
  const delivery = DELIVERY[Math.min(2, mix(i, 21) % 4 === 3 ? 2 : mix(i, 21) % 4 === 2 ? 1 : 0)]!;
  const date = new Date(2026, 11, 10 - (mix(i, 22) % 300));
  return {
    id: `m${i}`,
    name: NAMES[mix(i, 23) % NAMES.length]!,
    place: PLACES[mix(i, 24) % PLACES.length]!,
    channel: CHANNELS[mix(i, 25) % CHANNELS.length]!,
    objective: OBJECTIVES[mix(i, 26) % OBJECTIVES.length]!,
    delivery,
    date: date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    day: date.getTime(),
    spend: delivery === "Draft" ? 0 : (300 + (mix(i, 27) % 34000)) * SCALE,
  };
});
const FILTERS: ListFilter<Campaign>[] = [
  { id: "channel", label: "Channel", all: "All channels", options: CHANNELS, pick: (c) => c.channel },
  { id: "objective", label: "Objective", all: "All objectives", options: OBJECTIVES, pick: (c) => c.objective },
  { id: "delivery", label: "Delivery", all: "All states", options: DELIVERY, pick: (c) => c.delivery, width: "sm:w-36" },
];
const COLUMNS: ListColumn<Campaign>[] = [
  { id: "name", label: "Campaign", rowHeader: true, sort: (a, b) => a.name.localeCompare(b.name), text: (c) => c.name, cell: (c) => <TwoLine title={c.name} note={`${c.channel}, ${c.place}`} /> },
  {
    id: "delivery",
    label: "Delivery",
    width: "w-40",
    text: (c) => c.delivery,
    cell: (c, api) => (
      <Select aria-label={`Delivery of ${c.name}, ${c.place}`} size="sm" className="w-32" selectedKey={c.delivery} onSelectionChange={(k) => k && api.patch(c.id, { delivery: String(k) as Delivery })}>
        {DELIVERY.map((d) => <SelectItem key={d} id={d} textValue={d}><span className="flex items-center gap-2"><StatusDot color={DELIVERY_DOT[d]} aria-hidden />{d}</span></SelectItem>)}
      </Select>
    ),
  },
  { id: "objective", label: "Objective", width: "w-36", text: (c) => c.objective, cell: (c) => <Chip variant="compact" color={OBJECTIVE_COLOR[c.objective]}>{c.objective}</Chip> },
  { id: "day", label: "Last updated", width: "w-36", sort: (a, b) => a.day - b.day, text: (c) => c.date, cell: (c) => <span className={CELL}>{c.date}</span> },
  { id: "spend", label: "Spend", width: "w-28", sort: (a, b) => a.spend - b.spend, text: (c) => money(c.spend), cell: (c) => <span className="text-body-sm tabular-nums text-fg">{money(c.spend)}</span> },
  { id: "actions", label: "Actions", width: "w-20", cell: (c, api) => <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove ${c.name}, ${c.place}`} tooltip="Remove" onClick={() => api.remove(c.id)} /> },
];

function CampaignForm({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Pick<Campaign, "name" | "channel" | "objective">) => void }) {
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<string>(CHANNELS[0]);
  const [objective, setObjective] = useState<(typeof OBJECTIVES)[number]>("Conversions");
  const [tried, setTried] = useState(false);
  const clean = name.trim();
  const submit = () => {
    setTried(true);
    if (!clean) return;
    onAdd({ name: clean, channel, objective });
    onClose();
  };
  return (
    <Dialog title="New campaign" description="It starts as a draft, with nothing spent." footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button variant="primary" onPress={submit}>Create draft</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Name" placeholder="Spring preview" value={name} onChange={setName} isInvalid={tried && !clean} hint={tried && !clean ? "Enter a name." : undefined} autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Channel" selectedKey={channel} onSelectionChange={(k) => k && setChannel(String(k))}>{CHANNELS.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
          <Select label="Objective" selectedKey={objective} onSelectionChange={(k) => k && setObjective(String(k) as (typeof OBJECTIVES)[number])}>{OBJECTIVES.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}</Select>
        </div>
      </div>
    </Dialog>
  );
}

export function Marketing() {
  const [rows, setRows] = useState(CAMPAIGNS);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageActions><Button variant="primary" leadingIcon={PlusIcon} onPress={() => setAdding(true)}>New campaign</Button></PageActions>
      <div className="flex flex-col gap-4">
        <KpiRow
          items={[
            { label: "Ad spend", value: 31650 * SCALE, change: 8.4, icon: CoinsIcon, series: 4, options: { style: "currency", currency: "USD", maximumFractionDigits: 0, notation: SCALE > 100 ? "compact" : "standard" } },
            { label: "Impressions", value: 2380000 * SCALE, change: 12.6, icon: EyeIcon, series: 3, options: { notation: "compact", maximumFractionDigits: 2 } },
            { label: "Conversions", value: 1512 * SCALE, change: 5.2, icon: UserPlusIcon, series: 1 },
            { label: "Cost per click", value: 1.08, change: -3.1, invert: true, icon: CursorClickIcon, series: 2, options: { style: "currency", currency: "USD" } },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Funnel />
          <SpendByChannel />
          <div className="md:col-span-2 xl:col-span-1"><Shares /></div>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <SpendAndReturn />
          <Visitors />
        </div>
        <Listing title="Total results" label="Campaigns" noun={["campaign", "campaigns"]} rows={rows} columns={COLUMNS} filters={FILTERS} search={(c) => `${c.name} ${c.place} ${c.channel}`} defaultSort={{ column: "day", direction: "descending" }} tableClassName="min-w-216" />
      </div>
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <CampaignForm
          onClose={() => setAdding(false)}
          onAdd={(c) => {
            const now = new Date(2026, 11, 10);
            setRows((list) => [{ id: `new${list.length}`, place: "Global", delivery: "Draft", date: now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), day: now.getTime() + list.length, spend: 0, ...c }, ...list]);
            toast.success(`Draft created: ${c.name}`);
          }}
        />
      </Modal>
    </>
  );
}
