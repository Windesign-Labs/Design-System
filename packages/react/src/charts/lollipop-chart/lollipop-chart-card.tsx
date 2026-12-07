"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, chartColors, format, seriesActiveColor } from "../shared/chart-card";
import { niceTicks, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Lollipop Chart: a lighter column chart, each value a thin stem with a dot
 * on top, which leaves room for many categories without a wall of ink.
 * Stems grow from the axis and the dots land on top.
 */

export interface LollipopItem {
  label: string;
  value: number;
}

/** Active users by city, sample figures. */
export const LOLLIPOP_DATA: LollipopItem[] = [
  { label: "Tokyo", value: 18400 },
  { label: "Mumbai", value: 16900 },
  { label: "London", value: 12300 },
  { label: "São Paulo", value: 11100 },
  { label: "Lagos", value: 9800 },
  { label: "Berlin", value: 8700 },
  { label: "Toronto", value: 7400 },
  { label: "Sydney", value: 6200 },
  { label: "Seoul", value: 5900 },
  { label: "Mexico City", value: 5100 },
];

const HEIGHT = 240;
const AXIS = 44;

export interface LollipopChartCardProps {
  data?: LollipopItem[];
  title?: string;
  color?: number;
  className?: string;
}

export function LollipopChartCard({ data = LOLLIPOP_DATA, title = "Active users by city", color = 1, className }: LollipopChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)));
  const top = ticks[ticks.length - 1] ?? 1;
  const base = HEIGHT - 28;
  const y = (v: number) => base - (v / top) * (base - 10);
  const slot = (width - AXIS) / data.length;
  const item = active !== null ? data[active] : undefined;
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <ChartCard
      title={item ? item.label : title}
      value={format.number(item ? item.value : total)}
      valueKey={active ?? "all"}
      caption={item ? `${format.percent(item.value / total)} of the top ${data.length}` : `Across the top ${data.length} cities`}
      summary={`${title}: ${data.map((d) => `${d.label} ${format.number(d.value)}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={AXIS} x2={width} y1={y(t)} y2={y(t)} stroke={chartColors.grid} strokeDasharray="3 4" />
                <text x={AXIS - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-fg-tertiary text-caption">
                  {format.compact(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = AXIS + slot * i + slot / 2;
              const on = active === null || active === i;
              return (
                <g key={d.label} onMouseEnter={() => setActive(i)} opacity={on ? 1 : 0.35}>
                  <rect x={cx - slot / 2} width={slot} y={0} height={HEIGHT} fill="transparent" />
                  <motion.line x1={cx} x2={cx} y1={base} stroke={seriesActiveColor(color)} strokeWidth={2} initial={m.reduce ? false : { y2: base }} animate={{ y2: y(d.value) }} transition={m.enter(i, 0.05)} />
                  <motion.circle cx={cx} r={active === i ? 8 : 6} fill={seriesActiveColor(color)} stroke={chartColors.surface} strokeWidth={2} initial={m.reduce ? false : { cy: base, opacity: 0 }} animate={{ cy: y(d.value), opacity: 1 }} transition={m.enter(i, 0.05)} />
                  {slot > 52 && (
                    <text x={cx} y={HEIGHT - 8} textAnchor="middle" className="fill-fg-secondary text-caption">
                      {d.label.length > 9 ? `${d.label.slice(0, 8)}…` : d.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
