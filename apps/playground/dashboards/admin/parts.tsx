import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon, Card, CardPanel, cx, duration, seriesColor } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import type { PageId } from "./data";

/** Colour and wash ease in and out; nothing snaps. */
export const HOVER = "transition-[background-color,color,box-shadow] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
/** A view that is replaced fades and softens, then the new one comes in. */
export const FADE = "transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-glide motion-reduce:transition-none";
export const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
export const DRAW = duration.move * 1000;

/** True while the first paint shows skeletons in place of data. */
export const Loading = createContext(false);
export const useLoading = () => useContext(Loading);

/** Go to another page of the template without a reload. */
export const Go = createContext<(page: PageId) => void>(() => {});
export const useGo = () => useContext(Go);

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
export const swapClass = (leaving: boolean) => cx(FADE, leaving ? "opacity-0 blur-enter" : "opacity-100 blur-none");

const USD = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const USD_CENTS = { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
const USD_SHORT = { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
export const isBig = (n: number) => Math.abs(n) >= 1_000_000;
export const moneyFormat = (n: number, cents = false) => (isBig(n) ? USD_SHORT : cents ? USD_CENTS : USD);
export const money = (n: number, cents = false) => new Intl.NumberFormat("en-US", moneyFormat(n, cents)).format(n);
export const shortMoney = (n: number) => new Intl.NumberFormat("en-US", USD_SHORT).format(n);
export const num = (n: number) => new Intl.NumberFormat("en-US", Math.abs(n) >= 1_000_000 ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(n);

/** A change against the last period: green up, red down, always with a word for screen readers. */
export function Delta({ value, tail, className = "text-caption" }: { value: number; tail?: string; className?: string }) {
  const Icon = value >= 0 ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={cx("flex min-w-0 items-center gap-1.5 text-fg-tertiary", className)}>
      <span className={cx("inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums", value >= 0 ? "text-status-success-text" : "text-status-danger-text")}>
        <Icon className="size-3.5" aria-hidden />
        <span className="sr-only">{value >= 0 ? "up" : "down"}</span>
        {Math.abs(value).toFixed(2)}%
      </span>
      {tail && <span className="truncate" title={tail}>{tail}</span>}
    </span>
  );
}

/** An icon on a soft tile of one series colour: the same hue in light and dark. */
export function Tile({ icon: Icon, series, size = "md", round = false }: { icon: IconComponent; series: number; size?: "sm" | "md" | "lg"; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center",
        size === "sm" ? "size-8" : size === "lg" ? "size-12" : "size-10",
        round ? "rounded-full" : size === "sm" ? "rounded-control-xs" : "rounded-control-sm",
      )}
      style={{ background: `color-mix(in oklch, ${seriesColor(series)} 16%, transparent)`, color: seriesColor(series) }}
    >
      <Icon className={size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5"} />
    </span>
  );
}

/** A framed card: its title in the shell, its content in the panel. The block every page is made of. */
export function Group({
  title, description, action, children, className, panelClassName, footer, level = 2,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  panelClassName?: string;
  footer?: ReactNode;
  level?: 2 | 3 | 4;
}) {
  const Heading = `h${level}` as const;
  return (
    <Card variant="framed" className={className}>
      {(title || action) && (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2">
          <div className="flex min-w-0 flex-1 flex-col">
            {title && <Heading className="truncate text-body-md-strong text-fg" title={typeof title === "string" ? title : undefined}>{title}</Heading>}
            {description && <p className="text-body-sm text-pretty text-fg-secondary">{description}</p>}
          </div>
          {action && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <CardPanel className={panelClassName}>{children}</CardPanel>
      {footer && <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">{footer}</div>}
    </Card>
  );
}

/** A demo inside a Group: a caption, then the thing itself. */
export function Sample({ label, children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 p-4">
      {label && <h3 className="text-caption text-fg-tertiary">{label}</h3>}
      <div className={cx("flex min-w-0 flex-wrap items-center gap-3", className)}>{children}</div>
    </div>
  );
}

/** One or two columns of Groups that share a row height. */
export function Columns({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("grid gap-4 lg:grid-cols-2", className)}>{children}</div>;
}

/** The first lines of a page, under its title. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className="max-w-3xl text-body-md text-pretty text-fg-secondary">{children}</p>;
}

/** A picture made here, from one series colour: stands in for a photo without borrowing one. */
export function Art({ series, className }: { series: number; className?: string }) {
  const c = seriesColor(series);
  return (
    <svg aria-hidden viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={cx("block size-full", className)}>
      <rect width="320" height="180" fill={c} opacity="0.14" />
      <circle cx="252" cy="36" r="72" fill={c} opacity="0.26" />
      <circle cx="70" cy="176" r="92" fill={c} opacity="0.18" />
      <rect x="128" y="52" width="92" height="92" rx="24" fill={c} opacity="0.6" transform="rotate(12 174 98)" />
    </svg>
  );
}

/** A titled run of things on the canvas: used where the things shown are cards themselves. */
export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-title-sm-strong text-fg">{title}</h2>
        {description && <p className="max-w-3xl text-body-sm text-pretty text-fg-secondary">{description}</p>}
      </div>
      {children}
    </section>
  );
}
