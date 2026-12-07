"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps, RefObject } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { Transition } from "motion/react";
import { ToggleButton, ToggleButtonGroup } from "../../components/toggle-button/toggle-button";
import { duration, easing, effectDuration } from "../../motion/tokens";
import { cx } from "../../utils/cx";

/**
 * The motion and interaction every chart shares, so they all behave alike:
 *
 * - Series enter once: lines draw from the start, columns grow from the axis,
 *   slices sweep round, nodes fade and scale in (CHART_ENTER).
 * - Hovering a series or its legend item fades the others back (`dim`).
 * - Clicking a legend item hides or shows its series, and the rest re-scale.
 * - Everything else moves with the move token, and nothing moves at all when
 *   the reader asks for reduced motion.
 */

/** Entry animation for recharts series, in ms. */
export const CHART_ENTER_MS = effectDuration.reveal * 1000;
/** Entry animation for hand-drawn series (`motion` transition). */
export const CHART_ENTER = { duration: effectDuration.reveal, ease: easing.enter } as const;
/** State changes after entry: highlight, re-layout, swaps. */
export const CHART_MOVE = { duration: duration.move, ease: easing.glide } as const;
/**
 * Highlighting a part on hover: never delayed, so the part answers the
 * pointer at once, and eased in and out over 250ms so it never jumps. Use it
 * for opacity and colour changes, even on elements whose entry is staggered.
 * The CSS rule for recharts marks in base.css uses the same timing.
 */
export const CHART_HOVER = { duration: duration.slow, ease: easing.standard, delay: 0 } as const;
/** Opacity of a series that is not the one being looked at. */
export const DIM_OPACITY = 0.2;

/** The entry and move transitions, collapsed to instant under reduced motion. */
export function useChartMotion() {
  const reduce = useReducedMotion() ?? false;
  return useMemo(
    () => ({
      reduce,
      /** Delay-staggered entry for item `i`. */
      enter: (i = 0, step = 0.06) => (reduce ? { duration: 0 } : { ...CHART_ENTER, delay: i * step }),
      move: reduce ? { duration: 0 } : CHART_MOVE,
      hover: reduce ? { duration: 0 } : CHART_HOVER,
      /** Entry for item `i`, with opacity (the hover highlight) on the quick hover timing. */
      enterHover: (i = 0, step = 0.06) => (reduce ? { duration: 0 } : { ...CHART_ENTER, delay: i * step, opacity: CHART_HOVER }),
      /** A move, with opacity on the quick hover timing. */
      moveHover: reduce ? { duration: 0 } : { ...CHART_MOVE, opacity: CHART_HOVER },
      /** For recharts' `isAnimationActive`. */
      animate: !reduce,
    }),
    [reduce],
  );
}

/**
 * Transform origin for a `motion` SVG element in the chart's own coordinates.
 * Without `transformBox: "view-box"` the browser measures the origin from the
 * element's own box, and motion writes its own `transform-origin` from
 * `originX`/`originY` (50% by default), so both are set here or rotations and
 * scales pivot in the wrong place.
 */
export const svgOrigin = (x: number, y: number) => ({ transformBox: "view-box" as const, originX: `${x}px`, originY: `${y}px` });

/** Width (and height) of an element, kept current with a ResizeObserver. */
export function useElementSize<T extends HTMLElement = HTMLDivElement>(): [RefObject<T | null>, { width: number; height: number }] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/** Which series are hidden and which one is being looked at. */
export function useSeriesState(keys: readonly string[]) {
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [hovered, setHovered] = useState<string | null>(null);
  const visible = useMemo(() => keys.filter((k) => !hidden.has(k)), [keys, hidden]);
  const setVisible = useCallback((next: Set<string>) => {
    // Never let the last series go: an empty chart reads as broken.
    if (next.size === 0) return;
    setHidden(new Set(keys.filter((k) => !next.has(k))));
  }, [keys]);
  const isHidden = useCallback((key: string) => hidden.has(key), [hidden]);
  /** Opacity for a series: full when nothing or it is hovered, dimmed otherwise. */
  const opacity = useCallback((key: string) => (hovered === null || hovered === key ? 1 : DIM_OPACITY), [hovered]);
  return { hidden, visible, setVisible, isHidden, hovered, setHovered, opacity };
}

export type SeriesState = ReturnType<typeof useSeriesState>;

export interface SeriesLegendItem {
  key: string;
  label: string;
  /** Swatch class, e.g. `SERIES_SWATCH[0]`. */
  swatch: string;
  dashed?: boolean;
}

/**
 * A legend whose items switch their series on and off, and spotlight it on
 * hover. Built on ToggleButtonGroup, so it is a keyboard-usable set of
 * pressed buttons: pressed means shown.
 */
export function SeriesLegend({ items, state, className, label = "Series" }: { items: SeriesLegendItem[]; state: SeriesState; className?: string; label?: string }) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="multiple"
      selectedKeys={state.visible}
      onSelectionChange={(keys) => state.setVisible(new Set([...keys].map(String)))}
      className={cx("flex-wrap gap-x-1 gap-y-0.5 border-0 bg-transparent p-0", className)}
    >
      {items.map((item) => (
        <ToggleButton
          key={item.key}
          id={item.key}
          size="sm"
          onHoverStart={() => state.setHovered(item.key)}
          onHoverEnd={() => state.setHovered(null)}
          onFocus={() => state.setHovered(item.key)}
          onBlur={() => state.setHovered(null)}
          className={cx(
            "h-7 gap-1.5 px-2 text-body-sm-strong text-fg-tertiary line-through",
            "transition-[background-color,color,opacity] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
            "data-[selected]:bg-transparent data-[selected]:text-fg-secondary data-[selected]:no-underline data-[selected]:ring-0",
          )}
        >
          <span
            aria-hidden
            className={cx(
              item.dashed ? "h-0.5 w-3 rounded-full" : "size-2 rounded-full",
              "transition-opacity duration-(--ds-motion-duration-base) motion-reduce:transition-none",
              item.swatch,
              state.isHidden(item.key) && "opacity-30",
            )}
          />
          {item.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/* ── Geometry ────────────────────────────────────────────────────────────── */

/** A point on a circle, 0° at 12 o'clock, clockwise. */
export function polar(cx: number, cy: number, r: number, degrees: number) {
  const a = ((degrees - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** SVG path for a ring segment (or a pie slice when `inner` is 0). */
export function arcPath(cx: number, cy: number, inner: number, outer: number, start: number, end: number) {
  const sweep = Math.min(359.999, end - start);
  const e = start + sweep;
  const large = sweep > 180 ? 1 : 0;
  const o1 = polar(cx, cy, outer, start);
  const o2 = polar(cx, cy, outer, e);
  if (inner <= 0) return `M${cx},${cy} L${o1.x},${o1.y} A${outer},${outer} 0 ${large} 1 ${o2.x},${o2.y} Z`;
  const i1 = polar(cx, cy, inner, e);
  const i2 = polar(cx, cy, inner, start);
  return `M${o1.x},${o1.y} A${outer},${outer} 0 ${large} 1 ${o2.x},${o2.y} L${i1.x},${i1.y} A${inner},${inner} 0 ${large} 0 ${i2.x},${i2.y} Z`;
}

/** "Nice" axis ticks from 0 (or `min`) to at least `max`. */
export function niceTicks(max: number, count = 4, min = 0) {
  const span = Math.max(1e-9, max - min);
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.999; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

/** Seeded random numbers, so sample data and layouts are the same on every render. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type ArcGeometry = { inner: number; outer: number; start: number; end: number };

export interface AnimatedArcProps extends Omit<ComponentProps<typeof motion.path>, "d" | "from"> {
  cx: number;
  cy: number;
  inner: number;
  outer: number;
  start: number;
  end: number;
  /** Where the arc grows from on mount (e.g. a zero sweep). Omit to appear in place. */
  grow?: Partial<ArcGeometry>;
  /** How the geometry moves; `transition` still drives opacity and the rest. */
  arcTransition?: Transition;
}

/**
 * A ring segment that tweens its angles and radii, not its path string, so
 * slices sweep round and re-flow without the arc flags flipping mid-way.
 */
export function AnimatedArc({ cx, cy, inner, outer, start, end, grow, arcTransition, ...props }: AnimatedArcProps) {
  const target = { inner, outer, start, end };
  const a = useRef<ArcGeometry>(grow ? { ...target, ...grow } : target);
  const b = useRef<ArcGeometry>(target);
  const t = useMotionValue(grow ? 0 : 1);
  const centre = useRef({ cx, cy });
  centre.current = { cx, cy };
  const lerp = (v: number) => {
    const l = (x: number, y: number) => x + (y - x) * v;
    return { inner: l(a.current.inner, b.current.inner), outer: l(a.current.outer, b.current.outer), start: l(a.current.start, b.current.start), end: l(a.current.end, b.current.end) };
  };
  const d = useTransform(t, (v) => {
    const g = lerp(v);
    return arcPath(centre.current.cx, centre.current.cy, Math.max(0, g.inner), Math.max(0, g.outer), g.start, Math.max(g.start, g.end));
  });
  const key = `${cx},${cy},${inner},${outer},${start},${end}`;
  useEffect(() => {
    a.current = lerp(t.get());
    b.current = target;
    t.set(0);
    const control = animate(t, 1, arcTransition ?? CHART_MOVE);
    return () => control.stop();
    // The key holds every input that changes the target geometry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <motion.path d={d} {...props} />;
}
