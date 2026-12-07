"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, seriesTextColor } from "../shared/chart-card";
import { svgOrigin, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Word Cloud: words sized by how often they come up, packed around the
 * centre on a spiral, biggest first. Words pop in from largest to smallest;
 * hovering one shows its count in the header.
 */

export interface CloudWord {
  text: string;
  weight: number;
  /** Topic group. Colour means the group, and the legend names it. */
  group?: string;
}

/** Words from a round of customer feedback. */
export const WORD_CLOUD_DATA: CloudWord[] = [
  { text: "fast", weight: 96, group: "Experience" }, { text: "simple", weight: 88, group: "Experience" }, { text: "reliable", weight: 71, group: "Experience" }, { text: "support", weight: 66, group: "Experience" },
  { text: "pricing", weight: 58, group: "Billing" }, { text: "export", weight: 49, group: "Features" }, { text: "mobile", weight: 46, group: "Platform" }, { text: "dark mode", weight: 41, group: "Features" },
  { text: "search", weight: 38, group: "Features" }, { text: "onboarding", weight: 35, group: "Experience" }, { text: "invoices", weight: 31, group: "Billing" }, { text: "API", weight: 29, group: "Platform" },
  { text: "templates", weight: 27, group: "Features" }, { text: "sync", weight: 25, group: "Platform" }, { text: "charts", weight: 23, group: "Features" }, { text: "teams", weight: 21, group: "Platform" },
  { text: "shortcuts", weight: 19, group: "Experience" }, { text: "calendar", weight: 17, group: "Features" }, { text: "offline", weight: 15, group: "Platform" }, { text: "SSO", weight: 14, group: "Platform" },
  { text: "audit log", weight: 12, group: "Platform" }, { text: "comments", weight: 11, group: "Features" }, { text: "webhooks", weight: 10, group: "Platform" }, { text: "tags", weight: 9, group: "Features" },
  { text: "filters", weight: 9, group: "Features" }, { text: "reports", weight: 8, group: "Billing" }, { text: "roles", weight: 7, group: "Platform" }, { text: "backups", weight: 6, group: "Platform" },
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
  // Colour means the topic group, in the order groups first appear. Words with no group stay ink.
  const groups = [...new Set(data.map((w) => w.group).filter((g): g is string => Boolean(g)))];
  const colorOf = (w: CloudWord) => (w.group ? seriesTextColor(groups.indexOf(w.group) + 1) : "var(--ds-color-text-primary)");

  return (
    <ChartCard
      title={hit ? `“${hit.text}”` : title}
      value={hit ? `${hit.weight} mentions` : `${total} mentions`}
      valueKey={active ?? "all"}
      caption={hit ? `${hit.group ? `${hit.group}, ` : ""}${Math.round((hit.weight / total) * 1000) / 10}% of all mentions` : `${data.length} topics`}
      legend={groups.map((g, i) => ({ label: g, swatch: SERIES_SWATCH[i % 9]! }))}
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
                fill={colorOf(w)}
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
