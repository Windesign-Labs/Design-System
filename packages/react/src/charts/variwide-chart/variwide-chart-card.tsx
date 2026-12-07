"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, chartColors, format, seriesColor } from "../shared/chart-card";
import { niceTicks, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Variwide Chart: columns whose height is one measure and whose width is
 * another, so the area of each column is their product. Here: revenue per
 * person (height) by team size (width), so the biggest block is the team
 * that brings in the most in total.
 */

export interface VariwideItem {
  label: string;
  /** Column height. */
  value: number;
  /** Column width, relative to the others. */
  weight: number;
}

export const VARIWIDE_DATA: VariwideItem[] = [
  { label: "Sales", value: 412, weight: 38 },
  { label: "Support", value: 96, weight: 54 },
  { label: "Product", value: 288, weight: 26 },
  { label: "Marketing", value: 205, weight: 18 },
  { label: "Partners", value: 530, weight: 9 },
  { label: "Ops", value: 74, weight: 22 },
];

const PLOT = 220;
const AXIS = 44;

export interface VariwideChartCardProps {
  data?: VariwideItem[];
  title?: string;
  valueLabel?: string;
  weightLabel?: string;
  /** Title of the vertical axis: what the bar height means. */
  valueAxisTitle?: string;
  /** Title of the horizontal axis: what the bar width means. */
  weightAxisTitle?: string;
  className?: string;
}

export function VariwideChartCard({ data = VARIWIDE_DATA, title = "Revenue per person by team", valueLabel = "k per person", weightLabel = "people", valueAxisTitle = "Height: revenue per person, $k", weightAxisTitle = "Width: team size, people", className }: VariwideChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)));
  const top = ticks[ticks.length - 1] ?? 1;
  const totalWeight = data.reduce((s, d) => s + d.weight, 0);
  const gap = 3;
  const inner = Math.max(0, width - AXIS - gap * (data.length - 1));
  const item = active !== null ? data[active] : undefined;
  let x = AXIS;

  return (
    <ChartCard
      title={item ? item.label : title}
      value={item ? format.money(item.value * 1000) : format.money(data.reduce((s, d) => s + d.value * d.weight, 0) * 1000)}
      valueKey={active ?? "all"}
      caption={item ? `${item.weight} ${weightLabel}, ${format.money(item.value * item.weight * 1000)} in total` : undefined}
      summary={`${title}: ${data.map((d) => `${d.label} ${d.value}${valueLabel} across ${d.weight} ${weightLabel}`).join("; ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      {/* The two axes are named on the chart, in place of a subtitle. */}
      <p className="mb-2 text-caption-strong text-fg-secondary">{valueAxisTitle}</p>
      <div ref={ref} className="relative w-full" style={{ height: PLOT + 28 }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={PLOT + 28} className="overflow-visible">
            {ticks.map((t) => {
              const y = PLOT - (t / top) * PLOT;
              return (
                <g key={t}>
                  <line x1={AXIS} x2={width} y1={y} y2={y} stroke={chartColors.grid} strokeDasharray="3 4" />
                  <text x={AXIS - 8} y={y} textAnchor="end" dominantBaseline="middle" className="fill-fg-tertiary text-caption">
                    {t}
                  </text>
                </g>
              );
            })}
            {data.map((d, i) => {
              const w = (d.weight / totalWeight) * inner;
              const h = (d.value / top) * PLOT;
              const left = x;
              x += w + gap;
              return (
                <g key={d.label} onMouseEnter={() => setActive(i)}>
                  <motion.rect
                    x={left}
                    width={w}
                    rx={Math.min(8, w / 3)}
                    fill={seriesColor(i + 1)}
                    initial={m.reduce ? false : { y: PLOT, height: 0 }}
                    animate={{ y: PLOT - h, height: h, opacity: active === null || active === i ? 1 : 0.35 }}
                    transition={m.enterHover(i)}
                  />
                  {w > 44 && (
                    <text x={left + w / 2} y={PLOT + 18} textAnchor="middle" className="fill-fg-secondary text-caption">
                      {d.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <p className="mt-2 text-center text-caption-strong text-fg-secondary">{weightAxisTitle}</p>
    </ChartCard>
  );
}
