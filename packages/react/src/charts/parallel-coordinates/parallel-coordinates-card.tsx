"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, seriesColor } from "../shared/chart-card";
import { SeriesLegend, useChartMotion, useElementSize, useSeriesState } from "../shared/chart-kit";

/**
 * Parallel Coordinates: records measured on several axes at once, each
 * record a line crossing every axis at its value. Lines that run together
 * are alike. Lines draw across from the first axis; hovering one lifts it
 * out, and the legend hides or spotlights a group.
 */

export interface ParallelAxis {
  key: string;
  label: string;
  min: number;
  max: number;
  format?: (n: number) => string;
}

export type ParallelRecord = { label: string; group: string } & Record<string, number | string>;

export const PARALLEL_AXES: ParallelAxis[] = [
  { key: "price", label: "Price", min: 0, max: 60, format: (n) => `$${n}` },
  { key: "seats", label: "Seats", min: 0, max: 100 },
  { key: "storage", label: "Storage", min: 0, max: 2000, format: (n) => `${n} GB` },
  { key: "uptime", label: "Uptime", min: 99, max: 100, format: (n) => `${n}%` },
  { key: "rating", label: "Rating", min: 3, max: 5 },
];

/** Plans from several (made-up) vendors. */
export const PARALLEL_DATA: ParallelRecord[] = [
  { label: "Alpha Basic", group: "Alpha", price: 8, seats: 5, storage: 100, uptime: 99.5, rating: 4.1 },
  { label: "Alpha Team", group: "Alpha", price: 24, seats: 25, storage: 500, uptime: 99.9, rating: 4.4 },
  { label: "Alpha Scale", group: "Alpha", price: 49, seats: 100, storage: 2000, uptime: 99.95, rating: 4.6 },
  { label: "Brio Start", group: "Brio", price: 0, seats: 3, storage: 20, uptime: 99.2, rating: 3.6 },
  { label: "Brio Plus", group: "Brio", price: 15, seats: 20, storage: 250, uptime: 99.7, rating: 4.0 },
  { label: "Brio Pro", group: "Brio", price: 38, seats: 60, storage: 1000, uptime: 99.9, rating: 4.3 },
  { label: "Cove Solo", group: "Cove", price: 12, seats: 1, storage: 200, uptime: 99.99, rating: 4.7 },
  { label: "Cove Studio", group: "Cove", price: 30, seats: 10, storage: 800, uptime: 99.99, rating: 4.8 },
  { label: "Cove Office", group: "Cove", price: 56, seats: 50, storage: 1600, uptime: 99.98, rating: 4.5 },
];

const HEIGHT = 250;
const PAD = 28;

export interface ParallelCoordinatesCardProps {
  data?: ParallelRecord[];
  axes?: ParallelAxis[];
  title?: string;
  className?: string;
}

export function ParallelCoordinatesCard({ data = PARALLEL_DATA, axes = PARALLEL_AXES, title = "Plans compared", className }: ParallelCoordinatesCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const groups = [...new Set(data.map((d) => d.group))];
  const state = useSeriesState(groups);
  const [active, setActive] = useState<string | null>(null);
  const step = (width - PAD * 2) / Math.max(1, axes.length - 1);
  const x = (i: number) => PAD + i * step;
  const y = (axis: ParallelAxis, v: number) => 22 + (1 - (v - axis.min) / (axis.max - axis.min)) * (HEIGHT - 50);
  const rec = data.find((d) => d.label === active);
  const fmt = (axis: ParallelAxis, v: number) => (axis.format ? axis.format(v) : String(v));

  return (
    <ChartCard
      title={rec ? rec.label : title}
      value={rec ? fmt(axes[0]!, Number(rec[axes[0]!.key])) : `${data.length} plans`}
      valueKey={active ?? "all"}
      caption={rec ? axes.slice(1).map((a) => `${a.label} ${fmt(a, Number(rec[a.key]))}`).join(" · ") : `${axes.length} measures, ${groups.length} vendors`}
      summary={`${title}: ${data.map((d) => `${d.label}: ${axes.map((a) => `${a.label} ${fmt(a, Number(d[a.key]))}`).join(", ")}`).join("; ")}.`}
      plotClassName="h-auto"
      footer={<SeriesLegend items={groups.map((g, i) => ({ key: g, label: g, swatch: SERIES_SWATCH[i % 9]! }))} state={state} />}
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {axes.map((a, i) => (
              <g key={a.key}>
                <line x1={x(i)} x2={x(i)} y1={22} y2={HEIGHT - 28} stroke="var(--ds-color-border-control)" />
                <text x={x(i)} y={10} textAnchor="middle" className="fill-fg-secondary text-caption-strong">
                  {a.label}
                </text>
                {step > 96 && (
                  <text x={x(i)} y={HEIGHT - 12} textAnchor="middle" className="fill-fg-tertiary text-caption">
                    {fmt(a, a.min)}–{fmt(a, a.max)}
                  </text>
                )}
              </g>
            ))}
            {data.map((d, k) => {
              if (state.isHidden(d.group)) return null;
              const gi = groups.indexOf(d.group);
              const points = axes.map((a, i) => `${x(i)},${y(a, Number(d[a.key]))}`).join(" L");
              const on = (active === null || active === d.label) && (state.hovered === null || state.hovered === d.group);
              return (
                <motion.path
                  key={d.label}
                  d={`M${points}`}
                  fill="none"
                  stroke={seriesColor(gi + 1)}
                  strokeWidth={active === d.label ? 3 : 1.75}
                  strokeLinejoin="round"
                  className="cursor-default"
                  initial={m.reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1, opacity: on ? 0.9 : 0.12 }}
                  transition={m.enterHover(k, 0.05)}
                  onMouseEnter={() => setActive(d.label)}
                />
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
