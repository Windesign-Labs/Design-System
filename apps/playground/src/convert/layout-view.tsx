import { useId, useMemo } from "react";
import { Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Sector, Tooltip, XAxis, YAxis } from "recharts";
import type { PieSectorShapeProps } from "recharts";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Card,
  CardHeader,
  CardPanel,
  ChartTooltip,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  chartColors,
  cx,
  quietAxis,
  seriesColor,
  useMarkFocus,
} from "@agenticuix/react";
import type { Block, Layout, Metric, Series } from "../../../convert-api/layout-schema.mjs";

/**
 * Draws a Layout (what the vision model read from a screenshot) with Agentic DS
 * parts only. No AI runs here: the same layout always draws the same page.
 */

const SPAN = { 1: "lg:col-span-2", 2: "lg:col-span-4", 3: "lg:col-span-6" } as const;

export function LayoutView({ layout, className }: { layout: Layout; className?: string }) {
  return (
    <div className={cx("flex min-h-full bg-canvas text-fg", className)} data-shape="cawar">
      {layout.nav && (
        <nav aria-label={`${layout.product} navigation`} className="hidden w-48 shrink-0 flex-col gap-1 border-e border-line px-3 py-5 md:flex">
          <p className="mb-3 px-3 text-body-md-strong">{layout.product}</p>
          {layout.nav.items.map((item, i) => (
            <span
              key={`${item}-${i}`}
              aria-current={i === layout.nav!.active ? "page" : undefined}
              className={cx(
                "rounded-control-md px-3 py-2 text-body-sm transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out",
                i === layout.nav!.active ? "bg-muted text-fg ring ring-inset ring-line-field" : "text-fg-secondary hover:bg-fg/5 hover:text-fg",
              )}
            >
              {item}
            </span>
          ))}
        </nav>
      )}
      <main className="flex min-w-0 flex-1 flex-col gap-8 p-5 sm:p-6">
        <h1 className="text-title-sm-emphasis">{layout.title}</h1>
        {layout.sections.map((section, s) => (
          <section key={s} className="flex flex-col gap-3" aria-label={section.title || undefined}>
            {section.title && <h2 className="text-headline-emphasis">{section.title}</h2>}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
              {section.blocks.map((block, b) => (
                <div key={b} className={cx("flex min-w-0 animate-reveal", SPAN[block.span])} style={{ animationDelay: `${(s * 3 + b) * 50}ms` }}>
                  <BlockView block={block} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "kpis":
      return <KpiCard block={block} />;
    case "line":
      return (
        <Frame title={block.title}>
          {block.value && <p className="px-4 pt-4 text-title-lg-strong tabular-nums">{block.value}</p>}
          <LineArea labels={block.labels} series={block.series} />
          <Legend series={block.series} />
        </Frame>
      );
    case "bar":
      return (
        <Frame title={block.title}>
          <BarsChart labels={block.labels} values={block.values} />
        </Frame>
      );
    case "donut":
      return (
        <Frame title={block.title}>
          <Donut slices={block.slices} />
        </Frame>
      );
    case "table":
      return (
        <Frame title={block.title}>
          <Table aria-label={block.title || "Table"} size="sm">
            <TableHeader>
              {block.columns.map((column, i) => (
                <TableColumn key={i} isRowHeader={i === 0}>
                  {column}
                </TableColumn>
              ))}
            </TableHeader>
            <TableBody>
              {block.rows.map((row, r) => (
                <TableRow key={r}>
                  {row.map((cell, c) => (
                    <TableCell key={c}>{cell}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Frame>
      );
    case "list":
      return (
        <Frame title={block.title}>
          <RankedList columns={block.columns} items={block.items} />
        </Frame>
      );
    case "stat":
      return (
        <Frame title={block.title}>
          <div className="flex flex-1 flex-col justify-center gap-1 p-5">
            <p className="text-display-sm tabular-nums">{block.value}</p>
            {block.caption && <p className="text-body-sm text-fg-secondary">{block.caption}</p>}
          </div>
        </Frame>
      );
    case "empty":
      return (
        <Frame title={block.title}>
          <EmptyState size="sm" title={block.title ? "Nothing here yet" : block.text} description={block.title ? block.text : undefined} className="flex-1 justify-center py-8" />
        </Frame>
      );
    case "text":
      return (
        <Frame title={block.title}>
          <p className="p-5 text-body-md text-fg-secondary">{block.text}</p>
        </Frame>
      );
  }
}

/** Sentence case for the SHOUTED titles dashboards love. */
const tidy = (text: string) => (text && text === text.toUpperCase() && /[A-Z]/.test(text) ? text.charAt(0) + text.slice(1).toLowerCase() : text);

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card variant="framed" className="flex w-full min-w-0 flex-col">
      {title && <CardHeader title={<span className="truncate" title={title}>{tidy(title)}</span>} className="px-4 pt-3 pb-3" />}
      <CardPanel className="flex flex-col">{children}</CardPanel>
    </Card>
  );
}

function Delta({ metric }: { metric: Metric }) {
  if (!metric.delta || metric.delta === "-") return <span className="text-caption text-fg-tertiary">No change</span>;
  const Icon = metric.trend === "down" ? ArrowDownIcon : ArrowUpIcon;
  const tone = metric.trend === "down" ? "text-status-danger-fg" : metric.trend === "up" ? "text-status-success-fg" : "text-fg-tertiary";
  return (
    <span className={cx("inline-flex items-center gap-0.5 text-micro-emphasis tabular-nums", tone)}>
      {metric.trend !== "flat" && <Icon aria-hidden className="size-3" />}
      {metric.delta.replace(/^[-+−↑↓]\s*/, "")}
    </span>
  );
}

function KpiCard({ block }: { block: Extract<Block, { type: "kpis" }> }) {
  return (
    <Card variant="framed" className="flex w-full min-w-0 flex-col">
      {block.title && <CardHeader title={tidy(block.title)} className="px-4 pt-3 pb-3" />}
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {block.items.map((metric, i) => (
          <div key={i} className={cx("flex min-w-0 flex-col gap-1 rounded-control-md px-3 py-3", i === 0 && "bui-card-inset bg-surface ring ring-inset ring-line")}>
            <span className="truncate text-body-sm text-fg-secondary" title={metric.label}>
              {metric.label}
            </span>
            <span className="text-title-md-strong tabular-nums">{metric.value}</span>
            <Delta metric={metric} />
          </div>
        ))}
      </div>
      {block.series.length > 0 && (
        <CardPanel className="mt-1 flex flex-col">
          <LineArea labels={block.labels} series={block.series} />
          <Legend series={block.series} />
        </CardPanel>
      )}
    </Card>
  );
}

function LineArea({ labels, series }: { labels: string[]; series: Series[] }) {
  const gradient = useId().replace(/:/g, "");
  const length = Math.max(...series.map((s) => s.points.length));
  const data = Array.from({ length }, (_, i) => {
    const row: Record<string, string | number> = { label: labels[i] ?? String(i + 1) };
    series.forEach((s, n) => (row[`s${n}`] = s.points[i] ?? 0));
    return row;
  });
  return (
    <div className="h-56 px-2 pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 6, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={seriesColor(4)} stopOpacity={0.25} />
              <stop offset="100%" stopColor={seriesColor(4)} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} interval="preserveStartEnd" />
          <YAxis {...quietAxis} width={40} tickCount={4} />
          <Tooltip cursor={{ stroke: chartColors.cursor, strokeDasharray: "4 4" }} content={(props) => <ChartTooltip {...props} />} />
          {series.map((s, n) =>
            n === 0 && !s.dashed ? (
              <Area key={n} type="monotone" dataKey={`s${n}`} name={s.name} stroke={seriesColor(4)} strokeWidth={2} fill={`url(#${gradient})`} animationDuration={600} />
            ) : (
              <Line key={n} type="monotone" dataKey={`s${n}`} name={s.name} stroke={s.dashed ? chartColors.neutral : seriesColor(n + 4)} strokeWidth={1.5} strokeDasharray={s.dashed ? "5 5" : undefined} dot={false} animationDuration={600} />
            ),
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function Legend({ series }: { series: Series[] }) {
  if (series.length < 2) return <div className="h-3" />;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 px-4 pt-2 pb-4 text-caption text-fg-secondary">
      {series.map((s, n) => (
        <li key={n} className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cx("h-0.5 w-4 rounded-full", s.dashed && "bg-transparent border-t-2 border-dashed border-fg-tertiary")} style={s.dashed ? undefined : { background: n === 0 ? seriesColor(4) : seriesColor(n + 4) }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

const BAR_RADIUS: [number, number, number, number] = [6, 6, 0, 0];
const drawSlice = (p: PieSectorShapeProps) => <Sector {...p} />;

function BarsChart({ labels, values }: { labels: string[]; values: number[] }) {
  const data = useMemo(() => labels.map((label, i) => ({ label, value: values[i] ?? 0 })), [labels, values]);
  // One bar at a time: the bar under the pointer stays lit and the rest fade back (motion.md 18).
  const focus = useMarkFocus(["value"]);
  return (
    <div className="bui-chart-card h-56 px-2 pt-4 pb-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 12, bottom: 0, left: 0 }} onMouseMove={focus.track} onMouseLeave={focus.leave}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
          <XAxis dataKey="label" {...quietAxis} tickMargin={10} interval="preserveStartEnd" />
          <YAxis {...quietAxis} width={40} tickCount={4} />
          <Tooltip cursor={false} content={(props) => <ChartTooltip {...props} />} />
          <Bar dataKey="value" name="Value" fill={seriesColor(4)} radius={BAR_RADIUS} animationDuration={600} onMouseEnter={focus.enter("value")} shape={focus.shape("value")} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Donut({ slices }: { slices: { label: string; value: number }[] }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  // The slice under the pointer stays lit and the rest fade back; the gaps never reset it (see useMarkFocus).
  const focus = useMarkFocus();
  const cells = useMemo(() => slices.map((_, i) => <Cell key={i} fill={seriesColor(i + 4)} />), [slices]);
  return (
    <div className="flex flex-col items-center gap-3 p-4 sm:flex-row">
      <div className="bui-chart-card size-36 shrink-0" onMouseLeave={focus.leave}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="none" animationDuration={600} onMouseEnter={focus.enter(null)} shape={focus.shape(null, { draw: drawSlice })}>
              {cells}
            </Pie>
            <Tooltip content={(props) => <ChartTooltip {...props} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-1.5 text-body-sm">
        {slices.map((s, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: seriesColor(i + 4) }} />
            <span className="min-w-0 flex-1 truncate" title={s.label}>
              {s.label}
            </span>
            <span className="shrink-0 tabular-nums text-fg-secondary">{total ? Math.round((s.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RankedList({ columns, items }: { columns: [string, string]; items: Metric[] }) {
  const values = items.map((item) => Number.parseFloat(item.value.replace(/[^\d.-]/g, "")) || 0);
  const max = Math.max(1, ...values);
  return (
    <div className="flex flex-col p-2">
      {(columns[0] || columns[1]) && (
        <div className="flex justify-between px-2 pt-1 pb-2 text-caption uppercase tracking-wide text-fg-tertiary">
          <span>{tidy(columns[0])}</span>
          <span>{tidy(columns[1])}</span>
        </div>
      )}
      <ul className="flex flex-col">
        {items.map((item, i) => (
          <li key={i} className="relative flex items-center gap-3 rounded-control-md px-2 py-2 transition-[background-color] duration-(--ds-motion-duration-moderate) ease-out hover:bg-fg/5">
            <span aria-hidden className="absolute inset-y-1 start-0 rounded-control-md bg-accent-600/8" style={{ width: `${(values[i]! / max) * 100}%` }} />
            <span className="relative min-w-0 flex-1 truncate text-body-sm" title={item.label}>
              {item.label}
            </span>
            <span className="relative shrink-0 text-body-sm-strong tabular-nums">{item.value}</span>
            <span className="relative w-14 shrink-0 text-end">
              <Delta metric={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
