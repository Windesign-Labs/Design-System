"use client";
// One measured highlight that slides between the items of a group, the way
// SegmentedControl and the sidebar move theirs. Shared by the kit's rails,
// pickers and switches so every selection in it glides the same way.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type DependencyList } from "react";
import { cx } from "../../utils/cx";
import { animate } from "motion/react";
import { easing } from "../../motion/tokens";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type SlideBox = { left: number; top: number; width: number; height: number };

/**
 * Measures the item that matches `selector` inside the returned ref's element
 * and keeps it current through resizes. `ready` turns true one frame after the
 * first measure, so the highlight only animates between items, never in from
 * the corner.
 */
export function useSlideBox<T extends HTMLElement = HTMLDivElement>(selector: string, deps: DependencyList) {
  const ref = useRef<T>(null);
  const [box, setBox] = useState<SlideBox | null>(null);
  const [ready, setReady] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const item = el.querySelector<HTMLElement>(selector);
      if (!item) return setBox(null);
      // Measured against the container's own box, so it holds whatever
      // positioned elements sit between the two.
      const a = el.getBoundingClientRect();
      const r = item.getBoundingClientRect();
      setBox({ left: r.left - a.left + el.scrollLeft - el.clientLeft, top: r.top - a.top + el.scrollTop - el.clientTop, width: r.width, height: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll<HTMLElement>(":scope *").forEach((child) => {
      if (child.matches("button, a, [role=tab], [role=radio], [role=option]")) ro.observe(child);
    });
    return () => ro.disconnect();
    // The caller's deps say when the selection can have moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    if (!box || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [box, ready]);
  return { ref, box, ready };
}

/** The sliding tile itself. Put it first inside the measured element, which must be `relative`. */
export function SlideHighlight({ box, ready, className, style }: { box: SlideBox | null; ready: boolean; className?: string; style?: CSSProperties }) {
  if (!box) return null;
  return (
    <span
      aria-hidden
      className={cx(
        "pointer-events-none absolute left-0 top-0",
        ready && "transition-[transform,width,height] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
        className,
      )}
      style={{ transform: `translate(${box.left}px, ${box.top}px)`, width: box.width, height: box.height, ...style }}
    />
  );
}

/**
 * Rows that change place glide to it instead of jumping (FLIP). Mark each
 * row with `data-flip-id`; call with what changes the order. Under reduced
 * motion rows move at once.
 */
export function useFlip<T extends HTMLElement = HTMLDivElement>(deps: DependencyList) {
  const ref = useRef<T>(null);
  const last = useRef(new Map<string, number>());
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, number>();
    el.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((row) => {
      const id = row.dataset.flipId!;
      const top = row.getBoundingClientRect().top;
      next.set(id, top);
      const before = last.current.get(id);
      if (reduce || before == null || Math.abs(before - top) < 1) return;
      animate(row, { y: [before - top, 0] }, { duration: 0.42, ease: easing.glide });
    });
    last.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}
