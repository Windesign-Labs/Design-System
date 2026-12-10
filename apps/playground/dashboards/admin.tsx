import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "../src/styles.css";
import { Dialog, Drawer, Expand, IconButton, Link, MenuIcon, SidebarLeftOpenIcon, Skeleton, SkeletonGroup, ThemeProvider, Toaster, cx } from "@agenticuix/react";
import { EmbedTheme } from "./embed";
import { frameOf, isPage } from "./admin/data";
import type { PageId } from "./admin/data";
import { SCREENS, familyOf } from "./admin/pages";
import { Go, MOVE, swapClass, useSwap } from "./admin/parts";
import { PageFooter, PageHeading, SearchPalette, Sidebar, TopBar } from "./admin/shell";

/**
 * Fennel: a made-up admin template, built only from system components.
 * Every page opens by address (?page=tables, ?page=auth-login), so each one
 * can be checked and shown on its own.
 */
document.documentElement.dataset.shape = "cawar";

const params = new URLSearchParams(location.search);
const readPage = (value: string | null): PageId => (isPage(value) ? value : value ? "error" : "dashboard");

function useWide(query: string) {
  const [wide, setWide] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return wide;
}

/** The first paint: the shape of the page that is coming, before its content. */
function Boot() {
  return (
    <SkeletonGroup label="Loading" className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-44 rounded-surface lg:col-span-2" />
        <Skeleton className="h-44 rounded-surface" />
      </div>
      <Skeleton className="h-80 rounded-surface" />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-64 rounded-surface" />)}
      </div>
    </SkeletonGroup>
  );
}

/** Wait two frames, so the element is on screen and no longer inert, then focus it. */
const focusSoon = (selector: string) => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()));

function App() {
  const [page, setPage] = useState<PageId>(() => readPage(params.get("page")));
  const [search, setSearch] = useState(params.has("search"));
  const [nav, setNav] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [booting, setBooting] = useState(true);
  const wide = useWide("(min-width: 1024px)");
  const [shown, leaving] = useSwap(page);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 700);
    return () => window.clearTimeout(t);
  }, []);

  const go = useCallback((next: PageId) => {
    setPage(next);
    setDrawer(false);
    const url = new URL(location.href);
    url.searchParams.set("page", next);
    url.searchParams.delete("search");
    // An embedding frame may refuse an address change; the page still changes.
    try {
      history.pushState(null, "", url);
    } catch {
      /* keep the address as it is */
    }
  }, []);

  // Back and forward walk the pages that were opened.
  useEffect(() => {
    const onPop = () => setPage(readPage(new URLSearchParams(location.search).get("page")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Links inside pages point at ?page=…; follow those in place.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement).closest?.("a[href^='?page=']");
      if (!link) return;
      event.preventDefault();
      go(readPage(new URLSearchParams(link.getAttribute("href")!).get("page")));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go]);

  // A new page starts at its top, and tells the document its name.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    document.title = `${SCREENS[shown].title} · Fennel, admin template`;
  }, [shown]);

  const frame = frameOf(shown);
  const family = familyOf(shown);
  // Tabs of one screen swap their own panel; every other change swaps the whole page.
  const swapping = leaving && familyOf(page) !== family;
  const Screen = SCREENS[shown].screen;
  const menu = frame.menu;
  const sidebar = (onCollapse?: () => void) => <Sidebar page={page} go={go} onCollapse={onCollapse} />;

  return (
    <Go.Provider value={go}>
      <Link href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-3 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-control-sm focus-visible:bg-surface focus-visible:px-3 focus-visible:py-2">Skip to content</Link>
      <div className="flex h-dvh overflow-hidden bg-canvas text-fg">
        {!frame.bare && (
          <aside
            aria-label="Menu"
            inert={!menu || !nav}
            className={cx("hidden shrink-0 overflow-hidden border-line bg-surface transition-[width,opacity] lg:block", MOVE, menu && nav ? "w-64 border-e opacity-100" : "w-0 opacity-0")}
          >
            <div className="h-full w-64">{wide && sidebar(() => { setNav(false); focusSoon("[data-show-nav] button"); })}</div>
          </aside>
        )}
        <div ref={scroller} className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {!frame.bare && (
            <Expand open={frame.bar} stagger={false} className="shrink-0">
              <TopBar
                go={go}
                onMenu={menu ? () => setDrawer(true) : undefined}
                onShowNav={menu && !nav ? () => { setNav(true); focusSoon("[data-hide-nav] button"); } : undefined}
                onSearch={() => setSearch(true)}
                withLogo={!menu}
              />
            </Expand>
          )}
          <main id="main" tabIndex={-1} className={cx("flex min-w-0 flex-1 flex-col", swapClass(swapping))}>
            {frame.bare ? (
              <div key={family} className="flex flex-1 animate-reveal flex-col">{booting ? <div className="mx-auto w-full max-w-md px-4 py-16"><SkeletonGroup label="Loading"><Skeleton className="h-96 rounded-surface" /></SkeletonGroup></div> : <Screen page={shown} target={page} />}</div>
            ) : (
              <div key={family} className={cx("mx-auto flex w-full flex-1 animate-reveal flex-col gap-6 px-4 py-6 transition-[max-width] sm:px-6", MOVE, frame.width === "container" ? "max-w-7xl" : "max-w-full")}>
                {!frame.bar && menu && (
                  <div className={cx("flex items-center gap-2", nav && "lg:hidden")}>
                    <span className="flex lg:hidden"><IconButton variant="secondary" icon={MenuIcon} aria-label="Open menu" onClick={() => setDrawer(true)} /></span>
                    {!nav && <span data-show-nav className="hidden lg:flex"><IconButton variant="secondary" icon={SidebarLeftOpenIcon} aria-label="Show menu" tooltip="Show menu" onClick={() => { setNav(true); focusSoon("[data-hide-nav] button"); }} /></span>}
                  </div>
                )}
                <PageHeading page={shown} />
                {booting ? <Boot /> : <Screen page={shown} target={page} />}
                <div className="mt-auto pt-2"><PageFooter /></div>
              </div>
            )}
          </main>
        </div>
      </div>
      {menu && (
        <Drawer placement="start" size="sm" isOpen={drawer && !wide} onOpenChange={setDrawer}>
          <Dialog aria-label="Menu" showClose={false} bodyClassName="p-0">{sidebar()}</Dialog>
        </Drawer>
      )}
      <SearchPalette isOpen={search} onOpenChange={setSearch} go={go} />
      <Toaster position="top-center" />
    </Go.Provider>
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
