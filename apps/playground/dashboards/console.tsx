import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "../src/styles.css";
import {
  ApiIcon, BellIcon, BookOpenIcon, ChevronsUpDownIcon, CloudIcon, KeyboardIcon, LogOutIcon, MenuIcon, MoonIcon, MoreVerticalIcon, PlusIcon, QuestionCircleIcon, SearchIcon, SettingsIcon, SidebarLeftCloseIcon, SidebarLeftOpenIcon,
  SparklesIcon, SunIcon, TerminalIcon, UserIcon,
  Avatar, Badge, Button, CommandGroup, CommandItem, CommandPalette, Dialog, Drawer, IconButton, Kbd, Link, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, Popover, PopoverTrigger, SegmentedControl,
  SegmentedControlItem, Select, SelectItem, SideNavigation, Skeleton, SkeletonGroup, StatusDot, ThemeProvider, Toaster, cx, toast, useTheme,
} from "@agenticuix/react";
import { EmbedTheme } from "./embed";
import { AGREEMENTS, APP, NAV, NOTES, ORDER, PROJECTS, SERVICES, SPANS, USER, VIEWS, isSpan, isView } from "./console/data";
import type { Credential, Service, Span, ViewId } from "./console/data";
import { Agreements, Consent, Credentials, Enabled, Library, startAccepted } from "./console/pages";
import type { Accepted } from "./console/pages";
import { HOVER, MOVE, Tile, swapClass, useSwap, useWide } from "./workspace/parts";

/**
 * Juniper: a made-up cloud console, built only from system components.
 * Nothing is pinned to an edge: the menu, the top bar and the tools at the end each float over the page.
 * ?view=, ?span= and ?theme= open it in a given state, so each can be checked.
 */
document.documentElement.dataset.shape = "cawar";

const params = new URLSearchParams(location.search);
const readView = (value: string | null): ViewId => (isView(value) ? value : "enabled");

/** A pane that floats over the page: the menu, the top bar and the tools. */
const FLOAT = "glass-panel border shadow-overlay";

/** Wait two frames, so the element is on screen and no longer inert, then focus it. */
const focusSoon = (selector: string) => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()));

/** The first paint: the shape of a page that is coming, before its content. */
function Boot() {
  return (
    <SkeletonGroup label="Loading" className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-surface" />
        <Skeleton className="h-72 rounded-surface" />
        <Skeleton className="h-72 rounded-surface" />
      </div>
      <Skeleton className="h-96 rounded-surface" />
    </SkeletonGroup>
  );
}

/* ------------------------------------------------------------------- menu */

function Brand() {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-control-xs bg-action-primary text-on-accent"><CloudIcon className="size-4" /></span>
      <span className="min-w-0 truncate text-body-md-strong text-fg">{APP}</span>
    </span>
  );
}

function Sidebar({ view, go, counts, onCollapse }: { view: ViewId; go: (view: ViewId) => void; counts: Partial<Record<ViewId, string>>; onCollapse?: () => void }) {
  const sections = NAV.map((section) => ({ ...section, items: section.items.map((item) => ({ ...item, badge: counts[item.id as ViewId] ?? item.badge })) }));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-4">
        <Brand />
        {onCollapse && <span data-hide-nav className="flex"><IconButton variant="ghost" size="sm" icon={SidebarLeftCloseIcon} aria-label="Hide menu" tooltip="Hide menu" onClick={onCollapse} /></span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-4 pb-4">
        <SideNavigation aria-label="APIs and services" sections={sections} currentId={view} onNavigate={(id, event) => { event.preventDefault(); go(id as ViewId); }} />
      </div>
      <div className="shrink-0 px-3 pb-3">
        <SideNavigation
          aria-label="Help"
          sections={[{ items: [{ id: "docs", label: "Documentation", href: "#docs", icon: BookOpenIcon }, { id: "help", label: "Help and support", href: "#help", icon: QuestionCircleIcon }] }]}
          onNavigate={(_, event) => { event.preventDefault(); toast.info("Help pages are not part of this demo"); }}
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- top bar */

function ProjectSwitch({ project, onProject }: { project: string; onProject: (id: string) => void }) {
  const here = PROJECTS.find((p) => p.id === project) ?? PROJECTS[0];
  return (
    <MenuTrigger>
      <Button variant="ghost" className="min-w-0 shrink justify-start px-2" aria-label={`Project: ${here.name}. Switch project`}>
        <span className="flex min-w-0 items-center gap-2">
          {/* A phone keeps the room for the name. */}
          <span className="hidden shrink-0 sm:flex"><Avatar size="xs" color="blue" initials={here.name.split(" ").map((w) => w[0]).join("")} alt="" /></span>
          <span className="min-w-0 truncate text-body-sm-strong text-fg" title={here.name}>{here.name}</span>
          <ChevronsUpDownIcon aria-hidden className="size-3.5 shrink-0 text-icon-tertiary" />
        </span>
      </Button>
      <Menu placement="bottom start" selectionMode="single" selectedKeys={[here.id]} onAction={(key) => (key === "new" ? toast.info("New projects are not part of this demo") : onProject(String(key)))}>
        <MenuSection title="Projects">
          {PROJECTS.map((p) => <MenuItem key={p.id} id={p.id} description={p.note}>{p.name}</MenuItem>)}
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="new" icon={PlusIcon}>New project</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/* ------------------------------------------------------------------ tools */

const FRESH = NOTES.filter((n) => n.fresh).length;

function Notices() {
  return (
    <PopoverTrigger>
      <span className="relative flex">
        <Button variant="ghost" iconOnly leadingIcon={BellIcon} aria-label={`Notifications, ${FRESH} new`} />
        <Badge color="primary" aria-hidden className="pointer-events-none absolute -end-0.5 -top-0.5">{FRESH}</Badge>
      </span>
      <Popover title="Notifications" placement="bottom end">
        <ul className="-mx-1 flex w-72 max-w-full flex-col gap-0.5">
          {NOTES.map((n) => (
            <li key={n.id} className="flex items-center gap-3 rounded-item px-1 py-2">
              <Tile icon={n.icon} pop={n.pop} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body-sm-strong text-fg" title={n.title}>{n.title}</span>
                <span className="text-caption text-fg-tertiary">{n.when}</span>
              </span>
              {n.fresh && <StatusDot color="indigo" aria-label="New" />}
            </li>
          ))}
        </ul>
      </Popover>
    </PopoverTrigger>
  );
}

/** Light or dark, one press. The new theme spreads from the button. */
function useThemeFlip() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const flip = (from?: HTMLElement | null) => {
    const r = from?.getBoundingClientRect();
    setTheme(dark ? "light" : "dark", r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };
  return { dark, flip };
}

function Tools() {
  const { dark, flip } = useThemeFlip();
  const themeRef = useRef<HTMLSpanElement>(null);
  const later = (what: string) => toast.info(`${what} is not part of this demo`);
  return (
    <div role="toolbar" aria-label="Tools" className={cx("pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-surface p-1.5", FLOAT)}>
      <span className="hidden sm:flex"><IconButton variant="ghost" icon={SparklesIcon} aria-label="Ask the assistant" tooltip="Assistant" onClick={() => later("The assistant")} /></span>
      <span className="hidden sm:flex"><IconButton variant="ghost" icon={TerminalIcon} aria-label="Open the terminal" tooltip="Terminal" onClick={() => later("The terminal")} /></span>
      <Notices />
      <span ref={themeRef} className="hidden sm:flex"><IconButton variant="ghost" icon={dark ? SunIcon : MoonIcon} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} tooltip={dark ? "Light theme" : "Dark theme"} onClick={() => flip(themeRef.current)} /></span>
      <MenuTrigger>
        <Button variant="ghost" iconOnly leadingIcon={MoreVerticalIcon} aria-label="More" />
        <Menu
          placement="bottom end"
          onAction={(key) => {
            if (key === "theme") flip();
            else later(key === "assistant" ? "The assistant" : key === "terminal" ? "The terminal" : key === "keys" ? "The shortcut list" : key === "settings" ? "Console settings" : "Help");
          }}
        >
          <MenuItem id="assistant" icon={SparklesIcon}>Assistant</MenuItem>
          <MenuItem id="terminal" icon={TerminalIcon}>Terminal</MenuItem>
          <MenuItem id="theme" icon={dark ? SunIcon : MoonIcon}>{dark ? "Light theme" : "Dark theme"}</MenuItem>
          <MenuSeparator />
          <MenuItem id="keys" icon={KeyboardIcon}>Keyboard shortcuts</MenuItem>
          <MenuItem id="settings" icon={SettingsIcon}>Console settings</MenuItem>
          <MenuItem id="help" icon={QuestionCircleIcon}>Help</MenuItem>
        </Menu>
      </MenuTrigger>
      <MenuTrigger>
        <Button variant="ghost" className="size-10 px-0" aria-label={`${USER.name}, ${USER.email}. Account menu`}>
          <Avatar size="sm" color="blue" initials={USER.initials} alt="" />
        </Button>
        <Menu placement="bottom end" onAction={(key) => later(key === "out" ? "Signing out" : "Your account")}>
          <MenuSection title={USER.email}>
            <MenuItem id="account" icon={UserIcon}>Your account</MenuItem>
            <MenuItem id="out" icon={LogOutIcon}>Sign out</MenuItem>
          </MenuSection>
        </Menu>
      </MenuTrigger>
    </div>
  );
}

/* -------------------------------------------------------------------- app */

function App() {
  const [view, setView] = useState<ViewId>(() => readView(params.get("view")));
  const [span, setSpan] = useState<Span>(() => { const v = params.get("span"); return isSpan(v) ? v : "1d"; });
  const [project, setProject] = useState<string>(PROJECTS[0].id);
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(params.has("empty") ? [] : SERVICES.filter((x) => x.on).map((x) => x.id)));
  const [search, setSearch] = useState(params.has("search"));
  const [find, setFind] = useState("");
  const [made, setMade] = useState<Credential[]>([]);
  const [accepted, setAccepted] = useState<Accepted>(startAccepted);
  const [nav, setNav] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [booting, setBooting] = useState(true);
  const wide = useWide("(min-width: 1024px)");
  const [shown, leaving] = useSwap(view);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 700);
    return () => window.clearTimeout(t);
  }, []);

  const go = useCallback((next: ViewId) => {
    setView(next);
    setDrawer(false);
    const url = new URL(location.href);
    if (next === "enabled") url.searchParams.delete("view");
    else url.searchParams.set("view", next);
    for (const key of ["search", "empty"]) url.searchParams.delete(key);
    // An embedding frame may refuse an address change; the page still changes.
    try {
      history.pushState(null, "", url);
    } catch {
      /* keep the address as it is */
    }
  }, []);

  // Back and forward walk the places that were opened.
  useEffect(() => {
    const onPop = () => setView(readView(new URLSearchParams(location.search).get("view")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A new place starts at its top, and tells the document its name.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    document.title = `${VIEWS[shown].title} · ${APP}, cloud console`;
  }, [shown]);

  const toggle = useCallback((service: Service, on: boolean) => {
    setEnabled((set) => { const next = new Set(set); if (on) next.add(service.id); else next.delete(service.id); return next; });
    toast.success(on ? `${service.name} enabled` : `${service.name} disabled`, { description: "This is a sample, so nothing was really changed." });
  }, []);

  const here = VIEWS[shown];
  const waiting = AGREEMENTS.filter((a) => !accepted[a.id]).length;
  const sidebar = (onCollapse?: () => void) => <Sidebar view={view} go={go} counts={{ enabled: String(enabled.size), agreements: waiting ? String(waiting) : undefined }} onCollapse={onCollapse} />;
  const pickSpan = (next: string) => { if (isSpan(next)) setSpan(next); };

  return (
    <>
      <Link href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-3 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-control-sm focus-visible:bg-surface focus-visible:px-3 focus-visible:py-2">Skip to content</Link>
      <div className="flex h-dvh gap-3 overflow-hidden bg-canvas p-3 text-fg">
        <aside aria-label="Menu" inert={!nav} className={cx("hidden w-64 shrink-0 transition-[margin,opacity] lg:block", MOVE, nav ? "ms-0 opacity-100" : "-ms-67 opacity-0")}>
          <div className={cx("h-full rounded-surface", FLOAT)}>{wide && sidebar(() => { setNav(false); focusSoon("[data-show-nav] button"); })}</div>
        </aside>
        <div className="relative min-w-0 flex-1">
          <div ref={scroller} className="absolute inset-0 overflow-y-auto">
            <main id="main" tabIndex={-1} className="mx-auto flex min-h-full w-full max-w-384 min-w-0 flex-col gap-5 px-1 pt-20 pb-4 sm:px-2">
              <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                <div className={cx("flex min-w-0 flex-col gap-1", swapClass(leaving))}>
                  <h1 className="min-w-0 truncate text-title-lg-strong tracking-tight text-fg" title={here.title}>{here.title}</h1>
                  <p className="text-body-sm text-pretty text-fg-secondary">{here.note}</p>
                </div>
                {shown === "enabled" && (
                  <div className={cx("flex max-w-full flex-wrap items-center gap-2", swapClass(leaving))}>
                    <span className="hidden md:flex">
                      <SegmentedControl aria-label="Time span" size="sm" selectedKeys={[span]} onSelectionChange={(k) => { const next = [...k][0]; if (next) pickSpan(String(next)); }}>
                        {SPANS.map((x) => <SegmentedControlItem key={x.id} id={x.id}>{x.label}</SegmentedControlItem>)}
                      </SegmentedControl>
                    </span>
                    <span className="flex md:hidden">
                      <Select aria-label="Time span" size="sm" className="w-32" selectedKey={span} onSelectionChange={(k) => k && pickSpan(String(k))}>
                        {SPANS.map((x) => <SelectItem key={x.id} id={x.id}>{x.label}</SelectItem>)}
                      </Select>
                    </span>
                    <Button variant="primary" size="sm" leadingIcon={PlusIcon} onPress={() => go("library")}>Enable APIs</Button>
                  </div>
                )}
              </header>
              <div className={cx("flex min-h-0 flex-1 flex-col", swapClass(leaving))}>
                {booting ? <Boot /> : (
                  <div key={shown} className="flex min-h-0 flex-1 animate-reveal flex-col">
                    {shown === "enabled" ? <Enabled enabled={enabled} span={span} onDisable={(x) => toggle(x, false)} onLibrary={() => go("library")} />
                      : shown === "library" ? <Library enabled={enabled} onToggle={toggle} query={find} onQuery={setFind} />
                      : shown === "credentials" ? <Credentials made={made} onMade={setMade} />
                      : shown === "consent" ? <Consent />
                      : <Agreements accepted={accepted} onAccepted={setAccepted} />}
                  </div>
                )}
              </div>
              <footer className="mt-auto border-t border-line pt-4 text-caption text-pretty text-fg-tertiary">
                Sample data for a design demo. The project, the services, the keys and every number are made up.
              </footer>
            </main>
          </div>
          {/* The page fades out under the floating bars, so text never shows through the gaps between them. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-linear-to-b from-canvas via-canvas/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-3">
            <div className={cx("pointer-events-auto flex min-w-0 flex-1 items-center gap-1 rounded-surface p-1.5", FLOAT)}>
              <span className="flex lg:hidden"><IconButton variant="ghost" icon={MenuIcon} aria-label="Open menu" onClick={() => setDrawer(true)} /></span>
              {!nav && <span data-show-nav className="hidden lg:flex"><IconButton variant="ghost" icon={SidebarLeftOpenIcon} aria-label="Show menu" tooltip="Show menu" onClick={() => { setNav(true); focusSoon("[data-hide-nav] button"); }} /></span>}
              <ProjectSwitch project={project} onProject={(id) => { setProject(id); toast.success(`Switched to ${PROJECTS.find((p) => p.id === id)?.name ?? "the project"}`, { description: "This is a sample, so the numbers stay the same." }); }} />
              <span className="ms-auto hidden min-w-0 flex-1 justify-end sm:flex md:max-w-md">
                <Button variant="secondary" className="w-full min-w-0 justify-start" leadingIcon={SearchIcon} onPress={() => setSearch(true)} aria-label="Search">
                  <span className="flex w-full min-w-0 items-center justify-between gap-3 text-body-sm text-fg-tertiary">
                    <span className="truncate">Search resources and docs</span>
                    <Kbd>⌘K</Kbd>
                  </span>
                </Button>
              </span>
              <span className="ms-auto flex sm:hidden"><IconButton variant="ghost" icon={SearchIcon} aria-label="Search" onClick={() => setSearch(true)} /></span>
            </div>
            <Tools />
          </div>
        </div>
      </div>
      <Drawer placement="start" size="sm" isOpen={drawer && !wide} onOpenChange={setDrawer}>
        <Dialog aria-label="Menu" showClose={false} bodyClassName="p-0">{sidebar()}</Dialog>
      </Drawer>
      <CommandPalette isOpen={search} onOpenChange={setSearch} shortcut="k" placeholder={`Search ${APP}`} aria-label="Search" onAction={(key) => {
        setSearch(false);
        const id = String(key);
        if (isView(id)) return go(id);
        // An API opens the Library, narrowed to it.
        const service = SERVICES.find((x) => `api:${x.id}` === id);
        if (service) { setFind(service.name); go("library"); }
      }}>
        <CommandGroup title="Go to">
          {ORDER.map((id) => <CommandItem key={id} id={id} icon={VIEWS[id].icon} className={HOVER} description={VIEWS[id].note}>{VIEWS[id].title}</CommandItem>)}
        </CommandGroup>
        <CommandGroup title="APIs">
          {SERVICES.map((x) => <CommandItem key={x.id} id={`api:${x.id}`} icon={x.icon} className={HOVER} description={x.note}>{x.name}</CommandItem>)}
        </CommandGroup>
      </CommandPalette>
      <Toaster position="bottom-end" />
    </>
  );
}

const START = params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme={START} storageKey={null} accentStorageKey={null}>
      <EmbedTheme />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
