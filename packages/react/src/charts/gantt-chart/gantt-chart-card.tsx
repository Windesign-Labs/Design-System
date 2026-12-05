"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, seriesColor } from "../shared/chart-card";
import { useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Gantt Chart: tasks as bars across a calendar, grouped by workstream, with
 * how much of each is done shaded inside it, milestones as diamonds and a
 * line for today. Bars grow in from their start dates; hovering a task puts
 * its dates and progress in the header. Also covers the x-range chart.
 */

export interface GanttTask {
  id: string;
  label: string;
  group: string;
  /** Days from the chart start. */
  start: number;
  /** Length in days; 0 makes a milestone. */
  days: number;
  /** 0–1. */
  done?: number;
}

export const GANTT_START = new Date(2026, 8, 1);

export const GANTT_DATA: GanttTask[] = [
  { id: "r1", label: "Interviews", group: "Research", start: 0, days: 10, done: 1 },
  { id: "r2", label: "Synthesis", group: "Research", start: 8, days: 7, done: 1 },
  { id: "d1", label: "Wireframes", group: "Design", start: 14, days: 9, done: 0.8 },
  { id: "d2", label: "Visual design", group: "Design", start: 21, days: 12, done: 0.35 },
  { id: "m1", label: "Design review", group: "Design", start: 33, days: 0 },
  { id: "b1", label: "API", group: "Build", start: 24, days: 16, done: 0.2 },
  { id: "b2", label: "Front end", group: "Build", start: 30, days: 18, done: 0 },
  { id: "b3", label: "QA", group: "Build", start: 44, days: 8, done: 0 },
  { id: "m2", label: "Launch", group: "Build", start: 54, days: 0 },
];

const ROW = 30;
const LABEL = 112;
const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export interface GanttChartCardProps {
  data?: GanttTask[];
  start?: Date;
  /** Days from the start to draw the today line at. */
  today?: number;
  title?: string;
  className?: string;
}

export function GanttChartCard({ data = GANTT_DATA, start = GANTT_START, today = 27, title = "Launch plan", className }: GanttChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<string | null>(null);
  const groups = [...new Set(data.map((t) => t.group))];
  const span = Math.max(...data.map((t) => t.start + t.days)) + 2;
  const plot = Math.max(0, width - LABEL);
  const x = (d: number) => LABEL + (d / span) * plot;
  const date = (d: number) => {
    const out = new Date(start);
    out.setDate(start.getDate() + d);
    return dayFmt.format(out);
  };
  const weeks = Array.from({ length: Math.floor(span / 7) + 1 }, (_, i) => i * 7);
  // Label every week when there is room, else every other one.
  const every = Math.max(1, Math.ceil(56 / Math.max(1, (7 / span) * plot)));
  const height = data.length * ROW + 28;
  const task = data.find((t) => t.id === active);
  const progress = data.filter((t) => t.days).reduce((s, t) => s + (t.done ?? 0) * t.days, 0) / data.filter((t) => t.days).reduce((s, t) => s + t.days, 0);

  return (
    <ChartCard
      title={task ? task.label : title}
      value={task ? (task.days ? `${Math.round((task.done ?? 0) * 100)}% done` : "Milestone") : `${Math.round(progress * 100)}% done`}
      valueKey={active ?? "all"}
      caption={task ? (task.days ? `${date(task.start)} to ${date(task.start + task.days)}, ${task.days} days` : date(task.start)) : `${date(0)} to ${date(span - 2)}, today ${date(today)}`}
      legend={groups.map((g, i) => ({ label: g, swatch: SERIES_SWATCH[i % 9]! }))}
      summary={`${title}: ${data.map((t) => (t.days ? `${t.label} ${date(t.start)} to ${date(t.start + t.days)}` : `${t.label} on ${date(t.start)}`)).join("; ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={height}>
            {weeks.map((w) => (
              <g key={w}>
                <line x1={x(w)} x2={x(w)} y1={20} y2={height} stroke="var(--ds-color-border-default)" strokeDasharray="3 4" />
                {(w / 7) % every === 0 && (
                  <text x={x(w) + 4} y={12} className="fill-fg-tertiary text-caption">
                    {date(w)}
                  </text>
                )}
              </g>
            ))}
            {data.map((t, i) => {
              const gi = groups.indexOf(t.group);
              const y = 28 + i * ROW;
              const dim = active !== null && active !== t.id ? 0.4 : 1;
              return (
                <g key={t.id} onMouseEnter={() => setActive(t.id)} opacity={dim}>
                  <rect x={0} width={width} y={y - 4} height={ROW} fill="transparent" />
                  <text x={0} y={y + 11} dominantBaseline="middle" className="fill-fg-secondary text-caption-strong">
                    {t.label.length > 16 ? `${t.label.slice(0, 15)}…` : t.label}
                  </text>
                  {t.days ? (
                    <>
                      <motion.rect
                        x={x(t.start)}
                        y={y}
                        height={22}
                        rx={7}
                        fill={seriesColor(gi + 1)}
                        fillOpacity={0.3}
                        initial={m.reduce ? false : { width: 0 }}
                        animate={{ width: x(t.start + t.days) - x(t.start) }}
                        transition={m.enter(i, 0.06)}
                      />
                      <motion.rect
                        x={x(t.start)}
                        y={y}
                        height={22}
                        rx={7}
                        fill={seriesColor(gi + 1)}
                        initial={m.reduce ? false : { width: 0 }}
                        animate={{ width: (x(t.start + t.days) - x(t.start)) * (t.done ?? 0) }}
                        transition={m.reduce ? { duration: 0 } : { ...m.move, delay: 0.5 + i * 0.06 }}
                      />
                    </>
                  ) : (
                    <motion.rect
                      x={x(t.start) - 8}
                      y={y + 3}
                      width={16}
                      height={16}
                      rx={3}
                      fill={seriesColor(gi + 1)}
                      style={{ transformOrigin: `${x(t.start)}px ${y + 11}px` }}
                      initial={m.reduce ? { rotate: 45 } : { rotate: 45, scale: 0 }}
                      animate={{ rotate: 45, scale: 1 }}
                      transition={m.enter(i, 0.06)}
                    />
                  )}
                </g>
              );
            })}
            <line x1={x(today)} x2={x(today)} y1={20} y2={height} stroke="var(--ds-color-status-danger-solid)" strokeWidth={1.5} />
            <text x={x(today) + 4} y={height - 4} className="fill-fg-danger text-caption-strong">
              Today
            </text>
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
