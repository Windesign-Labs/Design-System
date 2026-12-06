import type { CSSProperties } from "react";
import { cx } from "../utils/cx";

/**
 * AnimatedTick: a check mark that draws itself in when it mounts (or when its
 * `key` changes). `delay` holds the stroke back, so the tick can follow a
 * fill or a line drawing in. Decorative: give the surrounding control the
 * accessible name or announcement.
 */
export function AnimatedTick({ className, delay = 0, strokeWidth = 2.25 }: { className?: string; delay?: number; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cx("shrink-0", className)}>
      <path
        d="M5 12.75l4.5 4.5L19 7.5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-tick-draw"
        style={{ "--ds-tick-delay": `${delay}ms` } as CSSProperties}
      />
    </svg>
  );
}
