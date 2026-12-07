"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { IconButton } from "../../components/buttons/icon-button";
import { ChartCard, seriesColor } from "../shared/chart-card";
import { useChartMotion } from "../shared/chart-kit";

/**
 * Timeline: events in order along a line, labels alternating above and
 * below so they don't collide. The line draws across, then each event pops
 * in. Hovering an event puts its full description in the header. When there
 * are more events than room, the cut edge fades out and two arrow buttons
 * move the timeline, so a cut card never reads as a mistake.
 */

export interface TimelineEvent {
  date: string;
  label: string;
  description: string;
}

export const TIMELINE_DATA: TimelineEvent[] = [
  { date: "Jan 2024", label: "Idea", description: "First sketches and twenty customer interviews." },
  { date: "Apr 2024", label: "Prototype", description: "A clickable prototype tested with five teams." },
  { date: "Aug 2024", label: "Private beta", description: "Forty teams invited; weekly releases begin." },
  { date: "Nov 2024", label: "Seed round", description: "Funding to grow the team to twelve." },
  { date: "Mar 2025", label: "Public launch", description: "Open sign-up and the free plan." },
  { date: "Sep 2025", label: "Mobile apps", description: "iOS and Android apps ship together." },
  { date: "Feb 2026", label: "10k teams", description: "Ten thousand active teams." },
];

const STEP = 136;
const HEIGHT = 200;

export interface TimelineChartCardProps {
  data?: TimelineEvent[];
  title?: string;
  className?: string;
}

export function TimelineChartCard({ data = TIMELINE_DATA, title = "Company milestones", className }: TimelineChartCardProps) {
  const m = useChartMotion();
  const [active, setActive] = useState<number | null>(null);
  const width = STEP * data.length;
  const mid = HEIGHT / 2;
  const e = active !== null ? data[active] : undefined;
  const scroller = useRef<HTMLDivElement>(null);
  // Which edges have more to show: drives the fade and the arrows.
  const [more, setMore] = useState({ start: false, end: false });
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const x = Math.abs(el.scrollLeft);
      setMore({ start: x > 4, end: x + el.clientWidth < el.scrollWidth - 4 });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [data.length]);
  const move = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * STEP * 2, behavior: m.reduce ? "auto" : "smooth" });
  const fade = more.start && more.end ? "scroll-fade-x" : more.end ? "scroll-fade-end" : more.start ? "scroll-fade-start" : "";

  return (
    <ChartCard
      title={e ? `${e.date} · ${e.label}` : title}
      value={e ? undefined : `${data.length} milestones`}
      caption={e ? e.description : `${data[0]?.date} to ${data[data.length - 1]?.date}`}
      summary={`${title}: ${data.map((d) => `${d.date}, ${d.label}: ${d.description}`).join(" ")}`}
      plotClassName="h-auto"
      actions={
        more.start || more.end ? (
          <div className="flex items-center gap-1">
            <IconButton icon={ChevronLeftIcon} variant="ghost" size="sm" aria-label="Earlier milestones" disabled={!more.start} onClick={() => move(-1)} />
            <IconButton icon={ChevronRightIcon} variant="ghost" size="sm" aria-label="Later milestones" disabled={!more.end} onClick={() => move(1)} />
          </div>
        ) : undefined
      }
      className={className}
    >
      <div ref={scroller} className={`scrollbar-none overflow-x-auto pb-1 ${fade}`} onMouseLeave={() => setActive(null)}>
        <div className="relative" style={{ width, height: HEIGHT }}>
          <svg aria-hidden width={width} height={HEIGHT} className="absolute inset-0">
            <motion.line x1={0} x2={width} y1={mid} y2={mid} stroke="var(--ds-color-border-control)" strokeWidth={2} initial={m.reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={m.enter()} />
          </svg>
          {data.map((d, i) => {
            const x = STEP * i + STEP / 2;
            const up = i % 2 === 0;
            return (
              <motion.div
                key={d.label}
                className="absolute flex w-32 -translate-x-1/2 flex-col items-center"
                style={{ left: x, top: up ? 0 : mid - 6, height: mid + 6, justifyContent: up ? "flex-start" : "flex-end", flexDirection: up ? "column" : "column-reverse" }}
                initial={m.reduce ? false : { opacity: 0, y: up ? -8 : 8 }}
                animate={{ opacity: active === null || active === i ? 1 : 0.4, y: 0 }}
                transition={m.enterHover(i + 2, 0.08)}
                onMouseEnter={() => setActive(i)}
              >
                <div className="flex w-full flex-col items-center gap-0.5 rounded-xl bg-surface px-2 py-1.5 text-center shadow-hairline">
                  <span className="text-caption text-fg-tertiary tabular-nums">{d.date}</span>
                  <span className="max-w-full truncate text-body-sm-strong text-fg">{d.label}</span>
                </div>
                <span aria-hidden className="w-px flex-1 bg-line" />
                <span aria-hidden className="size-3 shrink-0 rounded-full ring-4 ring-sunken" style={{ background: seriesColor((i % 9) + 1) }} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
}
