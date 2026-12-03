"use client";
// The look is Windesign's own.
import { Link as AriaLink } from "react-aria-components";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import type { Ref } from "react";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Citation: a small numbered chip inside running text that points at a
 * source, as in an AI answer ("…in the first week [1]").
 *   chip   h 16, min-w 16, px 4, rounded-chip, accent tint, text-micro-emphasis
 *   hover  tint deepens; focus uses the system ring
 * Give it an `href` to the source, and a `title` (or aria-label) naming it.
 */
export interface CitationProps extends Omit<AriaLinkProps, "className" | "children"> {
  /** The source number shown in the chip. */
  n: number;
  title?: string;
  className?: string;
  ref?: Ref<HTMLAnchorElement>;
}

export function Citation({ n, title, className, ...props }: CitationProps) {
  return (
    <AriaLink
      aria-label={props["aria-label"] ?? (title ? `Source ${n}: ${title}` : `Source ${n}`)}
      {...props}
      className={cx(
        "bui-citation mx-0.5 inline-grid h-4 min-w-4 cursor-pointer place-items-center rounded-chip bg-accent-600/12 px-1 align-text-top text-micro-emphasis text-action-tertiary-fg no-underline",
        "transition-colors duration-(--ds-motion-duration-moderate) ease-in-out data-[hovered]:bg-accent-600/20 motion-reduce:transition-none",
        focusRing,
        className,
      )}
    >
      <span title={title}>{n}</span>
    </AriaLink>
  );
}
