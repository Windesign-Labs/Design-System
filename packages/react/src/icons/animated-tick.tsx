import type { CSSProperties } from "react";
import { cx } from "../utils/cx";
import { CHECK_TICK_PATH } from "../components/checkbox/checkbox-glyph";

/**
 * AnimatedTick: the system's one tick, the same mark the Checkbox inks in,
 * drawn in from the left when it mounts (or when its `key` changes). Used by
 * CopyButton, FileUpload and the Stepper, so every confirmation reads the
 * same. `delay` holds the ink back, so the tick can follow a fill or a line.
 * `still` shows it without the animation (already done when the page loaded).
 * Decorative: give the surrounding control the accessible name.
 */
export function AnimatedTick({ className, delay = 0, still = false }: { className?: string; delay?: number; still?: boolean; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={cx("shrink-0", className)}>
      <path
        d={CHECK_TICK_PATH}
        className={still ? undefined : "animate-check-ink"}
        style={still ? undefined : ({ animationDelay: `${delay}ms` } as CSSProperties)}
      />
    </svg>
  );
}
