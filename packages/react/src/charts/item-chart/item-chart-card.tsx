"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, seriesColor } from "../shared/chart-card";
import { SeriesLegend, useChartMotion, useElementSize, useSeriesState } from "../shared/chart-kit";

/**
 * Item Chart: a count shown as one dot per unit, arranged in a half circle
 * like the seats of a chamber. Dots fill in from the left; the legend hides a
 * group and spotlights one on hover.
 */

export interface ItemGroup {
  label: string;
  count: number;
}

export const ITEM_DATA: ItemGroup[] = [
  { label: "Green bloc", count: 64 },
  { label: "Civic party", count: 41 },
  { label: "Coastal union", count: 28 },
  { label: "Independents", count: 12 },
  { label: "Labour league", count: 52 },
  { label: "Heritage", count: 33 },
];

const ROWS = 8;

/** Seat positions in a half ring, ordered by angle from the left. */
function seats(n: number, width: number) {
  const r1 = width / 2 - 6;
  const r0 = r1 * 0.38;
  const radii = Array.from({ length: ROWS }, (_, i) => r0 + ((r1 - r0) * i) / (ROWS - 1));
  const sum = radii.reduce((s, r) => s + r, 0);
  const counts = radii.map((r) => Math.round((n * r) / sum));
  counts[ROWS - 1]! += n - counts.reduce((s, c) => s + c, 0);
  const points: { x: number; y: number; a: number }[] = [];
  radii.forEach((r, row) => {
    const k = counts[row]!;
    for (let j = 0; j < k; j++) {
      const a = Math.PI - (Math.PI * (j + 0.5)) / k;
      points.push({ x: width / 2 + r * Math.cos(a), y: width / 2 - r * Math.sin(a), a: -a });
    }
  });
  return { points: points.sort((p, q) => p.a - q.a), dot: Math.max(2, ((r1 - r0) / ROWS) * 0.38) };
}

export interface ItemChartCardProps {
  data?: ItemGroup[];
  title?: string;
  className?: string;
}

export function ItemChartCard({ data = ITEM_DATA, title = "Seats by party", className }: ItemChartCardProps) {
  const m = useChartMotion();
  const state = useSeriesState(data.map((d) => d.label));
  const [ref, { width }] = useElementSize();
  const shown = data.map((d, i) => ({ ...d, i })).filter((d) => !state.isHidden(d.label));
  const total = shown.reduce((s, d) => s + d.count, 0);
  const w = Math.min(width, 440);
  const layout = useMemo(() => seats(total, w), [total, w]);
  const owner = shown.flatMap((d) => Array.from({ length: d.count }, () => d));
  const majority = Math.floor(total / 2) + 1;
  const hovered = shown.find((d) => d.label === state.hovered);

  return (
    <ChartCard
      title={title}
      value={hovered ? `${hovered.count} seats` : `${total} seats`}
      valueKey={`${hovered?.label}-${total}`}
      caption={hovered ? hovered.label : `${majority} for a majority`}
      summary={`${title}: ${data.map((d) => `${d.label} ${d.count}`).join(", ")}.`}
      plotClassName="h-auto"
      footer={<SeriesLegend items={data.map((d, i) => ({ key: d.label, label: d.label, swatch: SERIES_SWATCH[i % 9]! }))} state={state} className="justify-center" />}
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center">
        {w > 0 && (
          <svg aria-hidden width={w} height={w / 2 + 4}>
            {layout.points.map((p, k) => {
              const d = owner[k];
              if (!d) return null;
              return (
                <motion.circle
                  key={k}
                  cx={p.x}
                  cy={p.y}
                  r={layout.dot}
                  fill={seriesColor(d.i + 1)}
                  opacity={state.opacity(d.label)}
                  initial={m.reduce ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={m.reduce ? { duration: 0 } : { ...m.move, delay: (k / layout.points.length) * 0.6 }}
                  onMouseEnter={() => state.setHovered(d.label)}
                  onMouseLeave={() => state.setHovered(null)}
                />
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
