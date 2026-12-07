"use client";

import { useState } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, ChartToggle, chartColors, quietAxis, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, useChartMotion } from "../shared/chart-kit";

/**
 * Range Chart: a low and a high for each period, with the average through
 * it. Draw the range as a band (area range) or as floating columns (column
 * range). Hovering a period shows its range and average in the header.
 */

export type RangePoint = { label: string; low: number; high: number; average: number };

/** Daily temperature over a year, in °C. */
export const RANGE_DATA: RangePoint[] = [
  { label: "Jan", low: -6.2, high: 3.1, average: -1.4 },
  { label: "Feb", low: -5.1, high: 4.8, average: -0.2 },
  { label: "Mar", low: -1.8, high: 9.6, average: 3.9 },
  { label: "Apr", low: 2.4, high: 15.2, average: 8.8 },
  { label: "May", low: 7.1, high: 20.4, average: 13.9 },
  { label: "Jun", low: 10.9, high: 23.8, average: 17.6 },
  { label: "Jul", low: 13.2, high: 26.1, average: 19.8 },
  { label: "Aug", low: 12.6, high: 25.4, average: 19.1 },
  { label: "Sep", low: 8.4, high: 20.2, average: 14.3 },
  { label: "Oct", low: 3.9, high: 13.6, average: 8.7 },
  { label: "Nov", low: -0.6, high: 7.2, average: 3.2 },
  { label: "Dec", low: -4.4, high: 3.9, average: -0.4 },
];

const SHAPES = [
  { id: "area", label: "Band" },
  { id: "column", label: "Columns" },
] as const;

export interface RangeChartCardProps {
  data?: RangePoint[];
  title?: string;
  unit?: string;
  defaultShape?: "area" | "column";
  color?: number;
  className?: string;
}

export function RangeChartCard({ data = RANGE_DATA, title = "Temperature range", unit = "°C", defaultShape = "area", color = 1, className }: RangeChartCardProps) {
  const motion = useChartMotion();
  const [shape, setShape] = useState<"area" | "column">(defaultShape);
  const [active, setActive] = useState<number | null>(null);
  const rows = data.map((d) => ({ ...d, range: [d.low, d.high] as [number, number] }));
  const point = active !== null ? data[active] : undefined;
  const lows = Math.min(...data.map((d) => d.low));
  const highs = Math.max(...data.map((d) => d.high));
  const f = (n: number) => `${n.toFixed(1)}${unit}`;

  return (
    <ChartCard
      title={point ? point.label : title}
      value={point ? `${f(point.low)} to ${f(point.high)}` : `${f(lows)} to ${f(highs)}`}
      valueKey={active ?? "all"}
      caption={point ? `Average ${f(point.average)}` : "Coldest low to warmest high"}
      legend={[
        { label: "Range", swatch: "bg-chart-1/40" },
        { label: "Average", swatch: "bg-chart-1-active", dashed: true },
      ]}
      actions={<ChartToggle label="Shape" value={shape} onChange={setShape} options={SHAPES} />}
      summary={`${title} by month: ${data.map((d) => `${d.label} ${f(d.low)} to ${f(d.high)}`).join(", ")}.`}
      plotClassName="h-64"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
          onMouseMove={(s) => {
            const i = Number(s?.activeTooltipIndex);
            setActive(s?.isTooltipActive && Number.isFinite(i) ? i : null);
          }}
          onMouseLeave={() => setActive(null)}
        >
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
          <YAxis {...quietAxis} width={40} tickFormatter={(v: number) => `${v}°`} />
          <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.2 }} content={() => null} />
          {shape === "area" ? (
            <Area key="area" dataKey="range" type="monotone" stroke={seriesColor(color)} strokeOpacity={0.5} fill={seriesColor(color)} fillOpacity={0.25} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} activeDot={false} />
          ) : (
            <Bar activeBar key="bar" dataKey="range" fill={seriesColor(color)} fillOpacity={0.55} radius={6} barSize={14} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
          )}
          <Line
            dataKey="average"
            type="monotone"
            stroke={seriesActiveColor(color)}
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={{ r: 3, strokeWidth: 0, fill: seriesActiveColor(color) }}
            activeDot={{ r: 5, stroke: chartColors.surface, strokeWidth: 2 }}
            isAnimationActive={motion.animate}
            animationDuration={CHART_ENTER_MS}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
