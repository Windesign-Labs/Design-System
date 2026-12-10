"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { cx } from "../utils/cx";

/** The height track of an expanding group: 0fr to 1fr, so it eases instead of popping. */
export const EXPAND_TRACK =
  "grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";

export interface ExpandProps {
  open: boolean;
  /** Id of the list, for the trigger's `aria-controls`. */
  id?: string;
  as?: "div" | "ul" | "ol";
  /** Options arrive one after another. Turn off for a single block of prose. */
  stagger?: boolean;
  /** Classes for the list that holds the options. */
  className?: string;
  children: ReactNode;
}

/**
 * Expand: the body of anything a chevron opens in the flow of the page. Its
 * height eases open and shut, so the content below glides down and back up,
 * and its direct children arrive one after another and leave together.
 *
 * It also shows and hides a block that comes and goes (a warning, a form, a
 * line of help): `<Expand open={!!error}>{error && <Alert>…</Alert>}</Expand>`.
 * While it shuts it keeps what it showed last, so the block goes down with
 * it instead of vanishing first and leaving an empty gap to close.
 */
export function Expand({ open, id, as: Tag = "div", stagger = true, className, children }: ExpandProps) {
  const kept = useRef<ReactNode>(children);
  const opened = useRef(open);
  useEffect(() => {
    if (!open) return;
    kept.current = children;
    opened.current = true;
  });
  // Never opened: show what it has. Shutting: show what it had while open.
  const shown = open || !opened.current ? children : kept.current;
  return (
    <div data-slot="group" inert={!open} aria-hidden={open ? undefined : true} className={cx(EXPAND_TRACK, open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
      <Tag id={id} data-open={open} className={cx("min-h-0 overflow-hidden", stagger && "bui-stagger", className)}>
        {shown}
      </Tag>
    </div>
  );
}
