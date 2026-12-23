"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../button/button";
import { StableLabel } from "../button/stable-label";

/**
 * ExpandableText: a long passage cut to a few lines, with a button that opens
 * the rest in place (a review, a bio, release notes). The height eases both
 * ways, and the button is there only when something is really cut off, so a
 * short text never offers to show nothing.
 *
 * One line of data that must stay on its row is `Truncate`.
 */

export interface ExpandableTextProps {
  children: ReactNode;
  /** Lines shown while shut. Default 3. */
  lines?: 2 | 3 | 4 | 5 | 6;
  moreLabel?: string;
  lessLabel?: string;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Text style. Default body. */
  textClassName?: string;
  className?: string;
}

const CLAMP = { 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4", 5: "line-clamp-5", 6: "line-clamp-6" } as const;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ExpandableText({
  children,
  lines = 3,
  moreLabel = "Show more",
  lessLabel = "Show less",
  defaultExpanded = false,
  onExpandedChange,
  textClassName = "text-body-md text-fg",
  className,
}: ExpandableTextProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(defaultExpanded);
  // Clamped only at rest: while it moves, the whole text is there and the edge passes over it.
  const [clamped, setClamped] = useState(!defaultExpanded);
  const [size, setSize] = useState<{ shut: number; full: number } | null>(null);

  useIsoLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const measure = () => {
      const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
      const full = el.scrollHeight;
      setSize((was) => (was && was.full === full && was.shut === line * lines ? was : { shut: line * lines, full }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, lines]);

  const isCut = size !== null && size.full > size.shut + 2;

  const toggle = () => {
    const next = !expanded;
    setClamped(false);
    setExpanded(next);
    onExpandedChange?.(next);
    // With reduced motion there is no transition to wait for.
    if (!next && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setClamped(true);
  };

  return (
    <div className={cx("flex flex-col items-start gap-1", className)}>
      <div
        ref={box}
        id={id}
        onTransitionEnd={(event) => {
          if (event.target === box.current && event.propertyName === "height" && !expanded) setClamped(true);
        }}
        style={{ height: isCut ? (expanded ? size.full : size.shut) : undefined }}
        className="w-full overflow-hidden transition-[height] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
      >
        <div ref={text} className={cx(textClassName, clamped && CLAMP[lines])}>
          {children}
        </div>
      </div>
      {isCut && (
        <Button variant="tertiary" size="xs" aria-expanded={expanded} aria-controls={id} onPress={toggle} className="-ms-2">
          <StableLabel text={expanded ? lessLabel : moreLabel} options={[moreLabel, lessLabel]} />
        </Button>
      )}
    </div>
  );
}
