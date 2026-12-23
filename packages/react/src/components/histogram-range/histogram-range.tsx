"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useCountUp } from "../../hooks/use-count-up";
import { cx } from "../../utils/cx";
import { RangeSlider } from "../slider/slider";

/**
 * HistogramRange: a range filter that shows where the results are. The bars
 * are how many fall in each part of the range; the two thumbs cut through
 * them, the part inside stays lit, and the total follows as you drag, so an
 * empty result is seen before it is chosen.
 */

export interface HistogramRangeProps {
  label: ReactNode;
  /** How many results fall in each equal part of the range, lowest first. */
  counts: number[];
  minValue: number;
  maxValue: number;
  step?: number;
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  onChangeEnd?: (value: [number, number]) => void;
  formatValue?: (value: number) => string;
  /** The words after the total. Default "results". */
  countLabel?: string;
  /** Accessible names of the two thumbs. */
  thumbLabels?: [string, string];
  isDisabled?: boolean;
  className?: string;
}

/** Results between two points, counting part of a bar for the part it covers. */
export function countInRange(counts: number[], from: number, to: number) {
  return Math.round(counts.reduce((sum, n, i) => sum + n * Math.max(0, Math.min(1, to * counts.length - i) - Math.max(0, from * counts.length - i)), 0));
}

export function HistogramRange({
  label,
  counts,
  minValue,
  maxValue,
  step = 1,
  value: controlled,
  defaultValue,
  onChange,
  onChangeEnd,
  formatValue = String,
  countLabel = "results",
  thumbLabels = ["Lowest", "Highest"],
  isDisabled,
  className,
}: HistogramRangeProps) {
  const [uncontrolled, setUncontrolled] = useState<[number, number]>(defaultValue ?? [minValue, maxValue]);
  const value = controlled ?? uncontrolled;
  const span = maxValue - minValue || 1;
  const from = (value[0] - minValue) / span;
  const to = (value[1] - minValue) / span;
  const peak = Math.max(1, ...counts);
  const total = countInRange(counts, from, to);
  const shown = useCountUp(total);

  const bars = (tone: string) =>
    counts.map((n, i) => <span key={i} className={cx("min-w-0 flex-1 rounded-t-xs", tone)} style={{ height: n === 0 ? 0 : `${Math.max(4, (n / peak) * 100)}%` }} />);

  return (
    <div className={cx("flex w-full flex-col gap-3", isDisabled && "opacity-50", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-body-md-strong text-fg">{label}</span>
        <span className="text-body-md-strong text-fg tabular-nums">
          {formatValue(value[0])} <span className="text-fg-tertiary">to</span> {formatValue(value[1])}
        </span>
      </div>
      <div className="flex flex-col">
        {/* Inset by half a thumb, so a bar's edge and the thumb's middle meet. */}
        <div aria-hidden className="relative mx-2.25 h-16">
          <div className="absolute inset-0 flex items-end gap-0.5">{bars("bg-strong")}</div>
          <div className="absolute inset-0 flex items-end gap-0.5" style={{ clipPath: `inset(0 ${(1 - to) * 100}% 0 ${from * 100}%)` }}>
            {bars("bg-accent-600")}
          </div>
        </div>
        <RangeSlider
          aria-label={typeof label === "string" ? label : "Range"}
          variant="line"
          size="md"
          showValue={false}
          minValue={minValue}
          maxValue={maxValue}
          step={step}
          value={value}
          isDisabled={isDisabled}
          thumbLabels={thumbLabels}
          onChange={(next) => {
            const pair: [number, number] = [next[0]!, next[1]!];
            setUncontrolled(pair);
            onChange?.(pair);
          }}
          onChangeEnd={(next) => onChangeEnd?.([next[0]!, next[1]!])}
          className="-mt-2"
        />
      </div>
      <p className="text-body-sm text-fg-secondary">
        <span aria-hidden>
          <span className="text-body-sm-strong text-fg tabular-nums">{shown.toLocaleString("en")}</span> {countLabel}
        </span>
        <span role="status" className="sr-only">
          {total.toLocaleString("en")} {countLabel}
        </span>
      </p>
    </div>
  );
}
