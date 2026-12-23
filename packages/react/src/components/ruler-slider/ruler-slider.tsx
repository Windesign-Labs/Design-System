"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import { layoutSpring } from "../../motion/tokens";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * RulerSlider: a value read off a ruled tape that slides under a fixed mark
 * (a weight, a height, a budget). Drag or flick the tape and it glides on and
 * settles on the nearest step; a tap on a tick brings it to the middle.
 *
 * It gives fine control over a long range in a narrow space, where a `Slider`
 * would put many steps under one pixel. Arrow keys step, Page Up and Page Down
 * jump one numbered tick, Home and End go to the ends.
 */

export interface RulerSliderProps {
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Fires when the tape comes to rest. */
  onChangeEnd?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  /** Steps between numbered ticks. Default 10. */
  majorEvery?: number;
  /** How the value reads: `(v) => `${v} kg``. */
  formatValue?: (value: number) => string;
  isDisabled?: boolean;
  className?: string;
}

/** Pixels between two ticks. */
const GAP = 10;

export function RulerSlider({
  label,
  value: controlled,
  defaultValue,
  onChange,
  onChangeEnd,
  minValue = 0,
  maxValue = 100,
  step = 1,
  majorEvery = 10,
  formatValue = String,
  isDisabled = false,
  className,
}: RulerSliderProps) {
  const reduce = useReducedMotion();
  const labelId = useId();
  const count = Math.round((maxValue - minValue) / step);
  const decimals = (String(step).split(".")[1] ?? "").length;
  const toValue = (index: number) => Number((minValue + index * step).toFixed(decimals));
  const toIndex = (v: number) => Math.min(count, Math.max(0, (v - minValue) / step));

  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? controlled ?? minValue);
  const value = controlled ?? uncontrolled;
  // Where the tape is, in ticks. Between two ticks while it moves.
  const [at, setAt] = useState(() => toIndex(value));
  const atRef = useRef(at);
  const reported = useRef(value);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const tape = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const drag = useRef<{ x: number; from: number; lastX: number; lastT: number; speed: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = tape.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => run.current?.stop(), []);

  const place = (index: number) => {
    const next = Math.min(count, Math.max(0, index));
    atRef.current = next;
    setAt(next);
    const v = toValue(Math.round(next));
    if (v === reported.current) return;
    reported.current = v;
    setUncontrolled(v);
    onChange?.(v);
  };

  const glide = (index: number, velocity = 0) => {
    const target = Math.min(count, Math.max(0, Math.round(index)));
    run.current?.stop();
    const done = () => onChangeEnd?.(toValue(target));
    if (reduce) {
      place(target);
      done();
      return;
    }
    run.current = animate(atRef.current, target, { ...layoutSpring, velocity, onUpdate: place, onComplete: done });
  };

  // A value set from outside moves the tape to it.
  useEffect(() => {
    if (controlled === undefined || controlled === reported.current) return;
    reported.current = controlled;
    glide(toIndex(controlled));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled]);

  const sign = () => (tape.current && getComputedStyle(tape.current).direction === "rtl" ? -1 : 1);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isDisabled || event.button !== 0) return;
    run.current?.stop();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, from: atRef.current, lastX: event.clientX, lastT: event.timeStamp, speed: 0, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(event.clientX - d.x) > 3) d.moved = true;
    const dt = Math.max(1, event.timeStamp - d.lastT);
    d.speed = d.speed * 0.6 + ((event.clientX - d.lastX) / dt) * 0.4;
    d.lastX = event.clientX;
    d.lastT = event.timeStamp;
    if (d.moved) place(d.from - ((event.clientX - d.x) / GAP) * sign());
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      const box = event.currentTarget.getBoundingClientRect();
      glide(atRef.current + ((event.clientX - box.left - box.width / 2) / GAP) * sign());
      return;
    }
    // Held still before letting go: no flick.
    const speed = event.timeStamp - d.lastT > 80 ? 0 : (-d.speed * 1000 * sign()) / GAP;
    glide(atRef.current + speed * 0.2, speed);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isDisabled) return;
    const forward = sign() === 1 ? "ArrowRight" : "ArrowLeft";
    const back = sign() === 1 ? "ArrowLeft" : "ArrowRight";
    const from = toIndex(reported.current);
    const target =
      event.key === "ArrowUp" || event.key === forward ? from + 1
      : event.key === "ArrowDown" || event.key === back ? from - 1
      : event.key === "PageUp" ? from + majorEvery
      : event.key === "PageDown" ? from - majorEvery
      : event.key === "Home" ? 0
      : event.key === "End" ? count
      : null;
    if (target === null) return;
    event.preventDefault();
    const next = Math.min(count, Math.max(0, target));
    // The value is announced at once; the tape follows it.
    const v = toValue(next);
    if (v !== reported.current) {
      reported.current = v;
      setUncontrolled(v);
      onChange?.(v);
    }
    run.current?.stop();
    if (reduce) {
      atRef.current = next;
      setAt(next);
    } else {
      run.current = animate(atRef.current, next, {
        ...layoutSpring,
        onUpdate: (x) => {
          atRef.current = x;
          setAt(x);
        },
      });
    }
    onChangeEnd?.(v);
  };

  const reach = Math.ceil(width / 2 / GAP) + 1;
  const first = Math.max(0, Math.floor(at) - reach);
  const lastTick = Math.min(count, Math.ceil(at) + reach);

  return (
    <div className={cx("bui-ruler flex w-full flex-col gap-2", isDisabled && "cursor-not-allowed opacity-50", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span id={labelId} className="text-body-md-strong text-fg">
          {label}
        </span>
        <span aria-hidden className="text-title-sm-strong text-fg tabular-nums">
          {formatValue(value)}
        </span>
      </div>
      <div
        ref={tape}
        role="slider"
        tabIndex={isDisabled ? -1 : 0}
        aria-labelledby={labelId}
        aria-valuemin={minValue}
        aria-valuemax={maxValue}
        aria-valuenow={value}
        aria-valuetext={formatValue(value)}
        aria-disabled={isDisabled || undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cx(
          "relative h-16 w-full touch-pan-y overflow-hidden rounded-control-md bg-muted select-none",
          !isDisabled && "cursor-grab active:cursor-grabbing",
          focusRingNative,
        )}
      >
        {/* The tape fades out at both ends, so it reads as running on. */}
        <div aria-hidden className="absolute inset-0 mask-x-from-70% mask-x-to-100%">
          {Array.from({ length: lastTick - first + 1 }, (_, i) => first + i).map((tick) => {
            const major = tick % majorEvery === 0;
            return (
              <span key={tick} className="absolute top-0 flex w-0 flex-col items-center" style={{ insetInlineStart: `calc(50% + ${(tick - at) * GAP}px)` }}>
                <span className={cx("w-px", major ? "h-6 bg-fg-secondary" : tick % (majorEvery / 2) === 0 ? "h-4 bg-fg-tertiary" : "h-3 bg-line-control")} />
                {major && <span className="mt-1.5 text-caption-strong whitespace-nowrap text-fg-secondary tabular-nums">{toValue(tick).toLocaleString("en")}</span>}
              </span>
            );
          })}
        </div>
        <span aria-hidden className="absolute start-1/2 top-0 h-8 w-0.5 -translate-x-1/2 rounded-full bg-accent-600 rtl:translate-x-1/2" />
      </div>
    </div>
  );
}
