"use client";

import { useId, useMemo, useState } from "react";
import { Area, AreaChart, Brush, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, ChartToggle, ChartTooltip, chartColors, describeChange, quietAxis, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, seeded, useChartMotion } from "../shared/chart-kit";

/**
 * Time Series: a long daily series you can zoom into. Drag the handles of the
 * navigator under the plot, or pick a range, and the plot re-scales to the
 * window. The headline is the last value in view and its change across it.
 */

export type TimePoint = { label: string; value: number };

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** A year of daily values, seeded so it is the same on every render. */
export const TIME_SERIES_DATA: TimePoint[] = (() => {
  const rand = seeded(7);
  const start = new Date(2025, 10, 1);
  let v = 0.92;
  return Array.from({ length: 365 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    v = Math.max(0.8, Math.min(1.05, v + (rand() - 0.48) * 0.008));
    return { label: day.format(d), value: Math.round(v * 10000) / 10000 };
  });
})();

const RANGES = [
  { id: "30", label: "1M" },
  { id: "90", label: "3M" },
  { id: "180", label: "6M" },
  { id: "all", label: "All" },
] as const;

export interface TimeSeriesChartCardProps {
  data?: TimePoint[];
  title?: string;
  /** Formats a value for the headline, axis and tooltip. */
  formatValue?: (n: number) => string;
  color?: number;
  className?: string;
}

export function TimeSeriesChartCard({
  data = TIME_SERIES_DATA,
  title = "Exchange rate",
  formatValue = (n) => n.toFixed(4),
  color = 1,
  className,
}: TimeSeriesChartCardProps) {
  const motion = useChartMotion();
  const gradient = useId().replace(/:/g, "");
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("all");
  const [win, setWin] = useState({ start: 0, end: data.length - 1 });

  const pick = (id: (typeof RANGES)[number]["id"]) => {
    setRange(id);
    const end = data.length - 1;
    setWin({ start: id === "all" ? 0 : Math.max(0, end - Number(id) + 1), end });
  };

  const view = useMemo(() => data.slice(win.start, win.end + 1), [data, win]);
  const first = view[0]?.value ?? 0;
  const last = view[view.length - 1]?.value ?? 0;

  return (
    <ChartCard
      title={title}
      value={formatValue(last)}
      valueKey={`${win.start}-${win.end}`}
      delta={describeChange(last, first)}
      caption={`${view[0]?.label} to ${view[view.length - 1]?.label}`}
      actions={<ChartToggle label="Range" value={range} onChange={pick} options={RANGES} />}
      summary={`${title}, daily for ${data.length} days, from ${formatValue(data[0]?.value ?? 0)} to ${formatValue(data[data.length - 1]?.value ?? 0)}. Drag the navigator to zoom.`}
      plotClassName="h-72"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={seriesColor(color)} stopOpacity={0.35} />
              <stop offset="100%" stopColor={seriesColor(color)} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} minTickGap={32} />
          <YAxis {...quietAxis} width={52} domain={["auto", "auto"]} tickFormatter={formatValue} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} formatValue={formatValue} />} />
          <Area
            type="monotone"
            dataKey="value"
            name={title}
            stroke={seriesActiveColor(color)}
            strokeWidth={2}
            fill={`url(#${gradient})`}
            activeDot={{ r: 4, stroke: chartColors.surface, strokeWidth: 2 }}
            isAnimationActive={motion.animate}
            animationDuration={CHART_ENTER_MS}
          />
          <Brush
            dataKey="label"
            height={36}
            travellerWidth={8}
            startIndex={win.start}
            endIndex={win.end}
            onChange={(next) => {
              if (next.startIndex === undefined || next.endIndex === undefined) return;
              setWin({ start: next.startIndex, end: next.endIndex });
              setRange("all");
            }}
            stroke={chartColors.comparison}
            fill={chartColors.surface}
            tickFormatter={() => ""}
          >
            <AreaChart data={data}>
              <Area dataKey="value" stroke={seriesColor(color)} fill={seriesColor(color)} fillOpacity={0.15} isAnimationActive={false} />
            </AreaChart>
          </Brush>
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
