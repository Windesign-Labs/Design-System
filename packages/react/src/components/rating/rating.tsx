"use client";

import { useState, type ReactNode } from "react";
import { Radio, RadioGroup } from "react-aria-components";
import { StarIcon, StarSolidIcon } from "../../icons/generated/star";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { FieldDescription, FieldLabel } from "../form/form";

/**
 * Rating: choose a score out of five (or `max`) stars. It's a radio group,
 * so ← / → change the score and each star is announced as "3 stars, 3 of 5".
 * Hovering previews a score before it's chosen.
 *
 * `RatingValue` shows a score that can't be changed, including halves
 * ("4.5 out of 5 stars").
 */

type Size = "sm" | "md" | "lg";
const STAR: Record<Size, string> = { sm: "size-4", md: "size-5", lg: "size-7" };

export interface RatingProps {
  label?: ReactNode;
  /** Without a visible label, name it ("Rate this recipe"). */
  "aria-label"?: string;
  description?: ReactNode;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: Size;
  isDisabled?: boolean;
  isRequired?: boolean;
  /** Words for each score, read after the number ("Good"). */
  labels?: string[];
  className?: string;
}

export function Rating({
  label,
  "aria-label": ariaLabel,
  description,
  value: controlled,
  defaultValue = 0,
  onChange,
  max = 5,
  size = "md",
  isDisabled,
  isRequired,
  labels,
  className,
}: RatingProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlled ?? uncontrolled;
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value;
  const word = labels?.[shown - 1];
  // Hovering previews a score in grey; the chosen score is filled with the
  // accent, and choosing eases each star full, one after another.
  const previewing = hovered !== null && hovered !== value;
  const fillOf = (score: number): "accent" | "preview" | null =>
    previewing ? (score <= hovered! ? "preview" : null) : score <= value ? "accent" : null;

  return (
    <RadioGroup
      aria-label={ariaLabel}
      orientation="horizontal"
      isDisabled={isDisabled}
      isRequired={isRequired}
      value={value ? String(value) : null}
      onChange={(next) => {
        const score = Number(next);
        setUncontrolled(score);
        onChange?.(score);
      }}
      className={cx("flex flex-col gap-1.5", className)}
    >
      {label && <FieldLabel isRequired={isRequired}>{label}</FieldLabel>}
      <div className="flex items-center gap-3">
        <div className="flex items-center" onPointerLeave={() => setHovered(null)}>
          {Array.from({ length: max }, (_, i) => i + 1).map((score) => (
            <Radio
              key={score}
              value={String(score)}
              aria-label={`${score} ${score === 1 ? "star" : "stars"}${labels?.[score - 1] ? `, ${labels[score - 1]}` : ""}`}
              onHoverStart={() => setHovered(score)}
              className={cx(
                "group cursor-pointer rounded-xs p-0.5",
                // The shared press (motion.press.*), sized for a tiny target.
                "[transition:scale_var(--ds-motion-duration-press-out)_var(--ds-motion-press-easing)] motion-reduce:transition-none",
                "data-[pressed]:scale-(--ds-motion-press-scale-icon) data-[pressed]:[transition-duration:var(--ds-motion-duration-press-in)]",
                focusRing,
                "data-[disabled]:cursor-not-allowed",
              )}
            >
              <span className={cx("relative grid", STAR[size])}>
                <StarIcon aria-hidden className={cx("[grid-area:1/1] size-full text-line-control transition-colors duration-(--ds-motion-duration-moderate) group-data-[disabled]:text-fg-disabled", fillOf(score) && "text-transparent")} />
                <StarSolidIcon
                  aria-hidden
                  className={cx(
                    "[grid-area:1/1] size-full transition-[scale,opacity,color] ease-overshoot motion-reduce:transition-none",
                    "duration-(--ds-motion-duration-move)",
                    fillOf(score) === "accent" ? "text-accent-600" : "text-fg-tertiary",
                    "group-data-[disabled]:text-fg-disabled",
                    fillOf(score) ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                  style={{ transitionDelay: fillOf(score) ? `${(score - 1) * 35}ms` : "0ms" }}
                />
              </span>
            </Radio>
          ))}
        </div>
        {/* A fixed-width readout: the widest word reserves the space, so the
            row never jumps as the word changes, and the text stays left-aligned. */}
        <span aria-hidden className={cx("inline-flex items-baseline gap-1.5 transition-opacity duration-(--ds-motion-duration-moderate)", shown > 0 ? "opacity-100" : "opacity-0")}>
          <span className="font-mono text-caption tabular-nums text-fg-secondary">
            {shown}/{max}
          </span>
          {labels && labels.length > 0 && (
            <span className="inline-grid justify-items-start text-body-sm-strong text-fg">
              {labels.map((text) => (
                <span key={text} className={cx("[grid-area:1/1] whitespace-nowrap transition-opacity duration-(--ds-motion-duration-base)", text === word ? "opacity-100" : "invisible opacity-0")}>
                  {text}
                </span>
              ))}
            </span>
          )}
        </span>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
    </RadioGroup>
  );
}

export interface RatingValueProps {
  value: number;
  max?: number;
  size?: Size;
  /** Show "4.5" after the stars. Default true. */
  showValue?: boolean;
  /** A count after the value, e.g. "(1,204)". */
  count?: number;
  className?: string;
}

/** A read-only score with half stars. */
export function RatingValue({ value, max = 5, size = "sm", showValue = true, count, className }: RatingValueProps) {
  const clamped = Math.max(0, Math.min(max, value));
  return (
    <span role="img" aria-label={`${clamped} out of ${max} stars${count != null ? `, ${count.toLocaleString()} ratings` : ""}`} className={cx("inline-flex items-center gap-1.5", className)}>
      <span aria-hidden className="relative inline-flex">
        <span className="flex text-line-control">
          {Array.from({ length: max }, (_, i) => (
            <StarSolidIcon key={i} className={STAR[size]} />
          ))}
        </span>
        {/* The filled stars, clipped to the score. */}
        <span className="absolute inset-y-0 start-0 flex overflow-hidden text-accent-600" style={{ width: `${(clamped / max) * 100}%` }}>
          {Array.from({ length: max }, (_, i) => (
            <StarSolidIcon key={i} className={cx(STAR[size], "shrink-0")} />
          ))}
        </span>
      </span>
      {showValue && (
        <span aria-hidden className="text-body-sm-strong tabular-nums text-fg">
          {clamped.toFixed(1)}
          {count != null && <span className="ms-1 text-body-sm text-fg-secondary">({count.toLocaleString()})</span>}
        </span>
      )}
    </span>
  );
}
