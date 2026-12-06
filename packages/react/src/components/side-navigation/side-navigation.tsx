"use client";

import { useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import type { IconComponent } from "../button/button";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * SideNavigation: the vertical menu of an app or a docs site, in titled
 * sections, with groups that open to show nested pages. The current page is
 * set in ink on a raised tile with an accent rule and `aria-current="page"`,
 * and the group holding it starts open. The tile slides from page to page.
 *
 * It's plain navigation (links and disclosure buttons in lists), so Tab moves
 * through it in reading order and screen readers announce the structure.
 */

export interface SideNavItem {
  id: string;
  label: string;
  /** Leaf items are links. Items with `items` are groups that open and close. */
  href?: string;
  icon?: IconComponent;
  /** A count or short label at the end of the row. */
  badge?: ReactNode;
  items?: SideNavItem[];
}

export interface SideNavSection {
  title?: string;
  items: SideNavItem[];
}

export interface SideNavigationProps {
  "aria-label": string;
  sections: SideNavSection[];
  /** The id of the current page. */
  currentId?: string;
  /**
   * Called when a link is followed, e.g. to close a mobile drawer. A client-side
   * router calls `event.preventDefault()` and navigates itself.
   */
  onNavigate?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

const contains = (item: SideNavItem, id?: string): boolean => !!id && (item.id === id || !!item.items?.some((child) => contains(child, id)));

const ROW = cx(
  "relative flex w-full items-center gap-2.5 rounded-control-md px-2.5 py-1.75 text-start text-body-md",
  "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out",
  focusRingNative,
);

/* Hover fades in and out on the row itself; only the current-page tile slides. */
const ROW_HOVER = "hover:bg-fg/5 hover:text-fg";

function NavRow({ item, depth, currentId, onNavigate, order = 0, shown = true }: { item: SideNavItem; depth: number; currentId?: string; onNavigate?: SideNavigationProps["onNavigate"]; order?: number; shown?: boolean }) {
  const childrenId = useId();
  const [open, setOpen] = useState(() => contains(item, currentId) && item.id !== currentId);
  const Icon = item.icon;
  const current = item.id === currentId;
  const indent = depth > 0 ? { paddingInlineStart: `calc(0.625rem + ${depth} * 1.25rem)` } : undefined;
  const body = (
    <>
      {Icon && <Icon aria-hidden className={cx("size-4 shrink-0", current ? "text-accent-600" : "text-icon-secondary")} />}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge != null && <span className="shrink-0 rounded-chip bg-muted px-1.5 font-mono text-caption tabular-nums text-fg-secondary">{item.badge}</span>}
    </>
  );

  // Rows inside a group fade and drop in one after another as it opens, and leave together as it closes.
  const appear = cx(
    "transition-[opacity,translate] ease-enter motion-reduce:transition-none",
    shown ? "translate-y-0 opacity-100 duration-(--ds-motion-duration-move)" : "-translate-y-1 opacity-0 duration-(--ds-motion-duration-base)",
  );
  const appearDelay = depth > 0 && shown ? { transitionDelay: `${60 + order * 35}ms` } : undefined;

  if (item.items?.length) {
    const holdsCurrent = contains(item, currentId);
    return (
      <li className={depth > 0 ? appear : undefined} style={appearDelay}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={childrenId}
          onClick={() => setOpen((o) => !o)}
          style={indent}
          className={cx(ROW, "cursor-pointer text-fg-secondary", ROW_HOVER, holdsCurrent && !open && "text-fg")}
        >
          {body}
          <ChevronRightIcon aria-hidden className={cx("size-4 shrink-0 text-icon-tertiary transition-transform duration-(--ds-motion-duration-moderate) rtl:-scale-x-100", open && "rotate-90 rtl:-rotate-90")} />
        </button>
        {/* The group's height eases open and shut (0fr to 1fr) instead of popping. */}
        <div
          data-slot="group"
          inert={!open}
          className={cx(
            "grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <ul id={childrenId} className="flex min-h-0 flex-col gap-0.5 overflow-hidden pt-0.5">
            {item.items.map((child, i) => (
              <NavRow key={child.id} item={child} depth={depth + 1} currentId={currentId} onNavigate={onNavigate} order={i} shown={open && shown} />
            ))}
          </ul>
        </div>
      </li>
    );
  }

  return (
    <li className={depth > 0 ? appear : undefined} style={appearDelay}>
      <a
        href={item.href ?? "#"}
        aria-current={current ? "page" : undefined}
        onClick={(event) => onNavigate?.(item.id, event)}
        style={indent}
        className={cx(ROW, current ? "text-body-md-strong text-fg" : cx("text-fg-secondary", ROW_HOVER))}
      >
        {body}
      </a>
    </li>
  );
}

type Box = { x: number; y: number; w: number; h: number };

export function SideNavigation({ "aria-label": ariaLabel, sections, currentId, onNavigate, className }: SideNavigationProps) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);

  // One highlight tile slides to the current link instead of each row swapping a fill.
  useLayoutEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const measure = () => {
      const el = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      // Inside a closed group the link is still laid out, just clipped: hide the tile.
      if (!el || el.offsetParent === null || el.closest("[inert]")) return setBox(null);
      const navRect = nav.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setBox({ x: r.left - navRect.left, y: r.top - navRect.top, w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [currentId, sections]);

  // Turn the slide on only after the first measure, so it doesn't fly in from the corner.
  useLayoutEffect(() => {
    if (!box || ready) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [box, ready]);

  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx("relative isolate flex w-full flex-col gap-5", className)}>
      {box && (
        <span
          aria-hidden
          data-slot="highlight"
          className={cx(
            // The same face as SegmentedControl's selected item: a filled tile with the soft field edge.
            "pointer-events-none absolute start-0 top-0 -z-10 rounded-control-md bg-muted ring ring-inset ring-line-field",
            ready && "transition-[transform,width,height] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
          )}
          style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}
        >
          <span className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-accent-600" />
        </span>
      )}
      {sections.map((section, i) => {
        const headingId = `${id}-section-${i}`;
        return (
          <div key={section.title ?? i} className="flex flex-col gap-1">
            {section.title && (
              <h2 id={headingId} className="px-2.5 font-mono text-eyebrow uppercase text-fg-secondary">
                {section.title}
              </h2>
            )}
            <ul aria-labelledby={section.title ? headingId : undefined} className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <NavRow key={item.id} item={item} depth={0} currentId={currentId} onNavigate={onNavigate} />
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
