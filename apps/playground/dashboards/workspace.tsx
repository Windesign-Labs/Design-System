import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "../src/styles.css";
import {
  BellIcon, CalendarCheckIcon, FilterLinesIcon, MenuIcon, PackageCheckIcon, PlusIcon, ReceiptIcon, SidebarLeftOpenIcon, UserPlusIcon,
  Badge, Breadcrumb, BreadcrumbItem, Button, Dialog, Drawer, IconButton, Input, Link, Modal, Popover, PopoverTrigger, SegmentedControl,
  SegmentedControlItem, Select, SelectItem, Skeleton, SkeletonGroup, StatusDot, Textarea, ThemeProvider, Toaster, cx, toast,
} from "@agenticuix/react";
import { EmbedTheme } from "./embed";
import { Board } from "./workspace/board";
import { CalendarPage } from "./workspace/calendar";
import { Contributions, Earned, Hires, Kpis, Revenue } from "./workspace/cards";
import { Account } from "./workspace/account";
import { Automations } from "./workspace/automations";
import { Billing } from "./workspace/billing";
import { Chat } from "./workspace/chat";
import { Company } from "./workspace/company";
import { Customize } from "./workspace/customize";
import { Finance } from "./workspace/finance";
import { Health } from "./workspace/health";
import { Integrations } from "./workspace/integrations";
import { Notifications as NotificationSettings } from "./workspace/notifications";
import { People } from "./workspace/people";
import { Profile } from "./workspace/profile";
import { Support } from "./workspace/support";
import { Customers } from "./workspace/customers";
import { APP, GROUPS, HIRES, REGIONS, TEAM, USER, isChat, isMode, isView, viewOf } from "./workspace/data";
import type { Mode, ViewId } from "./workspace/data";
import { ActionSlot, PageActions } from "./workspace/kit";
import { Marketing } from "./workspace/marketing";
import { MOVE, PERIODS, SCALE, Tile, swapClass, useSwap, useWide } from "./workspace/parts";
import type { Period } from "./workspace/parts";
import { SearchPalette, Sidebar, ThemeButton } from "./workspace/sidebar";

/**
 * Cedar: a made-up team workspace, built only from system components.
 * Every place in the side menu is a built page: seven under Home, the agent's chats, and the team's settings.
 * ?view=, ?mode= and ?theme= open it in a given state, so each can be checked.
 */
document.documentElement.dataset.shape = "cawar";

const params = new URLSearchParams(location.search);
const readView = (value: string | null): ViewId => (isView(value) ? value : "home");

/** Wait two frames, so the element is on screen and no longer inert, then focus it. */
const focusSoon = (selector: string) => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()));

/** The first paint: the shape of a page that is coming, before its content. */
function Boot() {
  return (
    <SkeletonGroup label="Loading" className="flex flex-col gap-4">
      <Skeleton className="h-36 rounded-surface" />
      <div className="grid gap-4 xl:grid-cols-2">
        <Skeleton className="h-80 rounded-surface" />
        <Skeleton className="h-80 rounded-surface" />
      </div>
      <Skeleton className="h-96 rounded-surface" />
    </SkeletonGroup>
  );
}

/* ----------------------------------------------------------- header parts */

const NOTES = [
  { id: "n1", icon: UserPlusIcon, series: 4, title: `${HIRES[0]!.name} joined ${HIRES[0]!.group}`, when: "12 minutes ago", fresh: true },
  { id: "n2", icon: PackageCheckIcon, series: 1, title: "Order for Aiko Tanaka shipped", when: "1 hour ago", fresh: true },
  { id: "n3", icon: ReceiptIcon, series: 2, title: "The November invoice is ready", when: "3 hours ago", fresh: true },
  { id: "n4", icon: CalendarCheckIcon, series: 3, title: "Planning moved to Thursday", when: "Yesterday", fresh: false },
];
const FRESH = NOTES.filter((n) => n.fresh).length;

function Notifications() {
  return (
    <PopoverTrigger>
      <span className="relative flex">
        <Button variant="secondary" iconOnly leadingIcon={BellIcon} aria-label={`Notifications, ${FRESH} new`} />
        <Badge color="primary" aria-hidden className="pointer-events-none absolute -end-1.5 -top-1.5">{FRESH}</Badge>
      </span>
      <Popover title="Notifications" placement="bottom end">
        <ul className="-mx-1 flex w-72 max-w-full flex-col gap-0.5">
          {NOTES.map((n) => (
            <li key={n.id} className="flex items-center gap-3 rounded-item px-1 py-2">
              <Tile icon={n.icon} series={n.series} size="sm" />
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

type Filters = { earned: Period; revenue: Period; group: string; region: string };
const DEFAULTS: Filters = { earned: "monthly", revenue: "monthly", group: "all", region: "all" };

/** One place to set what the whole page shows: the chart buckets, the hires' team and the customers' region. */
function FilterMenu({ filters, set }: { filters: Filters; set: (patch: Partial<Filters>) => void }) {
  const period = filters.earned === filters.revenue ? filters.earned : null;
  const active = Number(filters.earned !== DEFAULTS.earned || filters.revenue !== DEFAULTS.revenue) + Number(filters.group !== "all") + Number(filters.region !== "all");
  return (
    <PopoverTrigger>
      <Button variant="secondary" leadingIcon={FilterLinesIcon} aria-label={active ? `Filters, ${active} on` : "Filters"}>
        <span className="flex items-center gap-2">Filters{active > 0 && <Badge color="primary" aria-hidden className="animate-reveal">{active}</Badge>}</span>
      </Button>
      <Popover title="Filters" placement="bottom end">
        {({ close }) => (
        <div className="flex w-72 max-w-full flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span id="filter-period" className="text-body-sm-strong text-fg">Charts by</span>
            <SegmentedControl aria-labelledby="filter-period" size="sm" fill selectedKeys={period ? [period] : []} onSelectionChange={(k) => { const next = [...k][0]; if (next) set({ earned: next as Period, revenue: next as Period }); }}>
              {PERIODS.map((p) => <SegmentedControlItem key={p.id} id={p.id}>{p.label}</SegmentedControlItem>)}
            </SegmentedControl>
          </div>
          <Select label="Hires from" selectedKey={filters.group} onSelectionChange={(k) => k && set({ group: String(k) })}>
            <SelectItem id="all">All teams</SelectItem>
            {GROUPS.map((g) => <SelectItem key={g} id={g}>{g}</SelectItem>)}
          </Select>
          <Select label="Customers in" selectedKey={filters.region} onSelectionChange={(k) => k && set({ region: String(k) })}>
            <SelectItem id="all">All regions</SelectItem>
            {REGIONS.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
          </Select>
          <Button variant="secondary" size="sm" className="self-start" isDisabled={active === 0} onPress={() => { set(DEFAULTS); close(); }}>Reset filters</Button>
        </div>
        )}
      </Popover>
    </PopoverTrigger>
  );
}

const PRIORITIES = ["Low", "Normal", "High", "Urgent"];

function TicketForm({ onClose, onCreate }: { onClose: () => void; onCreate: (subject: string) => void }) {
  const [subject, setSubject] = useState("");
  const [tried, setTried] = useState(false);
  const clean = subject.trim();
  const submit = () => {
    setTried(true);
    if (!clean) return;
    onCreate(clean);
    onClose();
  };
  return (
    <Dialog
      title="Create ticket"
      description="Ask the team for help. This is a sample, so nothing is sent."
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={submit}>Create ticket</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input label="Subject" placeholder="What do you need?" value={subject} onChange={setSubject} isInvalid={tried && !clean} hint={tried && !clean ? "Enter a subject." : undefined} autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Priority" defaultSelectedKey="Normal">
            {PRIORITIES.map((p) => <SelectItem key={p} id={p}>{p}</SelectItem>)}
          </Select>
          <Select label="Assign to" defaultSelectedKey={HIRES[0]!.id}>
            {HIRES.slice(0, 5).map((h) => <SelectItem key={h.id} id={h.id}>{h.name}</SelectItem>)}
          </Select>
        </div>
        <Textarea label="Details" isOptional placeholder="Steps, links, anything that helps" rows={4} />
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ pages */

function Home({ onTicket, tickets }: { onTicket: () => void; tickets: number }) {
  const [filters, setFilters] = useState<Filters>(DEFAULTS);
  const set = useCallback((patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch })), []);
  return (
    <>
      <PageActions>
        <FilterMenu filters={filters} set={set} />
        <Button variant="primary" leadingIcon={PlusIcon} onPress={onTicket}>Create ticket</Button>
      </PageActions>
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 xl:grid-cols-2">
          <Hires group={filters.group} onGroup={(group) => set({ group })} />
          <Earned period={filters.earned} onPeriod={(earned) => set({ earned })} />
          <Revenue period={filters.revenue} onPeriod={(revenue) => set({ revenue })} />
          <Contributions />
        </div>
        <Kpis tickets={tickets} />
        <Customers region={filters.region} onRegion={(region) => set({ region })} />
      </div>
    </>
  );
}

/** Every place but Home and the chats, by its id. */
const PAGES: Partial<Record<ViewId, ComponentType>> = { projects: Board, marketing: Marketing, calendar: CalendarPage, finance: Finance, health: Health, profile: Profile, automations: Automations, customize: Customize, billing: Billing, people: People, company: Company, integrations: Integrations, notifications: NotificationSettings, account: Account, support: Support };

function App() {
  const [view, setView] = useState<ViewId>(() => readView(params.get("view")));
  const [mode, setMode] = useState<Mode>(() => { const m = params.get("mode"); return isMode(m) ? m : viewOf(readView(params.get("view"))).mode; });
  const [search, setSearch] = useState(params.has("search"));
  const [nav, setNav] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [booting, setBooting] = useState(true);
  const [ticket, setTicket] = useState(params.has("ticket"));
  const [tickets, setTickets] = useState(96 * SCALE);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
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
    // Bring the menu to the face that lists this place.
    setMode(viewOf(next).mode);
    const url = new URL(location.href);
    if (next === "home") url.searchParams.delete("view");
    else url.searchParams.set("view", next);
    for (const key of ["search", "ticket", "mode"]) url.searchParams.delete(key);
    // An embedding frame may refuse an address change; the page still changes.
    try {
      history.pushState(null, "", url);
    } catch {
      /* keep the address as it is */
    }
  }, []);

  // Back and forward walk the places that were opened.
  useEffect(() => {
    const onPop = () => {
      const next = readView(new URLSearchParams(location.search).get("view"));
      setView(next);
      setMode(viewOf(next).mode);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Links in the page point at ?view=…; follow those in place.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement).closest?.("a[href^='?view=']");
      if (!link) return;
      event.preventDefault();
      go(readView(new URLSearchParams(link.getAttribute("href")!).get("view")));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go]);

  // A new place starts at its top, and tells the document its name.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    document.title = `${viewOf(shown).label} · ${APP}, team workspace`;
  }, [shown]);

  const sidebar = (onCollapse?: () => void) => <Sidebar mode={mode} onMode={setMode} view={view} go={go} onSearch={() => { setDrawer(false); setSearch(true); }} onCollapse={onCollapse} />;
  const here = viewOf(shown);
  const chat = isChat(shown);
  const title = shown === "home" ? `Welcome, ${USER.first}` : here.label;
  const Page = PAGES[shown];
  const menuButtons = (
    <>
      <span className="flex lg:hidden"><IconButton variant="secondary" size="sm" icon={MenuIcon} aria-label="Open menu" onClick={() => setDrawer(true)} /></span>
      {!nav && <span data-show-nav className="hidden lg:flex"><IconButton variant="secondary" size="sm" icon={SidebarLeftOpenIcon} aria-label="Show menu" tooltip="Show menu" onClick={() => { setNav(true); focusSoon("[data-hide-nav] button"); }} /></span>}
    </>
  );
  const trail = (
    <Breadcrumb aria-label="You are here" maxItems={chat ? 2 : undefined}>
      <BreadcrumbItem href="?view=company">{TEAM.name}</BreadcrumbItem>
      {here.mode === "chat" ? <BreadcrumbItem href="?view=new-agent">{here.folder ?? "Chat"}</BreadcrumbItem> : here.mode === "team" ? <BreadcrumbItem href="?view=billing">Settings</BreadcrumbItem> : <BreadcrumbItem href="?view=profile">{USER.first}</BreadcrumbItem>}
      <BreadcrumbItem current icon={here.icon}>{here.label}</BreadcrumbItem>
    </Breadcrumb>
  );
  const actions = (
    <div className={cx("flex flex-wrap items-center gap-2", swapClass(leaving))}>
      <ThemeButton />
      {!chat && <Notifications />}
      <div ref={setSlot} className="contents" />
    </div>
  );

  return (
    <>
      <Link href="#main" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-3 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-control-sm focus-visible:bg-surface focus-visible:px-3 focus-visible:py-2">Skip to content</Link>
      <div className="flex h-dvh overflow-hidden bg-canvas text-fg">
        <aside aria-label="Menu" inert={!nav} className={cx("hidden shrink-0 overflow-hidden border-line bg-surface transition-[width,opacity] lg:block", MOVE, nav ? "w-64 border-e opacity-100" : "w-0 opacity-0")}>
          <div className="h-full w-64">{wide && sidebar(() => { setNav(false); focusSoon("[data-show-nav] button"); })}</div>
        </aside>
        <div ref={scroller} className={cx("flex min-w-0 flex-1 flex-col", chat ? "overflow-hidden" : "overflow-y-auto")}>
          <ActionSlot value={slot}>
            <main id="main" tabIndex={-1} className={cx("mx-auto flex w-full min-w-0 flex-1 flex-col px-4 sm:px-6", chat ? "min-h-0 gap-3 py-3" : "max-w-384 gap-5 py-5")}>
              {chat ? (
                <header className="flex items-center justify-between gap-x-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    {menuButtons}
                    <span className="hidden min-w-0 sm:flex">{trail}</span>
                    <h1 className="min-w-0 truncate text-body-md-strong text-fg sm:sr-only" title={title}>{title}</h1>
                  </div>
                  <div className="shrink-0">{actions}</div>
                </header>
              ) : (
                <header className="flex flex-col gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    {menuButtons}
                    {trail}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                    <h1 className={cx("min-w-0 truncate text-title-lg-strong tracking-tight text-fg", swapClass(leaving))} title={title}>{title}</h1>
                    {actions}
                  </div>
                </header>
              )}
              <div className={cx("flex min-h-0 flex-1 flex-col", swapClass(leaving))}>
                {booting ? <Boot /> : (
                  <div key={shown} className="flex min-h-0 flex-1 animate-reveal flex-col">
                    {shown === "home" ? <Home onTicket={() => setTicket(true)} tickets={tickets} /> : isChat(shown) ? <Chat view={shown} go={go} /> : Page ? <Page /> : null}
                  </div>
                )}
              </div>
              {!chat && (
                <footer className="mt-auto border-t border-line pt-4 text-caption text-pretty text-fg-tertiary">
                  Sample data for a design demo. The team, the people, the places and every number are made up.
                </footer>
              )}
            </main>
          </ActionSlot>
        </div>
      </div>
      <Drawer placement="start" size="sm" isOpen={drawer && !wide} onOpenChange={setDrawer}>
        <Dialog aria-label="Menu" showClose={false} bodyClassName="p-0">{sidebar()}</Dialog>
      </Drawer>
      <Modal size="md" isOpen={ticket} onOpenChange={setTicket}>
        <TicketForm
          onClose={() => setTicket(false)}
          onCreate={(subject) => {
            setTickets((n) => n + 1);
            toast.success(`Ticket created: ${subject}`, { description: "This is a sample, so nothing was sent." });
          }}
        />
      </Modal>
      <SearchPalette isOpen={search} onOpenChange={setSearch} go={go} onTicket={() => { setSearch(false); setTicket(true); }} />
      <Toaster position="top-center" />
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
