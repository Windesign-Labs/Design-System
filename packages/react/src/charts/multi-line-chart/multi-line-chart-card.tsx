"use client";

import { useState } from "react";
import { CartesianGrid, LabelList, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Switch } from "../../components/switch/switch";
import { ChartCard, ChartToggle, ChartTooltip, SERIES_SWATCH, chartColors, format, quietAxis, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, SeriesLegend, niceTicks, useChartMotion, useSeriesState } from "../shared/chart-kit";

/**
 * Multi-line Chart: several series over the same months. Lines draw in from
 * the start; the legend switches series on and off and spotlights one on
 * hover. Options: point labels, a log scale for series of very different
 * sizes, and a shaded band for a period worth calling out.
 */

export interface LineSeries {
  key: string;
  label: string;
}

export type MultiLinePoint = { label: string } & Record<string, number | string>;

export const MULTI_LINE_SERIES: LineSeries[] = [
  { key: "web", label: "Web" },
  { key: "ios", label: "iOS" },
  { key: "android", label: "Android" },
  { key: "desktop", label: "Desktop" },
];

export const MULTI_LINE_DATA: MultiLinePoint[] = [
  { label: "Jan", web: 43900, ios: 24900, android: 11700, desktop: 1200 },
  { label: "Feb", web: 48500, ios: 37100, android: 17700, desktop: 1900 },
  { label: "Mar", web: 65100, ios: 42800, android: 16000, desktop: 2400 },
  { label: "Apr", web: 81800, ios: 50900, android: 19700, desktop: 3100 },
  { label: "May", web: 112100, ios: 54500, android: 20200, desktop: 3900 },
  { label: "Jun", web: 142400, ios: 57300, android: 24300, desktop: 4600 },
  { label: "Jul", web: 171500, ios: 65800, android: 32100, desktop: 5200 },
  { label: "Aug", web: 165200, ios: 79400, android: 29900, desktop: 6800 },
  { label: "Sep", web: 155700, ios: 92300, android: 34100, desktop: 7300 },
];

export interface MultiLineChartCardProps {
  data?: MultiLinePoint[];
  series?: LineSeries[];
  title?: string;
  /** A shaded stretch of the x axis, e.g. a campaign: `{ from: "Jun", to: "Aug", label: "Summer" }`. */
  band?: { from: string; to: string; label: string };
  defaultScale?: "linear" | "log";
  defaultLabels?: boolean;
  className?: string;
}

const SCALES = [
  { id: "linear", label: "Linear" },
  { id: "log", label: "Log" },
] as const;

export function MultiLineChartCard({
  data = MULTI_LINE_DATA,
  series = MULTI_LINE_SERIES,
  title = "Installs by platform",
  band = { from: "Jun", to: "Aug", label: "Summer campaign" },
  defaultScale = "linear",
  defaultLabels = false,
  className,
}: MultiLineChartCardProps) {
  const state = useSeriesState(series.map((s) => s.key));
  const motion = useChartMotion();
  const [scale, setScale] = useState<"linear" | "log">(defaultScale);
  const [labels, setLabels] = useState(defaultLabels);
  const last = data[data.length - 1];
  const total = state.visible.reduce((sum, key) => sum + Number(last?.[key] ?? 0), 0);

  return (
    <ChartCard
      title={title}
      value={format.compact(total)}
      valueKey={state.visible.join()}
      caption={`${last?.label ?? "Latest"}, ${state.visible.length} of ${series.length} platforms`}
      actions={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Switch isSelected={labels} onChange={setLabels} size="sm">
            Labels
          </Switch>
          <ChartToggle label="Scale" value={scale} onChange={setScale} options={SCALES} />
        </div>
      }
      summary={`${title} by month. ${series.map((s) => `${s.label} from ${format.compact(Number(data[0]?.[s.key] ?? 0))} to ${format.compact(Number(last?.[s.key] ?? 0))}`).join("; ")}.`}
      plotClassName="h-64"
      footer={<SeriesLegend items={series.map((s, i) => ({ key: s.key, label: s.label, swatch: SERIES_SWATCH[i % 9]! }))} state={state} />}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: labels ? 18 : 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          {band && (
            <ReferenceArea
              x1={band.from}
              x2={band.to}
              fill={chartColors.neutral}
              fillOpacity={0.12}
              label={{ value: band.label, position: "insideTop", fill: "var(--ds-color-text-tertiary)", fontSize: 11 }}
            />
          )}
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
          <YAxis {...quietAxis} width={44} scale={scale} domain={scale === "log" ? [1000, "auto"] : [0, (max: number) => niceTicks(max * 1.1).at(-1) ?? max]} allowDataOverflow tickFormatter={format.compact} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} formatValue={format.compact} />} />
          {series.map((s, i) => (
            <Line
              key={s.key}
              dataKey={s.key}
              name={s.label}
              hide={state.isHidden(s.key)}
              type="monotone"
              stroke={seriesColor(i + 1)}
              strokeWidth={2.25}
              strokeOpacity={state.opacity(s.key)}
              dot={{ r: 3, strokeWidth: 0, fill: seriesColor(i + 1), fillOpacity: state.opacity(s.key) }}
              activeDot={{ r: 5, stroke: chartColors.surface, strokeWidth: 2 }}
              isAnimationActive={motion.animate}
              animationDuration={CHART_ENTER_MS}
              onMouseEnter={() => state.setHovered(s.key)}
              onMouseLeave={() => state.setHovered(null)}
            >
              {labels && <LabelList dataKey={s.key} position="top" offset={8} formatter={(v: unknown) => format.compact(Number(v))} className="fill-fg-secondary text-caption" />}
            </Line>
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
