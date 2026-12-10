import "@fontsource-variable/inter";
import "../src/styles.css";
import { useEmbedTheme } from "./embed";
import { createContext, StrictMode, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { ToggleButton as AriaToggleButton } from "react-aria-components";
import { Area, AreaChart, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowDownIcon, ArrowDownLeftIcon, ArrowUpIcon, ArrowUpRightIcon, BellIcon, BoltIcon, CloudIcon, DiamondIcon, HexagonIcon, LeafIcon, LockIcon,
  MoonIcon, PlanetIcon, PlusIcon, SparkleIcon, SunIcon, SwapHorizontalIcon, SwapVerticalIcon, TokenIcon, WalletIcon,
  AnimatedNumber, Button, Card, CardHeader, CardPanel, CardTitle, ChartTooltip, Chip, CopyButton, Dialog, Expand, IconButton, Input, Modal,
  NumberField, ProgressBar, SearchField, SegmentedControl, SegmentedControlItem, Select, SelectItem, Skeleton, StableLabel, StatusDot, Tab,
  TabList, TabPanel, Tabs, ThemeProvider, Toaster, ToggleButton, ToggleButtonGroup, duration, focusRingInset, quietAxis, seriesColor, toast,
  type IconComponent,
} from "@agenticuix/react";

/*
 * Orbit: a made-up crypto wallet, built only from system components. The coins,
 * collectibles, address and every number are sample data.
 */
document.documentElement.dataset.shape = "cawar";

const HOVER = "transition-[background-color,color,box-shadow] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
const FADE = "transition-[opacity,filter] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
const DRAW = duration.move * 1000;

const params = new URLSearchParams(location.search);
const SCALE = Number(params.get("scale")) || 1;
const LONG = params.has("long");

const USD = { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
const USD_SHORT = { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
const isBig = (n: number) => Math.abs(n) >= 1_000_000;
const money = (n: number) => new Intl.NumberFormat("en-US", isBig(n) ? USD_SHORT : USD).format(n);
/* Axis ticks keep two places, so close ticks on a short range never read the same. */
const axisMoney = (n: number) => new Intl.NumberFormat("en-US", { ...USD_SHORT, maximumFractionDigits: 2 }).format(n);
/* Prices under a dollar keep four places, so a small coin never reads as $0.00. */
const price = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n < 1 ? 4 : 2, maximumFractionDigits: n < 1 ? 4 : 2 }).format(n);
const amount = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: n < 1 ? 4 : 2 }).format(n);

const Loading = createContext(false);

/* ------------------------------------------------------------------ data */

type Coin = { id: string; ticker: string; name: string; held: number; price: number; change: number; icon: IconComponent; series: number };

const TOTAL = 17220.1 * SCALE;
const OTHERS: Omit<Coin, "series">[] = [
  { id: "hal", ticker: "HAL", name: LONG ? "Halcyon Network Settlement Token" : "Halcyon", held: 1.84 * SCALE, price: 2412.6, change: 1.2, icon: HexagonIcon },
  { id: "mrd", ticker: "MRD", name: "Meridian", held: 0.061 * SCALE, price: 61880, change: 2.85, icon: DiamondIcon },
  { id: "tdl", ticker: "TDL", name: "Tidal", held: 18.5 * SCALE, price: 92.14, change: -1.05, icon: PlanetIcon },
  { id: "vga", ticker: "VGA", name: "Vega", held: 1240 * SCALE, price: 0.6215, change: 1.36, icon: SparkleIcon },
  { id: "nmb", ticker: "NMB", name: "Nimbus", held: 2860 * SCALE, price: 0.4312, change: 1.75, icon: CloudIcon },
];
const MORE: Omit<Coin, "series">[] = [
  { id: "qil", ticker: "QIL", name: "Quill", held: 52 * SCALE, price: 3.41, change: 4.1, icon: LeafIcon },
  { id: "emb", ticker: "EMB", name: "Ember", held: 410 * SCALE, price: 0.218, change: -2.4, icon: BoltIcon },
];
/* The steady coin holds the rest, so the coins add up to the wallet exactly. */
const STEADY_HELD = TOTAL - [...OTHERS, ...MORE].reduce((n, c) => n + c.held * c.price, 0);
const COINS: Coin[] = [...OTHERS.slice(0, 5), { id: "adl", ticker: "ADL", name: "Anchor dollar", held: STEADY_HELD, price: 1, change: -0.03, icon: TokenIcon }, ...MORE].map((c, i) => ({ ...c, series: i + 2 }));
const FIRST = 6;

type RangeId = "15m" | "1h" | "1d" | "1w" | "1m";
const RANGES: { id: RangeId; label: string; long: string; points: number; step: string }[] = [
  { id: "15m", label: "15m", long: "the last 15 minutes", points: 16, step: "min" },
  { id: "1h", label: "1h", long: "the last hour", points: 13, step: "5min" },
  { id: "1d", label: "1d", long: "the last 24 hours", points: 25, step: "hour" },
  { id: "1w", label: "1w", long: "the last 7 days", points: 29, step: "6h" },
  { id: "1m", label: "1m", long: "the last 30 days", points: 31, step: "day" },
];
const SWING: Record<RangeId, number> = { "15m": 0.002, "1h": 0.004, "1d": 0.011, "1w": 0.022, "1m": 0.035 };

/* A seeded random walk, so every visit draws the same chart. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const NOW = new Date(2026, 11, 10, 14, 0);
function tickLabel(step: string, back: number) {
  const d = new Date(NOW);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", o).format(d);
  if (step === "min") { d.setMinutes(d.getMinutes() - back); return fmt({ hour: "2-digit", minute: "2-digit" }); }
  if (step === "5min") { d.setMinutes(d.getMinutes() - back * 5); return fmt({ hour: "2-digit", minute: "2-digit" }); }
  if (step === "hour") { d.setHours(d.getHours() - back); return fmt({ hour: "2-digit", minute: "2-digit" }); }
  if (step === "6h") { d.setHours(d.getHours() - back * 6); return fmt({ weekday: "short", hour: "2-digit" }); }
  d.setDate(d.getDate() - back);
  return fmt({ day: "numeric", month: "short" });
}

type Point = { t: string; value: number; market: number; volume: number };
/** The wallet (or one coin's holding) over a range, ending on today's value. */
function series(range: RangeId, end: number, seed: number): Point[] {
  const r = RANGES.find((x) => x.id === range)!;
  const rand = rng(seed * 31 + r.points);
  const walk: number[] = [0];
  const m: number[] = [0];
  for (let i = 1; i < r.points; i++) {
    walk.push(walk[i - 1]! + (rand() - 0.42) * SWING[range]);
    m.push(m[i - 1]! + (rand() - 0.46) * SWING[range] * 0.7);
  }
  const last = walk[r.points - 1]!;
  return walk.map((w, i) => ({
    t: tickLabel(r.step, r.points - 1 - i),
    value: end * (1 + w - last),
    market: end * (1 + m[i]! - last * 0.92),
    volume: (0.25 + rand()) * end * 0.04,
  }));
}

const PROFIT_DAYS = 10;
const START_10D = TOTAL / 1.124;
const PROFIT = TOTAL - START_10D;
const PROFIT_SERIES = (() => {
  const rand = rng(7);
  let v = START_10D;
  return Array.from({ length: PROFIT_DAYS + 1 }, (_, i) => {
    if (i > 0) v += (TOTAL - START_10D) / PROFIT_DAYS + (rand() - 0.5) * TOTAL * 0.018;
    if (i === PROFIT_DAYS) v = TOTAL;
    const d = new Date(NOW);
    d.setDate(d.getDate() - (PROFIT_DAYS - i));
    return { t: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(d), value: v - START_10D };
  });
})();

const COLLECTIBLES = [
  { id: "tide", name: LONG ? "Tidepool at Dusk, from the Low Water series" : "Tidepool #214", floor: 0.42, series: 4 },
  { id: "moon", name: "Paper moons #08", floor: 0.31, series: 5 },
  { id: "orbit", name: "Low orbit #1120", floor: 0.18, series: 6 },
  { id: "hours", name: "Quiet hours #47", floor: 0.09, series: 7 },
];
const HAL_PRICE = COINS[0]!.price;

const STAKES = [
  { id: "hal", coin: "Halcyon", ticker: "HAL", staked: 0.8 * SCALE, apy: 4.2, unlock: 64, days: 11, series: 2 },
  { id: "tdl", coin: "Tidal", ticker: "TDL", staked: 6 * SCALE, apy: 7.8, unlock: 30, days: 21, series: 4 },
  { id: "adl", coin: "Anchor dollar", ticker: "ADL", staked: 2000 * SCALE, apy: 5.1, unlock: 100, days: 0, series: 7 },
];

const ADDRESS = "0x7a3F9c2E41b0D8e6A15f0C9b3E72d4A8c91E";
const SHORT_ADDRESS = `${ADDRESS.slice(0, 6)}…${ADDRESS.slice(-4)}`;

/* ---------------------------------------------------------------- pieces */

const H2 = ({ children }: { children: ReactNode }) => <CardTitle level={2}>{children}</CardTitle>;

function Delta({ value, tail, className = "text-caption" }: { value: number; tail?: string; className?: string }) {
  const Icon = value >= 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={`flex min-w-0 items-center gap-1.5 text-fg-tertiary ${className}`}>
      <span className={`inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums ${value >= 0 ? "text-status-success-text" : "text-status-danger-text"}`}>
        <Icon className="size-3.5" aria-hidden />
        <span className="sr-only">{value >= 0 ? "up" : "down"}</span>
        {Math.abs(value).toFixed(2)}%
      </span>
      {tail && <span className="truncate">{tail}</span>}
    </span>
  );
}

function Big({ value, className = "text-display-sm", width = "w-40" }: { value: number; className?: string; width?: string }) {
  const booting = useContext(Loading);
  return (
    <Skeleton isLoaded={!booting} className={`h-10 ${width} rounded-item`}>
      <span className={`block truncate tabular-nums text-fg ${className}`} title={money(value)}>
        <AnimatedNumber value={value} format={isBig(value) ? USD_SHORT : USD} />
      </span>
    </Skeleton>
  );
}

/** A coin's mark: its glyph in its series colour, on a soft round of the same colour. */
function Glyph({ icon: Icon, series: n, size = "md" }: { icon: IconComponent; series: number; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full ${size === "sm" ? "size-8" : "size-10"}`}
      style={{ background: `color-mix(in oklch, ${seriesColor(n)} 16%, transparent)`, color: seriesColor(n) }}
    >
      <Icon className={size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

const Swatch = ({ color, dashed = false }: { color: string; dashed?: boolean }) =>
  dashed ? <span aria-hidden className="h-0 w-3 shrink-0 border-t-2 border-dashed" style={{ borderColor: color }} /> : <span aria-hidden className="size-2.5 shrink-0 rounded-xs" style={{ background: color }} />;

/* ---------------------------------------------------------------- wallet */

type Action = "send" | "receive" | "swap" | "buy";

const TICK = { fill: "var(--ds-color-text-tertiary)", fontSize: 12 };
const CHART_MARGIN = { top: 12, right: 8, bottom: 0, left: 4 };
const ACTIVE_DOT = { r: 4, strokeWidth: 2, stroke: "var(--ds-color-bg-surface)" };

function WalletCard({ coin, onCoin, onAction }: { coin: Coin | null; onCoin: (id: string | null) => void; onAction: (a: Action) => void }) {
  const booting = useContext(Loading);
  const [range, setRange] = useState<RangeId>("1d");
  const [busy, setBusy] = useState(false);
  const end = coin ? coin.held * coin.price : TOTAL;
  const data = useMemo(() => series(range, end, coin ? coin.series : 1), [range, end, coin]);
  const r = RANGES.find((x) => x.id === range)!;
  const first = data[0]!.value;
  const change = ((end - first) / first) * 100;
  const high = Math.max(...data.map((d) => d.value));
  const low = Math.min(...data.map((d) => d.value));
  const volume = data.reduce((n, d) => n + d.volume, 0);
  const line = coin ? seriesColor(coin.series) : seriesColor(1);
  const name = coin ? coin.name : "Wallet";

  const pick = (next: RangeId) => {
    if (next === range) return;
    setBusy(true);
    window.setTimeout(() => {
      setRange(next);
      setBusy(false);
    }, duration.move * 1000);
  };

  return (
    <Card variant="framed" className="h-full">
      <div className="flex flex-col gap-4 px-3 pt-2 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <CardTitle level={2} className="min-w-0 truncate text-body-md-strong">{coin ? `${coin.name} in your wallet` : "Wallet balance"}</CardTitle>
            {coin && (
              <Button variant="tertiary" size="xs" onPress={() => onCoin(null)}>
                Show all coins
              </Button>
            )}
          </div>
          <Big value={end} className="text-display-md" width="w-56" />
          <Delta value={change} tail={`over ${r.long}`} className="text-body-sm" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <IconButton variant="secondary" icon={ArrowUpRightIcon} aria-label="Send" tooltip="Send" onClick={() => onAction("send")} />
          <IconButton variant="secondary" icon={ArrowDownLeftIcon} aria-label="Receive" tooltip="Receive" onClick={() => onAction("receive")} />
          <IconButton variant="secondary" icon={SwapHorizontalIcon} aria-label="Swap" tooltip="Swap" onClick={() => onAction("swap")} />
          <Button variant="primary" leadingIcon={PlusIcon} onPress={() => onAction("buy")}>
            Buy
          </Button>
        </div>
      </div>
      <CardPanel className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-3">
          <SegmentedControl aria-label="Time range" selectedKeys={[range]} onSelectionChange={(k) => { const v = [...k][0]; if (v) pick(v as RangeId); }}>
            {RANGES.map((x) => (
              <SegmentedControlItem key={x.id} id={x.id} aria-label={x.long}>
                {x.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <ul aria-label="Legend" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-fg-secondary">
            <li className="flex items-center gap-1.5"><Swatch color={line} />{coin ? coin.ticker : "Your wallet"}</li>
            <li className="flex items-center gap-1.5"><Swatch color="var(--ds-color-text-tertiary)" dashed />Market index</li>
            <li className="flex items-center gap-1.5"><Swatch color="var(--ds-color-chart-track)" />Trading volume</li>
          </ul>
        </div>
        <div className="relative min-h-80 flex-1">
          {booting ? (
            <Skeleton className="absolute inset-x-4 top-4 bottom-2 h-auto w-auto rounded-item" />
          ) : (
            <div
              className={`absolute inset-x-1 top-2 bottom-1 animate-reveal ${FADE} ${busy ? "opacity-0 blur-xs" : "opacity-100 blur-none"}`}
              role="img"
              aria-label={`${name} value over ${r.long}, from ${money(first)} to ${money(end)}, a change of ${change.toFixed(2)}%. High ${money(high)}, low ${money(low)}.`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart accessibilityLayer={false} data={data} margin={CHART_MARGIN}>
                  <defs>
                    <linearGradient id="wallet-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={line} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={line} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--ds-color-border-default)" strokeDasharray="3 4" />
                  <XAxis dataKey="t" {...quietAxis} tick={TICK} minTickGap={28} />
                  <YAxis yAxisId="v" {...quietAxis} width={56} tick={TICK} tickFormatter={axisMoney} domain={["dataMin - 40", "dataMax + 40"]} />
                  <YAxis yAxisId="vol" hide domain={[0, (max: number) => max * 4]} />
                  <Tooltip content={<ChartTooltip formatValue={money} />} cursor={{ stroke: "var(--ds-color-border-control)", strokeDasharray: "3 3" }} />
                  <Bar yAxisId="vol" dataKey="volume" name="Trading volume" fill="var(--ds-color-chart-track)" radius={[3, 3, 0, 0]} animationDuration={DRAW} />
                  <Line yAxisId="v" dataKey="market" name="Market index" type="monotone" stroke="var(--ds-color-text-tertiary)" strokeWidth={1.5} strokeDasharray="5 4" dot={false} activeDot={false} animationDuration={DRAW} />
                  <Area yAxisId="v" dataKey="value" name={coin ? coin.ticker : "Your wallet"} type="monotone" stroke={line} strokeWidth={2.25} fill="url(#wallet-fill)" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <dl className="grid grid-cols-3 divide-x divide-line border-t border-line">
          {[
            { label: "High", value: high },
            { label: "Low", value: low },
            { label: "Volume", value: volume },
          ].map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col gap-0.5 px-4 py-3">
              <dt className="truncate text-caption text-fg-tertiary">{s.label}</dt>
              <dd className="truncate text-body-md-strong tabular-nums text-fg" title={money(s.value)}>
                {booting ? <Skeleton className="h-5 w-20 rounded-item" /> : <AnimatedNumber value={s.value} format={isBig(s.value) ? USD_SHORT : USD} />}
              </dd>
            </div>
          ))}
        </dl>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- profit */

function ProfitCard() {
  const booting = useContext(Loading);
  return (
    <Card variant="framed">
      <CardHeader title={<H2>Total profit</H2>} action={<Chip variant="compact" color="soft">Last {PROFIT_DAYS} days</Chip>} />
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1 px-3 pb-3">
        <Big value={PROFIT} className="text-display-sm" />
        <Delta value={12.4} tail="since 30 Nov" className="text-body-sm pb-1" />
      </div>
      <CardPanel className="flex-none p-1">
        {booting ? (
          <Skeleton className="h-28 w-full rounded-item" />
        ) : (
          <div className="h-28 animate-reveal" role="img" aria-label={`Profit over the last ${PROFIT_DAYS} days, rising to ${money(PROFIT)}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer={false} data={PROFIT_SERIES} margin={{ top: 8, right: 8, bottom: 4, left: 8 }}>
                <defs>
                  <linearGradient id="profit-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--ds-color-status-success-solid)" stopOpacity={0.24} />
                    <stop offset="100%" stopColor="var(--ds-color-status-success-solid)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" hide />
                <YAxis hide domain={["dataMin - 100", "dataMax + 100"]} />
                <Tooltip content={<ChartTooltip formatValue={money} />} cursor={{ stroke: "var(--ds-color-border-control)", strokeDasharray: "3 3" }} />
                <Area dataKey="value" name="Profit" type="monotone" stroke="var(--ds-color-status-success-solid)" strokeWidth={2} fill="url(#profit-fill)" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- assets */

function CoinTile({ c, on, onPick }: { c: Coin; on: boolean; onPick: () => void }) {
  const value = c.held * c.price;
  return (
    <CardPanel className="relative min-w-0 overflow-hidden">
      <AriaToggleButton
        isSelected={on}
        onChange={onPick}
        aria-label={`${c.name}, ${amount(c.held)} ${c.ticker}, worth ${money(value)}. Show on the chart`}
        className={({ isHovered, isFocusVisible }) =>
          `bui-card-inset flex size-full cursor-pointer flex-col gap-3 p-3 text-start outline-none ${HOVER} ${
            on ? "bg-accent-600/8 ring-2 ring-inset ring-accent-600" : isHovered ? "bg-fg/4" : ""
          } ${isFocusVisible ? focusRingInset : ""}`
        }
      >
        <span className="flex items-start justify-between gap-2">
          <Glyph icon={c.icon} series={c.series} />
          <span className="flex min-w-0 flex-col items-end gap-1">
            <Chip variant="compact" color="soft">{c.ticker}</Chip>
            <span className="max-w-full truncate text-caption-strong tabular-nums text-fg-secondary" title={`${amount(c.held)} ${c.ticker}`}>{amount(c.held)}</span>
          </span>
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-body-md-strong text-fg" title={c.name}>{c.name}</span>
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-caption tabular-nums text-fg-secondary">
            <span className="truncate" title={money(value)}>{money(value)}</span>
            <Delta value={c.change} />
          </span>
        </span>
      </AriaToggleButton>
    </CardPanel>
  );
}

function CoinsPanel({ coin, onCoin }: { coin: string | null; onCoin: (id: string | null) => void }) {
  const booting = useContext(Loading);
  const [all, setAll] = useState(false);
  const grid = "grid grid-cols-2 gap-1";
  const tile = (c: Coin) => <CoinTile key={c.id} c={c} on={coin === c.id} onPick={() => onCoin(coin === c.id ? null : c.id)} />;
  if (booting)
    return (
      <div className={grid} aria-hidden>
        {Array.from({ length: FIRST }, (_, i) => (
          <CardPanel key={i} className="flex flex-col gap-3 p-3">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="h-4 w-3/5 rounded-item" />
            <Skeleton className="h-3 w-4/5 rounded-item" />
          </CardPanel>
        ))}
      </div>
    );
  return (
    <div className="flex flex-col">
      <div className={`${grid} pb-1`}>{COINS.slice(0, FIRST).map(tile)}</div>
      <Expand open={all} id="more-coins">
        {/* Hidden once the fold has shut (visibility flips at the end of the move), so the folded tiles never sit against the ones above. */}
        <div className={`${grid} pb-1 transition-[visibility] duration-(--ds-motion-duration-move) motion-reduce:transition-none ${all ? "visible" : "invisible"}`}>{COINS.slice(FIRST).map(tile)}</div>
      </Expand>
      <Button variant="tertiary" size="sm" aria-expanded={all} aria-controls="more-coins" onPress={() => setAll((x) => !x)} className="self-center">
        <StableLabel text={all ? "Show fewer" : `Show ${COINS.length - FIRST} more`} options={["Show fewer", `Show ${COINS.length - FIRST} more`]} />
      </Button>
    </div>
  );
}

/** A collectible's picture: a few shapes in its series colour, drawn here so no artwork is borrowed. */
function Art({ n, seed }: { n: number; seed: number }) {
  const rand = rng(seed);
  const color = seriesColor(n);
  return (
    <svg viewBox="0 0 120 90" aria-hidden className="block aspect-4/3 w-full rounded-item bg-muted">
      <circle cx={30 + rand() * 60} cy={30 + rand() * 20} r={18 + rand() * 10} fill={color} fillOpacity={0.85} />
      <rect x={10 + rand() * 30} y={52} width={60 + rand() * 30} height={14} rx={7} fill={color} fillOpacity={0.4} />
      <circle cx={92} cy={20} r={6} fill={color} fillOpacity={0.55} />
    </svg>
  );
}

function CollectiblesPanel() {
  const booting = useContext(Loading);
  return (
    <ul className="grid grid-cols-2 gap-1">
      {COLLECTIBLES.map((c, i) => (
        <li key={c.id} className="min-w-0">
          <CardPanel className="flex h-full flex-col gap-2 p-2">
            {booting ? <Skeleton className="aspect-4/3 h-auto w-full rounded-item" /> : <Art n={c.series} seed={i + 3} />}
            <div className="flex min-w-0 flex-col gap-0.5 px-1 pb-1">
              <span className="truncate text-body-sm-strong text-fg" title={c.name}>{c.name}</span>
              <span className="truncate text-caption tabular-nums text-fg-secondary">
                Floor {c.floor} HAL, {money(c.floor * HAL_PRICE * SCALE)}
              </span>
            </div>
          </CardPanel>
        </li>
      ))}
    </ul>
  );
}

function StakingPanel() {
  const total = STAKES.reduce((n, s) => n + s.staked * (COINS.find((c) => c.ticker === s.ticker)?.price ?? 1), 0);
  return (
    <div className="flex flex-col gap-1">
      <CardPanel className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-caption text-fg-tertiary">Staked in total</span>
        <span className="truncate text-body-md-strong tabular-nums text-fg" title={money(total)}>{money(total)}</span>
      </CardPanel>
      <CardPanel>
        <ul>
          {STAKES.map((s, i) => {
            const coin = COINS.find((c) => c.ticker === s.ticker)!;
            return (
              <li key={s.id} className={`flex flex-col gap-2.5 px-4 py-3 ${i ? "border-t border-line" : ""}`}>
                <div className="flex items-center gap-3">
                  <Glyph icon={coin.icon} series={coin.series} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body-sm-strong text-fg">{s.coin}</span>
                    <span className="truncate text-caption tabular-nums text-fg-secondary">{amount(s.staked)} {s.ticker} staked</span>
                  </div>
                  <Chip variant="compact" color="lime">{s.apy}% a year</Chip>
                </div>
                <div className="flex flex-col gap-1.5">
                  <ProgressBar aria-label={`${s.coin} lock period passed`} size="sm" value={s.unlock} />
                  <span className="flex items-center gap-1.5 text-caption text-fg-tertiary">
                    <LockIcon className="size-3.5 shrink-0" aria-hidden />
                    {s.days ? `Unlocks in ${s.days} days` : "Unlocked, free to withdraw"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </CardPanel>
    </div>
  );
}

function AssetsCard({ coin, onCoin }: { coin: string | null; onCoin: (id: string | null) => void }) {
  return (
    <Card variant="framed" className="xl:flex-1">
      <CardHeader title={<H2>Assets</H2>} description="Pick a coin to see it on the chart." />
      <Tabs defaultSelectedKey="coins" className="flex min-w-0 flex-col gap-3 px-1 pt-3 pb-1">
        <TabList aria-label="Asset type" className="px-3">
          <Tab id="coins" count={COINS.length}>Coins</Tab>
          <Tab id="collectibles" count={COLLECTIBLES.length}>Collectibles</Tab>
          <Tab id="staking" count={STAKES.length}>Staking</Tab>
        </TabList>
        <TabPanel id="coins" className="animate-reveal outline-none"><CoinsPanel coin={coin} onCoin={onCoin} /></TabPanel>
        <TabPanel id="collectibles" className="animate-reveal outline-none"><CollectiblesPanel /></TabPanel>
        <TabPanel id="staking" className="animate-reveal outline-none"><StakingPanel /></TabPanel>
      </Tabs>
    </Card>
  );
}

/* --------------------------------------------------------------- actions */

const TITLES: Record<Action, string> = { send: "Send", receive: "Receive", swap: "Swap coins", buy: "Buy coins" };
const DONE: Record<Exclude<Action, "receive">, string> = {
  send: "Send ready to sign. This is a sample, so nothing was sent.",
  swap: "Swap ready to sign. This is a sample, so nothing was swapped.",
  buy: "Purchase ready to confirm. This is a sample, so nothing was bought.",
};

function CoinSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Select label={label} selectedKey={value} onSelectionChange={(k) => { if (k) onChange(String(k)); }}>
      {COINS.map((c) => (
        <SelectItem key={c.id} id={c.id} textValue={`${c.name} (${c.ticker})`}>
          {c.name} ({c.ticker})
        </SelectItem>
      ))}
    </Select>
  );
}

function ActionBody({ action }: { action: Action }) {
  const [from, setFrom] = useState("hal");
  const [to, setTo] = useState("adl");
  const [qty, setQty] = useState(0.25);
  const [usd, setUsd] = useState(250);
  const [address, setAddress] = useState("");
  const a = COINS.find((c) => c.id === from)!;
  const b = COINS.find((c) => c.id === to)!;

  if (action === "receive")
    return (
      <div className="flex flex-col gap-4">
        <p className="text-body-md text-fg-secondary">Share this address to receive any coin on the Orbit network. Sending from another network can lose the coins.</p>
        <div className="flex items-center gap-2 rounded-control-md bg-sunken p-3">
          <WalletIcon className="size-5 shrink-0 text-icon-secondary" aria-hidden />
          <span className="min-w-0 flex-1 font-mono text-body-sm break-all text-fg">{ADDRESS}</span>
          <CopyButton value={ADDRESS} label="Copy address" copiedLabel="Address copied" iconOnly />
        </div>
      </div>
    );

  if (action === "send")
    return (
      <div className="flex flex-col gap-4">
        <CoinSelect label="Coin" value={from} onChange={setFrom} />
        <NumberField label="Amount" value={qty} onChange={setQty} minValue={0} maxValue={a.held} step={a.price < 1 ? 10 : 0.01} description={`You have ${amount(a.held)} ${a.ticker}, worth ${money(a.held * a.price)}`} />
        <Input label="To address" placeholder="0x…" value={address} onChange={setAddress} />
        <p className="text-body-sm tabular-nums text-fg-secondary">About {money(qty * a.price)} at today's price, plus a network fee under $1.</p>
      </div>
    );

  if (action === "swap")
    return (
      <div className="flex flex-col gap-3">
        <CoinSelect label="From" value={from} onChange={setFrom} />
        <NumberField label="Amount" value={qty} onChange={setQty} minValue={0} maxValue={a.held} step={a.price < 1 ? 10 : 0.01} description={`You have ${amount(a.held)} ${a.ticker}`} />
        <IconButton variant="secondary" icon={SwapVerticalIcon} aria-label="Swap the two coins" tooltip="Swap the two coins" className="self-center" onClick={() => { setFrom(to); setTo(from); }} />
        <CoinSelect label="To" value={to} onChange={setTo} />
        <p className="text-body-sm tabular-nums text-fg-secondary">
          You get about <span className="text-body-sm-strong text-fg">{amount((qty * a.price) / b.price)} {b.ticker}</span> ({money(qty * a.price)}).
        </p>
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <CoinSelect label="Coin" value={from} onChange={setFrom} />
      <div className="flex flex-col gap-2">
        <NumberField label="Amount in US dollars" value={usd} onChange={setUsd} minValue={10} maxValue={10000} step={10} />
        <ToggleButtonGroup aria-label="Quick amounts" selectionMode="single" selectedKeys={[String(usd)]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setUsd(Number(v)); }}>
          {[100, 250, 500, 1000].map((n) => <ToggleButton key={n} id={String(n)} size="sm">${n}</ToggleButton>)}
        </ToggleButtonGroup>
      </div>
      <p className="text-body-sm tabular-nums text-fg-secondary">
        You get about <span className="text-body-sm-strong text-fg">{amount(usd / a.price)} {a.ticker}</span>, paid from your linked bank account.
      </p>
    </div>
  );
}

function ActionDialog({ action, onClose }: { action: Action | null; onClose: () => void }) {
  const [shown, setShown] = useState<Action>("send");
  useEffect(() => { if (action) setShown(action); }, [action]);
  return (
    <Modal isOpen={action !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog
        title={TITLES[shown]}
        footer={({ close }) =>
          shown === "receive" ? (
            <Button variant="primary" onPress={close}>Done</Button>
          ) : (
            <>
              <Button variant="secondary" onPress={close}>Cancel</Button>
              <Button variant="primary" onPress={() => { toast.success(DONE[shown]); close(); }}>Review</Button>
            </>
          )
        }
      >
        <ActionBody key={shown} action={shown} />
      </Dialog>
    </Modal>
  );
}

/* --------------------------------------------------------------- top bar */

const NOTES = [
  { title: "Meridian is up 2.85% today", time: "12 min ago", tone: "green" as const },
  { title: "Your Tidal stake unlocks in 21 days", time: "2 h ago", tone: "indigo" as const },
  { title: "0.42 HAL received from a saved address", time: "Yesterday", tone: "green" as const },
];

function TopBar({ theme, setTheme, onNotes }: { theme: "light" | "dark"; setTheme: (t: "light" | "dark") => void; onNotes: () => void }) {
  return (
    <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2">
      <div className="flex shrink-0 items-center gap-2.5 lg:w-56">
        <span className="grid size-9 place-items-center rounded-control-sm bg-accent-600 text-on-action"><PlanetIcon className="size-5" aria-hidden /></span>
        <span className="text-title-sm-strong text-fg">Orbit</span>
      </div>
      <SearchField aria-label="Search coins and activity" placeholder="Search coins and activity" className="hidden max-w-sm flex-1 md:block" />
      <div className="ms-auto flex shrink-0 items-center gap-2">
        <SegmentedControl aria-label="Theme" selectedKeys={[theme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTheme(v as "light" | "dark"); }}>
          <SegmentedControlItem id="light" aria-label="Light"><SunIcon className="size-4" /></SegmentedControlItem>
          <SegmentedControlItem id="dark" aria-label="Dark"><MoonIcon className="size-4" /></SegmentedControlItem>
        </SegmentedControl>
        <span className="relative">
          <IconButton variant="ghost" icon={BellIcon} aria-label={`Notifications, ${NOTES.length} new`} tooltip="Notifications" onClick={onNotes} />
          <StatusDot color="red" aria-hidden className="pointer-events-none absolute end-2 top-2" />
        </span>
        <div className="hidden items-center gap-1 rounded-control-md py-1 ps-3 pe-1 ring ring-inset ring-line sm:flex">
          <WalletIcon className="size-4 shrink-0 text-icon-secondary" aria-hidden />
          <span className="font-mono text-body-sm text-fg" title={ADDRESS}>{SHORT_ADDRESS}</span>
          <CopyButton value={ADDRESS} label="Copy wallet address" copiedLabel="Address copied" iconOnly />
        </div>
      </div>
    </header>
  );
}

function NotesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog title="Notifications" bodyClassName="p-0">
        <ul>
          {NOTES.map((n, i) => (
            <li key={n.title} className={`flex items-start gap-3 px-6 py-4 ${i ? "border-t border-line" : ""}`}>
              <StatusDot color={n.tone} className="mt-1.5" aria-hidden />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-body-md text-fg">{n.title}</span>
                <span className="text-caption text-fg-tertiary">{n.time}</span>
              </div>
            </li>
          ))}
        </ul>
      </Dialog>
    </Modal>
  );
}

/* ------------------------------------------------------------------ page */

function Page() {
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 900);
    return () => window.clearTimeout(t);
  }, []);
  const [theme, setTheme] = useState<"light" | "dark">(() => (params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light"));
  useEmbedTheme(setTheme);
  const [coinId, setCoinId] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [notes, setNotes] = useState(false);
  const coin = COINS.find((c) => c.id === coinId) ?? null;

  return (
    <ThemeProvider theme={theme} storageKey={null} accentStorageKey={null}>
      <Loading.Provider value={booting}>
        <div className="flex min-h-screen flex-col bg-canvas text-fg">
          <TopBar theme={theme} setTheme={setTheme} onNotes={() => setNotes(true)} />
          <main className="mx-auto flex w-full max-w-360 min-w-0 flex-col gap-4 px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h1 className="text-title-lg-strong text-fg">Overview</h1>
              <p className="flex items-center gap-1.5 text-body-sm text-fg-tertiary">
                <StatusDot color="green" pulse aria-hidden />
                Prices updated a minute ago
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_26rem]">
              <div className="min-w-0">
                <WalletCard coin={coin} onCoin={setCoinId} onAction={setAction} />
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <ProfitCard />
                <AssetsCard coin={coinId} onCoin={setCoinId} />
              </div>
            </div>
            <footer className="border-t border-line pt-4 pb-2 text-caption text-fg-tertiary">
              Sample data for a design demo. The coins, collectibles, address and amounts are made up, and no money moves.
            </footer>
          </main>
          <ActionDialog action={action} onClose={() => setAction(null)} />
          <NotesDialog open={notes} onClose={() => setNotes(false)} />
          <Toaster />
        </div>
      </Loading.Provider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>);
