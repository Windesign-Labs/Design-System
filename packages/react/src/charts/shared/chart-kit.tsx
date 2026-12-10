"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps, ReactNode, RefObject } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { Transition } from "motion/react";
import { Rectangle } from "recharts";
import type { BarShapeProps, RectangleProps } from "recharts";
import { ToggleButton, ToggleButtonGroup } from "../../components/toggle-button/toggle-button";
import { duration, easing, effectDuration } from "../../motion/tokens";
import { cx } from "../../utils/cx";

/**
 * The motion and interaction every chart shares, so they all behave alike:
 *
 * - Series enter once: lines draw from the start, columns grow from the axis,
 *   slices sweep round, nodes fade and scale in (CHART_ENTER).
 * - Hovering a series or its legend item fades the others back (`dim`).
 * - Hovering a chart lights one mark at a time, the one under the pointer,
 *   and never resets in the gaps between marks (`useMarkFocus`).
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
 * Highlighting a part on hover: never delayed, and on an ease-out curve, so
 * the part answers the pointer at once and settles softly over 200ms. Quick
 * enough to keep up with a sweep across the chart, long enough that nothing
 * jumps. Use it for opacity and colour changes, even on elements whose entry
 * is staggered. The CSS rule for chart marks in base.css uses the same timing.
 */
export const CHART_HOVER = { duration: duration.moderate, ease: easing.enter, delay: 0 } as const;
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

  // Spotlighting a recharts Line or Area without re-rendering it: recharts
  // rebuilds a series' elements when its props change, and a rebuilt element
  // cannot ease. So the series gets a fixed class (`layer`) and the same enter
  // handler on every render, and its opacity is written onto its layer after
  // each render, where base.css eases it. The chart, not the series, clears
  // the hover on leave, so the gaps between thin lines never reset it.
  const scope = useId().replace(/[^a-zA-Z0-9]/g, "");
  const order = useRef(keys);
  order.current = keys;
  /** For a recharts `Line` or `Area`: `className={state.layer(key)}`. */
  const layer = useCallback((key: string) => `bui-series-${scope}-${order.current.indexOf(key)}`, [scope]);
  const handlers = useRef(new Map<string, () => void>());
  /** For a recharts `Line` or `Area`: `onMouseEnter={state.enter(key)}`. The same function on every render. */
  const enter = useCallback((key: string) => {
    let handler = handlers.current.get(key);
    if (!handler) {
      handler = () => setHovered(key);
      handlers.current.set(key, handler);
    }
    return handler;
  }, []);
  /** For the chart: `onMouseLeave={state.leave}`. */
  const leave = useCallback(() => setHovered(null), []);
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    order.current.forEach((key, i) => {
      const value = String(opacity(key));
      for (const el of document.querySelectorAll(`.bui-series-${scope}-${i}`)) if (el.getAttribute("opacity") !== value) el.setAttribute("opacity", value);
    });
  });
  return { hidden, visible, setVisible, isHidden, hovered, setHovered, opacity, layer, enter, leave };
}

export type SeriesState = ReturnType<typeof useSeriesState>;

/* ── Hover: one mark at a time ───────────────────────────────────────────── */

/**
 * The mark under the pointer: a series and a point (a bar in a group, a
 * segment in a stack, a slice). `key: null` is the whole point, every series
 * at that index, for when the pointer is over a point but not yet on a mark.
 */
export interface MarkFocus {
  key: string | null;
  index: number;
}

/**
 * Hover for every chart made of marks (bars, columns, stacks, candles): only
 * the mark under the pointer is lit, every other mark fades back, and the
 * readout (tooltip or headline) shows that mark alone. It is a mouse-enter
 * interaction; nothing needs a click.
 *
 * It never resets between marks, which is what makes a chart blink: a mark's
 * own mouse-leave fires in every gap between bars, the whole chart lights up
 * for a frame, then dims again. So marks only report enter, and only the chart
 * reports leave. In a gap the last mark stays lit; when the pointer crosses
 * into the next point through a gap, the light moves to that point's nearest
 * mark (the first going forward, the last going back; the same series in a
 * stack). One state change per mark, eased by CHART_HOVER.
 *
 *   const focus = useMarkFocus(state.visible, { series: state });
 *   <BarChart onMouseMove={focus.track} onMouseLeave={focus.leave}>
 *     <Tooltip cursor={false} content={(p) => <ChartTooltip {...p} focusKey={focus.focus?.key} />} />
 *     <Bar dataKey="north" onMouseEnter={focus.enter("north")} shape={focus.shape("north")} />
 *
 * Why the light is set on the DOM and not through props: recharts rebuilds
 * a bar's elements whenever the Bar re-renders with new props or `<Cell>`
 * children (it re-keys the bar's animation on new data), and a rebuilt
 * element cannot ease, it just appears at its new opacity. So `enter` and
 * `shape` hand recharts the same functions on every render, and the lit and
 * dimmed opacities are written onto the marks after each render, where the
 * CSS transition in base.css eases them; a mark that recharts rebuilds anyway
 * starts from its old element's opacity. Keep other Bar props stable too:
 * memoise `<Cell>` lists. And never use recharts' `activeBar`: it moves the
 * hovered bar into another layer, and for a frame no bar is active at all.
 */
export function useMarkFocus(
  keys: readonly string[] = [],
  {
    stacked = false,
    series,
    keyOf,
  }: {
    /** Stacked marks: crossing to the next point keeps the series. */
    stacked?: boolean;
    /** The legend's state, so spotlighting a series from the legend lights its marks. */
    series?: SeriesState;
    /** The series of a mark drawn with `key: null`, e.g. a pie slice's label, for the legend. */
    keyOf?: (index: number) => string | undefined;
  } = {},
) {
  const [focus, setFocus] = useState<MarkFocus | null>(null);
  const order = useRef({ keys, stacked });
  order.current = { keys, stacked };
  /** For the chart: `onMouseMove={focus.track}`; follows the point under the pointer through the gaps. */
  const track = useCallback((state?: { activeTooltipIndex?: unknown } | null) => {
    const raw = state?.activeTooltipIndex;
    if (raw === null || raw === undefined || raw === "") return;
    const index = Number(raw);
    if (!Number.isFinite(index)) return;
    setFocus((f) => {
      if (f?.index === index) return f;
      if (!f || f.key === null) return { key: null, index };
      const { keys, stacked } = order.current;
      if (stacked || !keys.includes(f.key)) return { key: f.key, index };
      return { key: (index > f.index ? keys[0] : keys[keys.length - 1]) ?? f.key, index };
    });
  }, []);
  /** For the chart or its wrapper, never for a mark: `onMouseLeave={focus.leave}`. */
  const leave = useCallback(() => setFocus(null), []);
  /** Whether a mark is lit: when nothing is hovered, or it is the hovered one. `key: null` asks about the whole point. */
  const isLit = useCallback(
    (key: string | null, index: number) => !focus || (focus.index === index && (focus.key === null || key === null || focus.key === key)),
    [focus],
  );
  /** Opacity for a mark. A series spotlit from the legend wins over the pointer. */
  const opacity = useCallback(
    (key: string | null, index: number) => {
      const named = key ?? keyOf?.(index) ?? null;
      if (series && series.hovered !== null && named !== null) return series.opacity(named);
      return isLit(key, index) ? 1 : DIM_OPACITY;
    },
    [isLit, series, keyOf],
  );

  const scope = useId();
  const live = useRef(opacity);
  live.current = opacity;
  const goal = (el: SVGGElement) => live.current(el.dataset.mark || null, Number(el.dataset.markIndex));
  // recharts rebuilds a bar's element now and then (it keys bars by their
  // geometry and re-keys a bar's animation when its data changes), sometimes
  // right after a hover change. A new element would show its new opacity at
  // once, so every fade is tracked here and a rebuilt mark picks up its fade
  // where the old element was, then eases on once the browser has styled it.
  // Nothing reads computed styles, which would style new marks too early.
  const fades = useRef(new Map<string, { from: number; to: number; at: number }>());
  const fresh = useRef(new Set<SVGGElement>());
  const idOf = (el: SVGGElement) => `${el.dataset.mark}:${el.dataset.markIndex}`;
  const fadeTo = (el: SVGGElement, to: number) => {
    const id = idOf(el);
    fades.current.set(id, { from: fadeNow(fades.current.get(id)) ?? to, to, at: performance.now() });
    el.setAttribute("opacity", String(to));
  };
  // A new mark is drawn with `data-mark-new` (no transition, base.css): it
  // takes its starting opacity, the browser styles it there, then the flag
  // goes and it eases to its goal. recharts may style marks before refs
  // attach, so without the flag a new mark would ease in from 1.
  const settle = () => {
    const els = [...fresh.current].filter((e) => e.isConnected);
    fresh.current.clear();
    for (const e of els) void getComputedStyle(e).opacity;
    for (const e of els) {
      e.removeAttribute("data-mark-new");
      fadeTo(e, goal(e));
    }
  };
  const attach = useCallback((el: SVGGElement | null) => {
    if (!el) return;
    el.setAttribute("opacity", String(fadeNow(fades.current.get(idOf(el))) ?? goal(el)));
    fresh.current.add(el);
    if (fresh.current.size === 1) queueMicrotask(settle);
    return () => void fresh.current.delete(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reads the live opacity
  }, []);
  const handlers = useRef(new Map<string, (entry?: unknown, index?: number) => void>());
  /** For a mark (a recharts `Bar`): `onMouseEnter={focus.enter(key)}`. The same function on every render. */
  const enter = useCallback((key: string | null) => {
    const id = key ?? "";
    let handler = handlers.current.get(id);
    if (!handler) {
      handler = (_entry?: unknown, index?: number) => {
        if (typeof index !== "number") return;
        setFocus((f) => (f?.key === key && f.index === index ? f : { key, index }));
      };
      handlers.current.set(id, handler);
    }
    return handler;
  }, []);
  const shapes = useRef(new Map<string, { options: MarkShapeOptions<never>; draw: (props: never) => ReactNode }>());
  /**
   * For a recharts `Bar`: `shape={focus.shape(key)}`. Draws the bar (or what
   * `draw` returns) in a group whose opacity follows the pointer. The same
   * function on every render; `alpha` and `fill` are read when a bar draws.
   */
  const shape = useCallback(
    <P extends { index: number } = BarShapeProps>(key: string | null, options: MarkShapeOptions<P> = {}) => {
      const id = key ?? "";
      type Entry = { options: MarkShapeOptions<P>; draw: (props: P) => ReactNode };
      let entry = shapes.current.get(id) as Entry | undefined;
      if (!entry) {
        const made: Entry = {
          options,
          draw: (props: P) => {
            const { alpha = 1, fill, draw } = made.options;
            const a = typeof alpha === "function" ? alpha(props.index) : alpha;
            return (
              <g ref={attach} data-mark-new="" data-mark-scope={scope} data-mark={id} data-mark-index={props.index}>
                {draw ? draw(props) : <Rectangle {...(props as RectangleProps)} {...(fill ? { fill: fill(props.index) } : {})} fillOpacity={a} />}
              </g>
            );
          },
        };
        entry = made;
        shapes.current.set(id, entry as unknown as { options: MarkShapeOptions<never>; draw: (props: never) => ReactNode });
      }
      entry.options = options;
      return entry.draw;
    },
    [scope, attach],
  );
  // After every render, write each mark's opacity onto it; base.css eases the change.
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    for (const el of document.querySelectorAll<SVGGElement>(`[data-mark-scope="${scope}"]`)) {
      if (fresh.current.has(el)) continue;
      const to = goal(el);
      if (el.getAttribute("opacity") !== String(to)) fadeTo(el, to);
    }
  });
  return { focus, setFocus, enter, track, leave, isLit, opacity, shape };
}

export type MarkFocusState = ReturnType<typeof useMarkFocus>;

/** Where a CHART_HOVER fade is now: the eased value between `from` and `to`. */
function fadeNow(fade: { from: number; to: number; at: number } | undefined) {
  if (!fade) return undefined;
  const t = Math.min(1, Math.max(0, (performance.now() - fade.at) / (CHART_HOVER.duration * 1000)));
  // easing.enter, close enough: a quick start that settles softly.
  const eased = 1 - (1 - t) ** 4;
  return fade.from + (fade.to - fade.from) * eased;
}

/** How `useMarkFocus().shape` draws a mark: a plain bar unless `draw` says otherwise. */
export interface MarkShapeOptions<P extends { index: number } = BarShapeProps> {
  /** Fill opacity of the bar itself, per bar when a function of its index. */
  alpha?: number | ((index: number) => number);
  /** Colour per bar, by index. */
  fill?: (index: number) => string;
  /** Draws something else than a plain bar: a candle, a pie slice (`<Sector {...p} />`). */
  draw?: (props: P) => ReactNode;
}

/**
 * A key that follows `key` only when it changes after a pause. Re-keying the
 * headline replays its fade, which is right for a switch or a filter, but
 * while the pointer sweeps from mark to mark a fade on every mark reads as
 * flicker. Changes closer together than SETTLE_MS keep the old key, so the
 * figure just updates in place until the pointer settles. ChartCard uses it
 * for its headline; hand-built headers use it the same way.
 */
const SETTLE_MS = 450;
export function useSettledKey(key: string | number | undefined) {
  const last = useRef<{ key: typeof key; shown: typeof key; at: number }>({ key, shown: key, at: 0 });
  if (key !== last.current.key) {
    const now = typeof performance === "undefined" ? 0 : performance.now();
    if (now - last.current.at > SETTLE_MS) last.current.shown = key;
    last.current.key = key;
    last.current.at = now;
  }
  return last.current.shown;
}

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
            // Colours and opacity ease; the press is the shared one (motion.press.*).
            "press-motion",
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
