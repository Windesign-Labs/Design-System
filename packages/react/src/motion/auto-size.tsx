"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode, RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "../utils/cx";
import { useSmoothHeight } from "./smooth-height";
import { easing } from "./tokens";

/**
 * AutoSize: a box that eases to its content's size instead of snapping. When
 * a label changes (Save → Saving… → Saved), a word rotates, or a card gains a
 * row, the box's real width or height animates, so whatever sits beside or
 * below it glides too rather than jumping.
 *
 * The content is measured with a ResizeObserver, so fonts loading, wrapping
 * and nested changes are all followed. With reduced motion it resizes at once.
 * A height box (`useSmoothHeight` underneath) stays `height: auto` at rest and
 * clips only while it moves, so focus rings and shadows inside it show.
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
  if (axis === "height") {
    return (
      <AutoHeight duration={duration} className={className} innerClassName={innerClassName} aria-hidden={ariaHidden}>
        {children}
      </AutoHeight>
    );
  }
  return (
    <AutoWidth duration={duration} className={className} innerClassName={innerClassName} aria-hidden={ariaHidden}>
      {children}
    </AutoWidth>
  );
}

type BoxProps = Omit<AutoSizeProps, "axis"> & { duration: number };

// The measured box keeps its children's margins inside it. A flex or grid box
// already does; anything else gets flow-root (it would win over a flex class).
const DISPLAY = /(^|\s)(inline-block|flex|inline-flex|grid|inline-grid|flow-root)(\s|$)/;
const measured = (innerClassName?: string) => cx(!(innerClassName && DISPLAY.test(innerClassName)) && "flow-root", innerClassName);

export interface SmoothHeightProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  /** The element that carries the edge (border, fill, corners). Default `div`. */
  as?: "div" | "section" | "article" | "aside" | "form" | "header" | "footer";
  /** Classes for the content inside it: padding, flex, gaps. */
  innerClassName?: string;
  /** Seconds the resize takes. Default the move duration (0.3s). */
  duration?: number;
  /** Turn the easing off. */
  disabled?: boolean;
}

/**
 * SmoothHeight: a block whose edge eases to its content's height. Wrap a
 * card, a panel or a whole component in it and rows arriving, a line
 * wrapping, a message swapped for another of a different length all glide
 * instead of jumping, and so does everything below it. `className` styles
 * the box with the edge, `innerClassName` the content (padding, gaps), so
 * the edge never clips a shadow or focus ring at rest. See `useSmoothHeight`.
 *
 * ```tsx
 * <SmoothHeight as="section" aria-label="Plan" className="rounded-panel border border-line bg-surface" innerClassName="flex flex-col gap-3 p-4">
 *   {rows}
 * </SmoothHeight>
 * ```
 */
export function SmoothHeight({ as: Tag = "div", children, className, innerClassName, duration, disabled, ...rest }: SmoothHeightProps) {
  const box = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useSmoothHeight(box, inner, { duration, disabled });
  // Every tag it takes is a plain block element; type it as one.
  const Box = Tag as "div";
  return (
    <Box ref={box as RefObject<HTMLDivElement>} className={className} {...rest}>
      <div ref={inner} className={measured(innerClassName)}>
        {children}
      </div>
    </Box>
  );
}

function AutoHeight({ children, duration, className, innerClassName, "aria-hidden": ariaHidden }: BoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useSmoothHeight(box, inner, { duration });
  return (
    <div ref={box} aria-hidden={ariaHidden} className={className}>
      <div ref={inner} className={measured(innerClassName)}>
        {children}
      </div>
    </div>
  );
}

function AutoWidth({ children, duration, className, innerClassName, "aria-hidden": ariaHidden }: BoxProps) {
  const inner = useRef<HTMLElement>(null);
  const [size, setSize] = useState<number | null>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const read = () => setSize(el.offsetWidth);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const transition = reduce ? { duration: 0 } : { duration, ease: easing.standard };
  return (
    <motion.span aria-hidden={ariaHidden} className={cx("inline-flex overflow-hidden", className)} initial={false} animate={{ width: size ?? "auto" }} transition={transition}>
      <span ref={inner as RefObject<HTMLSpanElement>} className={cx("relative inline-flex w-max shrink-0 items-center", innerClassName)}>
        {children}
      </span>
    </motion.span>
  );
}
