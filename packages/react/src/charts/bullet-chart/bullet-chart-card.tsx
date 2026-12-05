"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, format } from "../shared/chart-card";
import { useChartMotion } from "../shared/chart-kit";

/**
 * Bullet Chart: each measure as a bar against its target (the tick) over
 * shaded bands for poor, fair and good. A compact replacement for a row of
 * gauges. Bars grow in one after another; hovering a row puts it in the header.
 */

export interface BulletRow {
  label: string;
  value: number;
  target: number;
  /** Upper bounds of the poor and fair bands; good runs to `max`. */
  bands: [number, number];
  max: number;
  unit?: string;
}

export const BULLET_DATA: BulletRow[] = [
  { label: "Revenue", value: 275, target: 250, bands: [150, 225], max: 300, unit: "k" },
  { label: "Profit", value: 22.5, target: 26, bands: [20, 25], max: 30, unit: "%" },
  { label: "New customers", value: 1650, target: 2100, bands: [1400, 2000], max: 2500 },
  { label: "Satisfaction", value: 4.6, target: 4.4, bands: [3.5, 4.25], max: 5 },
];

export interface BulletChartCardProps {
  data?: BulletRow[];
  title?: string;
  className?: string;
}

export function BulletChartCard({ data = BULLET_DATA, title = "Quarter against target", className }: BulletChartCardProps) {
  const m = useChartMotion();
  const [active, setActive] = useState<number | null>(null);
  const row = active !== null ? data[active] : undefined;
  const met = data.filter((d) => d.value >= d.target).length;
  const v = (n: number, unit = "") => `${n >= 1000 ? format.number(n) : n}${unit}`;

  return (
    <ChartCard
      title={row ? row.label : title}
      value={row ? v(row.value, row.unit) : `${met} of ${data.length}`}
      valueKey={active ?? "all"}
      delta={row ? { label: row.value >= row.target ? "On target" : "Below", color: row.value >= row.target ? "lime" : "rose" } : undefined}
      caption={row ? `Target ${v(row.target, row.unit)}` : "measures at or above target"}
      legend={[
        { label: "Actual", swatch: "bg-chart-1" },
        { label: "Target", swatch: "bg-fg", dashed: true },
      ]}
      summary={`${title}: ${data.map((d) => `${d.label} ${v(d.value, d.unit)} against ${v(d.target, d.unit)}`).join("; ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <ul className="flex flex-col gap-4" onMouseLeave={() => setActive(null)}>
        {data.map((d, i) => {
          const pct = (n: number) => `${(n / d.max) * 100}%`;
          return (
            <li key={d.label} className="flex items-center gap-3" onMouseEnter={() => setActive(i)}>
              <span className="w-28 shrink-0 truncate text-body-sm-strong text-fg-secondary" title={d.label}>
                {d.label}
              </span>
              <div className={`relative h-6 min-w-0 flex-1 overflow-hidden rounded-md bg-chart-track transition-opacity duration-(--ds-motion-duration-base) motion-reduce:transition-none ${active !== null && active !== i ? "opacity-40" : ""}`}>
                <div className="absolute inset-y-0 start-0 bg-fg/15" style={{ width: pct(d.bands[0]) }} />
                <div className="absolute inset-y-0 start-0 bg-fg/8" style={{ width: pct(d.bands[1]) }} />
                <motion.div
                  className="absolute inset-y-1.5 start-0 rounded-e-sm bg-chart-1"
                  initial={m.reduce ? false : { width: 0 }}
                  animate={{ width: pct(d.value) }}
                  transition={m.enter(i, 0.1)}
                />
                <div className="absolute inset-y-0.5 w-0.5 rounded-full bg-fg" style={{ insetInlineStart: pct(d.target) }} />
              </div>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
