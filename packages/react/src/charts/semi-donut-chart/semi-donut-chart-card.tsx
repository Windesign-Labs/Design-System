"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { ChartCard, SERIES_SWATCH, chartColors, format, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, DIM_OPACITY, SeriesLegend, useChartMotion, useElementSize, useSeriesState } from "../shared/chart-kit";

/**
 * Semi-circle Donut: shares of a whole on a half ring, with the total under
 * the arc. Slices sweep in from the left; hovering one spotlights it, and the
 * legend hides parts so the rest re-share the arc.
 */

export interface SemiDonutPart {
  label: string;
  value: number;
}

export const SEMI_DONUT_DATA: SemiDonutPart[] = [
  { label: "Card", value: 58.9 },
  { label: "Wallet", value: 21.4 },
  { label: "Bank transfer", value: 11.2 },
  { label: "Buy now, pay later", value: 5.6 },
  { label: "Other", value: 2.9 },
];

export interface SemiDonutChartCardProps {
  data?: SemiDonutPart[];
  title?: string;
  className?: string;
}

export function SemiDonutChartCard({ data = SEMI_DONUT_DATA, title = "Payment methods", className }: SemiDonutChartCardProps) {
  const motion = useChartMotion();
  const state = useSeriesState(data.map((d) => d.label));
  const shown = data.map((d, i) => ({ ...d, i })).filter((d) => !state.isHidden(d.label));
  const total = shown.reduce((s, d) => s + d.value, 0);
  const hovered = shown.find((d) => d.label === state.hovered);
  // The slices always add up to 100%, so the middle leads with the largest one.
  const leader = shown.reduce<(typeof shown)[number] | undefined>((a, b) => (!a || b.value > a.value ? b : a), undefined);
  const centre = hovered ?? leader;
  const [ref, size] = useElementSize();
  // The half ring fills the height, or the width on a narrow card.
  const outer = Math.max(0, Math.min(size.height - 6, size.width / 2 - 4));

  return (
    <ChartCard
      title={title}
      summary={`${title}: ${data.map((d) => `${d.label} ${d.value}%`).join(", ")}.`}
      plotClassName="h-52"
      footer={<SeriesLegend items={data.map((d, i) => ({ key: d.label, label: d.label, swatch: SERIES_SWATCH[i % 9]! }))} state={state} className="justify-center" />}
      className={className}
    >
      <div ref={ref} className="relative size-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={shown}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy={size.height - 2}
              startAngle={180}
              endAngle={0}
              innerRadius={outer * 0.64}
              outerRadius={outer}
              cornerRadius={4}
              paddingAngle={1}
              stroke={chartColors.surface}
              isAnimationActive={motion.animate}
              animationDuration={CHART_ENTER_MS}
              onMouseLeave={() => state.setHovered(null)}
            >
              {shown.map((d) => (
                <Cell
                  key={d.label}
                  fill={seriesColor(d.i + 1)}
                  fillOpacity={state.hovered === null || state.hovered === d.label ? 1 : DIM_OPACITY}
                  onMouseEnter={() => state.setHovered(d.label)}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center">
          <span key={centre?.label ?? "all"} className="animate-number-fade text-title-lg-strong text-fg tabular-nums">
            {format.percent(total ? (centre?.value ?? 0) / total : 0)}
          </span>
          <span className="max-w-40 truncate text-body-sm text-fg-secondary">{centre?.label ?? `${shown.length} methods`}</span>
        </div>
      </div>
    </ChartCard>
  );
}
