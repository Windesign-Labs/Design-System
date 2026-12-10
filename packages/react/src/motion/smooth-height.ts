"use client";

import { useEffect, useLayoutEffect } from "react";
import type { RefObject } from "react";
import { cssEasing, duration as durations } from "./tokens";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Properties whose animation changes how tall the content is.
const LAYOUT = /height|gridTemplateRows|grid-template-rows|margin|padding|flexBasis|flex-basis|fontSize|font-size|lineHeight|line-height/;

/** True while something inside `root` animates a property that changes its height. */
function animatesLayout(root: Element) {
  if (typeof root.getAnimations !== "function") return false;
  return root.getAnimations({ subtree: true }).some((a) => {
    if (a.playState !== "running") return false;
    // Something lifted out of the flow (a sliding highlight) can grow without moving anything.
    const target = (a.effect as KeyframeEffect | null)?.target;
    if (target instanceof Element && /absolute|fixed/.test(getComputedStyle(target).position)) return false;
    const property = (a as Animation & { transitionProperty?: string }).transitionProperty;
    if (property) return LAYOUT.test(property);
    const effect = a.effect as KeyframeEffect | null;
    return (effect?.getKeyframes?.() ?? []).some((frame) => Object.keys(frame).some((key) => LAYOUT.test(key)));
  });
}

export interface SmoothHeightOptions {
  /** Seconds the resize takes. Default the move duration (0.3s). */
  duration?: number;
  /** Turn the easing off, e.g. while something else animates the box. */
  disabled?: boolean;
}

/**
 * useSmoothHeight: a box eases to its content's new height instead of
 * jumping. Rows arriving, a warning showing, one question swapped for the
 * next, a version of different length: the box's edge glides there, so
 * whatever sits below it glides too.
 *
 * `box` is the element with the visible edge (border, fill, corners) and
 * `content` its one child, at the content's natural height. Nothing is fixed
 * at rest: the box stays `height: auto`, so it still fills a parent that
 * sizes it, and a change made by its parent (not its content) is left alone.
 * The box clips its content only while it moves. A change of width (the
 * window resizing) and reduced motion resize at once. Content that eases its
 * own height (an `Expand` opening inside, a nested smooth box, rows growing
 * in) is followed, not chased: the edge tracks it frame by frame, and if it
 * was still moving it catches up quickly from where it is, so it never lags
 * and never snaps. A plain change that lands while something inside is
 * easing is followed too, so keep blocks that come and go from changing in
 * the same moment as their own content (see `Expand`).
 *
 * ```tsx
 * const box = useRef<HTMLDivElement>(null);
 * const content = useRef<HTMLDivElement>(null);
 * useSmoothHeight(box, content);
 * <div ref={box} className="rounded-panel border border-line">
 *   <div ref={content}>{rows}</div>
 * </div>
 * ```
 */
export function useSmoothHeight(
  box: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
  { duration = durations.move, disabled = false }: SmoothHeightOptions = {},
) {
  useIsomorphicLayoutEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!outer || !inner || disabled || typeof ResizeObserver === "undefined" || typeof outer.animate !== "function") return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    // The first layout settles without a slide; anything after it (rows streaming in
    // right after mount, a font swap) eases like any other change.
    const quietUntil = performance.now() + 32;
    let last = outer.offsetHeight;
    let contentHeight = inner.offsetHeight;
    let width = inner.offsetWidth;
    let anim: Animation | null = null;
    let lastChange = 0;
    let streak = 0;

    const observer = new ResizeObserver(() => {
      const h = inner.offsetHeight;
      const w = inner.offsetWidth;
      if (h === contentHeight && w === width) {
        // Only the box changed (its parent sized it): remember where it rests.
        if (!anim) last = outer.offsetHeight;
        return;
      }
      const resized = w !== width;
      contentHeight = h;
      width = w;
      const now = performance.now();
      // Changes frame after frame: the content is moving by itself (a script easing it).
      streak = now - lastChange < 40 ? streak + 1 : 0;
      lastChange = now;
      // Mid-flight, start from where the edge is now; at rest, from where it was.
      const midFlight = anim !== null;
      const from = midFlight ? outer.offsetHeight : last;
      anim?.cancel();
      anim = null;
      const to = outer.offsetHeight;
      last = to;
      if (resized || reduce?.matches || from === 0 || Math.abs(to - from) < 1 || now < quietUntil) return;
      // The content eases its own height (an Expand opening, a nested smooth box): at
      // rest, track it exactly so the edge moves with it and clips nothing; mid-flight,
      // catch up quickly from where the edge is, so nothing snaps.
      const following = streak >= 2 || animatesLayout(inner);
      if (following && !midFlight) return;
      // A flex item (flex-1 in a column) sizes by flex-basis, not height: hold it to the animated height.
      const hold = { minHeight: "0px", flexGrow: "0", flexShrink: "0", flexBasis: "auto", overflow: "hidden" };
      anim = outer.animate(
        [
          { ...hold, height: `${from}px` },
          { ...hold, height: `${to}px` },
        ],
        following
          ? { duration: durations.base * 1000, easing: cssEasing("enter") }
          : { duration: duration * 1000, easing: cssEasing("standard") },
      );
      // Rest at the height it eased to. Reading the box here could already see the
      // next change (laid out this frame, not yet observed) and swallow its slide.
      anim.onfinish = () => {
        anim = null;
        last = to;
      };
    });
    observer.observe(inner);
    observer.observe(outer);
    return () => {
      observer.disconnect();
      anim?.cancel();
    };
  }, [box, content, duration, disabled]);
}
