"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, chartColors, format } from "../shared/chart-card";
import { niceTicks, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Waterfall: how a starting figure becomes an ending one, step by step.
 * Increases rise from where the last step ended, decreases fall from it, and
 * totals stand on the baseline. Dashed connectors carry the running level
 * across. Steps grow in order, left to right.
 */

export interface WaterfallStep {
  label: string;
  /** A change, or omitted for a running total. */
  value?: number;
  total?: boolean;
}

export const WATERFALL_DATA: WaterfallStep[] = [
  { label: "Start", value: 120000 },
  { label: "New", value: 56900 },
  { label: "Expansion", value: 23400 },
  { label: "Churn", value: -31200 },
  { label: "Contraction", value: -9800 },
  { label: "Q1 end", total: true },
  { label: "New", value: 48100 },
  { label: "Churn", value: -27500 },
  { label: "Q2 end", total: true },
];

const HEIGHT = 250;
const AXIS = 48;
const TONE = {
  up: "var(--ds-color-status-success-solid)",
  down: "var(--ds-color-status-danger-solid)",
  // Totals are neutral dark bars, so they are never mistaken for an increase.
  total: "var(--ds-color-text-secondary)",
} as const;

export interface WaterfallChartCardProps {
  data?: WaterfallStep[];
  title?: string;
  formatValue?: (n: number) => string;
  className?: string;
}

export function WaterfallChartCard({ data = WATERFALL_DATA, title = "Recurring revenue bridge", formatValue = format.money, className }: WaterfallChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  let level = 0;
  const steps = data.map((d, i) => {
    const from = d.total ? 0 : level;
    const to = d.total ? level : level + (d.value ?? 0);
    if (!d.total) level = to;
    const kind: keyof typeof TONE = d.total || i === 0 ? "total" : (d.value ?? 0) >= 0 ? "up" : "down";
    return { ...d, from, to, kind, end: d.total ? level : to };
  });
  const ticks = niceTicks(Math.max(...steps.map((s) => Math.max(s.from, s.to))));
  const top = ticks[ticks.length - 1] ?? 1;
  const y = (v: number) => HEIGHT - 24 - (v / top) * (HEIGHT - 32);
  const slot = (width - AXIS) / steps.length;
  const bw = Math.min(44, slot * 0.62);
  const s = active !== null ? steps[active] : undefined;

  return (
    <ChartCard
      title={s ? s.label : title}
      value={formatValue(s ? (s.total ? s.to : s.to - s.from) : level)}
      valueKey={active ?? "all"}
      delta={s && !s.total && active !== 0 ? { label: s.kind === "up" ? "Up" : "Down", color: s.kind === "up" ? "lime" : "rose" } : undefined}
      caption={s ? `Running total ${formatValue(s.end)}` : `From ${formatValue(steps[0]?.to ?? 0)} at the start`}
      legend={[
        { label: "Increase", swatch: "bg-status-success-solid" },
        { label: "Decrease", swatch: "bg-status-danger-solid" },
        { label: "Total", swatch: "bg-fg-secondary" },
      ]}
      summary={`${title}: ${steps.map((st) => `${st.label} ${formatValue(st.total ? st.to : st.to - st.from)}`).join(", ")}.`}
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
            {steps.map((st, i) => {
              const cx = AXIS + slot * i + slot / 2;
              const yTop = y(Math.max(st.from, st.to));
              const h = Math.max(2, Math.abs(y(st.from) - y(st.to)));
              const next = steps[i + 1];
              return (
                <g key={`${st.label}-${i}`} onMouseEnter={() => setActive(i)}>
                  <rect x={cx - slot / 2} width={slot} y={0} height={HEIGHT - 24} fill="transparent" />
                  {next && (
                    <motion.line
                      x1={cx + bw / 2}
                      x2={cx + slot - bw / 2}
                      y1={y(st.end)}
                      y2={y(st.end)}
                      stroke={chartColors.comparison}
                      strokeDasharray="3 3"
                      initial={m.reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={m.enter(i + 1, 0.08)}
                    />
                  )}
                  <motion.rect
                    x={cx - bw / 2}
                    width={bw}
                    rx={5}
                    fill={TONE[st.kind]}
                    initial={m.reduce ? false : { y: st.kind === "down" ? yTop : y(st.from), height: 0 }}
                    animate={{ y: yTop, height: h, opacity: active === null || active === i ? 1 : 0.4 }}
                    transition={m.enterHover(i, 0.08)}
                  />
                  {slot > 46 && (
                    <text x={cx} y={HEIGHT - 6} textAnchor="middle" className="fill-fg-secondary text-caption">
                      {st.label}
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
