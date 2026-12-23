"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Group, Input, TextField } from "react-aria-components";
import { FIELD_INPUT, fieldShell } from "../../recipes/field";
import type { FieldSize } from "../../recipes/field";
import { cx } from "../../utils/cx";
import type { IconComponent } from "../button/button";
import { FieldDescription } from "../form/form";

/**
 * ScrubField: a compact number field for property panels. Drag its label
 * sideways to change the value, type a number, or type a sum ("240 / 3",
 * "+= 8") and press Enter. ↑ and ↓ step by one, with Shift by ten.
 *
 * It suits a row of measurements (W, H, X, Y) where a hand is already on the
 * pointer. A quantity in a form is `NumberField`, which shows its steppers.
 */

export interface ScrubFieldProps {
  /** The full name, for assistive tech: "Width". */
  label: string;
  /** What shows inside the field: "W", or leave it to the icon. Default the label. */
  shortLabel?: ReactNode;
  icon?: IconComponent;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Fires when a drag, a step or an edit is finished. */
  onChangeEnd?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  /** A unit after the number: "px", "%". */
  unit?: string;
  /** Pixels of drag for one step. Default 4. */
  sensitivity?: number;
  size?: FieldSize;
  isDisabled?: boolean;
  description?: ReactNode;
  className?: string;
}

/**
 * Works out a typed sum: + − × ÷ and brackets, or null when it isn't one.
 * A small parser instead of `eval`, so a field can never run code.
 */
export function evaluateSum(source: string, current = 0): number | null {
  const relative = /^\s*([+\-*/])=\s*(.+)$/.exec(source);
  const text = (relative ? `${current}${relative[1]}(${relative[2]})` : source).replace(/[×x]/gi, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/,/g, "");
  const tokens = text.match(/\d*\.?\d+|[()+\-*/]|\S/g) ?? [];
  let at = 0;
  const factor = (): number => {
    const token = tokens[at++];
    if (token === "-") return -factor();
    if (token === "+") return factor();
    if (token === "(") {
      const inner = sum();
      return tokens[at++] === ")" ? inner : NaN;
    }
    return token !== undefined && /^[\d.]+$/.test(token) ? Number(token) : NaN;
  };
  const product = (): number => {
    let left = factor();
    while (tokens[at] === "*" || tokens[at] === "/") left = tokens[at++] === "*" ? left * factor() : left / factor();
    return left;
  };
  const sum = (): number => {
    let left = product();
    while (tokens[at] === "+" || tokens[at] === "-") left = tokens[at++] === "+" ? left + product() : left - product();
    return left;
  };
  const result = sum();
  return at === tokens.length && Number.isFinite(result) ? result : null;
}

export function ScrubField({
  label,
  shortLabel,
  icon: Icon,
  value: controlled,
  defaultValue = 0,
  onChange,
  onChangeEnd,
  minValue = -Infinity,
  maxValue = Infinity,
  step = 1,
  unit,
  sensitivity = 4,
  size = "sm",
  isDisabled,
  description,
  className,
}: ScrubFieldProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlled ?? uncontrolled;
  const latest = useRef(value);
  latest.current = value;
  const [draft, setDraft] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);

  const decimals = (String(step).split(".")[1] ?? "").length;
  const clean = (next: number) => Number(Math.min(maxValue, Math.max(minValue, Math.round(next / step) * step)).toFixed(decimals));

  const set = (next: number) => {
    const settled = clean(next);
    if (settled === latest.current) return settled;
    latest.current = settled;
    setUncontrolled(settled);
    onChange?.(settled);
    return settled;
  };

  const commit = (next: number) => {
    const settled = set(next);
    onChangeEnd?.(settled);
  };

  // The whole page shows the resize cursor while dragging, wherever the pointer goes.
  useEffect(() => {
    if (!scrubbing) return;
    const before = document.documentElement.style.cursor;
    document.documentElement.style.cursor = "ew-resize";
    return () => {
      document.documentElement.style.cursor = before;
    };
  }, [scrubbing]);

  const finishTyping = () => {
    if (draft === null) return;
    const typed = evaluateSum(unit ? draft.replace(unit, "") : draft, latest.current);
    if (typed !== null) commit(typed);
    setDraft(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const by = event.shiftKey ? 10 : 1;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setDraft(null);
      const typed = draft === null ? null : evaluateSum(draft, latest.current);
      commit((typed ?? latest.current) + (event.key === "ArrowUp" ? 1 : -1) * by * step);
    } else if (event.key === "Enter") {
      finishTyping();
      event.currentTarget.select();
    } else if (event.key === "Escape" && draft !== null) {
      event.preventDefault();
      setDraft(null);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (isDisabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, from: latest.current };
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const moved = (event.clientX - drag.current.x) * (rtl ? -1 : 1);
    if (!scrubbing && Math.abs(moved) < 3) return;
    setScrubbing(true);
    setDraft(null);
    set(drag.current.from + Math.round(moved / sensitivity) * step * (event.shiftKey ? 10 : 1));
  };
  const endDrag = () => {
    if (scrubbing) onChangeEnd?.(latest.current);
    // A press without a drag goes to the number, as pressing a label does.
    else if (drag.current) input.current?.focus();
    drag.current = null;
    setScrubbing(false);
  };

  const shown = draft ?? value.toLocaleString("en", { maximumFractionDigits: decimals, useGrouping: false });

  return (
    <TextField aria-label={unit ? `${label}, ${unit}` : label} value={shown} onChange={setDraft} isDisabled={isDisabled} className={cx("flex w-full min-w-0 flex-col gap-1", className)}>
      <Group className={(state) => fieldShell({ ...state, isFocusWithin: state.isFocusWithin || scrubbing }, size)}>
        {/* A handle for the pointer only: the input carries the name and the keyboard. */}
        <span
          aria-hidden
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          title={`Drag to change ${label.toLowerCase()}`}
          className={cx(
            "flex min-w-6 shrink-0 touch-none items-center justify-center self-stretch text-body-sm-strong text-fg-secondary select-none",
            "transition-colors duration-(--ds-motion-duration-fast)",
            isDisabled ? "cursor-not-allowed" : "cursor-ew-resize hover:text-fg",
            scrubbing && "text-fg-accent",
          )}
        >
          {Icon ? <Icon aria-hidden className="size-4" /> : (shortLabel ?? label)}
        </span>
        <Input ref={input} inputMode="text" onKeyDown={onKeyDown} onBlur={finishTyping} onFocus={(event) => event.currentTarget.select()} className={cx(FIELD_INPUT, "text-end tabular-nums")} />
        {unit && (
          <span aria-hidden className="shrink-0 text-body-sm text-fg-tertiary">
            {unit}
          </span>
        )}
      </Group>
      {description && <FieldDescription>{description}</FieldDescription>}
    </TextField>
  );
}
