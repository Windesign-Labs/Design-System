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
 */
export function Expand({ open, id, as: Tag = "div", stagger = true, className, children }: ExpandProps) {
  return (
    <div data-slot="group" inert={!open} className={cx(EXPAND_TRACK, open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
      <Tag id={id} data-open={open} className={cx("min-h-0 overflow-hidden", stagger && "bui-stagger", className)}>
        {children}
      </Tag>
    </div>
  );
}
