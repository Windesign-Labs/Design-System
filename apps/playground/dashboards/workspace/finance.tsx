import { useMemo, useRef, useState } from "react";
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import {
  BankIcon, CoinsIcon, PlusIcon, TrendDownIcon, TrendUpIcon, WalletIcon,
  Button, Card, CardPanel, ChartTooltip, Chip, Dialog, Input, Modal, NumberField, Select, SelectItem, cx, quietAxis,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { Figure, Heat, KpiRow, Legend, PageActions, Rings, mix, sample, useSpan } from "./kit";
import { CELL, Listing, TwoLine } from "./listing";
import type { ListColumn, ListFilter } from "./listing";
import { CURSOR, GRID, HOVER, Head, SCALE, TICK, money, shortMoney, swapClass, seriesColor } from "./parts";

/* Finance: what the team holds, what came in and went out, and where it went. */

const SPANS = [{ id: "month", label: "This month" }, { id: "quarter", label: "This quarter" }, { id: "year", label: "This year" }] as const;
const TIMES = [1, 3.1, 11.6];

/* -------------------------------------------------------------- cash flow */

const IN = [{ name: "Subscriptions", value: 12400, series: 4 }, { name: "Services", value: 4300, series: 1 }, { name: "Interest", value: 1700, series: 3 }];
const OUT = [{ name: "Payroll", value: 6900, series: 4 }, { name: "Tools", value: 1640, series: 3 }, { name: "Office", value: 1480, series: 2 }, { name: "Marketing", value: 1240, series: 1 }, { name: "Saved", value: 7140, series: 6 }];
const W = 600, H = 240, PAD = 12, NODE = 8;

/** Stack values down a column, centred, and say where each one starts and ends. */
function stack(values: number[], k: number) {
  const tall = values.reduce((n, v) => n + v * k, 0) + PAD * (values.length - 1);
  let y = (H - tall) / 2;
  return values.map((v) => { const at = { y0: y, y1: y + v * k }; y = at.y1 + PAD; return at; });
}
const ribbon = (x0: number, a0: number, a1: number, x1: number, b0: number, b1: number) => {
  const mid = (x0 + x1) / 2;
  return `M${x0} ${a0} C${mid} ${a0} ${mid} ${b0} ${x1} ${b0} L${x1} ${b1} C${mid} ${b1} ${mid} ${a1} ${x0} ${a1} Z`;
};

function CashFlow() {
  const { at, leaving, select } = useSpan("Cash flow, time span", SPANS);
  const [hover, setHover] = useState<string | null>(null);
  const flow = useMemo(() => {
    const scale = (list: typeof IN, salt: number) => list.map((n, i) => ({ ...n, value: Math.round(n.value * TIMES[at]! * (at === 0 ? 1 : 0.92 + ((mix(i, salt + at) % 100) / 100) * 0.16)) * SCALE }));
    const left = scale(IN, 31), right = scale(OUT.slice(0, 4), 37);
    const sum = left.reduce((n, v) => n + v.value, 0);
    right.push({ ...OUT[4]!, value: sum - right.reduce((n, v) => n + v.value, 0) });
    const k = (H - PAD * (right.length - 1)) / sum;
    const l = stack(left.map((v) => v.value), k), r = stack(right.map((v) => v.value), k);
    const top = (H - sum * k) / 2;
    let a = top, b = top;
    return {
      sum,
      left: left.map((n, i) => { const c0 = a; a += n.value * k; return { ...n, ...l[i]!, c0, c1: a }; }),
      right: right.map((n, i) => { const c0 = b; b += n.value * k; return { ...n, ...r[i]!, c0, c1: b }; }),
      top,
      bottom: top + sum * k,
    };
  }, [at]);
  // The pointer's place inside the chart, so the tooltip can follow it and stay inside the panel.
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState({ x: 0, y: 0, flip: false, drop: false });
  const move = (e: { clientX: number; clientY: number }) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, flip: e.clientX - r.left > r.width / 2, drop: e.clientY - r.top < r.height / 3 });
  };
  const nodes = [...flow.left, ...flow.right];
  const held = nodes.find((n) => n.name === hover);
  // Kept while the tooltip fades out, so its text doesn't blank first.
  const lastHeld = useRef(held);
  if (held) lastHeld.current = held;
  const told = held ?? lastHeld.current;
  const span = SPANS[at]!.label;
  const dim = (name: string) => (hover === null ? 0.34 : hover === name ? 0.58 : 0.12);
  const BAND = "transition-opacity duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
  const label = (n: { name: string; value: number; y0: number; y1: number; series: number }, side: "start" | "end") => (
    <span
      key={n.name}
      className={cx("absolute flex -translate-y-1/2 items-baseline gap-1.5 rounded-control-xs px-1.5 py-px whitespace-nowrap", side === "start" ? "start-3" : "end-3", HOVER, hover === n.name && "bg-surface shadow-hairline")}
      style={{ top: `${((n.y0 + n.y1) / 2 / H) * 100}%` }}
    >
      <span className="text-caption text-fg-secondary">{n.name}</span>
      <span className="text-caption-strong tabular-nums text-fg">{shortMoney(n.value)}</span>
    </span>
  );
  return (
    <Card variant="framed" className="h-full">
      <Head title="Cash flow, from income to where it went" action={select}>
        <Figure value={flow.sum} options={{ style: "currency", currency: "USD", notation: flow.sum >= 1e6 ? "compact" : "standard", maximumFractionDigits: flow.sum >= 1e6 ? 1 : 0 }} change={[6.2, 4.4, 11.8][at]} />
      </Head>
      <CardPanel className="flex flex-1 flex-col p-4">
        <div ref={box} className={cx("relative min-h-64 flex-1", swapClass(leaving))} role="img" aria-label={`Income of ${money(flow.sum)}: ${flow.left.map((n) => `${n.name} ${money(n.value)}`).join(", ")}. It went to ${flow.right.map((n) => `${n.name} ${money(n.value)}`).join(", ")}.`} onMouseMove={move} onMouseLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            {flow.left.map((n) => <path key={n.name} d={ribbon(NODE, n.y0, n.y1, W / 2 - NODE / 2, n.c0, n.c1)} fill={seriesColor(n.series)} opacity={dim(n.name)} className={BAND} onMouseEnter={() => setHover(n.name)} />)}
            {flow.right.map((n) => <path key={n.name} d={ribbon(W / 2 + NODE / 2, n.c0, n.c1, W - NODE, n.y0, n.y1)} fill={seriesColor(n.series)} opacity={dim(n.name)} className={BAND} onMouseEnter={() => setHover(n.name)} />)}
            {flow.left.map((n) => <rect key={n.name} x={0} y={n.y0} width={NODE} height={n.y1 - n.y0} rx={3} fill={seriesColor(n.series)} opacity={hover === null || hover === n.name ? 1 : 0.4} className={BAND} onMouseEnter={() => setHover(n.name)} />)}
            {flow.right.map((n) => <rect key={n.name} x={W - NODE} y={n.y0} width={NODE} height={n.y1 - n.y0} rx={3} fill={seriesColor(n.series)} opacity={hover === null || hover === n.name ? 1 : 0.4} className={BAND} onMouseEnter={() => setHover(n.name)} />)}
            <rect x={W / 2 - NODE / 2} y={flow.top} width={NODE} height={flow.bottom - flow.top} rx={3} fill="var(--ds-color-text-secondary)" onMouseEnter={() => setHover(null)} />
          </svg>
          {/* The names sit over the bands but let the pointer through, so the band under a name still answers. */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {flow.left.map((n) => label(n, "start"))}
            {flow.right.map((n) => label(n, "end"))}
          </div>
          <div aria-hidden className={cx("pointer-events-none absolute start-0 top-0 z-10 transition-opacity duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none", held ? "opacity-100" : "opacity-0")} style={{ transform: `translate(${tip.x}px, ${tip.y}px)` }}>
            <div className={cx("absolute w-max", tip.flip ? "end-3" : "start-3", tip.drop ? "top-3" : "bottom-3")}>
              <ChartTooltip
                active={Boolean(held)}
                label={held?.name}
                formatLabel={(name) => <span className="flex items-baseline justify-between gap-4"><span>{name}</span><span className="text-caption text-fg-tertiary tabular-nums">{told ? `${Math.round((told.value / flow.sum) * 100)}% of income` : ""}</span></span>}
                payload={held ? [{ name: span, value: held.value, color: seriesColor(held.series), dataKey: held.name }] : []}
                formatValue={(v) => money(v)}
              />
            </div>
          </div>
        </div>
      </CardPanel>
    </Card>
  );
}

/* --------------------------------------------------- spending by category */

const BUDGETS = [{ name: "Payroll", spent: 6900, budget: 7200, series: 4 }, { name: "Tools", spent: 1640, budget: 2400, series: 3 }, { name: "Office", spent: 1480, budget: 1600, series: 2 }, { name: "Marketing", spent: 1240, budget: 3000, series: 1 }];

function Spending() {
  const { at, leaving, select } = useSpan("Spending, time span", SPANS);
  const rows = useMemo(() => BUDGETS.map((b, i) => ({ ...b, spent: Math.round(b.spent * TIMES[at]! * (at === 0 ? 1 : 0.9 + ((mix(i, at + 41) % 100) / 100) * 0.18)) * SCALE, budget: Math.round(b.budget * TIMES[at]!) * SCALE })), [at]);
  const spent = rows.reduce((n, r) => n + r.spent, 0), budget = rows.reduce((n, r) => n + r.budget, 0);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Spending against budget" action={select}>
        <Figure value={spent} options={{ style: "currency", currency: "USD", notation: spent >= 1e6 ? "compact" : "standard", maximumFractionDigits: spent >= 1e6 ? 1 : 0 }} note={`of ${shortMoney(budget)}`} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-4 p-4">
        <Rings className={cx("mx-auto w-full max-w-56", swapClass(leaving))} rings={rows.map((r) => ({ value: r.spent / r.budget, series: r.series }))} label={rows.map((r) => `${r.name}: ${Math.round((r.spent / r.budget) * 100)}% of its budget`).join(", ")}>
          <span className="flex flex-col items-center">
            <span className="text-title-sm-strong tabular-nums text-fg">{Math.round((spent / budget) * 100)}%</span>
            <span className="text-caption text-fg-tertiary">used</span>
          </span>
        </Rings>
        <Legend className="mt-auto sm:grid-cols-2" items={rows.map((r) => ({ label: r.name, value: `${shortMoney(r.spent)} of ${shortMoney(r.budget)}`, series: r.series }))} />
      </CardPanel>
    </Card>
  );
}

/* -------------------------------------------------------------- portfolio */

const KINDS = { Shares: 4, Bonds: 1, Other: 2 } as const;
const HOLDINGS: { name: string; kind: keyof typeof KINDS; risk: number; back: number; worth: number }[] = [
  { name: "World index fund", kind: "Shares", risk: 14, back: 9.2, worth: 14200 },
  { name: "Tech shares", kind: "Shares", risk: 24, back: 14.1, worth: 6800 },
  { name: "Small companies", kind: "Shares", risk: 21, back: 7.4, worth: 3100 },
  { name: "Green energy", kind: "Shares", risk: 27, back: 3.2, worth: 2400 },
  { name: "Government bonds", kind: "Bonds", risk: 5, back: 3.6, worth: 7900 },
  { name: "Company bonds", kind: "Bonds", risk: 8, back: 5.1, worth: 3600 },
  { name: "Property trust", kind: "Other", risk: 16, back: 6.3, worth: 2700 },
  { name: "Gold", kind: "Other", risk: 12, back: 4.4, worth: 1600 },
];
type Point = (typeof HOLDINGS)[number];
function HoldingTip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: Point }> }) {
  const p = payload?.[0]?.payload;
  if (!active || !p) return null;
  return <ChartTooltip active label={p.name} payload={[{ name: "Return", value: p.back, color: seriesColor(KINDS[p.kind]), dataKey: "back" }, { name: "Risk", value: p.risk, color: "var(--ds-color-text-tertiary)", dataKey: "risk" }]} formatValue={(v) => `${v}%`} />;
}

function Portfolio() {
  const worth = HOLDINGS.reduce((n, h) => n + h.worth, 0) * SCALE;
  const kinds = Object.keys(KINDS) as (keyof typeof KINDS)[];
  return (
    <Card variant="framed" className="h-full">
      <Head title="Invested, by return and risk">
        <Figure value={worth} options={{ style: "currency", currency: "USD", notation: worth >= 1e6 ? "compact" : "standard", maximumFractionDigits: worth >= 1e6 ? 1 : 0 }} change={7.9} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className="bui-chart-card min-h-56 flex-1" role="img" aria-label={`Eight holdings by yearly return and risk. ${HOLDINGS.map((h) => `${h.name}: ${h.back}% return, ${h.risk}% risk`).join(". ")}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart accessibilityLayer={false} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis type="number" dataKey="risk" name="Risk" {...quietAxis} tick={TICK} domain={[0, 30]} tickFormatter={(v: number) => `${v}%`} />
              <YAxis type="number" dataKey="back" name="Return" {...quietAxis} width={40} tick={TICK} domain={[0, 16]} tickFormatter={(v: number) => `${v}%`} />
              <ZAxis type="number" dataKey="worth" range={[90, 620]} />
              <Tooltip content={<HoldingTip />} cursor={CURSOR} />
              {kinds.map((k) => <Scatter key={k} name={k} data={HOLDINGS.filter((h) => h.kind === k)} fill={seriesColor(KINDS[k])} fillOpacity={0.75} stroke="var(--ds-color-bg-surface)" strokeWidth={1.5} />)}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <p className="text-center text-caption text-fg-tertiary">Left to right is more risk. Higher is more return. A bigger dot is a bigger holding.</p>
        <Legend className="grid-cols-3 sm:grid-cols-3" items={kinds.map((k) => ({ label: k, value: shortMoney(HOLDINGS.filter((h) => h.kind === k).reduce((n, h) => n + h.worth, 0) * SCALE), series: KINDS[k] }))} />
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------- daily spending */

const DAYS = 26 * 7;
const DAILY = Array.from({ length: DAYS }, (_, i) => (i % 7 > 4 ? (mix(i, 51) % 5 === 0 ? 40 + (mix(i, 52) % 120) : 0) : 60 + (mix(i, 53) % 620) + (i % 7 === 0 ? 300 : 0)));
const FIRST = new Date(2026, 11, 13 - (DAYS - 1));

function Daily() {
  const sum = DAILY.reduce((n, v) => n + v, 0) * SCALE;
  const peak = DAILY.indexOf(Math.max(...DAILY));
  const day = (i: number) => new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + i).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return (
    <Card variant="framed" className="h-full">
      <Head title="Spending each day, last 26 weeks">
        <Figure value={sum} options={{ style: "currency", currency: "USD", notation: sum >= 1e6 ? "compact" : "standard", maximumFractionDigits: sum >= 1e6 ? 1 : 0 }} change={-3.4} invert />
      </Head>
      <CardPanel className="flex flex-1 flex-col justify-center p-4">
        <Heat values={DAILY} series={2} label={`Spending by day for 26 weeks, ${money(sum)} in all. The most was ${money(DAILY[peak]! * SCALE)} on ${day(peak)}.`} describe={(i) => `${day(i)}: ${DAILY[i] ? money(DAILY[i]! * SCALE) : "nothing spent"}`} summary={`About ${money(Math.round(sum / DAYS))} a day. Hover a day to see it.`} />
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------ transactions */

const ACCOUNTS = ["Checking", "Savings", "Team card"] as const;
const CATEGORIES = ["Income", "Payroll", "Tools", "Office", "Marketing", "Transfer"] as const;
type Category = (typeof CATEGORIES)[number];
const CATEGORY_COLOR: Record<Category, ChipColor> = { Income: "lime", Payroll: "blue", Tools: "purple", Office: "orange", Marketing: "cyan", Transfer: "gray" };
const PAYEES: Record<Category, string[]> = {
  Income: ["Subscription payout", "Workshop for Lakehouse Hall", "Interest"],
  Payroll: ["Salaries", "Contractor: Mateo Rojas", "Pension scheme"],
  Tools: ["Code hosting", "Design files", "Team chat", "Error reports"],
  Office: ["Rent, Tanner's Yard", "Cleaning", "Coffee and fruit"],
  Marketing: ["Search ads", "Newsletter sponsor", "Print for the launch"],
  Transfer: ["To savings", "From savings"],
};
type Txn = { id: string; name: string; account: string; category: Category; date: string; day: number; amount: number };
const TXNS: Txn[] = Array.from({ length: 96 }, (_, i) => {
  const category = CATEGORIES[mix(i, 71) % 7 === 0 ? 0 : 1 + (mix(i, 72) % 5)]!;
  const names = PAYEES[category];
  const date = new Date(2026, 11, 10 - Math.floor(i * 0.9));
  const size = category === "Payroll" ? 2400 + (mix(i, 73) % 2600) : category === "Income" ? 900 + (mix(i, 73) % 5200) : 24 + (mix(i, 73) % 940);
  const name = names[mix(i, 74) % names.length]!;
  return { id: `t${i}`, name, account: category === "Transfer" ? "Savings" : ACCOUNTS[mix(i, 75) % 3 === 0 ? 2 : 0]!, category, date: date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), day: date.getTime() - i, amount: (category === "Income" || name === "From savings" ? size : -size) * SCALE };
});
const signed = (n: number) => `${n > 0 ? "+" : "-"}${money(Math.abs(n))}`;
const FILTERS: ListFilter<Txn>[] = [
  { id: "account", label: "Account", all: "All accounts", options: ACCOUNTS, pick: (t) => t.account },
  { id: "category", label: "Category", all: "All categories", options: CATEGORIES, pick: (t) => t.category },
];
const COLUMNS: ListColumn<Txn>[] = [
  { id: "name", label: "Transaction", rowHeader: true, sort: (a, b) => a.name.localeCompare(b.name), text: (t) => t.name, cell: (t) => <TwoLine title={t.name} note={t.account} /> },
  { id: "category", label: "Category", width: "w-36", text: (t) => t.category, cell: (t) => <Chip variant="compact" color={CATEGORY_COLOR[t.category]}>{t.category}</Chip> },
  { id: "day", label: "Date", width: "w-36", sort: (a, b) => a.day - b.day, text: (t) => t.date, cell: (t) => <span className={CELL}>{t.date}</span> },
  { id: "amount", label: "Amount", width: "w-36", sort: (a, b) => a.amount - b.amount, text: (t) => signed(t.amount), cell: (t) => <span className={cx("text-body-sm tabular-nums", t.amount > 0 ? "text-status-success-text" : "text-fg")}>{signed(t.amount)}</span> },
];

function TxnForm({ onClose, onAdd }: { onClose: () => void; onAdd: (t: Pick<Txn, "name" | "account" | "category" | "amount">) => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(NaN);
  const [account, setAccount] = useState<string>(ACCOUNTS[0]);
  const [category, setCategory] = useState<Category>("Tools");
  const [tried, setTried] = useState(false);
  const clean = name.trim(), noAmount = !(amount > 0);
  return (
    <Dialog
      title="Add a transaction"
      description="For something paid outside the linked accounts."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (!clean || noAmount) return; onAdd({ name: clean, account, category, amount: category === "Income" ? amount : -amount }); onClose(); }}>Add transaction</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Input label="Paid to or from" value={name} onChange={setName} isInvalid={tried && !clean} hint={tried && !clean ? "Say who was paid or who paid." : undefined} autoFocus />
        <NumberField label="Amount" value={amount} onChange={setAmount} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} isInvalid={tried && noAmount} errorMessage="Enter an amount above zero." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Account" selectedKey={account} onSelectionChange={(k) => k && setAccount(String(k))}>{ACCOUNTS.map((a) => <SelectItem key={a} id={a}>{a}</SelectItem>)}</Select>
          <Select label="Category" selectedKey={category} onSelectionChange={(k) => k && setCategory(String(k) as Category)}>{CATEGORIES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
        </div>
      </div>
    </Dialog>
  );
}

export function Finance() {
  const [txns, setTxns] = useState(TXNS);
  const [adding, setAdding] = useState(false);
  return (
    <div className="flex flex-col gap-5">
      <PageActions>
        <Button leadingIcon={PlusIcon} onPress={() => setAdding(true)}>Add transaction</Button>
      </PageActions>
      <KpiRow items={[
        { label: "Total balance", value: 84620 * SCALE, change: 4.6, icon: WalletIcon, series: 4, options: { style: "currency", currency: "USD", maximumFractionDigits: 0, notation: SCALE > 1 ? "compact" : "standard" } },
        { label: "Income this month", value: 18400 * SCALE, change: 6.2, icon: TrendUpIcon, series: 1, options: { style: "currency", currency: "USD", maximumFractionDigits: 0, notation: SCALE > 1 ? "compact" : "standard" } },
        { label: "Expenses this month", value: 11260 * SCALE, change: -2.8, invert: true, icon: TrendDownIcon, series: 2, options: { style: "currency", currency: "USD", maximumFractionDigits: 0, notation: SCALE > 1 ? "compact" : "standard" } },
        { label: "Invested", value: 42300 * SCALE, change: 7.9, icon: CoinsIcon, series: 3, options: { style: "currency", currency: "USD", maximumFractionDigits: 0, notation: SCALE > 1 ? "compact" : "standard" } },
      ]} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2"><CashFlow /></div>
        <Spending />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Portfolio />
        <Daily />
      </div>
      <Listing title="Transactions" label="Transactions" noun={["transaction", "transactions"]} rows={txns} columns={COLUMNS} filters={FILTERS} search={(t) => t.name} defaultSort={{ column: "day", direction: "descending" }} tableClassName="min-w-160" tools={<span className="hidden items-center gap-1.5 text-caption text-fg-tertiary xl:flex"><BankIcon aria-hidden className="size-3.5" />3 accounts linked</span>} />
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <TxnForm onClose={() => setAdding(false)} onAdd={(t) => { setTxns((list) => [{ ...t, id: `new${list.length}`, date: "Dec 10, 2026", day: new Date(2026, 11, 11).getTime() + list.length }, ...list]); sample(`${t.name} added`); }} />
      </Modal>
    </div>
  );
}
