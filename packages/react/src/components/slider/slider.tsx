"use client";
// The value model wiring was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look and motion are our own.

import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderOutput as AriaSliderOutput,
  SliderThumb as AriaSliderThumb,
  SliderTrack as AriaSliderTrack,
} from "react-aria-components";
import type { SliderProps as AriaSliderProps, SliderRenderProps } from "react-aria-components";
import { cx } from "../../utils/cx";
import { useSliderLook } from "./use-slider-look";

type SliderValue = number | number[];
type SliderState = SliderRenderProps["state"];

/** A labelled point under the track. A bare number shows its formatted value. */
export type SliderMark = number | { value: number; label?: ReactNode };

export type SliderSize = "sm" | "md" | "lg";

/**
 * `auto` (default) draws the soft slider and falls back to the line where the
 * slider is short. `soft` is the chunky track with an inset knob. `line` is
 * the thin rail with a ringed thumb, for rows and panels with little height.
 */
export type SliderVariant = "auto" | "soft" | "line";

/** Class hooks for restyling single parts (the "custom styles" recipe). */
export type SliderClassNames = {
  track?: string;
  fill?: string;
  thumb?: string;
  knob?: string;
  output?: string;
  marks?: string;
};

type SliderBaseProps<T extends SliderValue> = Omit<
  AriaSliderProps<T>,
  "children" | "className" | "style"
> & {
  /** Optional visible label, top left (bottom when vertical). */
  label?: ReactNode;
  /** Show the current value, top right (top when vertical). Default `true`. */
  showValue?: boolean;
  /** @deprecated Use `showValue`. Kept so older code keeps working. */
  showTooltip?: boolean;
  /** Format each thumb's value for the output and for bare-number marks. */
  formatValue?: (value: number, index: number) => ReactNode;
  /** Replace the whole output, for example with a styled range or a badge. */
  renderValue?: (values: number[], state: SliderState) => ReactNode;
  /**
   * The look. Leave it on `auto`: the soft slider wherever it fits, the line
   * under 12rem wide (8rem tall when vertical). A slider can't see how low its
   * row is, so set `line` yourself in toolbars, table cells and other rows of
   * 40px or less.
   */
  variant?: SliderVariant;
  /** `sm`, `md` (default) or `lg`. Soft track 16, 20, 24px; line thumb 14, 18, 20px. */
  size?: SliderSize;
  /** Draw a dot at every step inside the track (shown up to 50 steps). */
  showSteps?: boolean;
  /** Labelled points under the track (beside it when vertical). */
  marks?: SliderMark[];
  /** The line slider's thumb: a ringed disc (default) or an upright grip. The soft slider has its own knob. */
  thumb?: "round" | "bar";
  classNames?: SliderClassNames;
  className?: string;
  style?: CSSProperties;
};

export type SliderProps = SliderBaseProps<number> & {
  /** Accessible name for the single thumb. */
  thumbLabel?: string;
};

export type RangeSliderProps = SliderBaseProps<number[]> & {
  /** Accessible names for the lower and upper thumbs. */
  thumbLabels?: [string, string];
};

type SliderBaseInternalProps<T extends SliderValue> = SliderBaseProps<T> & {
  thumbLabels: string[];
};

/** Soft: track height and thumb width per size. The thumb is as tall as the track. */
const SOFT_SIZES: Record<SliderSize, { h: string; tw: string }> = {
  sm: { h: "1rem", tw: "1.5rem" },
  md: { h: "1.25rem", tw: "1.75rem" },
  lg: { h: "1.5rem", tw: "2rem" },
};

/** Line: the thumb sets the height, and a 4px rail runs through its middle. */
const LINE_SIZES: Record<SliderSize, { h: string; tw: string }> = {
  sm: { h: "0.875rem", tw: "0.875rem" },
  md: { h: "1.125rem", tw: "1.125rem" },
  lg: { h: "1.25rem", tw: "1.25rem" },
};

const MAX_STEP_DOTS = 50;

/* Half a thumb: thumb centres travel inside the track by this much at each end. */
const HALF = "calc(var(--sl-tw) / 2)";
/* Where a fraction p (0–1) of the travel lands, measured from the track's start edge. */
const at = (p: number) => `calc(${HALF} + (100% - var(--sl-tw)) * ${p})`;

const MOVE = "duration-(--ds-motion-duration-moderate) ease-standard motion-reduce:transition-none";

/**
 * Shared single and multi-thumb slider.
 *
 * React Aria owns the value model, dragging, keyboard, hidden range inputs,
 * RTL and collisions. Two looks share one layout, so switching between them
 * never moves the label, the value or the marks:
 *
 * - soft, the preferred one: a chunky muted track, an accent fill from the
 *   start edge (or between two thumbs), and an accent thumb as tall as the
 *   track holding a white inset knob that presses in while dragged;
 * - line, for tight places: a 4px rail with the same fill and a surface thumb
 *   ringed in the accent, which takes a dot on hover and fills while dragged.
 *
 * Step dots sit on the track, marks below it, and the value reads in tabular
 * numerals opposite the label.
 */
function SliderBase<T extends SliderValue>({
  className,
  style,
  label,
  showValue,
  showTooltip,
  formatValue,
  renderValue,
  variant = "auto",
  size = "md",
  showSteps = false,
  marks,
  thumb = "round",
  classNames = {},
  thumbLabels,
  orientation = "horizontal",
  ...props
}: SliderBaseInternalProps<T>) {
  const vertical = orientation === "vertical";
  const withValue = showValue ?? showTooltip ?? true;
  const rootRef = useRef<HTMLDivElement>(null);
  const look = useSliderLook(rootRef, variant, vertical);
  const line = look === "line";
  const dims = (line ? LINE_SIZES : SOFT_SIZES)[size];

  return (
    <AriaSlider
      {...props}
      ref={rootRef}
      orientation={orientation}
      style={{ "--sl-h": dims.h, "--sl-tw": dims.tw, ...style } as CSSProperties}
      data-size={size}
      data-variant={look}
      className={({ isDisabled }) =>
        cx(
          "bui-slider group/slider min-w-0",
          vertical
            ? "inline-grid h-48 grid-rows-[auto_minmax(0,1fr)_auto] justify-items-center gap-y-2"
            : "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2",
          isDisabled && "cursor-not-allowed opacity-50",
          className,
        )
      }
    >
      {({ state, isDisabled }) => {
        const count = state.values.length;
        const isRange = count > 1;
        const p0 = isRange ? state.getThumbPercent(0) : 0;
        const p1 = state.getThumbPercent(count - 1);
        const dragging = state.values.some((_, i) => state.isThumbDragging(i));
        // Glide on keyboard steps and programmatic changes; follow the pointer exactly while dragging.
        const glide = dragging ? "transition-none" : MOVE;
        const inFill = (p: number) => p >= p0 - 1e-9 && p <= p1 + 1e-9;

        const span = state.getThumbMaxValue(count - 1) - state.getThumbMinValue(0);
        const min = state.getThumbMinValue(0);
        const toPercent = (v: number) => (span > 0 ? Math.min(1, Math.max(0, (v - min) / span)) : 0);

        const stepCount = span > 0 && state.step > 0 ? Math.round(span / state.step) : 0;
        const stepDots = showSteps && stepCount > 0 && stepCount <= MAX_STEP_DOTS
          ? Array.from({ length: stepCount + 1 }, (_, i) => i / stepCount)
          : [];

        const markItems = (marks ?? []).map((mark) => {
          const value = typeof mark === "number" ? mark : mark.value;
          const text = typeof mark === "number" || mark.label === undefined
            ? formatValue?.(value, 0) ?? state.getFormattedValue(value)
            : mark.label;
          return { value, text, p: toPercent(value) };
        });

        const thumbText = (i: number) => formatValue?.(state.values[i]!, i) ?? state.getThumbValueLabel(i);

        const output = withValue ? (
          <AriaSliderOutput
            className={cx(
              "text-body-md-strong text-fg tabular-nums whitespace-nowrap",
              vertical ? "row-start-1" : "col-start-2 justify-self-end",
              classNames.output,
            )}
          >
            {renderValue
              ? renderValue(state.values, state)
              : isRange
                ? (
                    <>
                      {thumbText(0)}
                      <span className="text-fg-tertiary"> – </span>
                      {thumbText(1)}
                    </>
                  )
                : thumbText(0)}
          </AriaSliderOutput>
        ) : null;

        // Fill geometry, in the track's own box.
        const fillStyle: CSSProperties = vertical
          ? isRange
            ? { bottom: at(p0), height: `calc((100% - var(--sl-tw)) * ${p1 - p0})` }
            : { bottom: 0, height: at(p1) }
          : isRange
            ? { insetInlineStart: at(p0), width: `calc((100% - var(--sl-tw)) * ${p1 - p0})` }
            : { insetInlineStart: 0, width: at(p1) };

        return (
          <>
            {label != null && (
              <AriaLabel
                className={cx(
                  "text-body-md-strong text-fg",
                  vertical ? "row-start-3 text-center" : "col-start-1 min-w-0 break-words",
                )}
              >
                {label}
              </AriaLabel>
            )}
            {output}

            <div
              className={cx(
                "flex",
                vertical ? "row-start-2 h-full min-h-0 flex-row gap-2" : "col-span-2 w-full flex-col gap-1.5",
              )}
            >
              {/* The track: a muted bed, rounded by the height rule. */}
              <div
                className={cx(
                  // Corners and the muted bed live in theme-smooth.css (.bui-slider-*).
                  "bui-slider-track relative shrink-0",
                  !line && "shadow-slider-track",
                  vertical ? "h-full w-(--sl-h)" : "h-(--sl-h) w-full",
                  "transition-[background-color] duration-(--ds-motion-duration-base) ease-standard motion-reduce:transition-none",
                  classNames.track,
                )}
              >
                {/* Clipped layer: the fill takes the track's rounded start edge. */}
                <div
                  aria-hidden
                  className={cx(
                    "bui-slider-bed pointer-events-none absolute overflow-hidden",
                    line
                      ? cx("rounded-full", vertical ? "inset-y-0 left-1/2 w-1 -translate-x-1/2" : "inset-x-0 top-1/2 h-1 -translate-y-1/2")
                      : "inset-0 rounded-[inherit]",
                  )}
                >
                  <span
                    className={cx(
                      "bui-slider-fill absolute bg-accent-600 shadow-slider-fill",
                      vertical ? "inset-x-0" : "inset-y-0",
                      vertical
                        ? "transition-[bottom,height]"
                        : "transition-[inset-inline-start,width]",
                      glide,
                      classNames.fill,
                    )}
                    style={fillStyle}
                  />
                  {stepDots.length > 0 && (
                    <div
                      className="absolute"
                      style={vertical ? { insetInline: 0, insetBlock: HALF } : { insetBlock: 0, insetInline: HALF }}
                    >
                      {stepDots.map((p) => (
                        <span
                          key={p}
                          className={cx(
                            "bui-slider-step absolute size-0.75 rounded-full transition-[background-color] duration-(--ds-motion-duration-base) motion-reduce:transition-none",
                            vertical ? "left-1/2 -translate-x-1/2 translate-y-1/2" : "top-1/2 -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2",
                            inFill(p) ? "bg-on-action/45" : "bg-fg/25",
                          )}
                          style={vertical ? { bottom: `${p * 100}%` } : { insetInlineStart: `${p * 100}%` }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* The hit area React Aria measures: the thumb-centre travel. A
                    pseudo-element stretches it back to the track's edges so
                    the ends stay clickable. */}
                {/* React Aria keeps its track position: relative, so the inset box wraps it. */}
                <div
                  className={cx("absolute", vertical ? "inset-x-0 inset-y-(--sl-half)" : "inset-y-0 inset-x-(--sl-half)")}
                  style={{ "--sl-half": HALF } as CSSProperties}
                >
                <AriaSliderTrack
                  className={cx(
                    "size-full touch-none before:absolute before:content-['']",
                    vertical
                      ? "before:inset-x-0 before:-inset-y-(--sl-half)"
                      : "before:inset-y-0 before:-inset-x-(--sl-half)",
                    isDisabled ? "cursor-not-allowed" : "cursor-pointer",
                  )}
                >
                  {state.values.map((_, index) => (
                    <AriaSliderThumb
                      key={index}
                      index={index}
                      aria-label={thumbLabels[index] ?? (isRange ? `Value ${index + 1}` : "Value")}
                      className={({ isDragging, isFocusVisible, isDisabled: off }) =>
                        cx(
                          "bui-slider-thumb flex items-center justify-center outline-none",
                          line
                            ? cx(
                                // The pseudo-element grows the hit area past 24px without moving anything.
                                "bui-slider-thumb-line bg-surface before:absolute before:-inset-1.5 before:content-['']",
                                thumb === "bar" ? "ring ring-line-field ring-inset shadow-raised" : "rounded-full border-emphasis border-accent-600",
                                isDragging && thumb === "bar" && "ring-emphasis ring-accent-600",
                              )
                            : "bg-accent-600",
                          vertical ? "left-1/2 h-(--sl-tw) w-(--sl-h)" : "top-1/2 h-(--sl-h) w-(--sl-tw)",
                          vertical ? "transition-[top,box-shadow]" : "transition-[left,box-shadow]",
                          glide,
                          (isDragging || isFocusVisible) && "z-10",
                          isFocusVisible && "outline-2 outline-focus outline-offset-2",
                          off ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing",
                          classNames.thumb,
                        )
                      }
                    >
                      {({ isDragging, isHovered, isFocused }) => line ? (
                        thumb === "bar" ? (
                          // Two grip lines that turn accent on hover and while held.
                          [0, 1].map((grip) => (
                            <span
                              key={grip}
                              aria-hidden
                              className={cx(
                                "pointer-events-none rounded-full transition-[background-color] duration-(--ds-motion-duration-base) motion-reduce:transition-none",
                                vertical ? "mx-px h-px w-2" : "mx-px h-2 w-px",
                                isDragging || isHovered || isFocused ? "bg-accent-600" : "bg-line-control",
                                classNames.knob,
                              )}
                            />
                          ))
                        ) : (
                          // The ink dot: shows on hover and focus, fills the ring while held.
                          <span
                            aria-hidden
                            className={cx(
                              "bui-slider-dot pointer-events-none size-1/2 rounded-full bg-accent-600 transition-[scale] duration-(--ds-motion-duration-base) ease-overshoot motion-reduce:transition-none",
                              isDragging ? "scale-150" : isHovered || isFocused ? "scale-100" : "scale-0",
                              classNames.knob,
                            )}
                          />
                        )
                      ) : (
                        // The knob: white, 2px inside the thumb, presses in while held.
                        <span
                          aria-hidden
                          className={cx(
                            "bui-slider-knob pointer-events-none absolute inset-0.5 bg-on-action",
                            "transition-[scale,box-shadow] duration-(--ds-motion-duration-base) ease-standard motion-reduce:transition-none",
                            isDragging
                              ? "scale-90 shadow-slider-thumb-active"
                              : isHovered
                                ? "shadow-slider-thumb-hover"
                                : "shadow-slider-thumb",
                            classNames.knob,
                          )}
                        />
                      )}
                    </AriaSliderThumb>
                  ))}
                </AriaSliderTrack>
                </div>
              </div>

              {markItems.length > 0 && (
                <div
                  aria-hidden
                  className={cx(
                    "bui-slider-marks relative text-caption",
                    vertical ? "h-full" : "h-4 w-full",
                    classNames.marks,
                  )}
                >
                  {vertical && (
                    // Invisible copies give the column the width of its longest label.
                    <div className="invisible grid">
                      {markItems.map((m) => (
                        <span key={m.value} className="col-start-1 row-start-1 whitespace-nowrap">{m.text}</span>
                      ))}
                    </div>
                  )}
                  <div
                    className="absolute"
                    style={vertical ? { insetInline: 0, insetBlock: HALF } : { insetBlock: 0, insetInline: HALF }}
                  >
                    {markItems.map((m) => (
                      <span
                        key={m.value}
                        data-edge={m.p <= 0 ? "start" : m.p >= 1 ? "end" : undefined}
                        className={cx(
                          "bui-slider-mark absolute whitespace-nowrap leading-4 transition-[color] duration-(--ds-motion-duration-base) ease-standard motion-reduce:transition-none",
                          vertical ? "start-0 translate-y-1/2" : "top-0 -translate-x-1/2 rtl:translate-x-1/2",
                          inFill(m.p) ? "text-fg" : "text-fg-tertiary",
                        )}
                        style={vertical ? { bottom: `${m.p * 100}%` } : { insetInlineStart: `${m.p * 100}%` }}
                      >
                        {m.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        );
      }}
    </AriaSlider>
  );
}

/** A single-value slider: label and value above a soft track, or a thin line where space is tight. */
export function Slider({ thumbLabel = "Value", ...props }: SliderProps) {
  return <SliderBase {...props} thumbLabels={[thumbLabel]} />;
}

/** A two-thumb slider for choosing a minimum and a maximum. */
export function RangeSlider({
  thumbLabels = ["Minimum", "Maximum"],
  ...props
}: RangeSliderProps) {
  return <SliderBase {...props} thumbLabels={thumbLabels} />;
}
