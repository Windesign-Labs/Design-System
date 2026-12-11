"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Switch } from "../../components/switch/switch";
import { ChartCard, ChartToggle, ChartTooltip, SERIES_SWATCH, chartColors, format, quietAxis, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, SeriesLegend, useChartMotion, useMarkFocus, useSeriesState } from "../shared/chart-kit";

/**
 * Column Chart: several series per category, side by side (grouped), on top
 * of each other (stacked) or as shares of each category (100%). Turn it on
 * its side for long category names. Columns grow from the axis; the legend
 * hides series and spotlights one on hover. Hovering lights only the column
 * under the pointer, and the tooltip shows that column alone.
 */

export type ColumnPoint = { label: string } & Record<string, number | string>;

export const COLUMN_SERIES = [
  { key: "north", label: "North" },
  { key: "south", label: "South" },
  { key: "east", label: "East" },
  { key: "west", label: "West" },
];

export const COLUMN_DATA: ColumnPoint[] = [
  { label: "Q1", north: 42, south: 31, east: 27, west: 18 },
  { label: "Q2", north: 48, south: 35, east: 24, west: 22 },
  { label: "Q3", north: 51, south: 29, east: 33, west: 26 },
  { label: "Q4", north: 63, south: 38, east: 36, west: 31 },
];

type Mode = "grouped" | "stacked" | "percent";

const MODES = [
  { id: "grouped", label: "Grouped" },
  { id: "stacked", label: "Stacked" },
  { id: "percent", label: "100%" },
] as const;

const ORIENTATIONS = [
  { id: "column", label: "Columns" },
  { id: "bar", label: "Bars" },
] as const;

export interface ColumnChartCardProps {
  data?: ColumnPoint[];
  series?: { key: string; label: string }[];
  title?: string;
  unit?: string;
  defaultMode?: Mode;
  defaultOrientation?: "column" | "bar";
  className?: string;
}

export function ColumnChartCard({
  data = COLUMN_DATA,
  series = COLUMN_SERIES,
  title = "Sales by region",
  unit = "k units",
  defaultMode = "grouped",
  defaultOrientation = "column",
  className,
}: ColumnChartCardProps) {
  const motion = useChartMotion();
  const state = useSeriesState(series.map((s) => s.key));
  const [mode, setMode] = useState<Mode>(defaultMode);
  const focus = useMarkFocus(state.visible, { stacked: mode !== "grouped", series: state });
  const [orientation, setOrientation] = useState<"column" | "bar">(defaultOrientation);
  const [labels, setLabels] = useState(false);
  const bar = orientation === "bar";
  const total = data.reduce((sum, d) => sum + state.visible.reduce((s, k) => s + Number(d[k] ?? 0), 0), 0);
  const fmt = (n: number) => (mode === "percent" ? format.percent(n) : format.number(n));

  // 100%: each category's visible values as shares of that category.
  const rows =
    mode === "percent"
      ? data.map((d) => {
          const sum = state.visible.reduce((s, k) => s + Number(d[k] ?? 0), 0) || 1;
          return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, typeof v === "number" ? v / sum : v])) as ColumnPoint;
        })
      : data;

  const valueAxis = { ...quietAxis, type: "number" as const, tickFormatter: fmt, domain: ([, max]: readonly [number, number]) => [0, mode === "percent" ? 1 : max] as [number, number] };
  const categoryAxis = { ...quietAxis, type: "category" as const, dataKey: "label" } as const;

  return (
    <ChartCard
      title={title}
      value={`${format.number(total)} ${unit}`}
      valueKey={state.visible.join()}
      caption={`${data.length} quarters, ${state.visible.length} regions`}
      actions={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ChartToggle label="Layout" value={mode} onChange={setMode} options={MODES} />
          <ChartToggle label="Orientation" value={orientation} onChange={setOrientation} options={ORIENTATIONS} />
          <Switch isSelected={labels} onChange={setLabels} size="sm">
            Labels
          </Switch>
        </div>
      }
      summary={`${title}: ${data.map((d) => `${d.label} ${series.map((s) => `${s.label} ${d[s.key]}`).join(", ")}`).join("; ")}.`}
      plotClassName="h-72"
      footer={<SeriesLegend items={series.map((s, i) => ({ key: s.key, label: s.label, swatch: SERIES_SWATCH[i % 9]! }))} state={state} />}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout={bar ? "vertical" : "horizontal"}
          margin={{ top: 16, right: 16, bottom: 0, left: 0 }}
          barGap={3}
          barCategoryGap="22%"
          onMouseMove={focus.track}
          onMouseLeave={focus.leave}
        >
          <CartesianGrid vertical={bar} horizontal={!bar} stroke={chartColors.grid} strokeDasharray="3 4" />
          {bar ? <XAxis {...valueAxis} /> : <XAxis {...categoryAxis} tickMargin={10} />}
          {bar ? <YAxis {...categoryAxis} width={36} /> : <YAxis {...valueAxis} width={44} />}
          <Tooltip cursor={false} content={(props) => <ChartTooltip {...props} formatValue={fmt} focusKey={focus.focus?.key} />} />
          {series.map((s, i) => {
            const isTop = s.key === state.visible[state.visible.length - 1];
            const r = 6;
            const radius: [number, number, number, number] = mode === "grouped" || isTop ? (bar ? [0, r, r, 0] : [r, r, 0, 0]) : [0, 0, 0, 0];
            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                hide={state.isHidden(s.key)}
                stackId={mode === "grouped" ? undefined : "stack"}
                fill={seriesColor(i + 1)}
                radius={radius}
                maxBarSize={36}
                isAnimationActive={motion.animate}
                animationDuration={CHART_ENTER_MS}
                onMouseEnter={focus.enter(s.key)}
                shape={focus.shape(s.key)}
              >
                {labels && (
                  <LabelList dataKey={s.key} position={mode === "grouped" ? (bar ? "right" : "top") : "center"} formatter={(v: unknown) => fmt(Number(v))} className={mode === "grouped" ? "fill-fg-secondary text-caption" : "fill-canvas text-caption"} />
                )}
              </Bar>
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
