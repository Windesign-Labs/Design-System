"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Avatar } from "../../components/avatar/avatar";
import { ChartCard } from "../shared/chart-card";
import { useChartMotion } from "../shared/chart-kit";

/**
 * Organization Chart: people in a tree, each as a small card with an
 * avatar, name and role, joined by elbow lines. Levels fade in from the top
 * down. Hovering a person highlights their reporting line. Scrolls sideways
 * when the tree is wider than the card.
 */

export interface OrgPerson {
  id: string;
  name: string;
  role: string;
  manager?: string;
}

export const ORG_DATA: OrgPerson[] = [
  { id: "ceo", name: "Riya Kapoor", role: "Chief executive" },
  { id: "cto", name: "Daniel Osei", role: "Technology", manager: "ceo" },
  { id: "cpo", name: "Mei Tanaka", role: "Product", manager: "ceo" },
  { id: "coo", name: "Lucas Moreau", role: "Operations", manager: "ceo" },
  { id: "e1", name: "Aisha Bello", role: "Platform lead", manager: "cto" },
  { id: "e2", name: "Tom Becker", role: "Apps lead", manager: "cto" },
  { id: "p1", name: "Sara Lind", role: "Design lead", manager: "cpo" },
  { id: "p2", name: "Arjun Rao", role: "Research", manager: "cpo" },
  { id: "o1", name: "Nina Petrov", role: "Finance", manager: "coo" },
  { id: "o2", name: "Omar Haddad", role: "People", manager: "coo" },
];

const NODE_W = 160;
const NODE_H = 56;
const GAP_X = 16;
const GAP_Y = 44;
const HANG = 20;

export interface OrgChartCardProps {
  data?: OrgPerson[];
  title?: string;
  className?: string;
}

export function OrgChartCard({ data = ORG_DATA, title = "Leadership team", className }: OrgChartCardProps) {
  const m = useChartMotion();
  const [active, setActive] = useState<string | null>(null);

  const { nodes, width, height } = useMemo(() => {
    const kids = (id?: string) => data.filter((p) => p.manager === id);
    const placed = new Map<string, { x: number; y: number; depth: number; hanging: boolean }>();
    let cursor = 0;
    let bottom = 0;
    // A manager whose reports have no reports of their own gets them hanging
    // in a column below it, which keeps wide teams narrow. Otherwise a manager
    // sits centred over its reports.
    const place = (p: OrgPerson, depth: number, y: number): number => {
      const children = kids(p.id);
      let x: number;
      if (children.length > 0 && children.every((c) => kids(c.id).length === 0)) {
        x = cursor;
        cursor += NODE_W + HANG + GAP_X;
        children.forEach((c, i) => {
          const cy = y + NODE_H + GAP_Y + i * (NODE_H + 10);
          placed.set(c.id, { x: x + HANG, y: cy, depth: depth + 1, hanging: true });
          bottom = Math.max(bottom, cy + NODE_H);
        });
      } else if (children.length === 0) {
        x = cursor;
        cursor += NODE_W + GAP_X;
      } else {
        const xs = children.map((c) => place(c, depth + 1, y + NODE_H + GAP_Y));
        x = (xs[0]! + xs[xs.length - 1]!) / 2;
      }
      placed.set(p.id, { x, y, depth, hanging: false });
      bottom = Math.max(bottom, y + NODE_H);
      return x;
    };
    kids(undefined).forEach((r) => place(r, 0, 0));
    return { nodes: placed, width: cursor - GAP_X, height: bottom };
  }, [data]);

  // The hovered person and everyone above them.
  const line = new Set<string>();
  for (let id = active ?? undefined; id; id = data.find((p) => p.id === id)?.manager) line.add(id);
  const person = data.find((p) => p.id === active);
  const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

  return (
    <ChartCard
      title={person ? person.name : title}
      value={person ? person.role : `${data.length} people`}
      valueKey={active ?? "all"}
      caption={person ? `${line.size - 1} levels below the top` : "Hover a person to trace their reporting line"}
      summary={`${title}: ${data.map((p) => `${p.name}, ${p.role}${p.manager ? `, reports to ${data.find((x) => x.id === p.manager)?.name}` : ""}`).join("; ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div className="scrollbar-thin overflow-x-auto pb-1" onMouseLeave={() => setActive(null)}>
        <div className="relative mx-auto" style={{ width, height }}>
          <svg aria-hidden width={width} height={height} className="absolute inset-0">
            {data.map((p) => {
              const a = nodes.get(p.id);
              const b = p.manager ? nodes.get(p.manager) : undefined;
              if (!a || !b) return null;
              const midY = b.y + NODE_H + GAP_Y / 2;
              const on = line.has(p.id);
              // Hanging reports join a spine down the manager's start side.
              const d = a.hanging
                ? `M${b.x + HANG / 2},${b.y + NODE_H} V${a.y + NODE_H / 2} H${a.x}`
                : `M${b.x + NODE_W / 2},${b.y + NODE_H} V${midY} H${a.x + NODE_W / 2} V${a.y}`;
              return (
                <motion.path
                  key={p.id}
                  d={d}
                  fill="none"
                  stroke={on ? "var(--ds-color-chart-1)" : "var(--ds-color-border-control)"}
                  strokeWidth={on ? 2 : 1.25}
                  initial={m.reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={m.enter(a.depth, 0.18)}
                />
              );
            })}
          </svg>
          {data.map((p, i) => {
            const pos = nodes.get(p.id);
            if (!pos) return null;
            return (
              <motion.div
                key={p.id}
                className="absolute flex items-center gap-2 rounded-xl bg-surface py-2 ps-2 pe-3 shadow-hairline transition-shadow duration-(--ds-motion-duration-base) motion-reduce:transition-none"
                style={{ left: pos.x, top: pos.y, width: NODE_W, height: NODE_H }}
                initial={m.reduce ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: active === null || line.has(p.id) ? 1 : 0.45, y: 0 }}
                transition={m.enterHover(pos.depth, 0.18)}
                onMouseEnter={() => setActive(p.id)}
              >
                <Avatar size="sm" initials={initials(p.name)} color={(["blue", "lime", "pink", "neutral"] as const)[i % 4]} />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-body-sm-strong text-fg" title={p.name}>
                    {p.name}
                  </span>
                  <span className="truncate text-caption text-fg-secondary" title={p.role}>
                    {p.role}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
}
