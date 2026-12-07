"use client";

import { useState } from "react";
import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, chartColors, format, quietAxis, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, useChartMotion } from "../shared/chart-kit";

/**
 * Pareto Chart: causes sorted from most to least, as columns, with the
 * running share of the total as a line on its own axis. The dashed 80% line
 * shows the few causes that make up most of the effect; those columns stay
 * in full colour.
 */

export interface ParetoItem {
  label: string;
  value: number;
}

/** Support tickets by reason. */
export const PARETO_DATA: ParetoItem[] = [
  { label: "Login", value: 412 },
  { label: "Billing", value: 286 },
  { label: "Export", value: 174 },
  { label: "Sync", value: 98 },
  { label: "Invites", value: 61 },
  { label: "Mobile", value: 44 },
  { label: "API", value: 29 },
  { label: "Other", value: 18 },
];

export interface ParetoChartCardProps {
  data?: ParetoItem[];
  title?: string;
  /** The cumulative share to mark, 0–1. */
  threshold?: number;
  className?: string;
}

export function ParetoChartCard({ data = PARETO_DATA, title = "Tickets by reason", threshold = 0.8, className }: ParetoChartCardProps) {
  const motion = useChartMotion();
  const [active, setActive] = useState<number | null>(null);
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const total = sorted.reduce((s, d) => s + d.value, 0);
  let run = 0;
  const rows = sorted.map((d) => {
    run += d.value;
    return { ...d, share: run / total };
  });
  const vital = rows.findIndex((r) => r.share >= threshold) + 1;
  const row = active !== null ? rows[active] : undefined;

  return (
    <ChartCard
      title={row ? row.label : title}
      value={row ? format.number(row.value) : `${vital} of ${rows.length}`}
      valueKey={active ?? "all"}
      caption={row ? `${format.percent(row.share)} of tickets up to here` : `reasons make ${format.percent(rows[vital - 1]?.share ?? 0)} of ${format.number(total)} tickets`}
      legend={[
        { label: "Tickets", swatch: "bg-chart-1" },
        { label: "Running share", swatch: "bg-chart-2-active", dashed: false },
      ]}
      summary={`${title}, most to least: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}. The top ${vital} make ${format.percent(rows[vital - 1]?.share ?? 0)}.`}
      plotClassName="h-64"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          onMouseMove={(s) => {
            const i = Number(s?.activeTooltipIndex);
            setActive(s?.isTooltipActive && Number.isFinite(i) ? i : null);
          }}
          onMouseLeave={() => setActive(null)}
        >
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
          <YAxis yAxisId="count" {...quietAxis} width={40} />
          <YAxis yAxisId="share" orientation="right" {...quietAxis} width={44} domain={[0, 1]} tickFormatter={(v: number) => format.percent(v)} />
          <ReferenceLine yAxisId="share" y={threshold} stroke={chartColors.neutral} strokeDasharray="5 5" />
          <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={() => null} />
          <Bar activeBar yAxisId="count" dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={40} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS}>
            {rows.map((r, i) => (
              <Cell key={r.label} fill={seriesColor(1)} fillOpacity={i < vital ? 1 : 0.4} />
            ))}
          </Bar>
          <Line yAxisId="share" dataKey="share" type="monotone" stroke={seriesActiveColor(2)} strokeWidth={2.25} dot={{ r: 3, strokeWidth: 0, fill: seriesActiveColor(2) }} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
