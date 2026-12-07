"use client";

import { useMemo, useState } from "react";
import { ArrowLeftIcon } from "../../icons/generated/arrow-left";
import { motion } from "motion/react";
import { Button } from "../../components/button/button";
import { ChartCard, format, seriesActiveColor } from "../shared/chart-card";
import { useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Treemap: a hierarchy as nested rectangles sized by value, each group in its
 * own colour with its parts shaded inside it. Click a group to zoom into it;
 * Back zooms out. Rectangles glide to their new places when the level changes.
 */

export interface TreeGroup {
  label: string;
  children: { label: string; value: number }[];
}

/** Cloud spend by service and team, in dollars. */
export const TREEMAP_DATA: TreeGroup[] = [
  { label: "Compute", children: [{ label: "API", value: 42000 }, { label: "Workers", value: 26000 }, { label: "Batch", value: 14500 }, { label: "Dev boxes", value: 6100 }] },
  { label: "Storage", children: [{ label: "Objects", value: 18700 }, { label: "Backups", value: 9200 }, { label: "Logs", value: 7400 }] },
  { label: "Database", children: [{ label: "Primary", value: 23800 }, { label: "Replicas", value: 11900 }, { label: "Analytics", value: 8600 }] },
  { label: "Network", children: [{ label: "CDN", value: 9800 }, { label: "Egress", value: 7200 }, { label: "Load balancers", value: 3100 }] },
  { label: "Other", children: [{ label: "Monitoring", value: 4200 }, { label: "Queues", value: 2600 }, { label: "DNS", value: 400 }] },
];

type Rect = { x: number; y: number; w: number; h: number };

/** Squarified treemap: rows laid along the short side, keeping cells near square. */
function squarify<T extends { value: number }>(items: T[], box: Rect): (T & Rect)[] {
  const out: (T & Rect)[] = [];
  const total = items.reduce((s, i) => s + i.value, 0);
  if (!total) return out;
  const scale = (box.w * box.h) / total;
  const queue = [...items].sort((a, b) => b.value - a.value).map((i) => ({ item: i, area: i.value * scale }));
  let { x, y, w, h } = box;
  while (queue.length) {
    const side = Math.min(w, h);
    const row: typeof queue = [];
    let worst = Infinity;
    while (queue.length) {
      const next = [...row, queue[0]!];
      const sum = next.reduce((s, r) => s + r.area, 0);
      const ratio = Math.max(...next.map((r) => Math.max((side * side * r.area) / (sum * sum), (sum * sum) / (side * side * r.area))));
      if (ratio > worst) break;
      worst = ratio;
      row.push(queue.shift()!);
    }
    const sum = row.reduce((s, r) => s + r.area, 0);
    const thick = sum / side;
    let offset = 0;
    for (const r of row) {
      const len = r.area / thick;
      out.push(w >= h ? { ...r.item, x, y: y + offset, w: thick, h: len } : { ...r.item, x: x + offset, y, w: len, h: thick });
      offset += len;
    }
    if (w >= h) {
      x += thick;
      w -= thick;
    } else {
      y += thick;
      h -= thick;
    }
  }
  return out;
}

const HEIGHT = 300;
const GAP = 3;

export interface TreemapChartCardProps {
  data?: TreeGroup[];
  title?: string;
  formatValue?: (n: number) => string;
  className?: string;
}

export function TreemapChartCard({ data = TREEMAP_DATA, title = "Cloud spend", formatValue = format.money, className }: TreemapChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const groups = data.map((g, gi) => ({ ...g, gi, value: g.children.reduce((s, c) => s + c.value, 0) }));
  const total = groups.reduce((s, g) => s + g.value, 0);

  const cells = useMemo(() => {
    if (!width) return [];
    const box = { x: 0, y: 0, w: width, h: HEIGHT };
    const shown = open !== null ? groups.filter((g) => g.gi === open) : groups;
    return squarify(shown, box).flatMap((g) => {
      const inner = squarify(g.children.map((c, ci) => ({ ...c, ci })), { x: g.x, y: g.y + (open === null ? 22 : 0), w: g.w, h: g.h - (open === null ? 22 : 0) });
      return inner.map((c) => ({ ...c, group: g.label, gi: g.gi, gx: g.x, gy: g.y, gw: g.w, gh: g.h, rank: c.ci / Math.max(1, g.children.length) }));
    });
    // groups is derived from data each render; data and open decide the layout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, open, width]);

  const parent = open !== null ? groups[open] : undefined;
  const hit = cells.find((c) => `${c.group}/${c.label}` === active);
  const heads = open === null ? [...new Map(cells.map((c) => [c.group, c])).values()] : [];

  return (
    <ChartCard
      title={hit ? `${hit.group}: ${hit.label}` : parent ? `${title}: ${parent.label}` : title}
      value={formatValue(hit ? hit.value : (parent?.value ?? total))}
      valueKey={`${open}-${active}`}
      caption={hit ? `${format.percent(hit.value / (parent?.value ?? total))} of ${parent ? parent.label : "all spend"}` : parent ? "Back to see every service" : "Click a service to zoom in"}
      actions={
        parent && (
          <Button variant="secondary" size="sm" leadingIcon={ArrowLeftIcon} onPress={() => setOpen(null)}>
            Back
          </Button>
        )
      }
      summary={`${title}, ${formatValue(total)}: ${groups.map((g) => `${g.label} ${formatValue(g.value)}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="relative w-full overflow-hidden rounded-xl" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {cells.map((c, i) => {
          const key = `${c.group}/${c.label}`;
          return (
            <motion.button
              type="button"
              key={key}
              aria-label={`${key}, ${formatValue(c.value)}`}
              className="absolute flex cursor-pointer flex-col items-start justify-start overflow-hidden rounded-lg p-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus"
              style={{ background: seriesActiveColor(c.gi + 1) }}
              initial={m.reduce ? false : { opacity: 0, scale: 0.9 }}
              animate={{
                left: c.x + GAP / 2,
                top: c.y + GAP / 2,
                width: Math.max(0, c.w - GAP),
                height: Math.max(0, c.h - GAP),
                opacity: active === null || active === key ? 1 : 0.3,
                scale: 1,
              }}
              transition={m.reduce ? { duration: 0 } : { ...m.move, delay: open === null ? i * 0.02 : 0, opacity: m.hover }}
              onMouseEnter={() => setActive(key)}
              onFocus={() => setActive(key)}
              onClick={() => open === null && setOpen(c.gi)}
            >
              {/* A name is shown whole or not at all: a cut name (Analyt…) reads as a mistake. */}
              {c.h > 36 && c.label.length * 7 + 20 <= c.w && (
                <>
                  <span className="max-w-full truncate text-caption-strong text-on-chart">{c.label}</span>
                  <span className="max-w-full truncate text-caption text-on-chart tabular-nums">{format.compact(c.value)}</span>
                </>
              )}
            </motion.button>
          );
        })}
        {heads.map((h) => (
          <span key={h.group} aria-hidden className="pointer-events-none absolute truncate px-1.5 text-caption-strong text-fg" style={{ left: h.gx, top: h.gy + 3, width: h.gw }}>
            {h.group}
          </span>
        ))}
      </div>
    </ChartCard>
  );
}
