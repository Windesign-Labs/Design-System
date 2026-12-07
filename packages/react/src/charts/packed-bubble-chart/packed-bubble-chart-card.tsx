"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChartCard, ChartToggle, SERIES_ACTIVE_SWATCH, format, seriesActiveColor } from "../shared/chart-card";
import { SeriesLegend, useChartMotion, useElementSize, useSeriesState } from "../shared/chart-kit";

/**
 * Packed Bubble: values as circles packed tightly together, coloured by
 * group. Split pulls each group into its own cluster. Bubbles glide between
 * the two layouts; the legend hides a group and spotlights one on hover.
 */

export interface BubbleGroup {
  label: string;
  items: { label: string; value: number }[];
}

export const PACKED_BUBBLE_DATA: BubbleGroup[] = [
  { label: "Europe", items: [{ label: "Germany", value: 767 }, { label: "France", value: 357 }, { label: "Italy", value: 331 }, { label: "Spain", value: 264 }, { label: "Poland", value: 329 }, { label: "Netherlands", value: 154 }, { label: "Sweden", value: 43 }] },
  { label: "Asia", items: [{ label: "China", value: 10433 }, { label: "India", value: 2659 }, { label: "Japan", value: 1077 }, { label: "Korea", value: 616 }, { label: "Indonesia", value: 615 }, { label: "Vietnam", value: 353 }] },
  { label: "Americas", items: [{ label: "United States", value: 5300 }, { label: "Canada", value: 573 }, { label: "Brazil", value: 478 }, { label: "Mexico", value: 491 }, { label: "Argentina", value: 199 }] },
  { label: "Africa", items: [{ label: "South Africa", value: 435 }, { label: "Egypt", value: 263 }, { label: "Nigeria", value: 125 }, { label: "Algeria", value: 174 }] },
];

type Circle = { x: number; y: number; r: number };

/** Greedy front-chain-free packing: each circle sits against two placed ones, as near the centre as fits. */
function pack(radii: number[]): Circle[] {
  const placed: Circle[] = [];
  const fits = (c: Circle) => placed.every((p) => Math.hypot(p.x - c.x, p.y - c.y) >= p.r + c.r - 0.01);
  for (const r of radii) {
    if (placed.length === 0) {
      placed.push({ x: 0, y: 0, r });
      continue;
    }
    if (placed.length === 1) {
      const p = placed[0]!;
      placed.push({ x: p.x + p.r + r + 1, y: p.y, r });
      continue;
    }
    let best: Circle | null = null;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i]!;
        const b = placed[j]!;
        const ra = a.r + r + 1;
        const rb = b.r + r + 1;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > ra + rb || d < Math.abs(ra - rb)) continue;
        const l = (ra * ra - rb * rb + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, ra * ra - l * l));
        const mx = a.x + (l * (b.x - a.x)) / d;
        const my = a.y + (l * (b.y - a.y)) / d;
        for (const s of [1, -1]) {
          const c = { x: mx + (s * h * (b.y - a.y)) / d, y: my - (s * h * (b.x - a.x)) / d, r };
          if (fits(c) && (!best || Math.hypot(c.x, c.y) < Math.hypot(best.x, best.y))) best = c;
        }
      }
    }
    placed.push(best ?? { x: 0, y: placed.reduce((m, p) => Math.max(m, p.y + p.r), 0) + r, r });
  }
  return placed;
}

const HEIGHT = 280;
const MODES = [
  { id: "packed", label: "Packed" },
  { id: "split", label: "Split" },
] as const;

export interface PackedBubbleChartCardProps {
  data?: BubbleGroup[];
  title?: string;
  unit?: string;
  className?: string;
}

export function PackedBubbleChartCard({ data = PACKED_BUBBLE_DATA, title = "Emissions by country", unit = "Mt", className }: PackedBubbleChartCardProps) {
  const m = useChartMotion();
  const state = useSeriesState(data.map((g) => g.label));
  const [mode, setMode] = useState<"packed" | "split">("packed");
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<string | null>(null);

  const items = useMemo(
    () => data.flatMap((g, gi) => (state.isHidden(g.label) ? [] : g.items.map((it) => ({ ...it, group: g.label, gi })))),
    [data, state],
  );
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((s, i) => s + i.value, 0);

  const layout = useMemo(() => {
    if (width === 0 || items.length === 0) return new Map<string, Circle>();
    const radiusOf = (v: number) => Math.sqrt(v / max);
    const out = new Map<string, Circle>();
    const place = (list: typeof items, cx: number, cy: number, w: number, h: number) => {
      const sorted = [...list].sort((a, b) => b.value - a.value);
      const raw = pack(sorted.map((i) => radiusOf(i.value) * 100));
      const minX = Math.min(...raw.map((c) => c.x - c.r));
      const maxX = Math.max(...raw.map((c) => c.x + c.r));
      const minY = Math.min(...raw.map((c) => c.y - c.r));
      const maxY = Math.max(...raw.map((c) => c.y + c.r));
      const k = Math.min(w / (maxX - minX), h / (maxY - minY));
      sorted.forEach((it, i) => {
        const c = raw[i]!;
        out.set(it.label, { x: cx + (c.x - (minX + maxX) / 2) * k, y: cy + (c.y - (minY + maxY) / 2) * k, r: c.r * k });
      });
    };
    if (mode === "packed") place(items, width / 2, HEIGHT / 2, width - 8, HEIGHT - 8);
    else {
      const groups = data.filter((g) => !state.isHidden(g.label));
      const slot = width / groups.length;
      groups.forEach((g, i) => place(items.filter((it) => it.group === g.label), slot * i + slot / 2, HEIGHT / 2, slot - 12, HEIGHT - 8));
    }
    return out;
  }, [items, width, mode, max, data, state]);

  const hit = items.find((i) => i.label === active);

  return (
    <ChartCard
      title={hit ? hit.label : title}
      value={`${format.number(hit ? hit.value : total)} ${unit}`}
      valueKey={active ?? "all"}
      caption={hit ? hit.group : `${items.length} countries`}
      actions={<ChartToggle label="Layout" value={mode} onChange={setMode} options={MODES} />}
      summary={`${title}: ${data.map((g) => `${g.label}: ${g.items.map((i) => `${i.label} ${i.value}`).join(", ")}`).join("; ")}.`}
      plotClassName="h-auto"
      footer={<SeriesLegend items={data.map((g, i) => ({ key: g.label, label: g.label, swatch: SERIES_ACTIVE_SWATCH[i % 9]! }))} state={state} />}
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {width > 0 && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {items.map((it, i) => {
              const c = layout.get(it.label);
              if (!c) return null;
              const dim = (state.hovered !== null && state.hovered !== it.group) || (active !== null && active !== it.label);
              return (
                <motion.g
                  key={it.label}
                  initial={m.reduce ? false : { x: width / 2, y: HEIGHT / 2, scale: 0, opacity: 0 }}
                  animate={{ x: c.x, y: c.y, scale: 1, opacity: dim ? 0.3 : 1 }}
                  transition={m.reduce ? { duration: 0 } : { ...m.move, delay: i * 0.015, opacity: m.hover }}
                  onMouseEnter={() => setActive(it.label)}
                >
                  <circle r={c.r} fill={seriesActiveColor(it.gi + 1)} />
                  {/* A name is shown whole or not at all; hover puts it in the header. */}
                  {c.r > 22 && it.label.length * 6.5 < c.r * 2 - 6 && (
                    <text textAnchor="middle" dominantBaseline="middle" className="pointer-events-none fill-on-chart text-caption-strong">
                      {it.label}
                    </text>
                  )}
                </motion.g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
