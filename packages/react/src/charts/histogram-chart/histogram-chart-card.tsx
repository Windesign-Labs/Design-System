"use client";

import { useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Switch } from "../../components/switch/switch";
import { ChartCard, ChartToggle, ChartTooltip, chartColors, quietAxis, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, seeded, useChartMotion } from "../shared/chart-kit";

/**
 * Histogram: raw measurements counted into equal bins, so the shape of the
 * spread shows. The bell curve is the normal distribution with the same mean
 * and spread, to compare against. Change the bin count and the columns
 * re-grow.
 */

/** Response times from 600 requests, in ms. Seeded so they are the same every time. */
export const HISTOGRAM_DATA: number[] = (() => {
  const rand = seeded(11);
  return Array.from({ length: 600 }, () => {
    // Box–Muller, with a light right tail.
    const u = Math.max(1e-6, rand());
    const v = rand();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.round(240 + z * 48 + (rand() < 0.06 ? rand() * 160 : 0));
  });
})();

const BINS = [
  { id: "10", label: "10" },
  { id: "20", label: "20" },
  { id: "30", label: "30" },
] as const;

export interface HistogramChartCardProps {
  data?: number[];
  title?: string;
  unit?: string;
  color?: number;
  className?: string;
}

export function HistogramChartCard({ data = HISTOGRAM_DATA, title = "Response time spread", unit = "ms", color = 1, className }: HistogramChartCardProps) {
  const motion = useChartMotion();
  const [bins, setBins] = useState<"10" | "20" | "30">("20");
  const [curve, setCurve] = useState(true);
  const stats = useMemo(() => {
    const mean = data.reduce((s, v) => s + v, 0) / data.length;
    const sd = Math.sqrt(data.reduce((s, v) => s + (v - mean) ** 2, 0) / data.length);
    return { mean, sd, min: Math.min(...data), max: Math.max(...data) };
  }, [data]);
  const rows = useMemo(() => {
    const n = Number(bins);
    const w = (stats.max - stats.min) / n;
    const counts = Array.from({ length: n }, () => 0);
    for (const v of data) counts[Math.min(n - 1, Math.floor((v - stats.min) / w))]! += 1;
    return counts.map((count, i) => {
      const mid = stats.min + w * (i + 0.5);
      const pdf = Math.exp(-(((mid - stats.mean) / stats.sd) ** 2) / 2) / (stats.sd * Math.sqrt(2 * Math.PI));
      return { label: `${Math.round(stats.min + w * i)}`, count, normal: pdf * data.length * w };
    });
  }, [bins, data, stats]);

  return (
    <ChartCard
      title={title}
      value={`${Math.round(stats.mean)} ${unit}`}
      caption={`Mean, standard deviation ${Math.round(stats.sd)} ${unit}, ${data.length} samples`}
      actions={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Switch isSelected={curve} onChange={setCurve} size="sm">
            Bell curve
          </Switch>
          <ChartToggle label="Bins" value={bins} onChange={setBins} options={BINS} />
        </div>
      }
      summary={`${title}: ${data.length} samples from ${stats.min} to ${stats.max} ${unit}, mean ${Math.round(stats.mean)}, standard deviation ${Math.round(stats.sd)}.`}
      plotClassName="h-64"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart key={bins} data={rows} barCategoryGap={1} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} interval="preserveStartEnd" minTickGap={24} />
          <YAxis {...quietAxis} width={36} />
          <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={(props) => <ChartTooltip {...props} formatValue={(v) => String(Math.round(v))} />} />
          <Bar activeBar dataKey="count" name="Requests" fill={seriesColor(color)} radius={[4, 4, 0, 0]} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
          {curve && <Line dataKey="normal" name="Normal" type="monotone" stroke={seriesActiveColor(2)} strokeWidth={2.25} dot={false} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
