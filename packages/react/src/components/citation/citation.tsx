"use client";
// The look is our own.
import { Link as AriaLink } from "react-aria-components";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import type { Ref } from "react";
import { HoverCard } from "../hover-card/hover-card";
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
        // The pseudo-element grows the hit area to 24px; the chip itself stays small.
        "bui-citation relative mx-0.5 inline-grid h-4 min-w-4 cursor-pointer place-items-center rounded-chip bg-accent-600/18 px-1 align-text-top text-caption-strong leading-none text-action-tertiary-fg no-underline before:absolute before:-inset-1 before:content-['']",
        "transition-colors duration-(--ds-motion-duration-moderate) ease-in-out data-[hovered]:bg-accent-600/28 motion-reduce:transition-none",
        focusRing,
        className,
      )}
    >
      <span title={title}>{n}</span>
    </AriaLink>
  );
}

export interface CitationSource {
  /** The site, e.g. "northwind.test". Its first letter makes the badge. */
  site: string;
  title: string;
  /** The exact passage the answer relied on. */
  passage?: string;
  /** Words in the passage to highlight. */
  highlight?: string[];
  url?: string;
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The passage with its key words marked. */
function Passage({ text, words = [] }: { text: string; words?: string[] }) {
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map(escape).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded-xs bg-accent-600/15 px-0.5 text-fg">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export interface CitationCardProps extends Omit<CitationProps, "title" | "href"> {
  source: CitationSource;
}

/**
 * CitationCard: a citation chip that opens a card on hover, focus or tap:
 * the site, the page title and the exact passage, with its key words
 * highlighted. The card sits below the chip, or above when there's no room;
 * a second tap (or a click) follows the link.
 */
export function CitationCard({ n, source, ...props }: CitationCardProps) {
  return (
    <HoverCard
      openOnTap
      delay={250}
      placement="bottom"
      className="w-80"
      trigger={<Citation n={n} href={source.url} title={`${source.title} · ${source.site}`} {...props} />}
    >
      <div className="flex flex-col gap-2">
        <span className="flex min-w-0 items-center gap-2 text-caption text-fg-tertiary">
          <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-xs bg-sunken text-micro-emphasis text-fg-secondary">{source.site.replace(/^www\./, "").charAt(0).toUpperCase()}</span>
          <span className="truncate">{source.site}</span>
          <span className="ms-auto shrink-0 tabular-nums">Source {n}</span>
        </span>
        <p className="line-clamp-2 text-body-sm-strong text-fg">{source.title}</p>
        {source.passage && (
          <blockquote className="border-s-2 border-accent-600/40 ps-3 text-caption leading-5 text-fg-secondary">
            <Passage text={source.passage} words={source.highlight} />
          </blockquote>
        )}
      </div>
    </HoverCard>
  );
}
