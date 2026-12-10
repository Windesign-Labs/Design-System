import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatedNumber, Card, CardPanel, CardTitle, SegmentedControl, SegmentedControlItem, Select, SelectItem, cx, toast } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { Change, HOVER, Tile, numFormat, swapClass, useSwap, seriesColor } from "./parts";

/* Parts the pages share: the header's action slot, KPI rows, figures, rings and heat grids. */

/** Where a page puts its own buttons: the end of the page header. */
export const ActionSlot = createContext<HTMLElement | null>(null);
export function PageActions({ children }: { children: ReactNode }) {
  const slot = useContext(ActionSlot);
  return slot ? createPortal(children, slot) : null;
}

export const BIG = "block min-w-0 truncate text-display-sm tabular-nums text-fg";
const format = (n: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat("en-US", options ?? numFormat(n)).format(n);

/** The big number at the head of a card, with its change. */
export function Figure({ value, options, change, invert, note, className }: { value: number; options?: Intl.NumberFormatOptions; change?: number; invert?: boolean; note?: string; className?: string }) {
  return (
    <span className={cx("flex min-w-0 flex-wrap items-baseline gap-x-2.5", className)}>
      <span className={BIG} title={format(value, options)}><AnimatedNumber value={value} format={options ?? numFormat(value)} /></span>
      {change !== undefined && <Change value={change} invert={invert} />}
      {note && <span className="truncate text-caption text-fg-tertiary">{note}</span>}
    </span>
  );
}

export type KpiItem = { label: string; value: number; change?: number; note?: string; icon: IconComponent; series: number; options?: Intl.NumberFormatOptions; invert?: boolean };

/** One framed card of four numbers, each on its own panel. */
export function KpiRow({ items }: { items: KpiItem[] }) {
  return (
    <Card variant="framed">
      <div className="grid grid-cols-2 gap-1 lg:grid-cols-4">
        {items.map((k) => (
          <CardPanel key={k.label} className={cx("flex min-w-0 flex-col gap-4 p-4", HOVER)}>
            <Tile icon={k.icon} series={k.series} />
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="truncate text-body-sm text-fg-secondary" title={k.label}>{k.label}</h2>
              <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
                <span className="block min-w-0 truncate text-title-lg-strong tabular-nums text-fg" title={format(k.value, k.options)}><AnimatedNumber value={k.value} format={k.options ?? numFormat(k.value)} /></span>
                {k.change !== undefined && <Change value={k.change} invert={k.invert} />}
                {k.note && <span className="truncate text-caption text-fg-tertiary" title={k.note}>{k.note}</span>}
              </span>
            </div>
          </CardPanel>
        ))}
      </div>
    </Card>
  );
}

/** A small Select in a card's head that picks the span its chart covers. */
export function useSpan<T extends string>(label: string, spans: readonly { id: T; label: string }[]) {
  const [span, setSpan] = useState<T>(spans[0]!.id);
  const [shown, leaving] = useSwap(span);
  const select = (
    <Select aria-label={label} size="sm" className="w-36" selectedKey={span} onSelectionChange={(k) => k && setSpan(String(k) as T)}>
      {spans.map((s) => <SelectItem key={s.id} id={s.id}>{s.label}</SelectItem>)}
    </Select>
  );
  return { span: shown, at: spans.findIndex((s) => s.id === shown), leaving, select };
}

/** A steady scramble, so one sample series can stand in for another span without looking copied. */
export const mix = (i: number, salt: number) => {
  let x = Math.imul(i + 1, 2654435761) ^ Math.imul(salt, 40503);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return (x ^ (x >>> 16)) >>> 0;
};
export const vary = (values: number[], salt: number, by = 0.35) => (salt === 0 ? values : values.map((v, i) => Math.round(v * (1 - by / 2 + ((mix(i, salt) % 1000) / 1000) * by))));

/** What each colour in a chart stands for, as small ruled tiles under it. */
export function Legend({ items, className }: { items: { label: string; value?: string; series: number }[]; className?: string }) {
  return (
    <ul className={cx("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}>
      {items.map((item) => (
        <li key={item.label} className="flex min-w-0 flex-col gap-0.5 rounded-item border border-line px-3 py-2">
          <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-secondary">
            <span aria-hidden className="size-2 shrink-0 rounded-xs" style={{ background: seriesColor(item.series) }} />
            <span className="truncate" title={item.label}>{item.label}</span>
          </span>
          {item.value && <span className="truncate text-body-sm-strong tabular-nums text-fg" title={item.value}>{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

const RING_TRACK = "var(--ds-color-chart-track)";

/** Rings inside one another, each filled as far as its value: the first is the outermost. */
export function Rings({ rings, label, stroke = 9, gap = 3, className, children }: { rings: { value: number; series: number }[]; label: string; stroke?: number; gap?: number; className?: string; children?: ReactNode }) {
  return (
    <span className={cx("relative grid aspect-square place-items-center", className)} role="img" aria-label={label}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        {rings.map((ring, i) => {
          const r = 60 - stroke / 2 - i * (stroke + gap);
          const around = 2 * Math.PI * r;
          return (
            <g key={i} fill="none" strokeWidth={stroke} strokeLinecap="round">
              <circle cx="60" cy="60" r={r} stroke={RING_TRACK} />
              <circle
                cx="60"
                cy="60"
                r={r}
                stroke={seriesColor(ring.series)}
                strokeDasharray={around}
                strokeDashoffset={around * (1 - Math.max(0, Math.min(1, ring.value)))}
                className="transition-[stroke-dashoffset] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
              />
            </g>
          );
        })}
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}

/** A grid of days, seven to a column, each shaded by how much happened. */
export function Heat({ values, series, label, describe, summary, className }: { values: number[]; series: number; label: string; describe: (index: number) => string; summary: string; className?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const [shown, leaving] = useSwap(values);
  const max = useMemo(() => Math.max(1, ...shown), [shown]);
  const shade = useMemo(() => [0, 28, 52, 76, 100].map((pct) => (pct === 0 ? RING_TRACK : `color-mix(in oklch, ${seriesColor(series)} ${pct}%, ${RING_TRACK})`)), [series]);
  const level = (v: number) => (v === 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <p key={hover ?? "all"} className="animate-reveal truncate text-caption tabular-nums text-fg-secondary">{hover !== null && shown[hover] !== undefined ? describe(hover) : summary}</p>
      <div className={swapClass(leaving)} role="img" aria-label={label}>
        <div aria-hidden className="grid grid-flow-col grid-rows-7 gap-1 auto-cols-fr" onMouseLeave={() => setHover(null)}>
          {shown.map((v, i) => (
            <span
              key={i}
              onMouseEnter={() => setHover(i)}
              className={cx("aspect-square rounded-xs outline-offset-1 transition-[outline-color,background-color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none", hover === i ? "outline-2 outline-fg" : "outline-2 outline-transparent")}
              style={{ background: shade[level(v)] }}
            />
          ))}
        </div>
      </div>
      <div aria-hidden className="flex items-center justify-end gap-1.5 text-caption text-fg-tertiary">
        Less
        {shade.map((c) => <span key={c} className="size-3 rounded-xs" style={{ background: c }} />)}
        More
      </div>
    </div>
  );
}

/** A label over a value, for the short facts in a card's shell. */
export function Facts({ items, className }: { items: { label: string; value: string }[]; className?: string }) {
  return (
    <dl className={cx("grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4", className)}>
      {items.map((f) => (
        <div key={f.label} className="flex min-w-0 flex-col-reverse">
          <dt className="truncate text-caption text-fg-tertiary" title={f.label}>{f.label}</dt>
          <dd className="truncate text-body-md-strong tabular-nums text-fg" title={f.value}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A settings group: a framed card with a title, a line about it, and its rows on one panel. */
export function Section({ title, note, action, footer, children, className, panelClassName }: { title: string; note?: string; action?: ReactNode; footer?: ReactNode; children: ReactNode; className?: string; panelClassName?: string }) {
  return (
    <Card variant="framed" className={className}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-3 pt-2.5 pb-3">
        <div className="flex max-w-full min-w-0 flex-auto flex-col gap-0.5">
          <CardTitle level={2} className="min-w-0 truncate text-body-md-strong text-fg">{title}</CardTitle>
          {note && <p className="text-body-sm text-pretty text-fg-secondary">{note}</p>}
        </div>
        {action && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      <CardPanel className={cx("flex flex-1 flex-col", panelClassName ?? "px-4")}>{children}</CardPanel>
      {footer && <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-2">{footer}</div>}
    </Card>
  );
}

/** One line of a settings group: what it is on the left, its value or control on the right. */
export function Row({ label, note, children, stack = false }: { label: ReactNode; note?: ReactNode; children?: ReactNode; stack?: boolean }) {
  return (
    <div className={cx("flex min-w-0 gap-x-6 gap-y-2 border-line py-3.5 not-first:border-t", stack ? "flex-col" : "flex-wrap items-center justify-between")}>
      <div className="flex min-w-0 flex-auto flex-col gap-0.5">
        <span className="text-body-md-strong text-fg">{label}</span>
        {note && <span className="text-body-sm text-pretty text-fg-secondary">{note}</span>}
      </div>
      {children && <div className={cx("flex max-w-full min-w-0 items-center gap-2", stack ? "flex-wrap" : "shrink-0 flex-wrap justify-end")}>{children}</div>}
    </div>
  );
}

/** Says that a sample action went through without pretending anything was stored. */
export const sample = (title: string) => toast.success(title, { description: "This is a sample, so nothing was really changed." });

/** A small sliding choice between a few named views. */
export function Seg<T extends string>({ label, value, onChange, items, fill }: { label: string; value: T; onChange: (next: T) => void; items: readonly { id: T; label: string }[]; fill?: boolean }) {
  return (
    <SegmentedControl aria-label={label} size="sm" fill={fill} selectedKeys={[value]} onSelectionChange={(k) => { const next = [...k][0]; if (next) onChange(next as T); }}>
      {items.map((item) => <SegmentedControlItem key={item.id} id={item.id}>{item.label}</SegmentedControlItem>)}
    </SegmentedControl>
  );
}
