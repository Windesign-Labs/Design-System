"use client";

import { useEffect, useState } from "react";
import { PauseIcon } from "../../icons/generated/pause";
import { PlayIcon } from "../../icons/generated/play";
import { motion } from "motion/react";
import { IconButton } from "../../components/buttons/icon-button";
import { Slider } from "../../components/slider/slider";
import { ChartCard, SERIES_ACTIVE_SWATCH, format } from "../shared/chart-card";
import { useChartMotion } from "../shared/chart-kit";
import { effectDuration } from "../../motion/tokens";

/**
 * Bar Race: a ranking over time. Press play and the bars grow and swap
 * places year by year; drag the slider to scrub. Each bar keeps its colour,
 * so the eye can follow one as it climbs.
 */

export interface RaceSeries {
  label: string;
  /** One value per frame. */
  values: number[];
}

export const RACE_FRAMES = ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];

export const RACE_DATA: RaceSeries[] = [
  { label: "Aurora", values: [120, 180, 260, 340, 410, 470, 520, 590] },
  { label: "Beacon", values: [310, 330, 350, 360, 380, 390, 400, 410] },
  { label: "Cinder", values: [60, 90, 150, 240, 380, 520, 640, 710] },
  { label: "Delta", values: [250, 260, 240, 230, 250, 280, 300, 330] },
  { label: "Ember", values: [190, 220, 280, 300, 310, 320, 360, 380] },
  { label: "Fjord", values: [40, 70, 110, 170, 220, 300, 420, 560] },
  { label: "Grove", values: [280, 300, 310, 300, 290, 270, 260, 240] },
];

export interface BarRaceChartCardProps {
  data?: RaceSeries[];
  frames?: string[];
  title?: string;
  /** How many bars to show. */
  top?: number;
  className?: string;
}

export function BarRaceChartCard({ data = RACE_DATA, frames = RACE_FRAMES, title = "Monthly active teams", top = 6, className }: BarRaceChartCardProps) {
  const m = useChartMotion();
  const [frame, setFrame] = useState(frames.length - 1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setFrame((f) => {
        if (f >= frames.length - 1) {
          setPlaying(false);
          return f;
        }
        return f + 1;
      });
    }, effectDuration.hold * 1000);
    return () => clearInterval(id);
  }, [playing, frames.length]);

  const ranked = data
    .map((s, i) => ({ ...s, color: i, value: s.values[frame] ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, top);
  const max = ranked[0]?.value ?? 1;

  return (
    <ChartCard
      title={title}
      value={frames[frame]}
      valueKey={frame}
      caption={`Leader: ${ranked[0]?.label}, ${format.number(ranked[0]?.value ?? 0)}`}
      actions={
        <IconButton
          icon={playing ? PauseIcon : PlayIcon}
          aria-label={playing ? "Pause" : "Play"}
          variant="secondary"
          size="sm"
          onClick={() => {
            if (!playing && frame >= frames.length - 1) setFrame(0);
            setPlaying(!playing);
          }}
        />
      }
      summary={`${title} from ${frames[0]} to ${frames[frames.length - 1]}. In ${frames[frames.length - 1]}: ${data.map((s) => `${s.label} ${s.values[s.values.length - 1]}`).join(", ")}.`}
      plotClassName="h-auto"
      footer={
        <Slider
          aria-label="Year"
          thumbLabel="Year"
          minValue={0}
          maxValue={frames.length - 1}
          value={frame}
          onChange={(v) => {
            setPlaying(false);
            setFrame(v);
          }}
          showTooltip={false}
          className="px-1"
        />
      }
      className={className}
    >
      <ol className="bui-chart-rows flex flex-col gap-1.5" aria-hidden>
        {ranked.map((s) => (
          <motion.li key={s.label} layout={!m.reduce} transition={m.move} className="flex items-center gap-3">
            <span className="w-16 shrink-0 truncate text-body-sm-strong text-fg-secondary">{s.label}</span>
            <div className="relative h-7 min-w-0 flex-1">
              <motion.div
                className={`flex h-full items-center justify-end rounded-lg pe-2 ${SERIES_ACTIVE_SWATCH[s.color % 9]}`}
                initial={false}
                animate={{ width: `${Math.max(6, (s.value / max) * 100)}%` }}
                transition={m.move}
              >
                <span className="text-caption-strong text-on-chart tabular-nums">{format.number(s.value)}</span>
              </motion.div>
            </div>
          </motion.li>
        ))}
      </ol>
    </ChartCard>
  );
}
