import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { CloseIcon, CrownIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import {
  AccentPicker,
  Badge,
  Button,
  CommandGroup,
  CommandItem,
  CommandPalette,
  IconButton,
  Kbd,
  Popover,
  PopoverTrigger,
  cx,
  focusRingNative,
  useTheme,
} from "@agenticuix/react";
import { GROUPS } from "../showcase/catalog";
import { DocsNav } from "./docs-nav";
import { HeaderAccount } from "./google-auth";
import { GitHubButton } from "./github-button";
import { AgenticLogo } from "./logo";
import { SITE_NAME, VERSION } from "./meta";
import { NAV, entriesIn, navigate } from "./routes";
import type { Route } from "./routes";

/** Where a theme change spreads from: the click, or the control's centre from the keyboard. */
type Origin = { x: number; y: number };
const centreOf = (el: Element): Origin => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/* -------------------------------------------------------------------------- */
/*                                    Theme                                   */
/* -------------------------------------------------------------------------- */

/** One button that flips between light and dark. The site doesn't follow the OS. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <IconButton
      icon={dark ? SunIcon : MoonIcon}
      size="small"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={(event) => setTheme(dark ? "light" : "dark", event.detail ? { x: event.clientX, y: event.clientY } : centreOf(event.currentTarget))}
      className={className}
    />
  );
}

/** A dot in the current accent, inside a ring: the accent button's icon. */
const AccentDot: IconComponent = ({ className, ...props }) => (
  <svg viewBox="0 0 20 20" className={className} {...props}>
    <circle cx="10" cy="10" r="8.25" className="fill-none stroke-line-control" strokeWidth="1.5" />
    <circle cx="10" cy="10" r="5.5" className="fill-accent-600 transition-[fill] duration-(--ds-motion-duration-moderate)" />
  </svg>
);

/** A circle in the accent colour. Click it to pick another accent for the whole site. */
export function AccentButton({ className }: { className?: string }) {
  return (
    <PopoverTrigger>
      <Button iconOnly variant="secondary" size="sm" leadingIcon={AccentDot} aria-label="Change accent colour" className={className} />
      <Popover title="Accent colour" placement="bottom end" className="w-max">
        <AccentPicker showCustom={false} />
      </Popover>
    </PopoverTrigger>
  );
}

/** The header's call to action: the plans. */
export function GetProButton({ className }: { className?: string }) {
  return (
    <Button variant="primary" size="sm" leadingIcon={CrownIcon} onPress={() => navigate("/pricing")} className={className}>
      Get Pro
    </Button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Search                                   */
/* -------------------------------------------------------------------------- */

const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Site search, on the system's own command palette. */
export function SiteSearch({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      shortcut="k"
      aria-label="Search the docs"
      placeholder="Search components, blocks, charts…"
      onAction={(key) => {
        navigate(`/components/${String(key)}`);
      }}
    >
      {GROUPS.map((group) => (
        <CommandGroup key={group.name} title={group.name}>
          {entriesIn(group.name).map((entry) => (
            <CommandItem key={entry.slug} id={entry.slug} description={entry.summary} keywords={[group.name, ...(entry.aliases ?? [])]}>
              {entry.name}
            </CommandItem>
          ))}
        </CommandGroup>
      ))}
    </CommandPalette>
  );
}

function SearchButton({ onPress }: { onPress: () => void }) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label="Search docs"
      aria-keyshortcuts="Meta+K Control+K"
      className={cx(
        // Looks and behaves like our SearchField (field edge, darker on hover, eased), at the
        // same 36px as every other control in the header.
        "flex h-control-sm items-center gap-2 rounded-control-md bg-surface ps-2.5 pe-1.5 pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center pointer-coarse:px-3 text-body-sm text-fg-secondary shadow-raised ring ring-inset ring-line-field press-motion hover:text-fg hover:ring-line-field-hover motion-reduce:transition-none xl:w-64",
        focusRingNative,
      )}
    >
      <SearchIcon aria-hidden className="size-4 shrink-0" />
      {/* From lg the header also holds the nav and theme toggle: the words return at xl, where there's room. */}
      <span className="hidden whitespace-nowrap sm:inline lg:hidden xl:inline">Search docs…</span>
      <Kbd className="ms-auto hidden px-1.5 sm:inline-flex">{isApple() ? "⌘K" : "Ctrl K"}</Kbd>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Header                                   */
/* -------------------------------------------------------------------------- */

/** The logo: the Agentic DS wordmark and the library version. */
export function Wordmark({ showVersion = true }: { showVersion?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <a href="/home" aria-label={`${SITE_NAME} home`} className={cx("relative flex items-center gap-2.5 rounded-control-sm pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-3.5 pointer-coarse:before:content-[''] transition-opacity duration-(--ds-motion-duration-base) ease-out hover:opacity-70 motion-reduce:transition-none", focusRingNative)}>
        <AgenticLogo className="h-4.5" />
      </a>
      {showVersion && <Badge aria-label={`Version ${VERSION}`}>v{VERSION}</Badge>}
    </span>
  );
}


/** True once the page has scrolled off its top, so the header can gain its surface. */
function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > threshold);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

/**
 * The current section's tile: one bordered tile behind the links that slides
 * to the current one (and eases its size) instead of each link switching its
 * own fill. It only animates after the first measure, so it never flies in.
 */
function NavHighlight({ route, pink }: { route: Route; pink: boolean }) {
  const self = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const nav = self.current?.parentElement;
    if (!nav) return;
    const measure = () => {
      const a = nav.querySelector<HTMLElement>('a[aria-current="page"]');
      setBox(a && a.offsetWidth ? { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [route]);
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
        "pointer-events-none absolute start-0 top-0 rounded-control-sm ring ring-inset",
        pink ? "bg-tag-rose ring-tag-rose-fg/20" : "bg-muted ring-line-field",
        !box && "opacity-0",
        ready && "transition-[transform,width,height,background-color,box-shadow,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
      )}
      style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : undefined}
    />
  );
}

export function SiteHeader({ route }: { route: Route }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // At the very top the header is see-through, so the page (the home hero's light) runs up behind it;
  // scrolled, it's a frosted bar with a rule and a soft shadow.
  const scrolled = useScrolled();

  // Any navigation closes the menu sheet.
  useEffect(() => setMenuOpen(false), [route]);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-(--ds-motion-duration-moderate) ease-standard",
        scrolled ? "border-line bg-canvas/92 shadow-raised [backdrop-filter:var(--ds-effect-glass-panel)]" : "border-transparent bg-transparent",
      )}
    >
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6 xl:gap-6">
        <Wordmark />

        <nav aria-label="Sections" className="relative isolate hidden items-center gap-1 lg:flex">
          <NavHighlight route={route} pink={NAV.some((item) => item.pink && item.matches(route))} />
          {NAV.map((item) => {
            const current = item.matches(route);
            return (
              <a
                key={item.label}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cx(
                  // One weight for every state, so nothing shifts when the
                  // section changes; the sliding tile marks the current one.
                  "relative flex h-control-sm items-center rounded-control-sm px-3 text-body-md-strong whitespace-nowrap transition-[background-color,color] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
                  item.pink
                    ? cx("flex items-center gap-1.5 text-tag-rose-fg", !current && "hover:bg-tag-rose")
                    : current
                      ? "text-fg"
                      : "text-fg-secondary hover:bg-[color-mix(in_oklch,currentColor_6%,transparent)] hover:text-fg",
                  item.wide && "hidden xl:flex",
                  focusRingNative,
                )}
              >
                {item.pink && <span aria-hidden className="size-1.5 rounded-full bg-tag-rose-fg" />}
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <SearchButton onPress={() => setSearchOpen(true)} />
          <AccentButton className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <GitHubButton size="sm" className="hidden md:inline-flex" />
          {/* Settings on the left of the rule, your account on the right. */}
          <span aria-hidden className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <HeaderAccount />
          <GetProButton className="hidden sm:inline-flex" />
          <IconButton icon={MenuIcon} size="small" aria-label="Open menu" onClick={() => setMenuOpen(true)} className="lg:hidden" />
        </div>
      </div>

      <SiteSearch isOpen={searchOpen} onOpenChange={setSearchOpen} />

      {/* Small screens: the top links, then the same contents tree as the sidebar, in a full-height sheet. */}
      <ModalOverlay
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        isDismissable
        className="fixed inset-0 z-50 bg-scrim transition-opacity data-[entering]:opacity-0 data-[exiting]:opacity-0 lg:hidden"
      >
        <Modal className="fixed inset-y-0 end-0 w-full max-w-sm bg-canvas transition-transform duration-(--ds-motion-duration-slow) ease-enter data-[entering]:translate-x-full data-[exiting]:translate-x-full rtl:data-[entering]:-translate-x-full rtl:data-[exiting]:-translate-x-full motion-reduce:transition-none">
          <Dialog aria-label="Menu" data-docs-scroll className="flex h-full flex-col gap-6 overflow-y-auto p-5">
            {/* Pinned: the sheet scrolls to the current page, and on a phone it fills the screen, so this is the only way out. */}
            <div className="sticky -top-5 z-10 -mx-5 -mt-5 flex h-14 items-center justify-between border-b border-line bg-canvas px-5">
              <Wordmark showVersion={false} />
              <IconButton icon={CloseIcon} size="small" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AccentButton />
              <ThemeToggle />
              <GitHubButton size="sm" />
              <GetProButton className="ms-auto" />
            </div>
            <nav aria-label="Sections">
              <ul className="flex flex-col gap-0.5">
                {NAV.map((item) => {
                  const current = item.matches(route);
                  return (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        aria-current={current ? "page" : undefined}
                        className={cx(
                          "flex items-center gap-2 rounded-control-sm px-2.5 py-2 text-body-md-strong transition-colors duration-(--ds-motion-duration-base) motion-reduce:transition-none",
                          item.pink
                            ? cx("text-tag-rose-fg", current ? "bg-tag-rose" : "hover:bg-tag-rose/70")
                            : current
                              ? "bg-muted text-fg"
                              : "text-fg-secondary hover:bg-surface-hover hover:text-fg",
                          focusRingNative,
                        )}
                      >
                        {item.pink && <span aria-hidden className="size-1.5 rounded-full bg-tag-rose-fg" />}
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="border-t border-line pt-4">
              <DocsNav route={route} />
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </header>
  );
}
