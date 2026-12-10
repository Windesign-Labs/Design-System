import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon, CardTitle, MinusIcon, cx, duration, seriesColor } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";

/** Colour and wash ease in and out; nothing snaps. */
export const HOVER = "transition-[background-color,color,box-shadow] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
/** A view that is replaced fades and softens, then the new one comes in. */
export const FADE = "transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-glide motion-reduce:transition-none";
export const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
export const DRAW = duration.move * 1000;

/** True while the first paint shows skeletons in place of data. */
export const Loading = createContext(false);
export const useLoading = () => useContext(Loading);

/* Shows `value` after the old view has faded out, so a swap cross-fades instead of snapping. */
export function useSwap<T>(value: T) {
  const [shown, setShown] = useState(value);
  const leaving = !Object.is(value, shown);
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setShown(value), duration.base * 1000);
    return () => window.clearTimeout(t);
  }, [value, leaving]);
  return [shown, leaving] as const;
}
/** True while the window matches a media query. */
export function useWide(query: string) {
  const [wide, setWide] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return wide;
}

export const swapClass = (leaving: boolean) => cx(FADE, leaving ? "opacity-0 blur-enter" : "opacity-100 blur-none");

const params = new URLSearchParams(location.search);
/** ?scale=1000 multiplies every amount and ?long stretches labels, to test real data. */
export const SCALE = Number(params.get("scale")) || 1;
export const LONG = params.has("long");

const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const USD_SHORT = { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
const SHORT = { notation: "compact", maximumFractionDigits: 1 } as const;
export const isBig = (n: number) => Math.abs(n) >= 1_000_000;
export const moneyFormat = (n: number) => (isBig(n) ? USD_SHORT : USD);
export const numFormat = (n: number) => (isBig(n) ? SHORT : {});
export const money = (n: number) => new Intl.NumberFormat("en-US", moneyFormat(n)).format(n);
export const shortMoney = (n: number) => new Intl.NumberFormat("en-US", USD_SHORT).format(n);
export const num = (n: number) => new Intl.NumberFormat("en-US", numFormat(n)).format(n);

/** A change against the last period: green up, red down, grey when flat, always with a word for screen readers. */
export function Change({ value, invert = false, className }: { value: number; invert?: boolean; className?: string }) {
  const flat = Math.abs(value) < 0.005;
  const good = invert ? value < 0 : value > 0;
  const Icon = flat ? MinusIcon : value > 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-0.5 text-caption font-semibold tabular-nums",
        flat ? "text-fg-tertiary" : good ? "text-status-success-text" : "text-status-danger-text",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">{flat ? "no change" : value > 0 ? "up" : "down"}</span>
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

/** An icon on a soft tile of one series colour: the same hue in light and dark. */
export function Tile({ icon: Icon, series, size = "md" }: { icon: IconComponent; series: number; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cx("grid shrink-0 place-items-center", size === "sm" ? "size-8 rounded-control-xs" : "size-10 rounded-control-sm")}
      style={{ background: `color-mix(in oklch, ${seriesColor(series)} 16%, transparent)`, color: seriesColor(series) }}
    >
      <Icon className={size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

/** The title row of a framed card: what it is on the left, its controls on the right. */
export function Head({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-3 pt-2.5 pb-3">
      <div className="flex max-w-full min-w-0 flex-auto flex-col gap-0.5">
        <CardTitle level={2} className="min-w-0 truncate text-body-sm text-fg-secondary">{title}</CardTitle>
        {children}
      </div>
      {action && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

/** The buckets a money chart can be read in. */
export type Period = "weekly" | "monthly" | "yearly";
export const PERIODS: { id: Period; label: string }[] = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export const TICK = { fill: "var(--ds-color-text-tertiary)", fontSize: 12 };
export const GRID = { vertical: false, stroke: "var(--ds-color-border-default)", strokeDasharray: "3 4" } as const;
export const ACTIVE_DOT = { r: 4, strokeWidth: 2, stroke: "var(--ds-color-bg-surface)" };
export const CURSOR = { stroke: "var(--ds-color-border-control)", strokeDasharray: "3 3" };
export const BAR_CURSOR = { fill: "color-mix(in oklch, var(--ds-color-text-primary) 5%, transparent)" };
