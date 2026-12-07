"use client";

import { useState } from "react";
import { ArrowLeftIcon } from "../../icons/generated/arrow-left";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../../components/button/button";
import { ChartCard, ChartToggle, ChartTooltip, chartColors, format, quietAxis, seriesColor } from "../shared/chart-card";
import { CHART_ENTER_MS, useChartMotion } from "../shared/chart-kit";

/**
 * Drilldown Chart: a total split into categories; click a column or slice to
 * open its breakdown, and Back to return. Each level animates in as it opens,
 * the way the eye follows a zoom. Works as columns or as a pie.
 */

export interface DrillItem {
  label: string;
  value: number;
  children?: { label: string; value: number }[];
}

/** Browser market share, sample figures, in percent. */
export const DRILLDOWN_DATA: DrillItem[] = [
  { label: "Chrome", value: 61.4, children: [{ label: "v131", value: 28.1 }, { label: "v130", value: 19.6 }, { label: "v129", value: 8.9 }, { label: "Older", value: 4.8 }] },
  { label: "Safari", value: 18.9, children: [{ label: "v18", value: 12.4 }, { label: "v17", value: 5.1 }, { label: "Older", value: 1.4 }] },
  { label: "Edge", value: 5.6, children: [{ label: "v131", value: 3.9 }, { label: "v130", value: 1.7 }] },
  { label: "Firefox", value: 2.8, children: [{ label: "v133", value: 1.6 }, { label: "v132", value: 0.8 }, { label: "ESR", value: 0.4 }] },
  { label: "Other", value: 11.3 },
];

const SHAPES = [
  { id: "column", label: "Columns" },
  { id: "pie", label: "Pie" },
] as const;

export interface DrilldownChartCardProps {
  data?: DrillItem[];
  title?: string;
  unit?: string;
  defaultShape?: "column" | "pie";
  className?: string;
}

export function DrilldownChartCard({ data = DRILLDOWN_DATA, title = "Browser share", unit = "%", defaultShape = "column", className }: DrilldownChartCardProps) {
  const motion = useChartMotion();
  const [shape, setShape] = useState<"column" | "pie">(defaultShape);
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const parent = open !== null ? data[open] : undefined;
  const rows = parent?.children ?? data;
  const colorOf = (i: number) => seriesColor((parent ? (open ?? 0) : i) + 1);
  const total = rows.reduce((s, r) => s + r.value, 0);
  const f = (n: number) => `${n.toFixed(1)}${unit}`;
  const drill = (i: number) => {
    if (!parent && data[i]?.children) {
      setOpen(i);
      setHover(null);
    }
  };
  const fade = (i: number) => (hover === null || hover === i ? 1 : 0.35);
  const hoverRow = hover !== null ? rows[hover] : undefined;
  // A share chart always adds up to 100, so the headline names the largest share instead.
  const leader = rows.reduce((a, b) => (b.value > a.value ? b : a), rows[0]!);

  return (
    <ChartCard
      title={hoverRow ? hoverRow.label : parent ? `${title}: ${parent.label}` : title}
      value={hoverRow ? f(hoverRow.value) : `${leader.label} ${f(leader.value)}`}
      valueKey={`${open}-${hover}`}
      caption={parent ? "Versions. Back returns to all browsers." : "Click a browser to see its versions"}
      actions={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {parent && (
            <Button variant="secondary" size="sm" leadingIcon={ArrowLeftIcon} onPress={() => setOpen(null)}>
              Back
            </Button>
          )}
          <ChartToggle label="Shape" value={shape} onChange={setShape} options={SHAPES} />
        </div>
      }
      summary={`${title}: ${data.map((d) => `${d.label} ${f(d.value)}`).join(", ")}. Each browser opens into its versions.`}
      plotClassName="h-64"
      className={className}
    >
      <div key={`${open}-${shape}`} className="size-full animate-reveal">
        <ResponsiveContainer width="100%" height="100%">
          {shape === "column" ? (
            <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} onMouseLeave={() => setHover(null)}>
              <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
              <YAxis {...quietAxis} width={40} tickFormatter={(v: number) => `${v}${unit}`} />
              <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={(props) => <ChartTooltip {...props} formatValue={f} />} />
              <Bar activeBar dataKey="value" name={parent?.label ?? "Share"} radius={[8, 8, 0, 0]} maxBarSize={56} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} onClick={(_, i) => drill(i)}>
                {rows.map((r, i) => (
                  <Cell
                    key={r.label}
                    fill={colorOf(i)}
                    fillOpacity={fade(i) * (parent ? 1 - i * 0.15 : 1)}
                    className={!parent && data[i]?.children ? "cursor-pointer" : undefined}
                    onMouseEnter={() => setHover(i)}
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <PieChart onMouseLeave={() => setHover(null)}>
              <Tooltip content={(props) => <ChartTooltip {...props} formatValue={f} />} />
              <Pie
                data={rows}
                dataKey="value"
                nameKey="label"
                innerRadius="0%"
                outerRadius="88%"
                startAngle={90}
                endAngle={-270}
                stroke={chartColors.surface}
                strokeWidth={2}
                isAnimationActive={motion.animate}
                animationDuration={CHART_ENTER_MS}
                onClick={(_, i) => drill(i)}
                label={({ name }: { name?: string }) => name}
                labelLine={false}
              >
                {rows.map((r, i) => (
                  <Cell
                    key={r.label}
                    fill={colorOf(i)}
                    fillOpacity={fade(i) * (parent ? 1 - i * 0.15 : 1)}
                    className={!parent && data[i]?.children ? "cursor-pointer" : undefined}
                    onMouseEnter={() => setHover(i)}
                  />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
