"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChartCard, SERIES_SWATCH, chartColors, seriesColor } from "../shared/chart-card";
import { seeded, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Network Graph: things and the links between them, laid out by a force
 * simulation so linked nodes pull together and the rest push apart. Nodes
 * spring out from the centre; hovering one lights up its neighbours.
 */

export interface NetworkNode {
  id: string;
  group: number;
}

export interface NetworkGraphData {
  nodes: NetworkNode[];
  links: [string, string][];
  groups: string[];
}

/** Services and the calls between them. */
export const NETWORK_DATA: NetworkGraphData = {
  groups: ["Edge", "Core", "Data", "Jobs"],
  nodes: [
    { id: "Gateway", group: 0 }, { id: "CDN", group: 0 }, { id: "Auth", group: 0 },
    { id: "Users", group: 1 }, { id: "Billing", group: 1 }, { id: "Orders", group: 1 }, { id: "Search", group: 1 }, { id: "Notify", group: 1 },
    { id: "Postgres", group: 2 }, { id: "Redis", group: 2 }, { id: "Warehouse", group: 2 }, { id: "Index", group: 2 },
    { id: "Mailer", group: 3 }, { id: "Exports", group: 3 }, { id: "Reports", group: 3 }, { id: "Webhooks", group: 3 },
  ],
  links: [
    ["CDN", "Gateway"], ["Gateway", "Auth"], ["Gateway", "Users"], ["Gateway", "Orders"], ["Gateway", "Search"], ["Gateway", "Billing"],
    ["Auth", "Users"], ["Auth", "Redis"], ["Users", "Postgres"], ["Orders", "Postgres"], ["Orders", "Billing"], ["Billing", "Postgres"],
    ["Orders", "Notify"], ["Billing", "Notify"], ["Notify", "Mailer"], ["Notify", "Webhooks"], ["Search", "Index"], ["Orders", "Index"],
    ["Postgres", "Warehouse"], ["Warehouse", "Reports"], ["Warehouse", "Exports"], ["Users", "Redis"], ["Exports", "Mailer"],
  ],
};

const HEIGHT = 300;

/** A fixed number of force steps, seeded, so the layout is the same every time. */
function layout(data: NetworkGraphData, w: number, h: number) {
  const rand = seeded(3);
  const pos = data.nodes.map(() => ({ x: w / 2 + (rand() - 0.5) * w * 0.6, y: h / 2 + (rand() - 0.5) * h * 0.6, vx: 0, vy: 0 }));
  const index = new Map(data.nodes.map((n, i) => [n.id, i]));
  const links = data.links.map(([a, b]) => [index.get(a)!, index.get(b)!] as const);
  const k = Math.sqrt((w * h) / data.nodes.length) * 0.55;
  for (let step = 0; step < 300; step++) {
    const cool = 1 - step / 300;
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i]!;
        const b = pos[j]!;
        const dx = a.x - b.x || 0.01;
        const dy = a.y - b.y || 0.01;
        const d2 = dx * dx + dy * dy;
        const f = (k * k) / d2;
        a.vx += dx * f * 0.05;
        a.vy += dy * f * 0.05;
        b.vx -= dx * f * 0.05;
        b.vy -= dy * f * 0.05;
      }
    }
    for (const [i, j] of links) {
      const a = pos[i]!;
      const b = pos[j]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const f = ((d - k) / d) * 0.06;
      a.vx += dx * f;
      a.vy += dy * f;
      b.vx -= dx * f;
      b.vy -= dy * f;
    }
    for (const p of pos) {
      p.vx += (w / 2 - p.x) * 0.004;
      p.vy += (h / 2 - p.y) * 0.004;
      p.x = Math.min(w - 40, Math.max(40, p.x + p.vx * cool));
      p.y = Math.min(h - 30, Math.max(14, p.y + p.vy * cool));
      p.vx *= 0.5;
      p.vy *= 0.5;
    }
  }
  return { pos, links };
}

export interface NetworkGraphCardProps {
  data?: NetworkGraphData;
  title?: string;
  className?: string;
}

export function NetworkGraphCard({ data = NETWORK_DATA, title = "Service map", className }: NetworkGraphCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const graph = useMemo(() => (width ? layout(data, width, HEIGHT) : null), [data, width]);
  const degree = data.nodes.map((n) => data.links.filter((l) => l.includes(n.id)).length);
  const near = new Set<number>();
  if (active !== null && graph) {
    near.add(active);
    for (const [a, b] of graph.links) {
      if (a === active) near.add(b);
      if (b === active) near.add(a);
    }
  }
  const node = active !== null ? data.nodes[active] : undefined;

  return (
    <ChartCard
      title={node ? node.id : title}
      value={node ? `${degree[active!]} links` : `${data.nodes.length} services`}
      valueKey={active ?? "all"}
      caption={node ? `${data.groups[node.group]}: ${[...near].filter((i) => i !== active).map((i) => data.nodes[i]?.id).join(", ")}` : `${data.links.length} connections`}
      legend={data.groups.map((g, i) => ({ label: g, swatch: SERIES_SWATCH[i % 9]! }))}
      summary={`${title}: ${data.links.map(([a, b]) => `${a} to ${b}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="w-full" style={{ height: HEIGHT }} onMouseLeave={() => setActive(null)}>
        {graph && (
          <svg aria-hidden width={width} height={HEIGHT}>
            {graph.links.map(([a, b], i) => {
              const p = graph.pos[a]!;
              const q = graph.pos[b]!;
              const on = active !== null && (a === active || b === active);
              return (
                <motion.line
                  key={i}
                  stroke={on ? seriesColor((data.nodes[active!]?.group ?? 0) + 1) : chartColors.comparison}
                  strokeWidth={on ? 2 : 1}
                  initial={m.reduce ? false : { x1: width / 2, y1: HEIGHT / 2, x2: width / 2, y2: HEIGHT / 2, opacity: 0 }}
                  animate={{ x1: p.x, y1: p.y, x2: q.x, y2: q.y, opacity: active === null || on ? 1 : 0.25 }}
                  transition={m.enterHover()}
                />
              );
            })}
            {data.nodes.map((n, i) => {
              const p = graph.pos[i]!;
              const r = 5 + Math.sqrt(degree[i]!) * 3;
              return (
                <motion.g
                  key={n.id}
                  initial={m.reduce ? false : { x: width / 2, y: HEIGHT / 2, opacity: 0 }}
                  animate={{ x: p.x, y: p.y, opacity: active === null || near.has(i) ? 1 : 0.3 }}
                  transition={m.enterHover(i, 0.02)}
                  onMouseEnter={() => setActive(i)}
                >
                  <circle r={r} fill={seriesColor(n.group + 1)} stroke={chartColors.surface} strokeWidth={2} />
                  <text y={r + 11} textAnchor="middle" className="pointer-events-none fill-fg-secondary text-caption">
                    {n.id}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
