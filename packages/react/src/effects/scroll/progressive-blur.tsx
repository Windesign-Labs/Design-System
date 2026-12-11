import type { CSSProperties } from "react";
import { cx } from "../../utils/cx";

/**
 * ProgressiveBlur: blur that deepens toward an edge, laid over the end of a
 * scrolling list or a photo so content softens away instead of being cut off by
 * a hard line. Four stacked layers each blur a little more, and each is masked
 * to its own band. Place it inside a positioned container; size it with
 * `className` (an `h-*` for top and bottom edges). A light wash of the
 * surface colour deepens with the blur, so the edge reads even over flat art;
 * set `tint` to 0 to turn it off, or pass `tintColor` to match the surface.
 */

export interface ProgressiveBlurProps {
  position?: "top" | "bottom";
  /** Strength of the surface wash at the edge, 0–100 (%). Default 55. */
  tint?: number;
  /** Colour of the wash. Defaults to the canvas colour. */
  tintColor?: string;
  className?: string;
}

export function ProgressiveBlur({ position = "bottom", tint = 55, tintColor, className }: ProgressiveBlurProps) {
  return (
    <div
      aria-hidden
      style={{ "--pb-dir": position === "top" ? "to top" : "to bottom", "--pb-tint-strength": `${tint}%`, ...(tintColor ? { "--pb-tint": tintColor } : {}) } as CSSProperties}
      className={cx("progressive-blur absolute inset-x-0 h-24", position === "top" ? "top-0" : "bottom-0", className)}
    >
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
