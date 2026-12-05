// Adapted from Untitled UI's PaginationDot and PaginationLine (MIT); see THIRD_PARTY_NOTICES.md.
import { cx } from "../../utils/cx";

/**
 * PaginationDots: the small page indicator under a carousel or onboarding
 * flow. Each dot is a real button with a 24px hit area, labelled "Page n of
 * m"; the current one carries `aria-current`.
 *
 * ```tsx
 * <PaginationDots total={5} page={page} onPageChange={setPage} />
 * ```
 *
 *   dot   round markers; the current one stretches into a short bar
 *   line  equal segments across the width, for a progress-like strip
 *
 * Wrap it in a `nav` (or pass `aria-label`) when it is the only control.
 */

export interface PaginationDotsProps {
  total: number;
  /** 1-based current page. */
  page: number;
  onPageChange?: (page: number) => void;
  variant?: "dot" | "line";
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
}

export function PaginationDots({ total, page, onPageChange, variant = "dot", size = "md", className, ...rest }: PaginationDotsProps) {
  return (
    <div role="group" aria-label={rest["aria-label"] ?? "Pages"} className={cx("flex items-center", variant === "dot" ? (size === "md" ? "gap-3" : "gap-2") : "w-full gap-2", className)}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const current = n === page;
        return (
          <button
            key={n}
            type="button"
            aria-label={`Page ${n} of ${total}`}
            aria-current={current ? "page" : undefined}
            onClick={() => onPageChange?.(n)}
            className={cx(
              "relative shrink-0 cursor-pointer rounded-full outline-none transition-[width,background-color] duration-(--ds-motion-duration-moderate) ease-standard motion-reduce:transition-none",
              "before:absolute before:start-1/2 before:top-1/2 before:size-6 before:-translate-1/2 rtl:before:translate-x-1/2",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              variant === "dot"
                ? cx(size === "md" ? "h-2.5" : "h-2", current ? (size === "md" ? "w-6" : "w-5") : size === "md" ? "w-2.5" : "w-2")
                : cx("min-w-0 flex-1", size === "md" ? "h-1.5" : "h-1"),
              current ? "bg-accent-600" : "bg-strong hover:bg-strong-hover",
            )}
          />
        );
      })}
    </div>
  );
}
