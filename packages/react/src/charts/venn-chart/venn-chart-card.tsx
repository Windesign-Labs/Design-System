"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, format, seriesColor } from "../shared/chart-card";
import { useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Venn Diagram: three overlapping sets and how many sit in each region:
 * only one set, two of them, or all three. Circles drift in from the edges;
 * hovering a set keeps it in front and names its total.
 */

export interface VennData {
  sets: [string, string, string];
  /** Region counts: A, B, C only; AB, AC, BC only; all three. */
  regions: { a: number; b: number; c: number; ab: number; ac: number; bc: number; abc: number };
}

export const VENN_DATA: VennData = {
  sets: ["Web", "Mobile", "API"],
  regions: { a: 4210, b: 2870, c: 960, ab: 1840, ac: 610, bc: 320, abc: 470 },
};

const HEIGHT = 270;

export interface VennChartCardProps {
  data?: VennData;
  title?: string;
  unit?: string;
  className?: string;
}

export function VennChartCard({ data = VENN_DATA, title = "Users by product surface", unit = "users", className }: VennChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const { a, b, c, ab, ac, bc, abc } = data.regions;
  const totals = [a + ab + ac + abc, b + ab + bc + abc, c + ac + bc + abc];
  const all = a + b + c + ab + ac + bc + abc;
  const r = Math.min(HEIGHT * 0.26, width * 0.22);
  const cx = width / 2;
  const cy = HEIGHT / 2 - 6;
  const d = r * 0.68;
  const centres = [
    { x: cx - d * 0.87, y: cy - d * 0.5 },
    { x: cx + d * 0.87, y: cy - d * 0.5 },
    { x: cx, y: cy + d },
  ];
  const labels: { v: number; x: number; y: number }[] = [
    { v: a, x: cx - d * 1.45, y: cy - d * 0.8 },
    { v: b, x: cx + d * 1.45, y: cy - d * 0.8 },
    { v: c, x: cx, y: cy + d * 1.7 },
    { v: ab, x: cx, y: cy - d * 0.95 },
    { v: ac, x: cx - d * 0.82, y: cy + d * 0.5 },
    { v: bc, x: cx + d * 0.82, y: cy + d * 0.5 },
    { v: abc, x: cx, y: cy },
  ];

  return (
    <ChartCard
      title={active !== null ? data.sets[active] : title}
      value={`${format.number(active !== null ? totals[active]! : all)} ${unit}`}
      valueKey={active ?? "all"}
      caption={active !== null ? `${format.percent(totals[active]! / all)} of everyone` : `${format.number(abc)} use all three`}
      legend={data.sets.map((s, i) => ({ label: s, swatch: `bg-chart-${i + 1}` }))}
      summary={`${title}: ${data.sets[0]} ${totals[0]}, ${data.sets[1]} ${totals[1]}, ${data.sets[2]} ${totals[2]}; ${abc} in all three.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {centres.map((p, i) => (
              <motion.circle
                key={i}
                r={r}
                fill={seriesColor(i + 1)}
                stroke={seriesColor(i + 1)}
                strokeWidth={1.5}
                initial={m.reduce ? false : { cx: cx + (p.x - cx) * 2.4, cy: cy + (p.y - cy) * 2.4, opacity: 0 }}
                animate={{ cx: p.x, cy: p.y, opacity: 1, fillOpacity: active === null ? 0.28 : active === i ? 0.5 : 0.08 }}
                transition={m.reduce ? { duration: 0 } : { ...m.enter(i, 0.1), fillOpacity: m.hover }}
                onMouseEnter={() => setActive(i)}
              />
            ))}
            {centres.map((p, i) => (
              <text key={`n${i}`} x={i === 2 ? p.x : p.x + (i === 0 ? -r * 0.55 : r * 0.55)} y={i === 2 ? p.y + r + 16 : p.y - r - 8} textAnchor="middle" className="pointer-events-none fill-fg text-body-sm-strong">
                {data.sets[i]}
              </text>
            ))}
            {labels.map((l, i) => (
              <motion.text
                key={i}
                x={l.x}
                y={l.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none fill-fg text-caption-strong tabular-nums"
                initial={m.reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={m.enter(i + 4, 0.06)}
              >
                {format.compact(l.v)}
              </motion.text>
            ))}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
