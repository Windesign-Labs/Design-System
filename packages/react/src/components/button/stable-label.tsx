"use client";

import type { CSSProperties } from "react";
import { cx } from "../../utils/cx";

/**
 * StableLabel: the label of a control whose word changes (Start / Pause /
 * Resume, Follow / Following) keeps the width of its longest word, so the
 * control and everything beside it stay put. The new word fades in.
 *
 * ```tsx
 * <Button><StableLabel text={running ? "Pause" : "Start"} options={["Start", "Pause", "Resume"]} /></Button>
 * ```
 */
export function StableLabel({ text, options, className }: { text: string; options: string[]; className?: string }) {
  return (
    <span className={cx("inline-grid justify-items-center", className)}>
      {options.map((option) => (
        <span key={`size-${option}`} aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {option}
        </span>
      ))}
      <span key={text} className="col-start-1 row-start-1 whitespace-nowrap animate-label-in" style={{ "--ds-label-delay": "0ms" } as CSSProperties}>
        {text}
      </span>
    </span>
  );
}
