"use client";

import { useMemo, useState } from "react";
import { Bar, CartesianGrid, Cell, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, ChartToggle, chartColors, describeChange, format, quietAxis, seriesActiveColor } from "../shared/chart-card";
import { CHART_ENTER_MS, seeded, useChartMotion } from "../shared/chart-kit";

/**
 * Candlestick: a price per day as open, high, low and close. A candle's body
 * runs from open to close (green up, red down) and its wick from low to
 * high; OHLC draws the same as ticks, Line just the close. Volume sits under
 * the price. Pick a range and the chart re-scales; hovering a day puts its
 * four prices in the header.
 */

export type Ohlc = { label: string; open: number; high: number; low: number; close: number; volume: number };

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** Half a year of trading days, seeded so it is the same on every render. */
export const CANDLESTICK_DATA: Ohlc[] = (() => {
  const rand = seeded(21);
  const out: Ohlc[] = [];
  const d = new Date(2026, 5, 1);
  let close = 182;
  while (out.length < 126) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const open = close + (rand() - 0.5) * 2;
    close = Math.max(120, open + (rand() - 0.47) * 6);
    const high = Math.max(open, close) + rand() * 2.5;
    const low = Math.min(open, close) - rand() * 2.5;
    out.push({ label: dayFmt.format(d), open: +open.toFixed(2), high: +high.toFixed(2), low: +low.toFixed(2), close: +close.toFixed(2), volume: Math.round(18 + rand() * 40) * 1e5 });
  }
  return out;
})();

const RANGES = [
  { id: "22", label: "1M" },
  { id: "66", label: "3M" },
  { id: "all", label: "6M" },
] as const;
const STYLES = [
  { id: "candle", label: "Candles" },
  { id: "ohlc", label: "OHLC" },
  { id: "line", label: "Line" },
] as const;

const UP = "var(--ds-color-status-success-solid)";
const DOWN = "var(--ds-color-status-danger-solid)";
const price = (n: number) => `$${n.toFixed(2)}`;

type ShapeProps = { x?: number; y?: number; width?: number; height?: number; payload?: Ohlc };

/** Draws one day from the low–high bar recharts lays out: the wick spans it, the body is placed inside. */
function candle(style: "candle" | "ohlc") {
  return function Candle({ x = 0, y = 0, width = 0, height = 0, payload }: ShapeProps) {
    if (!payload) return null;
    const { open, close, high, low } = payload;
    const at = (v: number) => y + ((high - v) / Math.max(0.001, high - low)) * height;
    const color = close >= open ? UP : DOWN;
    const cx = x + width / 2;
    if (style === "ohlc") {
      return (
        <g stroke={color} strokeWidth={1.5}>
          <line x1={cx} x2={cx} y1={y} y2={y + height} />
          <line x1={x} x2={cx} y1={at(open)} y2={at(open)} />
          <line x1={cx} x2={x + width} y1={at(close)} y2={at(close)} />
        </g>
      );
    }
    const top = at(Math.max(open, close));
    return (
      <g>
        <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1.25} />
        <rect x={x} width={width} y={top} height={Math.max(1, at(Math.min(open, close)) - top)} rx={Math.min(2, width / 4)} fill={color} />
      </g>
    );
  };
}

export interface CandlestickChartCardProps {
  data?: Ohlc[];
  title?: string;
  className?: string;
}

export function CandlestickChartCard({ data = CANDLESTICK_DATA, title = "Share price", className }: CandlestickChartCardProps) {
  const motion = useChartMotion();
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("66");
  const [style, setStyle] = useState<(typeof STYLES)[number]["id"]>("candle");
  const [active, setActive] = useState<number | null>(null);
  const view = useMemo(() => (range === "all" ? data : data.slice(-Number(range))).map((d) => ({ ...d, range: [d.low, d.high] as [number, number] })), [data, range]);
  const first = view[0];
  const last = view[view.length - 1];
  const day = active !== null ? view[active] : undefined;
  const lo = Math.min(...view.map((d) => d.low));
  const hi = Math.max(...view.map((d) => d.high));
  const shape = useMemo(() => candle(style === "ohlc" ? "ohlc" : "candle"), [style]);

  return (
    <ChartCard
      title={day ? day.label : title}
      value={price(day ? day.close : (last?.close ?? 0))}
      valueKey={`${range}-${active}`}
      delta={describeChange(day?.close ?? last?.close ?? 0, day ? day.open : (first?.open ?? 0))}
      caption={day ? `Open ${day.open} · High ${day.high} · Low ${day.low} · Vol ${format.compact(day.volume)}` : `${first?.label} to ${last?.label}`}
      actions={
        <div className="flex flex-wrap justify-end gap-2">
          <ChartToggle label="Range" value={range} onChange={setRange} options={RANGES} />
          <ChartToggle label="Style" value={style} onChange={setStyle} options={STYLES} />
        </div>
      }
      summary={`${title}, daily, ${data.length} trading days, from ${price(data[0]?.close ?? 0)} to ${price(data[data.length - 1]?.close ?? 0)}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div className="flex flex-col gap-1" onMouseLeave={() => setActive(null)}>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              key={`${range}-${style}`}
              data={view}
              syncId="candles"
              margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
              barCategoryGap="25%"
              onMouseMove={(s) => {
                const i = Number(s?.activeTooltipIndex);
                setActive(s?.isTooltipActive && Number.isFinite(i) ? i : null);
              }}
            >
              <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
              <XAxis dataKey="label" hide />
              <YAxis {...quietAxis} width={44} domain={[Math.floor(lo - 2), Math.ceil(hi + 2)]} orientation="right" />
              <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={() => null} />
              {style === "line" ? (
                <Line dataKey="close" type="monotone" stroke={seriesActiveColor(1)} strokeWidth={2} dot={false} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
              ) : (
                <Bar activeBar dataKey="range" shape={shape} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="h-16">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={view} syncId="candles" margin={{ top: 0, right: 8, bottom: 0, left: 0 }} barCategoryGap="25%">
              <XAxis dataKey="label" {...quietAxis} tickMargin={6} minTickGap={40} />
              <YAxis {...quietAxis} width={44} orientation="right" tickFormatter={format.compact} tickCount={2} />
              <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={() => null} />
              <Bar activeBar dataKey="volume" isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS}>
                {view.map((d) => (
                  <Cell key={d.label} fill={d.close >= d.open ? UP : DOWN} fillOpacity={0.45} />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </ChartCard>
  );
}
