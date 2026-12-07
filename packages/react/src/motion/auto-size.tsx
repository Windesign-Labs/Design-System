"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "../utils/cx";
import { easing } from "./tokens";

/**
 * AutoSize: a box that eases to its content's size instead of snapping. When
 * a label changes (Save → Saving… → Saved), a word rotates, or a card gains a
 * row, the box's real width or height animates, so whatever sits beside or
 * below it glides too rather than jumping.
 *
 * The content is measured with a ResizeObserver, so fonts loading, wrapping
 * and nested changes are all followed. With reduced motion it resizes at once.
 *
 * ```tsx
 * <Button><AutoSize>{label}</AutoSize></Button>
 * <AutoSize axis="height">{rows}</AutoSize>
 * ```
 */
export interface AutoSizeProps {
  children: ReactNode;
  /** Which dimension follows the content. Width boxes are inline, height boxes are blocks. */
  axis?: "width" | "height";
  /** Seconds the resize takes. */
  duration?: number;
  className?: string;
  /** Classes for the measured inner box. */
  innerClassName?: string;
  "aria-hidden"?: boolean;
}

export function AutoSize({ children, axis = "width", duration = 0.35, className, innerClassName, "aria-hidden": ariaHidden }: AutoSizeProps) {
  const inner = useRef<HTMLElement>(null);
  const [size, setSize] = useState<number | null>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const read = () => setSize(axis === "width" ? el.offsetWidth : el.offsetHeight);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [axis]);

  const transition = reduce ? { duration: 0 } : { duration, ease: easing.standard };

  if (axis === "height") {
    return (
      <motion.div aria-hidden={ariaHidden} className={cx("overflow-hidden", className)} initial={false} animate={size === null ? undefined : { height: size }} transition={transition}>
        <div ref={inner as RefObject<HTMLDivElement>} className={cx("flow-root", innerClassName)}>
          {children}
        </div>
      </motion.div>
    );
  }
  return (
    <motion.span aria-hidden={ariaHidden} className={cx("inline-flex overflow-hidden", className)} initial={false} animate={size === null ? undefined : { width: size }} transition={transition}>
      <span ref={inner as RefObject<HTMLSpanElement>} className={cx("relative inline-flex w-max shrink-0 items-center", innerClassName)}>
        {children}
      </span>
    </motion.span>
  );
}
