"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, ChartToggle, chartColors, seriesColor } from "../shared/chart-card";
import { arcPath, polar, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Gauge: one reading on a dial, with coloured bands for the good, watch and
 * bad ranges. The needle swings to the value on mount and whenever it
 * changes. Solid swaps the needle for a filled arc.
 */

export interface GaugeBand {
  to: number;
  tone: "success" | "warning" | "danger";
}

export interface GaugeChartCardProps {
  value?: number;
  min?: number;
  max?: number;
  bands?: GaugeBand[];
  title?: string;
  unit?: string;
  defaultShape?: "needle" | "solid";
  className?: string;
}

const START = -135;
const END = 135;
const TONE = {
  success: "var(--ds-color-status-success-solid)",
  warning: "var(--ds-color-status-warning-solid)",
  danger: "var(--ds-color-status-danger-solid)",
} as const;

const SHAPES = [
  { id: "needle", label: "Needle" },
  { id: "solid", label: "Solid" },
] as const;

export function GaugeChartCard({
  value = 132,
  min = 0,
  max = 200,
  bands = [
    { to: 120, tone: "success" },
    { to: 160, tone: "warning" },
    { to: 200, tone: "danger" },
  ],
  title = "Server load",
  unit = "req/s",
  defaultShape = "needle",
  className,
}: GaugeChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [shape, setShape] = useState<"needle" | "solid">(defaultShape);
  const size = Math.min(width, 260);
  const c = size / 2;
  const r = c - 8;
  const angle = (v: number) => START + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * (END - START);
  const ticks = Array.from({ length: 11 }, (_, i) => min + ((max - min) * i) / 10);
  const band = bands.find((b) => value <= b.to) ?? bands[bands.length - 1];

  return (
    <ChartCard
      title={title}
      value={`${value} ${unit}`}
      valueKey={value}
      delta={band ? { label: band.tone === "success" ? "Normal" : band.tone === "warning" ? "Watch" : "High", color: band.tone === "success" ? "lime" : band.tone === "warning" ? "neutral" : "rose" } : undefined}
      caption={`Range ${min} to ${max} ${unit}`}
      actions={<ChartToggle label="Shape" value={shape} onChange={setShape} options={SHAPES} />}
      summary={`${title}: ${value} ${unit} on a scale of ${min} to ${max}. Bands: ${bands.map((b) => `${b.tone} to ${b.to}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center">
        {size > 0 && (
          <svg aria-hidden width={size} height={size * 0.86}>
            {shape === "needle" ? (
              <>
                {bands.map((b, i) => (
                  <path key={b.to} d={arcPath(c, c, r - 10, r, angle(i === 0 ? min : bands[i - 1]!.to), angle(b.to))} fill={TONE[b.tone]} fillOpacity={0.85} />
                ))}
                {ticks.map((t) => {
                  const a = polar(c, c, r - 14, angle(t));
                  const b = polar(c, c, r - 22, angle(t));
                  const l = polar(c, c, r - 36, angle(t));
                  return (
                    <g key={t}>
                      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={chartColors.comparison} strokeWidth={1.5} />
                      <text x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle" className="fill-fg-tertiary text-caption">
                        {Math.round(t)}
                      </text>
                    </g>
                  );
                })}
                <motion.g
                  style={{ transformOrigin: `${c}px ${c}px` }}
                  initial={m.reduce ? false : { rotate: START }}
                  animate={{ rotate: angle(value) }}
                  transition={m.reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 11 }}
                >
                  <path d={`M${c - 4},${c} L${c},${c - r + 18} L${c + 4},${c} Z`} className="fill-fg" />
                </motion.g>
                <circle cx={c} cy={c} r={9} className="fill-fg" />
                <circle cx={c} cy={c} r={4} fill={chartColors.surface} />
              </>
            ) : (
              <>
                <path d={arcPath(c, c, r - 26, r, START, END)} fill={chartColors.track} />
                <motion.path
                  d={arcPath(c, c, r - 26, r, START, angle(value))}
                  fill={band ? TONE[band.tone] : seriesColor(1)}
                  style={{ transformOrigin: `${c}px ${c}px` }}
                  initial={m.reduce ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={m.enter()}
                />
                <text x={c} y={c} textAnchor="middle" dominantBaseline="middle" className="fill-fg text-title-lg-strong tabular-nums">
                  {value}
                </text>
                <text x={c} y={c + 24} textAnchor="middle" className="fill-fg-secondary text-body-sm">
                  {unit}
                </text>
              </>
            )}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
