"use client";

import { useState } from "react";
import { ChartCard, ChartToggle, RAMP_SWATCH, chartColors, rampOpacity, seriesColor } from "../shared/chart-card";
import { AnimatedArc, SeriesLegend, arcPath, polar, useChartMotion, useElementSize, useSeriesState } from "../shared/chart-kit";

/**
 * Polar Chart: values around a circle, one direction per category. Wind rose
 * stacks bands (here wind speeds) in each direction; Columns draws each band
 * side by side. Wedges grow out from the centre; the legend hides a band and
 * spotlights one on hover.
 */

export interface PolarSeries {
  key: string;
  label: string;
  /** One value per direction. */
  values: number[];
}

export const POLAR_DIRECTIONS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

/** Share of hours with wind from each direction, by speed band. */
export const POLAR_DATA: PolarSeries[] = [
  { key: "calm", label: "< 2 m/s", values: [1.8, 1.4, 1.1, 0.9, 1.2, 1.0, 1.3, 1.6, 2.0, 2.2, 2.4, 2.1, 1.9, 1.7, 1.5, 1.6] },
  { key: "light", label: "2–4 m/s", values: [2.6, 1.9, 1.4, 1.2, 1.8, 1.5, 2.1, 2.7, 3.4, 3.9, 4.2, 3.6, 3.1, 2.8, 2.4, 2.5] },
  { key: "moderate", label: "4–6 m/s", values: [1.9, 1.2, 0.8, 0.6, 1.0, 0.9, 1.4, 2.0, 2.8, 3.4, 3.9, 3.1, 2.4, 2.0, 1.7, 1.8] },
  { key: "strong", label: "> 6 m/s", values: [0.8, 0.4, 0.2, 0.1, 0.3, 0.3, 0.6, 1.0, 1.6, 2.1, 2.6, 1.9, 1.2, 0.9, 0.7, 0.8] },
];

const MAX = 300;
const MODES = [
  { id: "stacked", label: "Wind rose" },
  { id: "grouped", label: "Columns" },
] as const;

export interface PolarChartCardProps {
  data?: PolarSeries[];
  directions?: string[];
  title?: string;
  unit?: string;
  className?: string;
}

export function PolarChartCard({ data = POLAR_DATA, directions = POLAR_DIRECTIONS, title = "Wind by direction", unit = "%", className }: PolarChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const state = useSeriesState(data.map((s) => s.key));
  const [mode, setMode] = useState<"stacked" | "grouped">("stacked");
  const [active, setActive] = useState<number | null>(null);
  const shown = data.map((s, i) => ({ ...s, i })).filter((s) => !state.isHidden(s.key));
  const size = Math.min(width, MAX);
  const c = size / 2;
  const R = c - 22;
  const n = directions.length;
  const sector = 360 / n;
  const sums = directions.map((_, d) => shown.reduce((s, x) => s + (x.values[d] ?? 0), 0));
  const top = mode === "stacked" ? Math.max(...sums) : Math.max(...shown.flatMap((s) => s.values));
  const rings = [0.25, 0.5, 0.75, 1];
  const busiest = sums.indexOf(Math.max(...sums));

  return (
    <ChartCard
      title={active !== null ? `From ${directions[active]}` : title}
      value={`${(active !== null ? sums[active]! : sums[busiest]!).toFixed(1)}${unit}`}
      valueKey={`${active}-${state.visible.join()}`}
      caption={active !== null ? shown.map((s) => `${s.label} ${s.values[active]}`).join(" · ") : `Most often from ${directions[busiest]}`}
      actions={<ChartToggle label="Layout" value={mode} onChange={setMode} options={MODES} />}
      summary={`${title}: ${directions.map((d, i) => `${d} ${sums[i]!.toFixed(1)}${unit}`).join(", ")}.`}
      plotClassName="h-auto"
      footer={<SeriesLegend items={data.map((s, i) => ({ key: s.key, label: s.label, swatch: RAMP_SWATCH[Math.min(data.length - 1 - i, RAMP_SWATCH.length - 1)]! }))} state={state} className="justify-center" />}
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center" onMouseLeave={() => setActive(null)}>
        {size > 0 && (
          <svg aria-hidden width={size} height={size}>
            {rings.map((r) => (
              <circle key={r} cx={c} cy={c} r={R * r} fill="none" stroke={chartColors.grid} strokeDasharray="3 4" />
            ))}
            {directions.map((d, i) => {
              const p = polar(c, c, R, i * sector);
              const l = polar(c, c, R + 12, i * sector);
              return (
                <g key={d}>
                  <line x1={c} y1={c} x2={p.x} y2={p.y} stroke={chartColors.grid} />
                  {i % 2 === 0 && (
                    <text x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle" className="fill-fg-tertiary text-caption">
                      {d}
                    </text>
                  )}
                </g>
              );
            })}
            {directions.map((_, d) => {
              let inner = 0;
              const a0 = d * sector - sector / 2 + 1.5;
              const a1 = d * sector + sector / 2 - 1.5;
              const band = (a1 - a0) / Math.max(1, shown.length);
              return (
                <g key={d} onMouseEnter={() => setActive(d)}>
                  <path d={arcPath(c, c, 0, R, a0, a1)} fill="transparent" />
                  {shown.map((s, k) => {
                    const v = s.values[d] ?? 0;
                    const r0 = mode === "stacked" ? (inner / top) * R : 0;
                    inner += v;
                    const r1 = mode === "stacked" ? (inner / top) * R : (v / top) * R;
                    const start = mode === "stacked" ? a0 : a0 + band * k;
                    const end = mode === "stacked" ? a1 : a0 + band * (k + 1) - 0.5;
                    const dim = (active !== null && active !== d) || (state.hovered !== null && state.hovered !== s.key);
                    return (
                      <AnimatedArc
                        key={s.key}
                        cx={c}
                        cy={c}
                        inner={r0}
                        outer={Math.max(r0 + 0.5, r1)}
                        start={start}
                        end={end}
                        grow={m.reduce ? undefined : { inner: 0, outer: 0.5 }}
                        arcTransition={m.enter(d, 0.02)}
                        // Bands are ordered slow to fast: one colour, the fastest band at full strength.
                        fill={seriesColor(1)}
                        fillOpacity={rampOpacity(data.length - 1 - s.i, data.length)}
                        initial={false}
                        animate={{ opacity: dim ? 0.3 : 1 }}
                        transition={m.hover}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
