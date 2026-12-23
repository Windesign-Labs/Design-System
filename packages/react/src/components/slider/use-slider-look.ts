import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

/** How the slider is drawn: `soft` is the chunky track, `line` the thin rail. */
export type SliderLook = "soft" | "line";

/**
 * Below this length the soft slider has no room: its thumb would cover too
 * much of the track to aim with. Across the page it is 12rem, upright 8rem.
 */
export const SOFT_MIN_WIDTH = 192;
export const SOFT_MIN_HEIGHT = 128;

/**
 * Picks the look for `variant="auto"` from the slider's own length: `soft`
 * where it fits, `line` where it doesn't. The length never depends on the
 * look, so the choice can't flip back and forth.
 */
export function useSliderLook(
  ref: RefObject<HTMLElement | null>,
  variant: "auto" | SliderLook,
  vertical: boolean,
): SliderLook {
  const [tight, setTight] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (variant !== "auto" || !el) return;
    const measure = () => {
      const length = vertical ? el.offsetHeight : el.offsetWidth;
      // 0 means not laid out yet (hidden tab, jsdom): keep the preferred look.
      if (length > 0) setTight(length < (vertical ? SOFT_MIN_HEIGHT : SOFT_MIN_WIDTH));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, variant, vertical]);

  if (variant !== "auto") return variant;
  return tight ? "line" : "soft";
}
