"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChartCard, seriesActiveColor } from "../shared/chart-card";
import { svgOrigin, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Word Cloud: words sized by how often they come up, packed around the
 * centre on a spiral, biggest first. Words pop in from largest to smallest;
 * hovering one shows its count in the header.
 */

export interface CloudWord {
  text: string;
  weight: number;
}

/** Words from a round of customer feedback. */
export const WORD_CLOUD_DATA: CloudWord[] = [
  { text: "fast", weight: 96 }, { text: "simple", weight: 88 }, { text: "reliable", weight: 71 }, { text: "support", weight: 66 },
  { text: "pricing", weight: 58 }, { text: "export", weight: 49 }, { text: "mobile", weight: 46 }, { text: "dark mode", weight: 41 },
  { text: "search", weight: 38 }, { text: "onboarding", weight: 35 }, { text: "invoices", weight: 31 }, { text: "API", weight: 29 },
  { text: "templates", weight: 27 }, { text: "sync", weight: 25 }, { text: "charts", weight: 23 }, { text: "teams", weight: 21 },
  { text: "shortcuts", weight: 19 }, { text: "calendar", weight: 17 }, { text: "offline", weight: 15 }, { text: "SSO", weight: 14 },
  { text: "audit log", weight: 12 }, { text: "comments", weight: 11 }, { text: "webhooks", weight: 10 }, { text: "tags", weight: 9 },
  { text: "filters", weight: 9 }, { text: "reports", weight: 8 }, { text: "roles", weight: 7 }, { text: "backups", weight: 6 },
];

const HEIGHT = 260;

type Placed = CloudWord & { x: number; y: number; size: number; w: number; h: number; i: number };

/** Archimedean spiral placement with box collision. Sizes use an average glyph width. */
function place(words: CloudWord[], width: number): Placed[] {
  const max = Math.max(...words.map((w) => w.weight));
  const min = Math.min(...words.map((w) => w.weight));
  const out: Placed[] = [];
  const scale = Math.min(1, width / 420);
  [...words].sort((a, b) => b.weight - a.weight).forEach((word, i) => {
    const size = Math.round((12 + ((word.weight - min) / Math.max(1, max - min)) * 30) * scale);
    const w = word.text.length * size * 0.56 + 6;
    const h = size * 1.1;
    for (let t = 0; t < 2400; t += 1) {
      const a = t * 0.12;
      const r = 1.6 * a;
      const x = width / 2 + r * Math.cos(a) * 1.5;
      const y = HEIGHT / 2 + r * Math.sin(a);
      const box = { x: x - w / 2, y: y - h / 2, w, h };
      if (box.x < 2 || box.y < 2 || box.x + w > width - 2 || box.y + h > HEIGHT - 2) continue;
      if (out.some((p) => box.x < p.x + p.w / 2 && box.x + w > p.x - p.w / 2 && box.y < p.y + p.h / 2 && box.y + h > p.y - p.h / 2)) continue;
      out.push({ ...word, x, y, size, w, h, i });
      break;
    }
  });
  return out;
}

export interface WordCloudCardProps {
  data?: CloudWord[];
  title?: string;
  className?: string;
}

export function WordCloudCard({ data = WORD_CLOUD_DATA, title = "What customers mention", className }: WordCloudCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<string | null>(null);
  const words = useMemo(() => (width ? place(data, width) : []), [data, width]);
  const hit = data.find((w) => w.text === active);
  const total = data.reduce((s, w) => s + w.weight, 0);

  return (
    <ChartCard
      title={hit ? `“${hit.text}”` : title}
      value={hit ? `${hit.weight} mentions` : `${total} mentions`}
      valueKey={active ?? "all"}
      caption={hit ? `${Math.round((hit.weight / total) * 1000) / 10}% of all mentions` : `${data.length} topics`}
      summary={`${title}, most mentioned first: ${[...data].sort((a, b) => b.weight - a.weight).map((w) => `${w.text} ${w.weight}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {words.map((w) => (
              <motion.text
                key={w.text}
                x={w.x}
                y={w.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={seriesActiveColor((w.i % 5) + 1)}
                style={{ fontSize: w.size, fontWeight: 600, cursor: "default", ...svgOrigin(w.x, w.y) }}
                initial={m.reduce ? false : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: active === null || active === w.text ? 1 : 0.3, scale: 1 }}
                transition={m.reduce ? { duration: 0 } : { ...m.enter(w.i, 0.025), opacity: m.hover }}
                onMouseEnter={() => setActive(w.text)}
              >
                {w.text}
              </motion.text>
            ))}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
