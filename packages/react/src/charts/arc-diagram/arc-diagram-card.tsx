"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, format, seriesColor } from "../shared/chart-card";
import { useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Arc Diagram: places on a line, with an arc over the top for each link,
 * as thick as its volume. Nodes are sized by everything passing through
 * them. Arcs rise in one after another; hovering a node keeps only its arcs.
 */

export type ArcLink = [from: string, to: string, value: number];

/** Weekly train services between cities. */
export const ARC_DATA: ArcLink[] = [
  ["Harbor", "Millbrook", 48], ["Harbor", "Stonegate", 31], ["Harbor", "Ashford", 18], ["Millbrook", "Stonegate", 26],
  ["Millbrook", "Riverton", 14], ["Stonegate", "Ashford", 22], ["Stonegate", "Riverton", 19], ["Ashford", "Riverton", 11],
  ["Ashford", "Pinecrest", 9], ["Riverton", "Pinecrest", 17], ["Harbor", "Pinecrest", 6],
];

const HEIGHT = 220;

export interface ArcDiagramCardProps {
  data?: ArcLink[];
  title?: string;
  className?: string;
}

export function ArcDiagramCard({ data = ARC_DATA, title = "Weekly services", className }: ArcDiagramCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<string | null>(null);
  const names = [...new Set(data.flatMap(([a, b]) => [a, b]))];
  const weight = (n: string) => data.reduce((s, [a, b, v]) => s + (a === n || b === n ? v : 0), 0);
  const maxV = Math.max(...data.map(([, , v]) => v));
  const maxW = Math.max(...names.map(weight));
  const base = HEIGHT - 36;
  const step = (width - 96) / Math.max(1, names.length - 1);
  const x = (n: string) => 48 + names.indexOf(n) * step;

  return (
    <ChartCard
      title={active ?? title}
      value={format.number(active ? weight(active) : data.reduce((s, [, , v]) => s + v, 0))}
      valueKey={active ?? "all"}
      caption={active ? `services through ${active}` : `between ${names.length} cities`}
      summary={`${title}: ${data.map(([a, b, v]) => `${a} to ${b} ${v}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {data.map(([a, b, v], i) => {
              const x1 = x(a);
              const x2 = x(b);
              const r = Math.abs(x2 - x1) / 2;
              const on = active === null || a === active || b === active;
              return (
                <motion.path
                  key={`${a}-${b}`}
                  d={`M${x1},${base} A${r},${Math.min(r, base - 8)} 0 0 1 ${x2},${base}`}
                  fill="none"
                  stroke={seriesColor(names.indexOf(a) + 1)}
                  strokeWidth={1 + (v / maxV) * 7}
                  strokeLinecap="round"
                  initial={m.reduce ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: on ? 0.7 : 0.08 }}
                  transition={m.enterHover(i, 0.05)}
                />
              );
            })}
            {names.map((n, i) => (
              <g key={n} onMouseEnter={() => setActive(n)}>
                <motion.circle
                  cx={x(n)}
                  cy={base}
                  fill={seriesColor(i + 1)}
                  stroke="var(--ds-color-bg-sunken)"
                  strokeWidth={2}
                  initial={m.reduce ? false : { r: 0 }}
                  animate={{ r: 5 + (weight(n) / maxW) * 7 }}
                  transition={m.enter(i)}
                />
                <text x={x(n)} y={base + 26} textAnchor="middle" className="fill-fg-secondary text-caption">
                  {step < 72 ? n.slice(0, 3) : n}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
