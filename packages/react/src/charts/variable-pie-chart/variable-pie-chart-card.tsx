"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, format, seriesColor } from "../shared/chart-card";
import { arcPath, svgOrigin, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Variable Pie: each slice's angle is one measure and its reach another. Here
 * the angle is land area and the reach is population density, so a thin,
 * long slice is small but crowded. Slices sweep in, then grow out.
 */

export interface VariablePieItem {
  label: string;
  /** Slice angle. */
  value: number;
  /** Slice radius. */
  z: number;
}

export const VARIABLE_PIE_DATA: VariablePieItem[] = [
  { label: "Northshire", value: 505, z: 92 },
  { label: "Eastmoor", value: 551, z: 118 },
  { label: "Westvale", value: 357, z: 235 },
  { label: "Southreach", value: 301, z: 206 },
  { label: "Highfield", value: 78, z: 323 },
  { label: "Lowmarsh", value: 41, z: 410 },
];

const SIZE = 240;

export interface VariablePieChartCardProps {
  data?: VariablePieItem[];
  title?: string;
  valueLabel?: string;
  zLabel?: string;
  className?: string;
}

export function VariablePieChartCard({ data = VARIABLE_PIE_DATA, title = "Area and density by region", valueLabel = "k km²", zLabel = "people per km²", className }: VariablePieChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const size = Math.min(SIZE, width);
  const c = size / 2;
  const total = data.reduce((s, d) => s + d.value, 0);
  const zMax = Math.max(...data.map((d) => d.z));
  const inner = size * 0.14;
  let angle = 0;
  const item = active !== null ? data[active] : undefined;

  return (
    <ChartCard
      title={item ? item.label : title}
      value={item ? `${item.z} ${zLabel}` : `${format.number(total)} ${valueLabel}`}
      valueKey={active ?? "all"}
      caption={item ? `${item.value} ${valueLabel}, ${format.percent(item.value / total)} of the area` : "Angle is area, reach is density"}
      legend={data.map((d, i) => ({ label: d.label, swatch: SERIES_SWATCH[i % 9]! }))}
      summary={`${title}: ${data.map((d) => `${d.label} ${d.value}${valueLabel}, ${d.z} ${zLabel}`).join("; ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center" onMouseLeave={() => setActive(null)}>
        {size > 0 && (
          <svg aria-hidden width={size} height={size}>
            {data.map((d, i) => {
              const start = angle;
              const sweep = (d.value / total) * 360;
              angle += sweep;
              const outer = inner + (c - inner) * (0.35 + 0.65 * (d.z / zMax));
              return (
                <motion.path
                  key={d.label}
                  d={arcPath(c, c, inner, outer, start + 0.6, start + sweep - 0.6)}
                  fill={seriesColor(i + 1)}
                  style={svgOrigin(c, c)}
                  initial={m.reduce ? false : { scale: 0.2, opacity: 0 }}
                  animate={{ scale: active === i ? 1.05 : 1, opacity: active === null || active === i ? 1 : 0.35 }}
                  transition={m.reduce ? { duration: 0 } : { ...m.enter(i, 0.08), opacity: m.hover }}
                  onMouseEnter={() => setActive(i)}
                />
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
