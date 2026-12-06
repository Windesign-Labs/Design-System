"use client";

import type { ReactNode } from "react";
import { Link as AriaLink, composeRenderProps } from "react-aria-components";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import { ArrowUpRightIcon } from "../../icons/generated/arrow-up-right";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Link: a text link in the accent colour with a soft underline that firms
 * up on hover, so it reads as a link at a glance.
 *
 *   inline      inside running text: always underlined (default)
 *   standalone  on its own line ("View all invoices"): underlined on hover
 *   quiet       secondary text that darkens and underlines on hover (footers, meta)
 *
 * It's React Aria's Link, so it works with a client router through
 * `RouterProvider`. `isExternal` opens a new tab, adds `rel="noopener
 * noreferrer"`, shows an arrow and tells screen readers it opens a new tab.
 */

export type LinkVariant = "inline" | "standalone" | "quiet";

const VARIANT: Record<LinkVariant, string> = {
  inline: "text-accent-600 underline decoration-accent-600/35 decoration-1 underline-offset-4 data-[hovered]:decoration-accent-600",
  // The underline is always there but transparent at rest, so hover eases it in
  // instead of switching it on.
  standalone: "text-body-md-strong text-fg underline decoration-transparent underline-offset-4 data-[hovered]:decoration-accent-600",
  quiet: "text-fg-secondary underline decoration-transparent underline-offset-4 data-[hovered]:text-fg data-[hovered]:decoration-line-control",
};

export interface LinkProps extends Omit<AriaLinkProps, "className" | "children"> {
  variant?: LinkVariant;
  /** Opens in a new tab, with an arrow and a screen-reader note. */
  isExternal?: boolean;
  className?: string;
  children: ReactNode;
}

export function Link({ variant = "inline", isExternal = false, className, children, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      target={isExternal ? "_blank" : props.target}
      rel={isExternal ? "noopener noreferrer" : props.rel}
      className={composeRenderProps(className, (className) =>
        cx(
          "cursor-pointer rounded-xs transition-[color,text-decoration-color] duration-(--ds-motion-duration-moderate) ease-out",
          isExternal && "inline-flex items-baseline gap-0.5",
          VARIANT[variant],
          "data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled data-[disabled]:no-underline",
          focusRing,
          className,
        ),
      )}
    >
      {children}
      {isExternal && (
        <>
          <ArrowUpRightIcon aria-hidden className="size-3.5 shrink-0 self-center text-accent-600 rtl:-scale-x-100" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </AriaLink>
  );
}
