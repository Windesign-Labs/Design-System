"use client";

import { useMemo, useState } from "react";
import { ChartCard, format, seriesColor } from "../shared/chart-card";
import { AnimatedArc, useChartMotion, useElementSize } from "../shared/chart-kit";

/**
 * Sunburst: a hierarchy as rings, the root in the middle and each level one
 * ring further out, with every slice as wide as its share. Click a slice to
 * make it the centre; click the centre to step back out. Slices sweep to
 * their new angles as the view changes.
 */

export interface SunburstNode {
  label: string;
  value?: number;
  children?: SunburstNode[];
}

/** Team headcount by department, group and squad. */
export const SUNBURST_DATA: SunburstNode = {
  label: "Company",
  children: [
    { label: "Engineering", children: [{ label: "Platform", children: [{ label: "Infra", value: 14 }, { label: "Data", value: 9 }] }, { label: "Product", children: [{ label: "Web", value: 18 }, { label: "Mobile", value: 11 }, { label: "Growth", value: 7 }] }, { label: "Security", value: 6 }] },
    { label: "Go to market", children: [{ label: "Sales", children: [{ label: "Enterprise", value: 12 }, { label: "Mid-market", value: 9 }] }, { label: "Marketing", value: 10 }, { label: "Success", value: 13 }] },
    { label: "Design", children: [{ label: "Product design", value: 8 }, { label: "Brand", value: 4 }, { label: "Research", value: 3 }] },
    { label: "Operations", children: [{ label: "Finance", value: 5 }, { label: "People", value: 6 }, { label: "Legal", value: 2 }] },
  ],
};

type Flat = { id: string; label: string; depth: number; value: number; start: number; end: number; color: number; parent: string | null };

const total = (n: SunburstNode): number => n.value ?? (n.children ?? []).reduce((s, c) => s + total(c), 0);

/** Every node with its angles, relative to `root`. */
function partition(root: SunburstNode, rootId: string, color: number): Flat[] {
  const out: Flat[] = [];
  const walk = (n: SunburstNode, id: string, depth: number, start: number, end: number, c: number, parent: string | null) => {
    out.push({ id, label: n.label, depth, value: total(n), start, end, color: c, parent });
    let a = start;
    const t = total(n) || 1;
    (n.children ?? []).forEach((child, i) => {
      const sweep = ((end - start) * total(child)) / t;
      walk(child, `${id}/${child.label}`, depth + 1, a, a + sweep, depth === 0 ? i + 1 : c, id);
      a += sweep;
    });
  };
  walk(root, rootId, 0, 0, 360, color, null);
  return out;
}

function find(n: SunburstNode, path: string[]): SunburstNode {
  const [head, ...rest] = path;
  if (!head) return n;
  const child = n.children?.find((c) => c.label === head);
  return child ? find(child, rest) : n;
}

const MAX = 320;

export interface SunburstChartCardProps {
  data?: SunburstNode;
  title?: string;
  unit?: string;
  className?: string;
}

export function SunburstChartCard({ data = SUNBURST_DATA, title = "Headcount", unit = "people", className }: SunburstChartCardProps) {
  const m = useChartMotion();
  const [ref, { width }] = useElementSize();
  const [path, setPath] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const root = find(data, path);
  // Keep the top-level colour of the branch we zoomed into.
  const topIndex = path[0] ? (data.children?.findIndex((c) => c.label === path[0]) ?? 0) + 1 : 0;
  const rootId = [data.label, ...path].join("/");
  const nodes = useMemo(() => partition(root, rootId, topIndex), [root, rootId, topIndex]);
  const depth = Math.max(...nodes.map((n) => n.depth));
  const size = Math.min(width, MAX);
  const c = size / 2;
  const ring = (c - 4) / (depth + 0.6);
  const hit = nodes.find((n) => n.id === active);
  const rootValue = total(root);

  return (
    <ChartCard
      title={hit && hit.depth > 0 ? hit.label : path.length ? `${title}: ${root.label}` : title}
      value={`${hit ? hit.value : rootValue} ${unit}`}
      valueKey={`${rootId}-${active}`}
      caption={hit && hit.depth > 0 ? `${format.percent(hit.value / rootValue)} of ${root.label}` : path.length ? "Click the centre to step out" : "Click a slice to zoom in"}
      summary={`${title} by department: ${(data.children ?? []).map((d) => `${d.label} ${total(d)}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div ref={ref} className="flex w-full justify-center" onMouseLeave={() => setActive(null)}>
        {size > 0 && (
          <svg aria-hidden width={size} height={size}>
            {nodes.map((n) => {
              const inner = n.depth === 0 ? 0 : ring * (n.depth - 0.4);
              const outer = n.depth === 0 ? ring * 0.6 - 2 : ring * (n.depth + 0.6) - 2;
              const dim = active !== null && !active.startsWith(n.id) && !n.id.startsWith(active);
              const fill = n.depth === 0 ? "var(--ds-color-bg-surface)" : seriesColor(n.color);
              return (
                <AnimatedArc
                  key={n.id}
                  cx={c}
                  cy={c}
                  inner={inner}
                  outer={outer}
                  start={n.start}
                  end={n.end}
                  grow={m.reduce ? undefined : { end: n.start }}
                  arcTransition={m.enter(n.depth, 0.12)}
                  className={n.depth === 0 ? (path.length ? "cursor-pointer" : "") : nodes.some((x) => x.parent === n.id) ? "cursor-pointer" : ""}
                  fill={fill}
                  stroke="var(--ds-color-bg-sunken)"
                  strokeWidth={1.5}
                  initial={false}
                  animate={{ opacity: dim ? 0.3 : n.depth <= 1 ? 1 : 1 - (n.depth - 1) * 0.22 }}
                  transition={m.hover}
                  onMouseEnter={() => setActive(n.id)}
                  onClick={() => {
                    if (n.depth === 0) setPath((p) => p.slice(0, -1));
                    else if (nodes.some((x) => x.parent === n.id)) setPath(n.id.split("/").slice(1));
                  }}
                />
              );
            })}
            <text x={c} y={c - 6} textAnchor="middle" className="pointer-events-none fill-fg text-body-sm-strong">
              {root.label}
            </text>
            <text x={c} y={c + 12} textAnchor="middle" className="pointer-events-none fill-fg-secondary text-caption tabular-nums">
              {rootValue}
            </text>
          </svg>
        )}
      </div>
    </ChartCard>
  );
}
