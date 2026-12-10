"use client";
// The sliding-selection structure was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.

import { useDirection } from "../../foundations/direction";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType, HTMLAttributes, ReactNode, Ref } from "react";
import { cx, sortCx } from "../../utils/cx";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * A compact tab for switching a local view, in two tones (the names are
 * kept for compatibility):
 *
 *   tab       px 8, py 5, gap 4, rounded-control-md (crisp, not a pill)
 *   selected  a bordered tile (surface, field edge, xs shadow) with fg text,
 *             the same look as Segmented Control, in light and dark. The
 *             `blue` and `gray` tones now share it.
 *   idle      fg-secondary label and icon-secondary glyph, surface-hover on
 *             hover (both tones)
 *   icon      optional 20px leading glyph
 *
 * `PillTabList` owns the animated selection background so it can slide
 * between pills with a subtle spring-like settle. `PillTab` remains a plain
 * button (not a React Aria Tabs collection): these switchers drive local view
 * state, not routed tab panels.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type PillTabVariant = "blue" | "gray";

const styles = sortCx({
  radius: {
    blue: "rounded-control-md",
    gray: "rounded-control-md",
  },
  // One selected look in both themes and both tones: the bordered tile the
  // Segmented Control uses.
  thumb: {
    blue: "bg-surface shadow-raised ring ring-inset ring-line-field",
    gray: "bg-surface shadow-raised ring ring-inset ring-line-field",
  },
  hover: {
    blue: "bui-pill-tab-hover",
    gray: "bui-pill-tab-hover",
  },
  selectedIcon: {
    blue: "text-icon",
    gray: "text-icon",
  },
  selectedLabel: {
    blue: "text-fg",
    gray: "text-fg",
  },
});

type Thumb = {
  left: number;
  top: number;
  width: number;
  height: number;
  variant: PillTabVariant;
};

export interface PillTabListProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function PillTabList({ children, className, ref, ...props }: PillTabListProps) {
  const direction = useDirection();
  const innerRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<Thumb | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const selected = el.querySelector<HTMLElement>("[data-pill-selected]");
      if (!selected) return;
      setThumb({
        left: selected.offsetLeft,
        top: selected.offsetTop,
        width: selected.offsetWidth,
        height: selected.offsetHeight,
        variant: selected.dataset.pillVariant === "gray" ? "gray" : "blue",
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const observeTabs = () => el.querySelectorAll("button").forEach(tab => ro.observe(tab));
    observeTabs();
    const mo = new MutationObserver(() => { observeTabs(); measure(); });
    mo.observe(el, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ["data-pill-selected"],
    });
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
    <div
      ref={setRefs}
      role="group"
      // Wraps onto a second row when the tabs are wider than the space (the thumb follows offsetTop).
      className={cx("relative inline-flex max-w-full flex-wrap items-center gap-1", className)}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute left-0 top-0",
            "transition-[transform,width,height] duration-(--ds-motion-duration-slow) motion-reduce:transition-none",
            "ease-overshoot",
            styles.radius[thumb.variant],
            styles.thumb[thumb.variant],
          )}
          style={{
            transform: `translate(${thumb.left}px, ${thumb.top}px)`,
            width: thumb.width,
            height: thumb.height,
          }}
        />
      )}
      {children}
    </div>
  );
}

export function PillTab({
  variant = "blue",
  icon: Icon,
  isSelected,
  onSelect,
  children,
  className,
}: {
  variant?: PillTabVariant;
  icon?: IconComponent;
  isSelected: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      data-pill-selected={isSelected ? "" : undefined}
      data-pill-variant={variant}
      onClick={onSelect}
      className={cx(
        "group relative z-10 flex h-control-sm shrink-0 cursor-pointer items-center gap-1 px-2.5 pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center",
        styles.radius[variant],
        "transition-colors duration-(--ds-motion-duration-base) ease-out",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          "pointer-events-none absolute inset-0 opacity-0",
          "transition-opacity duration-(--ds-motion-duration-moderate) ease-out",
          styles.radius[variant],
          styles.hover[variant],
          !isSelected && "group-hover:opacity-100",
        )}
      />
      {Icon && (
        <Icon
          className={cx(
            "relative z-10 size-5 shrink-0",
            isSelected ? styles.selectedIcon[variant] : "text-icon-secondary",
          )}
          aria-hidden
        />
      )}
      <span
        className={cx(
          "relative z-10 text-body-md-strong whitespace-nowrap transition-colors duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
          isSelected ? styles.selectedLabel[variant] : "text-fg-secondary",
        )}
      >
        {children}
      </span>
    </button>
  );
}
