"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Button as AriaButton } from "react-aria-components";
import { ArrowRightIcon } from "../../icons/generated/arrow-right";
import { CheckIcon } from "../../icons/generated/check";
import { VisuallyHidden } from "../../components/visually-hidden/visually-hidden";
import { layoutSpring } from "../../motion/tokens";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * SlideToConfirm: drag the thumb to the end of the track to confirm, like a
 * phone's slide-to-pay. Let go short of the end and it springs back. The thumb
 * is a real button: from the keyboard, Enter or Space confirms, since dragging
 * isn't something everyone can do. A click alone doesn't, which is the point.
 *
 * Two shapes: `squircle` (the default) follows the theme's control corners,
 * with the track's corner the thumb's plus the 4px gap so they run
 * concentric; `circle` is a full pill with a round thumb.
 */

export type SlideToConfirmShape = "squircle" | "circle";

const SHAPES: Record<SlideToConfirmShape, { track: string; inner: string }> = {
  squircle: { track: "rounded-[calc(var(--radius-control-md)+4px)]", inner: "rounded-control-md" },
  circle: { track: "rounded-full", inner: "rounded-full" },
};

export interface SlideToConfirmProps {
  label: string;
  onConfirm: () => void;
  confirmedLabel?: string;
  /** Corner style. Default `squircle`. */
  shape?: SlideToConfirmShape;
  className?: string;
}

export function SlideToConfirm({ label, onConfirm, confirmedLabel = "Confirmed", shape = "squircle", className }: SlideToConfirmProps) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [max, setMax] = useState(0);
  const [done, setDone] = useState(false);
  const fill = useTransform(x, (v) => `${v + (thumb.current?.offsetWidth ?? 0)}px`);
  const labelOpacity = useTransform(x, [0, Math.max(1, max * 0.6)], [1, 0]);

  useEffect(() => {
    const measure = () => setMax((track.current?.clientWidth ?? 0) - (thumb.current?.offsetWidth ?? 0) - 8);
    measure();
    const observer = new ResizeObserver(measure);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  const corners = SHAPES[shape];

  const confirm = () => {
    if (done) return;
    setDone(true);
    animate(x, max, layoutSpring);
    onConfirm();
  };

  return (
    <div
      ref={track}
      className={cx("relative flex h-12 w-72 max-w-full items-center overflow-hidden bg-muted p-1 ring ring-inset ring-line select-none", corners.track, className)}
    >
      <motion.span aria-hidden className={cx("absolute inset-y-1 start-1 bg-accent-600/15", corners.inner)} style={{ width: fill }} />
      <motion.span aria-hidden style={{ opacity: labelOpacity, animationIterationCount: 3 }} className="text-shimmer pointer-events-none absolute inset-0 flex items-center justify-center ps-10 text-body-md-strong">
        {done ? confirmedLabel : label}
      </motion.span>
      <motion.div
        ref={thumb}
        drag={done ? false : "x"}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={() => (x.get() >= max * 0.92 ? confirm() : animate(x, 0, layoutSpring))}
        className="relative z-10 touch-none"
      >
        <AriaButton
          aria-label={done ? confirmedLabel : `${label}. Press Enter to confirm`}
          // Only keyboard and assistive tech confirm by pressing; a pointer has to slide.
          onPress={(e) => (e.pointerType === "keyboard" || e.pointerType === "virtual") && confirm()}
          className={cx("bui-button-solid flex size-10 cursor-grab items-center justify-center bg-action-primary text-on-action shadow-raised active:cursor-grabbing", corners.inner, focusRing)}
        >
          {done ? <CheckIcon aria-hidden className="size-5" /> : <ArrowRightIcon aria-hidden className="size-5 rtl:-scale-x-100" />}
        </AriaButton>
      </motion.div>
      <VisuallyHidden aria-live="polite">{done ? confirmedLabel : ""}</VisuallyHidden>
    </div>
  );
}
