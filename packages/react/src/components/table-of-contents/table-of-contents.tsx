"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * TableOfContents: the "On this page" outline beside a long page. It marks
 * the section being read as you scroll (`aria-current="location"`), and a
 * click scrolls to the heading and moves focus there, so keyboard and screen
 * reader users land in the right place too.
 *
 * Pass `items`, or point it at a container and it collects the headings
 * (they need ids).
 */

export interface TocItem {
  id: string;
  label: string;
  /** 2 for sections, 3 for subsections. Default 2. */
  level?: 2 | 3;
}

export interface TableOfContentsProps {
  items?: TocItem[];
  /** Collect headings from here when `items` isn't given. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Headings to collect. Default "h2[id], h3[id]". */
  selector?: string;
  /** Default "On this page". */
  title?: string;
  /** Write the heading's id into the URL on click. Default true. */
  updateHash?: boolean;
  className?: string;
}

export function TableOfContents({ items: given, containerRef, selector = "h2[id], h3[id]", title = "On this page", updateHash = true, className }: TableOfContentsProps) {
  const [collected, setCollected] = useState<TocItem[]>([]);
  const items = given ?? collected;
  const [active, setActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const activeBar = useRail(list, active);
  const hoverBar = useRail(list, hovered);
  // While a click scrolls the page, the scroll spy stays quiet, so the marker
  // glides once to the chosen entry instead of stepping through every section.
  const pinnedUntil = useRef(0);

  useEffect(() => {
    if (given || !containerRef?.current) return;
    const headings = [...containerRef.current.querySelectorAll<HTMLElement>(selector)];
    setCollected(headings.map((h) => ({ id: h.id, label: h.textContent ?? "", level: h.tagName === "H3" ? 3 : 2 })));
  }, [given, containerRef, selector]);

  // The active section is the last heading that has scrolled past the top third.
  useEffect(() => {
    const headings = items.map((item) => document.getElementById(item.id)).filter((h): h is HTMLElement => h !== null);
    if (!headings.length) return;
    const release = () => {
      if (!pinnedUntil.current) return;
      pinnedUntil.current = 0;
      update();
    };
    const update = () => {
      if (performance.now() < pinnedUntil.current) return;
      const line = window.innerHeight * 0.3;
      const passed = headings.filter((h) => h.getBoundingClientRect().top <= line);
      setActive((passed.at(-1) ?? headings[0])!.id);
    };
    update();
    // Capture, so scrolling inside a panel counts as well as the page.
    window.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("scrollend", release, { capture: true });
    return () => {
      window.removeEventListener("scrollend", release, { capture: true });
      window.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, [items]);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    pinnedUntil.current = performance.now() + (reduce ? 0 : 1200);
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (updateHash) history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  if (!items.length) return null;

  return (
    <nav aria-label={title} className={cx("flex flex-col gap-3", className)}>
      <p className="font-mono text-eyebrow uppercase text-fg-secondary">{title}</p>
      {/* Two markers ride the rail: the accent one slides to the current section,
          a quieter one follows the pointer and fades in and out. */}
      <ol ref={list} onPointerLeave={() => setHovered(null)} className="relative flex flex-col border-s border-line">
        <Rail box={hoverBar} visible={hovered !== null && hovered !== active} className="bg-line-control" />
        <Rail box={activeBar} visible={active !== null} className="bg-accent-600" />
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id} data-toc-id={item.id} onPointerEnter={() => setHovered(item.id)}>
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                onClick={(event) => go(event, item.id)}
                onFocus={() => setHovered(item.id)}
                onBlur={() => setHovered(null)}
                className={cx(
                  "block rounded-e-xs py-1 text-body-sm transition-colors duration-(--ds-motion-duration-moderate) ease-out",
                  item.level === 3 ? "ps-6" : "ps-3",
                  current ? "text-fg" : "text-fg-secondary hover:text-fg",
                  focusRingNative,
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type Box = { y: number; h: number } | null;

/** Where the item with this id sits in the list, re-measured when the list resizes. */
function useRail(list: RefObject<HTMLOListElement | null>, id: string | null) {
  const [box, setBox] = useState<Box>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el || !id) return;
    const measure = () => {
      const item = el.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(id)}"]`);
      if (item) setBox({ y: item.offsetTop, h: item.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [list, id]);
  return box;
}

/**
 * A 2px marker on the rail. It slides between items only while it is showing;
 * when it appears it fades in where it belongs, so it never flies in from the top.
 */
function Rail({ box, visible, className }: { box: Box; visible: boolean; className: string }) {
  const shown = visible && box !== null;
  const wasShown = useRef(false);
  useEffect(() => {
    wasShown.current = shown;
  });
  const animate = shown && wasShown.current;
  return (
    <span
      aria-hidden
      className={cx(
        "pointer-events-none absolute -start-px top-0 w-0.5 rounded-full",
        animate
          ? "transition-[translate,height,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-[opacity]"
          : "transition-opacity duration-(--ds-motion-duration-moderate) ease-out",
        shown ? "opacity-100" : "opacity-0",
        className,
      )}
      style={{ translate: `0 ${box?.y ?? 0}px`, height: box?.h ?? 0 }}
    />
  );
}
