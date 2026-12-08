import { StrictMode, useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "../src/styles.css";
import { Dialog, Drawer, Link, Skeleton, SkeletonGroup, ThemeProvider, Toaster, cx } from "@agenticuix/react";
import { EmbedTheme } from "./embed";
import { findProject, findSession } from "./assistant/data";
import { HomeView } from "./assistant/home";
import { ArtifactsView, PluginsView, ProjectsView, ScheduledView } from "./assistant/library";
import { Frame, MOVE, useWide } from "./assistant/parts";
import { ProjectView } from "./assistant/project";
import { MissingView, SessionView } from "./assistant/session";
import { SettingsDialog } from "./assistant/settings";
import { SearchPalette, SidebarBody } from "./assistant/shell";
import type { Mode, View } from "./assistant/shell";

/**
 * Mica: a made-up AI assistant workspace, built only from system components.
 * Every screen can be opened by address (?view=projects, ?view=s:harbor-1,
 * ?settings=billing) so each one can be checked and shown on its own.
 */

const params = new URLSearchParams(location.search);

function readView(value: string | null): View {
  if (!value) return "s:harbor-1";
  if (["new", "projects", "artifacts", "plugins", "scheduled"].includes(value)) return value as View;
  if (value === "fresh") return "new";
  if (value.startsWith("s:") && findSession(value.slice(2))) return value as View;
  if (value.startsWith("p:") && findProject(value.slice(2))) return value as View;
  return "missing";
}

/** The first paint: the shape of the screen that is coming, before its content. */
function Boot({ view }: { view: View }) {
  const transcript = view.startsWith("s:") || view === "new" || view === "missing";
  const cards = view === "projects" || view === "artifacts" || view.startsWith("p:");
  return (
    <SkeletonGroup label="Loading" className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-14 items-center border-b border-line px-4"><Skeleton className="h-4 w-40 rounded-item" /></div>
      {transcript ? (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
          <Skeleton className="ms-auto h-10 w-2/3 rounded-surface" />
          <Skeleton className="h-36 w-full rounded-surface" />
          <Skeleton className="h-4 w-5/6 rounded-item" />
          <Skeleton className="h-4 w-4/6 rounded-item" />
          <Skeleton className="h-4 w-3/6 rounded-item" />
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-2"><Skeleton className="h-7 w-40 rounded-item" /><Skeleton className="h-4 w-80 max-w-full rounded-item" /></div>
          <Skeleton className="h-10 w-full rounded-control-md" />
          {cards ? (
            <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-18 rounded-surface" />)}</div>
          ) : (
            <div className="flex flex-col gap-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14 rounded-surface" />)}</div>
          )}
        </div>
      )}
    </SkeletonGroup>
  );
}

/** Wait two frames, so the element is on screen and no longer inert, then focus it. */
const focusSoon = (selector: string) => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()));

function App() {
  const [view, setView] = useState<View>(() => readView(params.get("view")));
  const [mode, setMode] = useState<Mode>("code");
  const [search, setSearch] = useState(params.has("search"));
  const [settings, setSettings] = useState<string | null>(params.get("settings"));
  const [artifact, setArtifact] = useState<string | null>(params.get("artifact"));
  const [first, setFirst] = useState<{ text: string; folder: string } | null>(null);
  const [nav, setNav] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [booting, setBooting] = useState(true);
  const wide = useWide("(min-width: 1024px)");

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 700);
    return () => window.clearTimeout(t);
  }, []);

  const go = useCallback((next: View) => {
    setView(next);
    setDrawer(false);
    setFirst(null);
    const url = new URL(location.href);
    url.searchParams.set("view", next);
    for (const key of ["settings", "search", "artifact"]) url.searchParams.delete(key);
    // An embedding frame may refuse an address change; the screen still changes.
    try {
      history.replaceState(null, "", url);
    } catch {
      /* keep the address as it is */
    }
  }, []);

  // Cards link by address (?view=…, ?artifact=…); follow those in place.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement).closest?.("a[href^='?']");
      if (!link) return;
      event.preventDefault();
      const query = new URLSearchParams(link.getAttribute("href")!);
      if (query.get("artifact")) setArtifact(query.get("artifact"));
      else if (query.get("view")) go(readView(query.get("view")));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go]);

  // ⌘, opens settings, as the account menu says it does.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === ",") { event.preventDefault(); setSettings("account"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const frame = useMemo(() => ({ openNav: () => setDrawer(true), showNav: () => { setNav(true); focusSoon("[data-hide-nav] button"); }, navHidden: !nav }), [nav]);
  const start = (text: string, folder = "~/work/harbor-site") => { go("fresh"); setFirst({ text, folder }); };
  const sidebar = (onCollapse?: () => void) => (
    <SidebarBody
      view={view}
      go={go}
      mode={mode}
      setMode={(next) => { setMode(next); if (view !== "new") go("new"); }}
      onSearch={() => { setDrawer(false); setSearch(true); }}
      onSettings={(section) => { setDrawer(false); setSettings(section ?? "account"); }}
      onCollapse={onCollapse}
    />
  );

  let screen;
  if (view === "new") screen = <HomeView mode={mode} onStart={start} />;
  else if (view === "fresh" && first) screen = <SessionView key={first.text} first={first} />;
  else if (view === "projects") screen = <ProjectsView />;
  else if (view === "artifacts") screen = <ArtifactsView openId={artifact} onOpen={setArtifact} />;
  else if (view === "plugins") screen = <PluginsView onStart={start} />;
  else if (view === "scheduled") screen = <ScheduledView />;
  else if (view.startsWith("p:")) screen = <ProjectView key={view} projectId={view.slice(2)} go={go} />;
  else if (view.startsWith("s:")) screen = <SessionView key={view} sessionId={view.slice(2)} />;
  else screen = <MissingView go={go} />;

  return (
    <Frame.Provider value={frame}>
      <Link href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-3 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-control-sm focus-visible:bg-surface focus-visible:px-3 focus-visible:py-2">Skip to content</Link>
      <div className="flex h-dvh overflow-hidden bg-canvas text-fg">
        <aside
          aria-label="Sidebar"
          inert={!nav}
          className={cx("hidden shrink-0 overflow-hidden border-line bg-surface transition-[width,opacity] lg:block", MOVE, nav ? "w-64 border-e opacity-100" : "w-0 opacity-0")}
        >
          <div className="h-full w-64">{wide && sidebar(() => { setNav(false); focusSoon("[data-show-nav] button"); })}</div>
        </aside>
        <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col">{booting ? <Boot view={view} /> : screen}</main>
      </div>
      <Drawer placement="start" size="sm" isOpen={drawer && !wide} onOpenChange={setDrawer}>
        <Dialog aria-label="Menu" showClose={false} bodyClassName="p-0">{sidebar()}</Dialog>
      </Drawer>
      <SearchPalette isOpen={search} onOpenChange={setSearch} go={go} onSettings={() => setSettings("account")} onArtifact={(id) => { go("artifacts"); setArtifact(id); }} />
      <SettingsDialog section={settings} onSection={setSettings} onClose={() => setSettings(null)} onBrowsePlugins={() => { setSettings(null); go("plugins"); }} />
      <Toaster position="top-center" />
    </Frame.Provider>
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
