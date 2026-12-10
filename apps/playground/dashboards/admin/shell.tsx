import { useRef } from "react";
import {
  BellIcon, CreditCardIcon, LeafIcon, LogOutIcon, MenuIcon, MoonIcon, SearchIcon, SettingsIcon, SidebarLeftCloseIcon, SidebarLeftOpenIcon, SunIcon, UserIcon,
  Avatar, Breadcrumb, BreadcrumbItem, Button, ChevronDownIcon, CommandGroup, CommandItem, CommandPalette, IconButton, Kbd, Link, Menu, MenuItem, MenuSection,
  MenuSeparator, MenuTrigger, Popover, PopoverTrigger, SideNavigation, StatusDot, cx, toast, useTheme,
} from "@agenticuix/react";
import { APP, NAV, ORDER, SECTION_HOME, USER, pageOf } from "./data";
import type { PageId } from "./data";
import { HOVER, Tile } from "./parts";
import { BoxIcon, MailIcon, PackageCheckIcon, UserPlusIcon } from "@agenticuix/react";

/** The app's mark: a leaf on a tile in the accent, beside the name. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden className="flex size-8 items-center justify-center rounded-control-xs bg-accent-600 text-on-action">
        <LeafIcon className="size-4.5" />
      </span>
      <span className="text-title-sm-strong tracking-tight text-fg">{APP}</span>
    </span>
  );
}

/** Light or dark, one press. The new theme spreads from the button. */
export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const ref = useRef<HTMLSpanElement>(null);
  const dark = resolvedTheme === "dark";
  return (
    <span ref={ref} className="flex">
      <IconButton
        variant="ghost"
        icon={dark ? SunIcon : MoonIcon}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        tooltip={dark ? "Light theme" : "Dark theme"}
        onClick={() => {
          const r = ref.current?.getBoundingClientRect();
          setTheme(dark ? "light" : "dark", r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
        }}
      />
    </span>
  );
}

export function Sidebar({ page, go, onCollapse }: { page: PageId; go: (page: PageId) => void; onCollapse?: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <Link href="?page=dashboard" variant="quiet" aria-label={`${APP}, go to the dashboard`}><Logo /></Link>
        {onCollapse && <span data-hide-nav className="flex"><IconButton variant="ghost" size="sm" icon={SidebarLeftCloseIcon} aria-label="Hide menu" tooltip="Hide menu" onClick={onCollapse} /></span>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-4">
        <SideNavigation
          aria-label="Main"
          sections={NAV}
          currentId={page}
          onNavigate={(id, event) => {
            if (id.startsWith("g:")) return;
            event.preventDefault();
            go(id as PageId);
          }}
        />
      </div>
    </div>
  );
}

const NOTES = [
  { id: "n1", icon: PackageCheckIcon, series: 2, title: "Order 4821 shipped", when: "2 minutes ago", fresh: true },
  { id: "n2", icon: UserPlusIcon, series: 1, title: "Four people joined the workspace", when: "1 hour ago", fresh: true },
  { id: "n3", icon: MailIcon, series: 4, title: "The weekly report is ready", when: "Yesterday", fresh: false },
  { id: "n4", icon: BoxIcon, series: 5, title: "Stock is low for Linen throw", when: "2 days ago", fresh: false },
];

function Notifications() {
  return (
    <PopoverTrigger>
      <span className="relative flex">
        <Button variant="ghost" iconOnly leadingIcon={BellIcon} aria-label="Notifications, 2 new" />
        <StatusDot color="red" aria-hidden className="pointer-events-none absolute end-1.5 top-1.5" />
      </span>
      <Popover title="Notifications" placement="bottom end">
        <ul className="-mx-1 flex w-72 max-w-full flex-col gap-0.5">
          {NOTES.map((n) => (
            <li key={n.id} className="flex items-center gap-3 rounded-item px-1 py-2">
              <Tile icon={n.icon} series={n.series} size="sm" round />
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

function Account({ go }: { go: (page: PageId) => void }) {
  return (
    <MenuTrigger>
      <Button variant="ghost" className="h-12 py-2 ps-2 pe-3" aria-label={`${USER.name}, ${USER.role}. Account menu`}>
        <span className="flex min-w-0 items-center gap-3">
          <Avatar size="sm" color="blue" initials={USER.initials} alt="" />
          <span className="hidden min-w-0 flex-col text-start sm:flex">
            <span className="truncate text-body-sm-strong text-fg" title={USER.name}>{USER.name}</span>
            <span className="truncate text-caption text-fg-secondary">{USER.role}</span>
          </span>
          <ChevronDownIcon aria-hidden className="hidden size-4 shrink-0 text-icon-tertiary sm:block" />
        </span>
      </Button>
      <Menu
        placement="bottom end"
        onAction={(key) => {
          if (key === "profile") go("account");
          else if (key === "settings") go("account-notifications");
          else if (key === "logout") go("auth-login");
          else toast.info("Billing is not part of this demo");
        }}
      >
        <MenuSection aria-label="Account">
          <MenuItem id="profile" icon={UserIcon}>My profile</MenuItem>
          <MenuItem id="settings" icon={SettingsIcon}>Settings</MenuItem>
          <MenuItem id="billing" icon={CreditCardIcon}>Billing</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="logout" icon={LogOutIcon}>Sign out</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** The bar above the content: menu button where the side menu is away, search, theme, notifications, account. */
export function TopBar({ go, onMenu, onShowNav, onSearch, withLogo }: { go: (page: PageId) => void; onMenu?: () => void; onShowNav?: () => void; onSearch: () => void; withLogo?: boolean }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:px-4">
      {onMenu && <span className="flex lg:hidden"><IconButton variant="ghost" icon={MenuIcon} aria-label="Open menu" onClick={onMenu} /></span>}
      {onShowNav && <span data-show-nav className="hidden lg:flex"><IconButton variant="ghost" icon={SidebarLeftOpenIcon} aria-label="Show menu" tooltip="Show menu" onClick={onShowNav} /></span>}
      {withLogo && <Link href="?page=dashboard" variant="quiet" aria-label={`${APP}, go to the dashboard`} className="me-2"><Logo /></Link>}
      <Button variant="secondary" className="hidden w-64 max-w-full justify-start sm:inline-flex" leadingIcon={SearchIcon} onPress={onSearch} aria-label="Search pages">
        <span className="flex w-full items-center justify-between gap-3 text-body-md text-fg-tertiary">
          Search pages
          <Kbd>⌘K</Kbd>
        </span>
      </Button>
      <span className="flex sm:hidden"><IconButton variant="ghost" icon={SearchIcon} aria-label="Search pages" onClick={onSearch} /></span>
      <span className="ms-auto flex items-center gap-1">
        <ThemeButton />
        <Notifications />
        <Account go={go} />
      </span>
    </header>
  );
}

/** The trail back up. On a phone a long one folds its middle levels into a menu. */
function Trail({ page, fold, className }: { page: PageId; fold?: boolean; className?: string }) {
  const { title, trail } = pageOf(page);
  return (
    <Breadcrumb aria-label="You are here" maxItems={fold && trail.length > 1 ? 2 : undefined} className={className}>
      <BreadcrumbItem href="?page=dashboard">Dashboard</BreadcrumbItem>
      {trail.map((t) => {
        const home = SECTION_HOME[t];
        return <BreadcrumbItem key={t} href={home && home !== page ? `?page=${home}` : undefined}>{t}</BreadcrumbItem>;
      })}
      <BreadcrumbItem current>{title}</BreadcrumbItem>
    </Breadcrumb>
  );
}

/** Where the page sits: the trail back up, then its name. */
export function PageHeading({ page }: { page: PageId }) {
  const { title, trail } = pageOf(page);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {trail.length > 0 && (
        <>
          <Trail page={page} className="hidden sm:flex" />
          <Trail page={page} fold className="sm:hidden" />
        </>
      )}
      <h1 className="truncate text-title-lg-strong tracking-tight text-fg" title={title}>{title}</h1>
    </div>
  );
}

export function PageFooter() {
  return (
    <footer className={cx("flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-4 text-caption text-fg-tertiary")}>
      <p className="text-pretty">Sample data for a design demo. The company, the people and every number are made up.</p>
      <nav aria-label="Footer" className="flex items-center gap-4">
        <Link href="?page=ui-typography" variant="quiet" className={HOVER}>Components</Link>
        <Link href="?page=account" variant="quiet" className={HOVER}>Account</Link>
        <Link href="?page=dashboard" variant="quiet" className={HOVER}>Dashboard</Link>
      </nav>
    </footer>
  );
}

/** ⌘K: jump to any page of the template. */
export function SearchPalette({ isOpen, onOpenChange, go }: { isOpen: boolean; onOpenChange: (open: boolean) => void; go: (page: PageId) => void }) {
  const groups = NAV.map((section, i) => ({
    title: section.title ?? "Start",
    key: i,
    pages: section.items.flatMap((item) => (item.items ? item.items.map((x) => ({ id: x.id as PageId, group: item.label, icon: item.icon })) : [{ id: item.id as PageId, group: "", icon: item.icon }])),
  }));
  return (
    <CommandPalette isOpen={isOpen} onOpenChange={onOpenChange} shortcut="k" placeholder="Search pages" aria-label="Search pages" onAction={(key) => go(String(key) as PageId)}>
      {groups.map((g) => (
        <CommandGroup key={g.key} title={g.title}>
          {g.pages.map((p) => (
            <CommandItem key={p.id} id={p.id} icon={p.icon} description={p.group || undefined}>{pageOf(p.id).title}</CommandItem>
          ))}
        </CommandGroup>
      ))}
    </CommandPalette>
  );
}

export const PAGE_COUNT = ORDER.length;
