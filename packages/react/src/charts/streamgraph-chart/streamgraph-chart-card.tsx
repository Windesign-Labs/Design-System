"use client";

import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ChartCard, ChartToggle, ChartTooltip, SERIES_SWATCH, chartColors, format, quietAxis, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, DIM_OPACITY, SeriesLegend, useChartMotion, useSeriesState } from "../shared/chart-kit";

/**
 * Streamgraph: many series stacked around a centre line instead of a
 * baseline, so the shape of each stream reads more than the exact totals.
 * Switch to a plain stack to compare totals. The legend hides streams and
 * spotlights one on hover.
 */

export type StreamPoint = { label: string } & Record<string, number | string>;

export const STREAM_SERIES = [
  { key: "docs", label: "Docs" },
  { key: "blog", label: "Blog" },
  { key: "pricing", label: "Pricing" },
  { key: "changelog", label: "Changelog" },
  { key: "careers", label: "Careers" },
  { key: "status", label: "Status" },
];

export const STREAM_DATA: StreamPoint[] = Array.from({ length: 16 }, (_, i) => ({
  label: `W${i + 1}`,
  docs: Math.round(3200 + Math.sin(i / 2.2) * 1400 + i * 120),
  blog: Math.round(1800 + Math.cos(i / 1.6) * 900),
  pricing: Math.round(1300 + Math.sin(i / 3 + 1) * 600 + i * 40),
  changelog: Math.round(600 + (i % 5 === 0 ? 1600 : 0) + Math.sin(i) * 200),
  careers: Math.round(500 + Math.cos(i / 2.5) * 300),
  status: Math.round(300 + (i === 9 ? 2200 : 0) + Math.sin(i * 2) * 80),
}));

const MODES = [
  { id: "silhouette", label: "Stream" },
  { id: "none", label: "Stack" },
] as const;

export interface StreamgraphChartCardProps {
  data?: StreamPoint[];
  series?: { key: string; label: string }[];
  title?: string;
  className?: string;
}

export function StreamgraphChartCard({ data = STREAM_DATA, series = STREAM_SERIES, title = "Page views by section", className }: StreamgraphChartCardProps) {
  const motion = useChartMotion();
  const state = useSeriesState(series.map((s) => s.key));
  const [mode, setMode] = useState<"silhouette" | "none">("silhouette");
  const total = data.reduce((sum, d) => sum + state.visible.reduce((s, k) => s + Number(d[k] ?? 0), 0), 0);

  return (
    <ChartCard
      title={title}
      value={format.compact(total)}
      valueKey={state.visible.join()}
      caption={`${data.length} weeks, ${state.visible.length} sections`}
      actions={<ChartToggle label="Layout" value={mode} onChange={setMode} options={MODES} />}
      summary={`${title} over ${data.length} weeks. Spikes: changelog every fifth week, status in week 10.`}
      plotClassName="h-64"
      footer={<SeriesLegend items={series.map((s, i) => ({ key: s.key, label: s.label, swatch: SERIES_SWATCH[i % 9]! }))} state={state} />}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} stackOffset={mode} margin={{ top: 6, right: 8, bottom: 0, left: 8 }}>
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} formatValue={format.compact} />} />
          {series.map((s, i) => (
            <Area
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId="1"
              type="monotone"
              hide={state.isHidden(s.key)}
              stroke="none"
              fill={seriesColor(i + 1)}
              fillOpacity={state.hovered === null ? 0.85 : state.hovered === s.key ? 1 : DIM_OPACITY}
              isAnimationActive={motion.animate}
              animationDuration={CHART_ENTER_MS}
              onMouseEnter={() => state.setHovered(s.key)}
              onMouseLeave={() => state.setHovered(null)}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
