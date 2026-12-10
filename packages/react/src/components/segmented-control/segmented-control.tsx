"use client";
// The sliding-thumb measurement was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look and motion are our own.

import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import type { IconComponent } from "../button/button";
import { useDirection } from "../../foundations/direction";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
} from "react-aria-components";
import type {
  ToggleButtonGroupProps as AriaToggleButtonGroupProps,
  ToggleButtonProps as AriaToggleButtonProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Lets each item pick text that reads on the ink (solid) or on the paper (plain).
const SegmentedVariantContext = createContext<SegmentedControlVariant>("solid");
const SegmentedFillContext = createContext(false);

export type SegmentedControlSize = "md" | "sm";
const SegmentedSizeContext = createContext<SegmentedControlSize>("md");

/* The whole control sits on the control scale (md 40, sm 36), like a Button
   or a field beside it. A solid track adds a 1px border and 4px padding, so
   its segments take the inset height (30 / 26); plain segments take the full
   height, with or without an icon. */
const ITEM_HEIGHT: Record<SegmentedControlVariant, Record<SegmentedControlSize, string>> = {
  solid: { md: "h-7.5", sm: "h-6.5" },
  plain: { md: "h-control-md", sm: "h-control-sm" },
};

/**
 * Single-select segmented control, set like a printed index: an outlined
 * paper track, and a block of ink that slides under the chosen segment.
 *   track    surface fill, 1px line border, p 2, rounded-control-md
 *   segment  px 12, height 30 (md) or 26 (sm), so the control is 40 or 36
 *     selected    canvas-coloured text on the ink (the body-text pairing,
 *                 reversed), text-body-md-strong
 *     unselected  fg-secondary, darkening to fg on hover
 *
 * Built on react-aria ToggleButtonGroup with single selection that can't be
 * emptied — arrow keys move focus, Space/Enter selects.
 */

/**
 * `solid` (default) draws the track and the ink. `plain` drops both; the
 * selected segment reads through its weight and colour, with a short accent
 * rule beneath it.
 */
export type SegmentedControlVariant = "solid" | "plain";

export interface SegmentedControlProps
  extends Omit<AriaToggleButtonGroupProps, "selectionMode" | "disallowEmptySelection"> {
  children?: ReactNode;
  variant?: SegmentedControlVariant;
  /**
   * Stretch to the container's width. Each segment keeps its own label's
   * width plus an equal share of the spare room, so the padding around every
   * label stays the same and a long label never spills out of its tile.
   * (Never force equal columns with a grid: a long label overflows.)
   */
  fill?: boolean;
  /** Overall height: md 40 (default) or sm 36, matching Button and the fields. */
  size?: SegmentedControlSize;
  ref?: Ref<HTMLDivElement>;
}

type Thumb = { left: number; top: number; width: number; height: number };

export function SegmentedControl({ className, children, variant = "solid", fill = false, size = "md", ref, ...props }: SegmentedControlProps) {
  const direction = useDirection();
  const innerRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<Thumb | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const selected = el.querySelector<HTMLElement>("[data-selected]");
      if (selected) {
        setThumb({
          left: selected.offsetLeft,
          top: selected.offsetTop,
          width: selected.offsetWidth,
          height: selected.offsetHeight,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const observeItems = () => el.querySelectorAll("button").forEach(item => ro.observe(item));
    observeItems();
    const mo = new MutationObserver(() => { observeItems(); measure(); });
    mo.observe(el, { attributes: true, childList: true, characterData: true, subtree: true, attributeFilter: ["data-selected"] });
    return () => {
      mo.disconnect();
      ro.disconnect();
    };
  }, [direction]);

  const setRefs = (node: HTMLDivElement | null) => {
    innerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
  };

  return (
    <AriaToggleButtonGroup
      ref={setRefs}
      selectionMode="single"
      disallowEmptySelection
      {...props}
      className={(state) =>
        cx(
          "bui-segmented relative items-start gap-0.5 rounded-control-md",
          fill ? "flex w-full" : "inline-flex max-w-full",
          variant === "solid" && "border border-line bg-sunken p-1",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {variant === "solid" && thumb && (
        <span
          aria-hidden
          className="bui-segmented-thumb pointer-events-none absolute left-0 top-0 rounded-item bg-surface shadow-raised ring ring-inset ring-line-field transition-[transform,width,height] duration-(--ds-motion-duration-moderate) ease-standard motion-reduce:transition-none"
          style={{
            transform: `translate(${thumb.left}px, ${thumb.top}px)`,
            width: thumb.width,
            height: thumb.height,
          }}
        />
      )}
      <SegmentedVariantContext.Provider value={variant}>
        <SegmentedFillContext.Provider value={fill}>
          <SegmentedSizeContext.Provider value={size}>{children}</SegmentedSizeContext.Provider>
        </SegmentedFillContext.Provider>
      </SegmentedVariantContext.Provider>
    </AriaToggleButtonGroup>
  );
}

export interface SegmentedControlItemProps extends Omit<AriaToggleButtonProps, "children"> {
  children?: ReactNode;
  /** An icon before the label, or on its own for an icon-only option. */
  icon?: IconComponent;
  /** A tooltip after a short pause. An icon-only option uses it as its name. */
  tooltip?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function SegmentedControlItem({
  className,
  children,
  icon: Icon,
  tooltip,
  ref,
  ...props
}: SegmentedControlItemProps) {
  const variant = useContext(SegmentedVariantContext);
  const fill = useContext(SegmentedFillContext);
  const size = useContext(SegmentedSizeContext);
  const iconOnly = Icon && children == null;
  const item = (
    <AriaToggleButton
      ref={ref}
      aria-label={iconOnly ? tooltip : undefined}
      {...props}
      className={(state) =>
        cx(
          "bui-segmented-item relative z-10 inline-flex cursor-pointer items-center justify-center rounded-item text-center whitespace-nowrap pointer-coarse:min-h-11 pointer-coarse:min-w-11",
          ITEM_HEIGHT[variant][size],
          iconOnly ? (size === "sm" ? "px-2" : "px-2.5") : size === "sm" ? "px-2.5" : "px-3",
          fill && "min-w-fit flex-auto",
          "transition-colors duration-(--ds-motion-duration-moderate) ease-standard motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          state.isSelected
            ? "text-body-md-strong text-fg"
            : "text-body-md-strong text-fg-tertiary hover:text-fg-secondary",
          // Plain segments mark the choice with a short accent rule.
          variant === "plain" &&
            "after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent-600 after:transition-[scale] after:duration-(--ds-motion-duration-moderate)",
          variant === "plain" && (state.isSelected ? "after:scale-x-100" : "after:scale-x-0"),
          state.isDisabled && "cursor-not-allowed opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {Icon && <Icon aria-hidden className={cx("size-4 shrink-0", !iconOnly && "me-1.5")} />}
      {children}
    </AriaToggleButton>
  );
  if (!tooltip) return item;
  return (
    <TooltipTrigger delay={600}>
      {item}
      <Tooltip>{tooltip}</Tooltip>
    </TooltipTrigger>
  );
}
