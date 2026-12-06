"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon } from "../../icons/generated/pause";
import { PlayIcon } from "../../icons/generated/play";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { IconButton } from "../../components/buttons/icon-button";
import { StatusDot } from "../../components/status-dot/status-dot";
import { ChartCard, ChartTooltip, chartColors, quietAxis, seriesActiveColor, seriesColor } from "../shared/chart-card";
import { seeded } from "../shared/chart-kit";

/**
 * Live Chart: a stream of readings that scrolls as new ones arrive, one a
 * second, keeping the last minute in view. Pause stops the stream. Pass
 * `next` to plug in a real source; the demo makes up plausible numbers.
 */

export type LivePoint = { t: number; label: string; value: number };

const clock = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

export interface LiveChartCardProps {
  title?: string;
  unit?: string;
  /** Points kept in view. */
  window?: number;
  /** Milliseconds between readings. */
  interval?: number;
  /** Returns the next reading, given the last. */
  next?: (last: number) => number;
  color?: number;
  className?: string;
}

export function LiveChartCard({ title = "Requests per second", unit = "req/s", window: size = 60, interval = 1000, next, color = 4, className }: LiveChartCardProps) {
  const rand = useRef(seeded(42));
  const step = next ?? ((last: number) => Math.max(40, Math.min(260, last + (rand.current() - 0.5) * 34)));
  const [running, setRunning] = useState(true);
  const [points, setPoints] = useState<LivePoint[]>(() => {
    const now = Date.now();
    let v = 140;
    return Array.from({ length: size }, (_, i) => {
      v = step(v);
      const t = now - (size - i) * interval;
      return { t, label: clock.format(t), value: Math.round(v) };
    });
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setPoints((list) => {
        const t = Date.now();
        const value = Math.round(step(list[list.length - 1]?.value ?? 140));
        return [...list.slice(1 - size), { t, label: clock.format(t), value }];
      });
    }, interval);
    return () => clearInterval(id);
    // `step` is rebuilt each render; the interval only needs to restart when these change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, interval, size]);

  const last = points[points.length - 1]?.value ?? 0;
  const avg = Math.round(points.reduce((s, p) => s + p.value, 0) / Math.max(1, points.length));

  return (
    <ChartCard
      title={
        <span className="flex items-center gap-2">
          <StatusDot color={running ? "green" : "gray"} pulse={running} />
          {title}
        </span>
      }
      value={`${last} ${unit}`}
      valueKey={points[points.length - 1]?.t}
      caption={`Average ${avg} over the last ${Math.round((size * interval) / 1000)}s`}
      actions={<IconButton icon={running ? PauseIcon : PlayIcon} aria-label={running ? "Pause stream" : "Resume stream"} variant="secondary" size="sm" onClick={() => setRunning(!running)} />}
      summary={`${title}, live, updated every ${interval / 1000}s. Latest ${last} ${unit}, average ${avg}.`}
      plotClassName="h-56"
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} minTickGap={40} />
          <YAxis {...quietAxis} width={36} domain={[0, 300]} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} formatValue={(v) => `${v} ${unit}`} />} />
          {/* No entry animation: each new reading would replay it. The stream itself is the motion. */}
          <Area dataKey="value" name={title} type="monotone" stroke={seriesActiveColor(color)} strokeWidth={2} fill={seriesColor(color)} fillOpacity={0.15} isAnimationActive={false} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
