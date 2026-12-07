"use client";

import { useCallback, useEffect, useRef } from "react";
import { cssEasing, duration } from "./tokens";

/**
 * Chips that join or leave a wrapping row (TagGroup, MultiSelect) grow in
 * from nothing and shrink away, width included, so the chips beside them
 * slide over instead of jumping. Chips present on the first render just
 * appear. With reduced motion everything is instant.
 *
 *   const chips = useChipMotion();
 *   <Tag ref={chips.enter} ... />
 *   onRemove={(keys) => chips.exit(rowRef.current, keys).then(() => remove(keys))}
 */
const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
/** The row's column gap; skips `display: contents` wrappers such as a TagList inside a field. */
function gapOf(el: HTMLElement) {
  let row = el.parentElement;
  while (row && getComputedStyle(row).display === "contents") row = row.parentElement;
  return row ? parseFloat(getComputedStyle(row).columnGap) || 0 : 0;
}

function grow(el: HTMLElement) {
  if (reduced() || !el.animate) return;
  const width = el.offsetWidth;
  const gap = gapOf(el);
  const overflow = el.style.overflow;
  el.style.overflow = "hidden";
  const run = el.animate(
    [
      { width: "0px", marginInlineEnd: `${-gap}px`, opacity: 0, transform: "scale(0.85)" },
      { width: `${width}px`, marginInlineEnd: "0px", opacity: 1, transform: "scale(1)" },
    ],
    { duration: duration.slow * 1000, easing: cssEasing("enter") },
  );
  run.onfinish = run.oncancel = () => {
    el.style.overflow = overflow;
  };
}

function shrink(el: HTMLElement): Promise<void> {
  if (reduced() || !el.animate) return Promise.resolve();
  const width = el.offsetWidth;
  const gap = gapOf(el);
  el.style.overflow = "hidden";
  el.style.pointerEvents = "none";
  const run = el.animate(
    [
      { width: `${width}px`, marginInlineEnd: "0px", opacity: 1, transform: "scale(1)" },
      { width: "0px", marginInlineEnd: `${-gap}px`, opacity: 0, transform: "scale(0.85)" },
    ],
    { duration: duration.moderate * 1000, easing: cssEasing("exit"), fill: "forwards" },
  );
  return run.finished.then(
    () => undefined,
    () => undefined,
  );
}

export function useChipMotion() {
  const ready = useRef(false);
  const seen = useRef(new WeakSet<HTMLElement>());
  useEffect(() => {
    ready.current = true;
  }, []);

  /** Pass as the chip's ref: a chip that mounts after the first render grows in. */
  const enter = useCallback((el: HTMLElement | null) => {
    if (!el || seen.current.has(el)) return;
    seen.current.add(el);
    if (ready.current) grow(el);
  }, []);

  /** Shrinks the chips with these keys (found by `data-key` inside `row`), resolving when they're gone. */
  const exit = useCallback((row: HTMLElement | null, keys: Iterable<unknown>) => {
    if (!row) return Promise.resolve();
    const els = [...keys]
      .map((key) => row.querySelector<HTMLElement>(`[data-key="${CSS.escape(String(key))}"]`))
      .filter((el): el is HTMLElement => el != null);
    return Promise.all(els.map(shrink)).then(() => undefined);
  }, []);

  return { enter, exit };
}
