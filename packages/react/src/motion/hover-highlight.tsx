"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "../utils/cx";

/**
 * HoverHighlight: one tile that slides behind a row of entries (a menubar, a
 * site navigation bar). It follows the pointer from entry to entry and rests
 * on the open or active entry when the pointer leaves, so hover never fades
 * out on one entry and in on the next. Where it first appears it fades in
 * rather than sliding in from the corner.
 *
 * Render it as the first child of the row; the row must be `position:
 * relative` and be the entries' offset parent. `entry` selects the entries,
 * `rest` the one to rest on, and `restKey` changes whenever that one may have.
 */
export function HoverHighlight({
  entry,
  rest,
  restKey,
  as: Tag = "span",
  className,
}: {
  entry: string;
  rest?: string;
  restKey?: unknown;
  as?: "span" | "li";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [slide, setSlide] = useState(false);
  const shown = useRef(false);
  const last = useRef(box);

  useLayoutEffect(() => {
    const row = ref.current?.parentElement;
    if (!row) return;
    const pick = (target: EventTarget | null) => {
      const el = (target as HTMLElement | null)?.closest?.<HTMLElement>(entry);
      return el && row.contains(el) && el.parentElement && !el.matches(":disabled") ? el : null;
    };
    const onOver = (event: PointerEvent) => {
      const el = pick(event.target);
      if (el) setHover(el);
    };
    const onLeave = () => setHover(null);
    const onFocus = (event: FocusEvent) => {
      const el = pick(event.target);
      if (el?.matches(":focus-visible")) setHover(el);
    };
    const onBlur = (event: FocusEvent) => {
      if (!row.contains(event.relatedTarget as Node | null)) setHover(null);
    };
    row.addEventListener("pointerover", onOver);
    row.addEventListener("pointerleave", onLeave);
    row.addEventListener("focusin", onFocus);
    row.addEventListener("focusout", onBlur);
    return () => {
      row.removeEventListener("pointerover", onOver);
      row.removeEventListener("pointerleave", onLeave);
      row.removeEventListener("focusin", onFocus);
      row.removeEventListener("focusout", onBlur);
    };
  }, [entry]);

  useLayoutEffect(() => {
    const row = ref.current?.parentElement;
    const target = hover ?? (rest ? row?.querySelector<HTMLElement>(rest) : null) ?? null;
    if (!target) {
      shown.current = false;
      setSlide(false);
      setBox(null);
      return;
    }
    setSlide(shown.current);
    shown.current = true;
    setBox({ x: target.offsetLeft, y: target.offsetTop, w: target.offsetWidth, h: target.offsetHeight });
  }, [hover, rest, restKey]);

  if (box) last.current = box;
  const b = box ?? last.current;
  return (
    <Tag
      ref={ref as never}
      aria-hidden
      role="presentation"
      data-hover-highlight=""
      className={cx(
        "pointer-events-none absolute top-0 left-0 bg-surface-hover",
        "transition-opacity duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none",
        slide &&
          "transition-[opacity,transform,width,height] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
        box ? "opacity-100" : "opacity-0",
        className,
      )}
      style={b ? { transform: `translate(${b.x}px, ${b.y}px)`, width: b.w, height: b.h } : { width: 0, height: 0 }}
    />
  );
}

/**
 * SelectionHighlight: the selected tile of a single-choice row (a toggle
 * group, a toolbar's alignment buttons) that slides from the old choice to
 * the new one instead of the background jumping between buttons. It tracks
 * the child that matches `selected` (by default `[data-selected]`), and
 * re-measures when the selection or the row's size changes. The first
 * placement doesn't animate.
 */
export function SelectionHighlight({ selected = "[data-selected]", className }: { selected?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const row = ref.current?.parentElement;
    if (!row) return;
    const measure = () => {
      const el = row.querySelector<HTMLElement>(`:scope > ${selected}`);
      setBox(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
    };
    measure();
    const frame = requestAnimationFrame(() => setReady(true));
    const mutations = new MutationObserver(measure);
    mutations.observe(row, { attributes: true, subtree: true, attributeFilter: ["data-selected"] });
    const resize = new ResizeObserver(measure);
    resize.observe(row);
    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      resize.disconnect();
    };
  }, [selected]);

  return (
    <span
      ref={ref}
      aria-hidden
      data-selection-highlight=""
      className={cx(
        "pointer-events-none absolute top-0 left-0",
        ready &&
          "transition-[transform,width,height,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
        box ? "opacity-100" : "opacity-0",
        className,
      )}
      style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : undefined}
    />
  );
}
