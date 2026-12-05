"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, chartColors, seriesColor } from "../shared/chart-card";
import { niceTicks, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Dumbbell Chart: a before and an after for each row, joined by a bar, so
 * the size and direction of each change read at once. Both dots start at
 * the before value, then the after dot slides out to where it ended up.
 */

export interface DumbbellRow {
  label: string;
  before: number;
  after: number;
}

/** Median time to first response, in minutes, last quarter vs this quarter. */
export const DUMBBELL_DATA: DumbbellRow[] = [
  { label: "Billing", before: 48, after: 22 },
  { label: "Onboarding", before: 36, after: 28 },
  { label: "Technical", before: 62, after: 41 },
  { label: "Account", before: 25, after: 31 },
  { label: "Security", before: 18, after: 12 },
  { label: "Feature ask", before: 54, after: 47 },
];

const ROW = 34;
const LABEL = 96;

export interface DumbbellChartCardProps {
  data?: DumbbellRow[];
  title?: string;
  unit?: string;
  labels?: [string, string];
  /** Lower is better: a fall counts as an improvement. */
  lowerIsBetter?: boolean;
  className?: string;
}

export function DumbbellChartCard({ data = DUMBBELL_DATA, title = "First response time", unit = "min", labels = ["Last quarter", "This quarter"], lowerIsBetter = true, className }: DumbbellChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.flatMap((d) => [d.before, d.after])));
  const top = ticks[ticks.length - 1] ?? 1;
  const x = (v: number) => LABEL + (v / top) * (width - LABEL - 12);
  const height = data.length * ROW + 24;
  const row = active !== null ? data[active] : undefined;
  const better = data.filter((d) => (lowerIsBetter ? d.after < d.before : d.after > d.before)).length;

  return (
    <ChartCard
      title={row ? row.label : title}
      value={row ? `${row.before} → ${row.after} ${unit}` : `${better} of ${data.length} better`}
      valueKey={active ?? "all"}
      caption={row ? `${labels[0]} to ${labels[1]}` : `${labels[0]} against ${labels[1].toLowerCase()}`}
      legend={[
        { label: labels[0], swatch: "bg-chart-neutral" },
        { label: labels[1], swatch: "bg-chart-1" },
      ]}
      summary={`${title}: ${data.map((d) => `${d.label} ${d.before} to ${d.after} ${unit}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={height}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={0} y2={height - 20} stroke={chartColors.grid} strokeDasharray="3 4" />
                <text x={x(t)} y={height - 4} textAnchor="middle" className="fill-fg-tertiary text-caption">
                  {t}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const y = i * ROW + ROW / 2;
              const good = lowerIsBetter ? d.after <= d.before : d.after >= d.before;
              return (
                <motion.g key={d.label} onMouseEnter={() => setActive(i)} animate={{ opacity: active === null || active === i ? 1 : 0.35 }} transition={m.hover}>
                  <rect x={0} width={width} y={y - ROW / 2} height={ROW} fill="transparent" />
                  <text x={0} y={y} dominantBaseline="middle" className="fill-fg-secondary text-caption-strong">
                    {d.label}
                  </text>
                  <motion.line
                    x1={x(d.before)}
                    y1={y}
                    y2={y}
                    stroke={good ? "var(--ds-color-status-success-solid)" : "var(--ds-color-status-danger-solid)"}
                    strokeOpacity={0.5}
                    strokeWidth={5}
                    strokeLinecap="round"
                    initial={m.reduce ? false : { x2: x(d.before) }}
                    animate={{ x2: x(d.after) }}
                    transition={m.enter(i, 0.08)}
                  />
                  <circle cx={x(d.before)} cy={y} r={6} fill={chartColors.neutral} stroke={chartColors.surface} strokeWidth={2} />
                  <motion.circle
                    cy={y}
                    r={7}
                    fill={seriesColor(1)}
                    stroke={chartColors.surface}
                    strokeWidth={2}
                    initial={m.reduce ? false : { cx: x(d.before) }}
                    animate={{ cx: x(d.after) }}
                    transition={m.enter(i, 0.08)}
                  />
                </motion.g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
