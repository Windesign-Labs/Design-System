"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, ChartToggle, chartColors, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { niceTicks, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Box Plot: how values spread in each group. The box runs from the lower to
 * the upper quartile with the median across it, the whiskers reach the
 * lowest and highest values, and dots mark outliers. Error bars shows each
 * group's mean with its spread instead.
 */

export interface BoxGroup {
  label: string;
  /** Minimum, lower quartile, median, upper quartile, maximum. */
  box: [number, number, number, number, number];
  outliers?: number[];
  mean: number;
  /** Plus or minus around the mean, for the error-bar view. */
  error: number;
}

/** Page load time by region, in ms. */
export const BOX_PLOT_DATA: BoxGroup[] = [
  { label: "Europe", box: [420, 610, 720, 860, 1120], outliers: [1390], mean: 742, error: 120 },
  { label: "N. America", box: [380, 540, 650, 790, 1010], outliers: [1260, 1310], mean: 668, error: 105 },
  { label: "Asia", box: [510, 760, 900, 1080, 1420], mean: 921, error: 160 },
  { label: "S. America", box: [600, 820, 990, 1170, 1530], outliers: [1840], mean: 1004, error: 175 },
  { label: "Africa", box: [690, 930, 1110, 1310, 1690], mean: 1122, error: 190 },
  { label: "Oceania", box: [470, 650, 770, 920, 1180], mean: 784, error: 130 },
];

const HEIGHT = 240;
const AXIS = 44;
const VIEWS = [
  { id: "box", label: "Box plot" },
  { id: "error", label: "Error bars" },
] as const;

export interface BoxPlotChartCardProps {
  data?: BoxGroup[];
  title?: string;
  unit?: string;
  color?: number;
  className?: string;
}

export function BoxPlotChartCard({ data = BOX_PLOT_DATA, title = "Page load by region", unit = "ms", color = 4, className }: BoxPlotChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [view, setView] = useState<"box" | "error">("box");
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.flatMap((d) => [d.box[4], ...(d.outliers ?? [])])), 4);
  const top = ticks[ticks.length - 1] ?? 1;
  const y = (v: number) => HEIGHT - 24 - (v / top) * (HEIGHT - 32);
  const slot = (width - AXIS) / data.length;
  const g = active !== null ? data[active] : undefined;

  return (
    <ChartCard
      title={g ? g.label : title}
      value={g ? `${g.box[2]} ${unit}` : `${Math.round(data.reduce((s, d) => s + d.box[2], 0) / data.length)} ${unit}`}
      valueKey={active ?? "all"}
      caption={g ? `Median. Middle half ${g.box[1]} to ${g.box[3]} ${unit}` : "Average median across regions"}
      actions={<ChartToggle label="View" value={view} onChange={setView} options={VIEWS} />}
      summary={`${title}: ${data.map((d) => `${d.label} median ${d.box[2]}, quartiles ${d.box[1]} to ${d.box[3]}, range ${d.box[0]} to ${d.box[4]}`).join("; ")}.`}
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
                  {t}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = AXIS + slot * i + slot / 2;
              const bw = Math.min(40, slot * 0.5);
              const [lo, q1, med, q3, hi] = d.box;
              const dim = active !== null && active !== i ? 0.35 : 1;
              const stroke = seriesActiveColor(color);
              return (
                <motion.g key={d.label} onMouseEnter={() => setActive(i)} animate={{ opacity: dim }} transition={m.move} style={{ transformOrigin: `${cx}px ${y(med)}px` }}>
                  <rect x={cx - slot / 2} width={slot} y={0} height={HEIGHT - 24} fill="transparent" />
                  {view === "box" ? (
                    <motion.g key="box" style={{ transformOrigin: `${cx}px ${y(med)}px` }} initial={m.reduce ? false : { scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={m.enter(i)}>
                      <line x1={cx} x2={cx} y1={y(hi)} y2={y(q3)} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx} x2={cx} y1={y(q1)} y2={y(lo)} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx - bw / 4} x2={cx + bw / 4} y1={y(hi)} y2={y(hi)} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx - bw / 4} x2={cx + bw / 4} y1={y(lo)} y2={y(lo)} stroke={stroke} strokeWidth={1.5} />
                      <rect x={cx - bw / 2} width={bw} y={y(q3)} height={y(q1) - y(q3)} rx={6} fill={seriesColor(color)} fillOpacity={0.3} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(med)} y2={y(med)} stroke={stroke} strokeWidth={2.5} />
                      {(d.outliers ?? []).map((o) => (
                        <circle key={o} cx={cx} cy={y(o)} r={3.5} fill="none" stroke={stroke} strokeWidth={1.5} />
                      ))}
                    </motion.g>
                  ) : (
                    <motion.g key="error" style={{ transformOrigin: `${cx}px ${y(d.mean)}px` }} initial={m.reduce ? false : { scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={m.enter(i)}>
                      <line x1={cx} x2={cx} y1={y(d.mean + d.error)} y2={y(d.mean - d.error)} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx - 8} x2={cx + 8} y1={y(d.mean + d.error)} y2={y(d.mean + d.error)} stroke={stroke} strokeWidth={1.5} />
                      <line x1={cx - 8} x2={cx + 8} y1={y(d.mean - d.error)} y2={y(d.mean - d.error)} stroke={stroke} strokeWidth={1.5} />
                      <circle cx={cx} cy={y(d.mean)} r={5} fill={stroke} stroke={chartColors.surface} strokeWidth={2} />
                    </motion.g>
                  )}
                  <text x={cx} y={HEIGHT - 6} textAnchor="middle" className="fill-fg-secondary text-caption">
                    {d.label.length * 7 > slot ? `${d.label.slice(0, Math.max(2, Math.floor(slot / 8)))}…` : d.label}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
