"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, format, seriesColor } from "../shared/chart-card";
import { AnimatedArc, polar, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Dependency Wheel: flows between parties around a circle. Each party's arc
 * is as long as everything it sends and receives; a ribbon joins two
 * parties, as wide as the flow between them. Hovering a party keeps only its
 * ribbons in colour.
 */

export type Flow = [from: string, to: string, value: number];

/** Visitors moving between sections of a site. */
export const DEPENDENCY_DATA: Flow[] = [
  ["Home", "Pricing", 42], ["Home", "Docs", 36], ["Home", "Blog", 21], ["Home", "Sign up", 12],
  ["Pricing", "Sign up", 28], ["Pricing", "Docs", 11], ["Docs", "Sign up", 9], ["Docs", "Pricing", 14],
  ["Blog", "Docs", 8], ["Blog", "Pricing", 6], ["Sign up", "Docs", 5],
];

const MAX = 320;

export interface DependencyWheelCardProps {
  data?: Flow[];
  title?: string;
  className?: string;
}

export function DependencyWheelCard({ data = DEPENDENCY_DATA, title = "Paths between sections", className }: DependencyWheelCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<string | null>(null);
  const names = [...new Set(data.flatMap(([a, b]) => [a, b]))];
  const weight = (n: string) => data.reduce((s, [a, b, v]) => s + (a === n || b === n ? v : 0), 0);
  const total = names.reduce((s, n) => s + weight(n), 0);
  const pad = 3;
  const size = Math.min(width, MAX);
  const c = size / 2;
  const r = c - 52;

  // Each party's arc, then a running cursor inside it so ribbons sit side by side.
  const arcs = new Map<string, { start: number; end: number; cursor: number; i: number }>();
  let angle = 0;
  names.forEach((n, i) => {
    const sweep = (weight(n) / total) * (360 - pad * names.length);
    arcs.set(n, { start: angle, end: angle + sweep, cursor: angle, i });
    angle += sweep + pad;
  });
  const scale = (360 - pad * names.length) / total;
  const ribbons = data.map(([a, b, v]) => {
    const A = arcs.get(a)!;
    const B = arcs.get(b)!;
    const a0 = A.cursor;
    A.cursor += v * scale;
    const b0 = B.cursor;
    B.cursor += v * scale;
    const p1 = polar(c, c, r, a0);
    const p2 = polar(c, c, r, a0 + v * scale);
    const q1 = polar(c, c, r, b0);
    const q2 = polar(c, c, r, b0 + v * scale);
    return {
      key: `${a}>${b}`,
      a,
      b,
      v,
      color: A.i + 1,
      d: `M${p1.x},${p1.y} A${r},${r} 0 0 1 ${p2.x},${p2.y} Q${c},${c} ${q1.x},${q1.y} A${r},${r} 0 0 1 ${q2.x},${q2.y} Q${c},${c} ${p1.x},${p1.y} Z`,
    };
  });
  const out = active ? data.filter(([a]) => a === active).reduce((s, [, , v]) => s + v, 0) : 0;
  const into = active ? data.filter(([, b]) => b === active).reduce((s, [, , v]) => s + v, 0) : 0;

  return (
    <ChartCard
      title={active ?? title}
      value={active ? `${format.number(out)} out · ${format.number(into)} in` : format.number(data.reduce((s, [, , v]) => s + v, 0))}
      valueKey={active ?? "all"}
      caption={active ? "Visits leaving and arriving" : `Visits between ${names.length} sections`}
      summary={`${title}: ${data.map(([a, b, v]) => `${a} to ${b} ${v}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center" onMouseLeave={() => setActive(null)}>
        {size > 0 && (
          <svg aria-hidden width={size} height={size}>
            {ribbons.map((rb, i) => {
              const on = active === null || rb.a === active || rb.b === active;
              return (
                <motion.path
                  key={rb.key}
                  d={rb.d}
                  fill={seriesColor(rb.color)}
                  initial={m.reduce ? false : { opacity: 0 }}
                  animate={{ opacity: on ? 0.55 : 0.06 }}
                  transition={m.reduce ? { duration: 0 } : { ...m.move, delay: 0.4 + i * 0.03 }}
                />
              );
            })}
            {names.map((n) => {
              const a = arcs.get(n)!;
              const label = polar(c, c, r + 14, (a.start + a.end) / 2);
              return (
                <g key={n} onMouseEnter={() => setActive(n)} className="cursor-default">
                  <AnimatedArc cx={c} cy={c} inner={r + 2} outer={r + 10} start={a.start} end={a.end} grow={m.reduce ? undefined : { end: a.start }} arcTransition={m.enter(a.i)} fill={seriesColor(a.i + 1)} />
                  <text x={label.x} y={label.y} textAnchor={label.x < c - 4 ? "end" : label.x > c + 4 ? "start" : "middle"} dominantBaseline="middle" className="fill-fg-secondary text-caption-strong">
                    {n}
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
