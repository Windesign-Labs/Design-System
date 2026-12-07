"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, ChartToggle, format, rampOpacity, seriesColor } from "../shared/chart-card";
import { useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Pyramid: ordered stages stacked top to bottom, each slice's height set by
 * its value. Pyramid widens to the base; Funnel narrows to a neck, the
 * classic sales funnel. Slices drop in from the top; hovering one shows its
 * share in the header.
 */

export interface PyramidStage {
  label: string;
  value: number;
}

export const PYRAMID_DATA: PyramidStage[] = [
  { label: "Website visits", value: 15654 },
  { label: "Downloads", value: 4064 },
  { label: "Requested quote", value: 1987 },
  { label: "Invoice sent", value: 976 },
  { label: "Closed", value: 846 },
];

const HEIGHT = 260;
const SHAPES = [
  { id: "funnel", label: "Funnel" },
  { id: "pyramid", label: "Pyramid" },
] as const;

export interface PyramidChartCardProps {
  data?: PyramidStage[];
  title?: string;
  defaultShape?: "funnel" | "pyramid";
  className?: string;
}

export function PyramidChartCard({ data = PYRAMID_DATA, title = "Sales pipeline", defaultShape = "funnel", className }: PyramidChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [shape, setShape] = useState<"funnel" | "pyramid">(defaultShape);
  const [active, setActive] = useState<number | null>(null);
  const plotW = Math.min(width * 0.42, 320);
  const cx = plotW / 2 + 4;
  const gap = 3;
  const total = data.reduce((s, d) => s + d.value, 0);
  // A pyramid stands on its biggest stage, so it is drawn bottom up.
  const list = (shape === "pyramid" ? [...data].reverse() : data).map((d) => ({ ...d, i: data.indexOf(d) }));
  // Funnel: equal-height slices narrowing to a neck in the last 30%. Pyramid: height by value.
  const rows = shape === "funnel" ? list.map(() => (HEIGHT - gap * (data.length - 1)) / data.length) : list.map((d) => (d.value / total) * (HEIGHT - gap * (data.length - 1)));
  const halfAt = (t: number) => {
    if (shape === "pyramid") return (plotW / 2) * t;
    const neck = 0.7;
    return t < neck ? (plotW / 2) * (1 - (t / neck) * 0.7) : (plotW / 2) * 0.3;
  };
  let top = 0;
  const item = active !== null ? data[active] : undefined;

  return (
    <ChartCard
      title={item ? item.label : title}
      value={format.number(item ? item.value : (data[data.length - 1]?.value ?? 0))}
      valueKey={`${active}-${shape}`}
      caption={item ? `${format.percent(item.value / (data[0]?.value ?? 1))} of ${data[0]?.label.toLowerCase()}` : `${format.percent((data[data.length - 1]?.value ?? 0) / (data[0]?.value ?? 1))} reach the last stage`}
      actions={<ChartToggle label="Shape" value={shape} onChange={setShape} options={SHAPES} />}
      summary={`${title}: ${data.map((d) => `${d.label} ${format.number(d.value)}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {list.map((d, k) => {
              const i = d.i;
              const h = rows[k]!;
              const y0 = top;
              const y1 = top + h;
              top = y1 + gap;
              const t0 = y0 / HEIGHT;
              const t1 = y1 / HEIGHT;
              const a = halfAt(t0);
              const b = halfAt(t1);
              const path =
                shape === "funnel" && t0 < 0.7 && t1 > 0.7
                  ? `M${cx - a},${y0} L${cx + a},${y0} L${cx + halfAt(0.7)},${0.7 * HEIGHT} L${cx + b},${y1} L${cx - b},${y1} L${cx - halfAt(0.7)},${0.7 * HEIGHT} Z`
                  : `M${cx - a},${y0} L${cx + a},${y0} L${cx + b},${y1} L${cx - b},${y1} Z`;
              const labelX = cx + plotW / 2 + 16;
              return (
                <g key={d.label} onMouseEnter={() => setActive(i)}>
                  <motion.path
                    d={path}
                    // Stages are steps of one measure: one colour, lighter at each stage.
                    fill={seriesColor(1)}
                    fillOpacity={rampOpacity(i, data.length)}
                    initial={m.reduce ? false : { opacity: 0, y: -12 }}
                    animate={{ opacity: active === null || active === i ? 1 : 0.35, y: 0 }}
                    transition={m.enterHover(k, 0.08)}
                  />
                  <line x1={cx + (a + b) / 2 + 4} x2={labelX - 4} y1={(y0 + y1) / 2} y2={(y0 + y1) / 2} stroke="var(--ds-color-border-default)" />
                  <text x={labelX} y={(y0 + y1) / 2} dominantBaseline="middle" className="fill-fg-secondary text-caption-strong">
                    {d.label}
                    <tspan className="fill-fg-tertiary" dx={6}>
                      {format.compact(d.value)}
                    </tspan>
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
