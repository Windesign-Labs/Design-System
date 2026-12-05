"use client";

import { useId, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, ChartTooltip, chartColors, format, quietAxis } from "../shared/chart-card";
import { CHART_ENTER_MS, useChartMotion } from "../shared/chart-kit";

/**
 * Negative Area: a value that swings above and below zero, filled in the
 * success colour above the line and the danger colour below it, so gains and
 * losses read at a glance. Hovering a point puts it in the header.
 */

export type NetPoint = { label: string; value: number };

/** Net cash flow per month, in dollars. */
export const NEGATIVE_AREA_DATA: NetPoint[] = [
  { label: "Jan", value: 18400 },
  { label: "Feb", value: 9200 },
  { label: "Mar", value: -6400 },
  { label: "Apr", value: -14800 },
  { label: "May", value: -3100 },
  { label: "Jun", value: 7600 },
  { label: "Jul", value: 21300 },
  { label: "Aug", value: 26900 },
  { label: "Sep", value: 12500 },
  { label: "Oct", value: -8700 },
  { label: "Nov", value: 4300 },
  { label: "Dec", value: 31800 },
];

export interface NegativeAreaChartCardProps {
  data?: NetPoint[];
  title?: string;
  formatValue?: (n: number) => string;
  className?: string;
}

export function NegativeAreaChartCard({ data = NEGATIVE_AREA_DATA, title = "Net cash flow", formatValue = format.money, className }: NegativeAreaChartCardProps) {
  const motion = useChartMotion();
  const id = useId().replace(/:/g, "");
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  // Where zero sits in the fill gradient: 0 at the top, 1 at the bottom.
  const zero = max <= 0 ? 0 : min >= 0 ? 1 : max / (max - min);
  const total = data.reduce((s, d) => s + d.value, 0);
  const point = active !== null ? data[active] : undefined;
  const good = "var(--ds-color-status-success-solid)";
  const bad = "var(--ds-color-status-danger-solid)";

  return (
    <ChartCard
      title={point ? point.label : title}
      value={formatValue(point ? point.value : total)}
      valueKey={active ?? "total"}
      delta={point ? { label: point.value >= 0 ? "In" : "Out", color: point.value >= 0 ? "lime" : "rose" } : undefined}
      caption={point ? "Net for the month" : `${data.filter((d) => d.value < 0).length} months below zero`}
      legend={[
        { label: "In", swatch: "bg-status-success-solid" },
        { label: "Out", swatch: "bg-status-danger-solid" },
      ]}
      summary={`${title} by month, ${formatValue(total)} in total. ${data.filter((d) => d.value < 0).map((d) => d.label).join(", ")} were negative.`}
      plotClassName="h-60"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
          onMouseMove={(s) => {
            const i = Number(s?.activeTooltipIndex);
            setActive(s?.isTooltipActive && Number.isFinite(i) ? i : null);
          }}
          onMouseLeave={() => setActive(null)}
        >
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset={0} stopColor={good} stopOpacity={0.35} />
              <stop offset={zero} stopColor={good} stopOpacity={0.05} />
              <stop offset={zero} stopColor={bad} stopOpacity={0.05} />
              <stop offset={1} stopColor={bad} stopOpacity={0.35} />
            </linearGradient>
            <linearGradient id={`${id}-line`} x1="0" y1="0" x2="0" y2="1">
              <stop offset={zero} stopColor={good} />
              <stop offset={zero} stopColor={bad} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
          <YAxis {...quietAxis} width={48} tickFormatter={format.compact} />
          <ReferenceLine y={0} stroke={chartColors.comparison} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} formatValue={formatValue} />} />
          <Area
            type="monotone"
            dataKey="value"
            name={title}
            stroke={`url(#${id}-line)`}
            strokeWidth={2.25}
            fill={`url(#${id}-fill)`}
            activeDot={{ r: 5, stroke: chartColors.surface, strokeWidth: 2 }}
            isAnimationActive={motion.animate}
            animationDuration={CHART_ENTER_MS}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
