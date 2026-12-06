"use client";
// The collapsible rail behaviour was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.

import { useTemplateCopy } from "../../foundations/template-copy";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { AsteriskIcon } from "../../icons/generated/asterisk";
import { BankIcon } from "../../icons/generated/bank";
import { CalendarIcon } from "../../icons/generated/calendar";
import { CloseIcon } from "../../icons/generated/close";
import { HeadphonesIcon } from "../../icons/generated/headphones";
import { HomeIcon } from "../../icons/generated/home";
import { ImageSparkleIcon } from "../../icons/generated/image-sparkle";
import { KanbanIcon } from "../../icons/generated/kanban";
import { MegaphoneIcon } from "../../icons/generated/megaphone";
import { MessageSparkleIcon } from "../../icons/generated/message-sparkle";
import { SearchIcon } from "../../icons/generated/search";
import { SettingsIcon } from "../../icons/generated/settings";
import { SidebarSolidIcon } from "../../icons/generated/sidebar";
import { UserHeartIcon } from "../../icons/generated/user-heart";
import { SettingsModal } from "../settings/settings-modal";
import { ThemeToggle } from "../theme-toggle/theme-toggle";
import { CloseButton } from "../../components/buttons/close-button";
import { Kbd } from "../../components/kbd/kbd";
import { FIELD_RULE } from "../../recipes/field";
import { cx } from "../../utils/cx";
import { DashboardTeamMenu } from "./dashboard-team-menu";
import { DashboardUserMenu } from "./dashboard-user-menu";

/**
 * Sidebar panel, set like the margin of a ledger. Expanded: 260px wide, p 12,
 * rounded-panel, a hairline border on the sunken fill, no shadow. The current
 * page is a paper row with a short accent rule in its margin, an accent icon
 * and ink text; counts are mono figures. Collapsed: 60px wide (36px icon
 * items + 12px padding); collapse button sits centered above the workspace
 * avatar, quick search becomes a 36px square, nav items become icon-only
 * squares, the team card reduces to its avatar.
 *
 * The two states morph into each other: the panel width animates while
 * labels / badges / kbd collapse via max-width + opacity.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

/**
 * Collapsible text/badge slot: fades and shrinks away when the rail closes,
 * and fades back in on expand. The icons/rows themselves stay pinned in
 * place — only these label/badge slots animate — so nothing jumps to center.
 */
function Collapsible({ collapsed, children, className }: { collapsed: boolean; children: ReactNode; className?: string }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity] duration-(--ds-motion-duration-slow) ease-standard",
        // Expanded, the cap is the row itself: a fixed cap (it was 160px)
        // clipped any label wider than it, "Components and Blocks" included.
        collapsed ? "max-w-0 opacity-0" : "max-w-full opacity-100",
        className,
      )}
    >
      {children}
    </span>
  ));
}

function NavItem({
  icon: Icon,
  label,
  badge,
  isSelected = false,
  collapsed = false,
  href = "#",
  onClick,
}: {
  icon: IconComponent;
  label: string;
  badge?: ReactNode;
  isSelected?: boolean;
  collapsed?: boolean;
  href?: string;
  /** Action rows (e.g. Settings → modal) intercept the navigation. */
  onClick?: () => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <a
      href={href}
      onClick={
        onClick
          ? (event) => {
              event.preventDefault();
              onClick();
            }
          : undefined
      }
      aria-current={isSelected ? "page" : undefined}
      aria-label={label}
      title={collapsed ? label : undefined}
      className={cx(
        "relative flex items-center justify-between overflow-hidden rounded-control-md p-2",
        "transition-[width,background-color] duration-(--ds-motion-duration-slow) ease-standard",
        collapsed ? "w-9" : "w-full",
        // The current page: a paper row lifted off the sunken rail, marked by
        // a short accent rule in its margin (the same mark as a chosen Select option).
        // The paper fill and accent rule of the current page are drawn by
        // NavHighlight behind the rows, so they slide from row to row.
        isSelected ? "bg-transparent" : "hover:bg-sunken-hover",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon
          className={cx("size-5 shrink-0", isSelected ? "text-accent-600" : "text-icon-secondary")}
          aria-hidden
        />
        <Collapsible collapsed={collapsed}>
          <span
            className={cx(
              "text-body-md-strong whitespace-nowrap",
              isSelected ? "text-fg" : "text-fg-secondary",
            )}
          >
            {label}
          </span>
        </Collapsible>
      </span>
      {badge && <Collapsible collapsed={collapsed}>{badge}</Collapsible>}
    </a>
  ));
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * The current page's fill: a paper tile with a short accent rule in its
 * margin (the same mark as a chosen Select option). One tile behind all the
 * rows, measured from the row marked `aria-current`, so choosing another page
 * slides it there instead of switching fills. It only animates after the
 * first measure, so it never flies in from the corner.
 */
function NavHighlight({ selected, collapsed }: { selected: string; collapsed: boolean }) {
  // The marker always renders (hidden until measured) so it can find its
  // own nav: a ref on the parent is not attached yet when this effect runs.
  const self = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [ready, setReady] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = self.current?.parentElement;
    if (!el) return;
    const measure = () => {
      const row = el.querySelector<HTMLElement>('[aria-current="page"]');
      setBox(row ? { top: row.offsetTop, left: row.offsetLeft, width: row.offsetWidth, height: row.offsetHeight } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll("a").forEach((row) => ro.observe(row));
    return () => ro.disconnect();
  }, [selected, collapsed]);
  useEffect(() => {
    if (!box || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [box, ready]);
  return (
    <span
      ref={self}
      aria-hidden
      className={cx(
        "pointer-events-none absolute start-0 top-0 rounded-control-md bg-surface",
        !box && "invisible",
        "before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-accent-600",
        ready && "transition-[transform,width,height] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
      )}
      style={box ? { transform: `translate(${box.left}px, ${box.top}px)`, width: box.width, height: box.height } : undefined}
    />
  );
}

/** A primary navigation row. Rows without an `href` are decoration only. */
export interface DashboardNavItem {
  key: string;
  label: string;
  icon: IconComponent;
  href?: string;
  badge?: string | number;
}

/** Kept as a name for callers that typed their `selected` prop; any key works. */
export type DashboardNavKey = string;

/** The default navigation set. Screens pass their own `items` with real routes. */
export const DASHBOARD_NAV: DashboardNavItem[] = [
  { key: "home", label: "Home", icon: HomeIcon, href: "#dashboard", badge: 152 },
  { key: "project-board", label: "Project board", icon: KanbanIcon, href: "#project-board" },
  { key: "marketing", label: "Marketing", icon: MegaphoneIcon, href: "#marketing" },
  { key: "calendar", label: "Calendar", icon: CalendarIcon, href: "#calendar" },
  { key: "finance", label: "Finance", icon: BankIcon, href: "#finance" },
  { key: "medical", label: "Medical Report", icon: AsteriskIcon, href: "#medical-profile" },
  { key: "ai-chat", label: "AI Chat", icon: MessageSparkleIcon, href: "#ai-chat" },
  { key: "ai-image", label: "AI Image Generation", icon: ImageSparkleIcon, href: "#ai-image-generation" },
  { key: "profile", label: "Profile", icon: UserHeartIcon, href: "#ai-profile" },
];

/**
 * The primary rows. A component of its own so the closures over `collapsed`
 * and the search query live here: built inline in the sidebar, the compiler
 * could not tell they leave `mobile` untouched and dropped the sidebar's
 * manual memoization.
 */
function NavRows({
  items,
  query,
  selected,
  collapsed,
  secondaryMatch,
}: {
  items: DashboardNavItem[];
  query: string;
  selected: string;
  collapsed: boolean;
  /** Whether Support or Settings matches, so "No results" only shows when nothing does. */
  secondaryMatch: boolean;
}) {
  const localize = useTemplateCopy();
  const shown = items.filter((item) => item.label.toLocaleLowerCase().includes(query));
  if (shown.length === 0 && !secondaryMatch && !collapsed) {
    return localize(<p className="px-2 py-3 text-body-md text-fg-tertiary">No results</p>);
  }
  return shown.map((item) => {
      const isSelected = selected === item.key;
      return (
        <NavItem
          key={item.key}
          icon={item.icon}
          label={item.label}
          href={item.href}
          isSelected={isSelected}
          collapsed={collapsed}
          badge={
            item.badge !== undefined ? (
              // Counts are set as quiet mono figures, like Tab counts, not pills.
              <span className={cx("font-mono text-caption tabular-nums", isSelected ? "text-fg" : "text-fg-secondary")}>
                {item.badge}
              </span>
            ) : undefined
          }
        />
      );
    });
}

export function DashboardSidebar({
  mobile = false,
  onClose,
  fluid = false,
  showThemeToggle = true,
  selected = "home",
  items = DASHBOARD_NAV,
  flat = false,
  className,
}: {
  /** Rendered inside the mobile drawer: always expanded, close button instead of collapse. */
  mobile?: boolean;
  onClose?: () => void;
  /** Expanded width fills its container below `lg` instead of the fixed
   *  260px (e.g. the landing page, where the sidebar isn't in a drawer).
   *  Collapsed width stays the fixed 60px rail at every breakpoint — the
   *  whole point of collapsing is to shrink, so it must never get
   *  overridden back to full width. */
  fluid?: boolean;
  /** Hide the app-level theme control when the sidebar is used as marketing artwork. */
  showThemeToggle?: boolean;
  /** Which nav item shows the current-page state. */
  selected?: DashboardNavKey;
  /** Primary navigation rows. The Pro dashboard's set unless a screen brings its own. */
  items?: DashboardNavItem[];
  /** Removes the floating panel treatment for a sidebar revealed beneath mobile content. */
  flat?: boolean;
  className?: string;
} = {}) {
  const localize = useTemplateCopy();
  const [collapsedState, setCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [suppressUserHover, setSuppressUserHover] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState("");
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const searchFieldRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const collapsed = mobile ? false : collapsedState;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matches = (label: string) => label.toLocaleLowerCase().includes(normalizedQuery);
  const secondaryLabels = ["Support", "Settings"];
  const secondaryMatch = secondaryLabels.some(matches);

  const activateSearch = useCallback(() => {
    if (!mobile) setCollapsed(false);
    setSearchActive(true);
  }, [mobile]);

  const deactivateSearch = useCallback((restoreFocus: boolean) => {
    setQuery("");
    setSearchActive(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => searchTriggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!searchActive) return;
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [searchActive]);

  useEffect(() => {
    if (!searchActive) return;

    const onOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Node && searchFieldRef.current?.contains(target)) return;
      deactivateSearch(false);
    };

    document.addEventListener("click", onOutsideClick);
    return () => document.removeEventListener("click", onOutsideClick);
  }, [deactivateSearch, searchActive]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key.toLocaleLowerCase() === "l" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        activateSearch();
      }
    };

    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [activateSearch]);

  return localize((
    <aside
      className={cx(
        "flex h-full shrink-0 flex-col justify-between overflow-hidden",
        flat
          ? "bg-canvas"
          : "rounded-panel border border-line bg-sunken",
        "transition-[width] duration-(--ds-motion-duration-slow) ease-standard",
        // Collapsed rail keeps the 60px spec: 1px border + 11px padding on each
        // side leaves an exactly 36px column so the w-9 (36px) icon items center.
        collapsed
          ? "w-15 px-2.75 py-3"
          : fluid
            ? "w-full p-3 lg:w-65"
            : "w-65 p-3",
        className,
      )}
    >
      {/* `overflow-y: auto` forces the x axis to clip too, and this box hugs
          its contents on every side — so the profile's hover pill (which
          outsets 6px) and focus rings landed outside it. Padding moves the clip edge out; the matching negative
          margin borrows that space back from the rail's own padding, leaving
          every child exactly where it was. */}
      <div
        className="-m-2 flex min-h-0 w-[calc(100%+16px)] flex-col gap-3 overflow-y-auto p-2 [scrollbar-width:none]"
      >
        {/* Workspace switcher / collapse control */}
        <div
          className={cx(
            "flex w-full transition-[gap] duration-(--ds-motion-duration-slow) ease-standard",
            collapsed
              ? "flex-col-reverse items-start justify-center gap-2.5"
              : "flex-row items-center justify-between",
          )}
        >
          {/* The clip is here to hide the label as `max-width` animates shut,
              but it also cropped the trigger's hover pill down to four corner
              arcs. Same trick as the scroller: pad the clip box out by the
              pill's 8px reach and pull it back with a negative margin, so the
              widths below are 16px larger than the footprint they produce. */}
          <div
            className={cx(
              "-m-2 min-w-0 overflow-hidden p-2 transition-[max-width,opacity,transform] duration-(--ds-motion-duration-slow) ease-standard",
              mobile && flat && searchActive
                ? "max-w-0 scale-95 opacity-0"
                : "max-w-51.5 scale-100 opacity-100",
            )}
          >
            <DashboardUserMenu
              collapsed={collapsed}
              suppressHover={suppressUserHover}
              onHoverSuppressionEnd={() => setSuppressUserHover(false)}
              avatarClassName={
                flat
                  ? "bg-sidebar-avatar"
                  : undefined
              }
            />
          </div>
          {mobile && flat ? (
            <div
              ref={searchFieldRef}
              className={cx(
                "relative flex h-9 items-center overflow-hidden rounded-control-md transition-[width,box-shadow,background-color] duration-(--ds-motion-duration-slow) ease-standard",
                FIELD_RULE,
                searchActive
                  ? "w-full gap-2 bg-surface pe-2.5 ps-2 ring ring-inset ring-focus after:scale-x-100"
                  : "w-9 gap-0 bg-muted px-2",
              )}
            >
              <button
                ref={searchTriggerRef}
                type="button"
                aria-label="Search"
                onClick={activateSearch}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center text-icon-secondary"
              >
                <SearchIcon className="size-5" aria-hidden />
              </button>
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Filter template navigation"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    deactivateSearch(true);
                  }
                }}
                placeholder="Search..."
                tabIndex={searchActive ? 0 : -1}
                className={cx(
                  "min-w-0 bg-transparent text-body-md-strong tracking-[-0.015em] text-fg outline-none placeholder:text-fg-tertiary",
                  "transition-[width,opacity] duration-(--ds-motion-duration-moderate) ease-standard",
                  searchActive
                    ? "w-full flex-1 opacity-100 delay-100"
                    : "pointer-events-none w-0 flex-none opacity-0 delay-0",
                )}
              />
              <CloseButton
                size="2xs"
                aria-label="Clear navigation search"
                onClick={() => deactivateSearch(true)}
                className={cx(
                  "shrink-0 bg-muted-hover transition-opacity duration-(--ds-motion-duration-base)",
                  searchActive ? "opacity-100 delay-150" : "pointer-events-none opacity-0 delay-0",
                )}
              />
            </div>
          ) : mobile ? (
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={onClose}
              className="cursor-pointer text-icon-secondary"
            >
              <CloseIcon className="size-5" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              onClick={() => {
                const isExpanding = collapsedState;
                if (!isExpanding) deactivateSearch(false);
                setCollapsed(!collapsedState);
                setSuppressUserHover(isExpanding);
              }}
              className={cx(
                "cursor-pointer text-icon-secondary transition-transform duration-(--ds-motion-duration-slow) ease-standard",
                collapsed && "flex w-9 items-center justify-center",
              )}
            >
              <SidebarSolidIcon
                className={cx("size-5 transition-transform duration-(--ds-motion-duration-slow) ease-standard", collapsed ? "rtl:-scale-x-100" : "-scale-x-100 rtl:scale-x-100")}
                aria-hidden
              />
            </button>
          )}
        </div>

        <div className="flex w-full flex-col gap-3">
          {/* Quick search */}
          {!flat && (searchActive && !collapsed ? (
            <div
              ref={searchFieldRef}
              className={cx(
                "relative flex w-full items-center gap-2 rounded-control-md bg-surface py-2 pe-2.5 ps-2 ring ring-inset ring-focus",
                "transition-[background-color,box-shadow] duration-(--ds-motion-duration-base) ease-out",
                FIELD_RULE,
                "after:scale-x-100",
              )}
            >
              <SearchIcon className="size-5 shrink-0 text-icon-secondary" aria-hidden />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Filter template navigation"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    deactivateSearch(true);
                  }
                }}
                placeholder="Search navigation…"
                className="min-w-0 flex-1 bg-transparent text-body-md-strong text-fg outline-none placeholder:text-fg-tertiary"
              />
              <CloseButton
                size="2xs"
                aria-label="Clear navigation search"
                onClick={() => deactivateSearch(true)}
                className="bg-muted-hover"
              />
            </div>
          ) : (
            <button
              ref={searchTriggerRef}
              type="button"
              aria-label="Quick Search"
              title={collapsed ? "Quick Search" : undefined}
              onClick={activateSearch}
              className={cx(
                "flex cursor-pointer items-center gap-2 rounded-control-md bg-muted p-2 hover:bg-muted-hover",
                "transition-[width,background-color] duration-(--ds-motion-duration-slow) ease-standard",
                collapsed ? "w-9" : "w-full",
              )}
            >
              <span className={cx("flex min-w-0 items-center gap-2", !collapsed && "flex-1")}>
                <SearchIcon className="size-5 shrink-0 text-icon-secondary" aria-hidden />
                <Collapsible collapsed={collapsed}>
                  <span className="text-body-md-strong whitespace-nowrap text-fg-secondary">
                    Quick Search
                  </span>
                </Collapsible>
              </span>
              <Collapsible collapsed={collapsed}>
                <Kbd>⌘L</Kbd>
              </Collapsible>
            </button>
          ))}

          {/* Primary nav. The 2px inset is for the expanded rail only: the
              collapsed column is exactly as wide as a 36px item, so padding
              here pushes every item 2px right and the rail's own clip shaves
              that much off its selected fill and hover state. */}
          <nav className={cx("relative flex w-full flex-col gap-1", !collapsed && "px-0.5")}>
            <NavHighlight selected={selected} collapsed={collapsed} />
            <NavRows
              items={items}
              query={normalizedQuery}
              selected={selected}
              collapsed={collapsed}
              secondaryMatch={secondaryMatch}
            />
          </nav>
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-3">
        {showThemeToggle &&
          (collapsed ? (
            <ThemeToggle collapsed />
          ) : (
            <ThemeToggle
              appearance="sidebar-segmented"
              className={flat ? "!bg-sunken" : undefined}
            />
          ))}
        {/* Secondary nav */}
        <nav className="flex w-full flex-col gap-1">
          {matches("Support") && (
            <NavItem icon={HeadphonesIcon} label="Support" collapsed={collapsed} />
          )}
          {matches("Settings") && (
            <NavItem
              icon={SettingsIcon}
              label="Settings"
              collapsed={collapsed}
              onClick={() => setSettingsOpen(true)}
            />
          )}
        </nav>

        {/* Team card → opens the profile menu next to the sidebar */}
        <DashboardTeamMenu
          collapsed={collapsed}
          className={flat ? "!bg-sunken" : undefined}
        />
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </aside>
  ));
}
