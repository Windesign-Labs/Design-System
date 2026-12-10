import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon, CardTitle, MinusIcon, SmoothHeight, cx, duration, seriesColor as systemSeries } from "@agenticuix/react";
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

/* Cedar's colours. Data marks take the system's nine series colours, in Cedar's
   own order so the bright ones lead: violet, orange, sky, pink, amber, green.
   Everything that is decoration (icon tiles, pictures, the cover) takes the pop
   colours, each bright fill with its own ink. */
const ORDER = [3, 2, 4, 5, 7, 6, 1, 8, 9];
export const seriesColor = (n: number) => systemSeries(ORDER[(((n - 1) % 9) + 9) % 9]!);

export type Pop = "pink" | "orange" | "yellow" | "lime" | "cyan" | "violet";
export const POPS: Pop[] = ["pink", "orange", "yellow", "lime", "cyan", "violet"];
/** The bright fill with its ink, and the soft tint with its text. */
export const POP: Record<Pop, { solid: string; soft: string }> = {
  pink: { solid: "bg-pop-pink text-on-pop-pink", soft: "bg-pop-pink-soft text-pop-pink-text" },
  orange: { solid: "bg-pop-orange text-on-pop-orange", soft: "bg-pop-orange-soft text-pop-orange-text" },
  yellow: { solid: "bg-pop-yellow text-on-pop-yellow", soft: "bg-pop-yellow-soft text-pop-yellow-text" },
  lime: { solid: "bg-pop-lime text-on-pop-lime", soft: "bg-pop-lime-soft text-pop-lime-text" },
  cyan: { solid: "bg-pop-cyan text-on-pop-cyan", soft: "bg-pop-cyan-soft text-pop-cyan-text" },
  violet: { solid: "bg-pop-violet text-on-pop-violet", soft: "bg-pop-violet-soft text-pop-violet-text" },
};
/** The pop colour nearest each of Cedar's series, so a tile sits with the chart it stands for. */
const SERIES_POP: Pop[] = ["violet", "orange", "cyan", "pink", "yellow", "lime", "cyan", "pink", "orange"];
export const popOf = (series: number) => SERIES_POP[(((series - 1) % 9) + 9) % 9]!;

const hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0; return h; };
/** A stand-in picture: two pop colours and a light patch, always the same for one name. */
export function popArt(name: string) {
  let h = hash(name);
  const next = () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return h / 4294967296; };
  const a = Math.floor(next() * POPS.length), b = (a + 1 + Math.floor(next() * (POPS.length - 1))) % POPS.length;
  const fill = (i: number) => `var(--ds-color-pop-${POPS[i]}-solid)`;
  return [
    `radial-gradient(circle at ${Math.round(next() * 100)}% ${Math.round(next() * 60)}%, color-mix(in srgb, ${fill(a)} 45%, var(--ds-color-white)) 0%, transparent 55%)`,
    `linear-gradient(${Math.round(next() * 360)}deg, ${fill(a)}, ${fill(b)})`,
  ].join(", ");
}

/** An icon on a bright pop tile: the same fill in light and dark. `soft` is the quiet form, for something switched off. */
export function Tile({ icon: Icon, series, pop = popOf(series ?? 1), soft, size = "md" }: { icon: IconComponent; series?: number; pop?: Pop; soft?: boolean; size?: "sm" | "md" }) {
  return (
    <span aria-hidden className={cx("grid shrink-0 place-items-center", size === "sm" ? "size-8 rounded-control-xs" : "size-10 rounded-control-sm", soft ? POP[pop].soft : POP[pop].solid, HOVER)}>
      <Icon className={size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

/** The title row of a framed card: what it is on the left, its controls on the right. */
export function Head({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    // A longer figure can push the action onto a second line: the head eases to that height, and the card with it.
    <SmoothHeight innerClassName="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-3 pt-2.5 pb-3">
      <div className="flex max-w-full min-w-0 flex-auto flex-col gap-0.5">
        <CardTitle level={2} className="min-w-0 truncate text-body-sm text-fg-secondary">{title}</CardTitle>
        {children}
      </div>
      {action && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </SmoothHeight>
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
