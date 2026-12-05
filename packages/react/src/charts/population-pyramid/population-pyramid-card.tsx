"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, chartColors, format, quietAxis, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, SeriesLegend, useChartMotion, useSeriesState } from "../shared/chart-kit";

/**
 * Population Pyramid: two groups compared band by band, one growing to the
 * start side and one to the end side of a shared centre line (a bar chart
 * with a negative stack). Hovering a band shows both values in the header.
 */

export type PyramidBand = { label: string; left: number; right: number };

/** Share of a sample population by age band, in percent. */
export const POPULATION_DATA: PyramidBand[] = [
  { label: "80+", left: 1.6, right: 2.6 },
  { label: "70–79", left: 3.4, right: 4.0 },
  { label: "60–69", left: 5.2, right: 5.6 },
  { label: "50–59", left: 6.5, right: 6.6 },
  { label: "40–49", left: 6.9, right: 6.8 },
  { label: "30–39", left: 7.4, right: 7.2 },
  { label: "20–29", left: 6.8, right: 6.5 },
  { label: "10–19", left: 5.9, right: 5.6 },
  { label: "0–9", left: 5.6, right: 5.3 },
];

export interface PopulationPyramidCardProps {
  data?: PyramidBand[];
  title?: string;
  labels?: [string, string];
  className?: string;
}

export function PopulationPyramidCard({ data = POPULATION_DATA, title = "Population by age", labels = ["Men", "Women"], className }: PopulationPyramidCardProps) {
  const motion = useChartMotion();
  const state = useSeriesState(["left", "right"]);
  const [active, setActive] = useState<number | null>(null);
  const rows = data.map((d) => ({ label: d.label, left: -d.left, right: d.right }));
  const max = Math.ceil(Math.max(...data.flatMap((d) => [d.left, d.right])));
  const band = active !== null ? data[active] : undefined;
  const pct = (n: number) => `${Math.abs(n).toFixed(1)}%`;

  return (
    <ChartCard
      title={band ? `Age ${band.label}` : title}
      value={band ? `${pct(band.left)} · ${pct(band.right)}` : `${data.length} age bands`}
      valueKey={active ?? "all"}
      caption={band ? `${labels[0]} · ${labels[1]}` : "Share of the population in each band"}
      summary={`${title}: ${data.map((d) => `${d.label} ${labels[0]} ${pct(d.left)}, ${labels[1]} ${pct(d.right)}`).join("; ")}.`}
      plotClassName="h-72"
      footer={
        <SeriesLegend
          items={[
            { key: "left", label: labels[0], swatch: "bg-chart-1" },
            { key: "right", label: labels[1], swatch: "bg-chart-3" },
          ]}
          state={state}
        />
      }
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout="vertical"
          stackOffset="sign"
          barCategoryGap="14%"
          margin={{ top: 4, right: 12, bottom: 0, left: 0 }}
          onMouseMove={(s) => {
            const i = Number(s?.activeTooltipIndex);
            setActive(s?.isTooltipActive && Number.isFinite(i) ? i : null);
          }}
          onMouseLeave={() => setActive(null)}
        >
          <CartesianGrid horizontal={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis type="number" {...quietAxis} domain={[-max, max]} tickFormatter={pct} />
          <YAxis type="category" dataKey="label" {...quietAxis} width={48} />
          <ReferenceLine x={0} stroke={chartColors.comparison} />
          <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={() => null} />
          <Bar activeBar dataKey="left" stackId="s" hide={state.isHidden("left")} fill={seriesColor(1)} fillOpacity={state.opacity("left")} radius={[6, 0, 0, 6]} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
          <Bar activeBar dataKey="right" stackId="s" hide={state.isHidden("right")} fill={seriesColor(3)} fillOpacity={state.opacity("right")} radius={[0, 6, 6, 0]} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
