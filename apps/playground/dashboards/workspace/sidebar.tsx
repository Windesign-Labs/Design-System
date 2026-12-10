import { useRef } from "react";
import {
  BuildingIcon, ChatBubbleIcon, ChevronsUpDownIcon, HomeSmileIcon, LogOutIcon, MoonIcon, SearchIcon, SettingsIcon, SidebarLeftCloseIcon, SunIcon, UserPlusIcon,
  Avatar, Button, CommandGroup, CommandItem, CommandPalette, IconButton, Kbd, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, SegmentedControl, SegmentedControlItem,
  SideNavigation, TicketIcon, cx, toast, useTheme,
} from "@agenticuix/react";
import { APP, FOOT, NAV, SEARCHABLE, TEAM, USER, VIEWS, viewOf } from "./data";
import type { Mode, View, ViewId } from "./data";
import { HOVER, swapClass, useSwap } from "./parts";

const MODE_ICON = { home: HomeSmileIcon, chat: ChatBubbleIcon, team: BuildingIcon } as const;
const MODE_LABEL = { home: "Home", chat: "Chat", team: "Team" } as const;

/** Light or dark, one press. The new theme spreads from the button. */
export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const ref = useRef<HTMLSpanElement>(null);
  const dark = resolvedTheme === "dark";
  return (
    <span ref={ref} className="flex">
      <IconButton
        variant="secondary"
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

/** Who the menu is for: the person on Home and Chat, the team on Team. */
function Switcher({ mode }: { mode: Mode }) {
  const team = mode === "team";
  const name = team ? TEAM.name : USER.name;
  return (
    <MenuTrigger>
      <Button variant="ghost" className="h-10 min-w-0 flex-1 justify-start px-2" aria-label={`${name}. Switch workspace`}>
        <span className="flex w-full min-w-0 items-center gap-2.5">
          <Avatar size="xs" color={team ? "blue" : "neutral"} initials={team ? TEAM.initials : USER.initials} alt="" />
          <span className="min-w-0 truncate text-body-sm-strong text-fg" title={name}>{name}</span>
          <ChevronsUpDownIcon aria-hidden className="size-3.5 shrink-0 text-icon-tertiary" />
        </span>
      </Button>
      <Menu placement="bottom start" selectionMode="single" selectedKeys={[team ? "team" : "me"]} onAction={(key) => key === "new" && toast.info("New workspaces are not part of this demo")}>
        <MenuSection title="Workspaces">
          <MenuItem id="me" description="Personal">{USER.name}</MenuItem>
          <MenuItem id="team" description="24 members">{TEAM.name}</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="new" icon={UserPlusIcon}>Create a workspace</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

export function Sidebar({
  mode, onMode, view, go, onSearch, onCollapse,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
  view: ViewId;
  go: (view: ViewId) => void;
  onSearch: () => void;
  onCollapse?: () => void;
}) {
  const [shown, leaving] = useSwap(mode);
  const navigate = (id: string, event: { preventDefault: () => void }) => {
    if (id.startsWith("g:")) return;
    event.preventDefault();
    go(id === "settings" ? "billing" : (id as ViewId));
  };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-3 pt-3">
        <SegmentedControl aria-label="Menu" size="sm" fill selectedKeys={[mode]} onSelectionChange={(k) => { const next = [...k][0]; if (next) onMode(next as Mode); }}>
          {(Object.keys(MODE_ICON) as Mode[]).map((m) => <SegmentedControlItem key={m} id={m}>{MODE_LABEL[m]}</SegmentedControlItem>)}
        </SegmentedControl>
      </div>
      <div className={cx("flex min-h-0 flex-1 flex-col", swapClass(leaving))}>
        <div className="flex shrink-0 items-center gap-1 px-3 pt-3">
          <Switcher mode={shown} />
          {onCollapse && <span data-hide-nav className="flex"><IconButton variant="ghost" size="sm" icon={SidebarLeftCloseIcon} aria-label="Hide menu" tooltip="Hide menu" onClick={onCollapse} /></span>}
        </div>
        <div className="shrink-0 px-3 pt-2">
          <Button variant="secondary" size="sm" className="w-full justify-start" leadingIcon={SearchIcon} onPress={onSearch} aria-label="Quick search">
            <span className="flex w-full items-center justify-between gap-3 text-body-sm text-fg-tertiary">
              Quick search
              <Kbd>⌘K</Kbd>
            </span>
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-3 pb-4">
          <SideNavigation aria-label={`${MODE_LABEL[shown]} menu`} sections={NAV[shown]} currentId={view} onNavigate={navigate} />
        </div>
      </div>
      <div className="shrink-0 px-3 pb-2">
        <SideNavigation aria-label="Help and settings" sections={FOOT} currentId={view === "support" ? "support" : viewOf(view).mode === "team" ? "settings" : undefined} onNavigate={navigate} />
      </div>
      <div className="shrink-0 border-t border-line p-3">
        <MenuTrigger>
          <Button variant="ghost" className="h-12 w-full justify-start py-2 ps-2 pe-3" aria-label={`${TEAM.name}, ${TEAM.email}. Account menu`}>
            <span className="flex w-full min-w-0 items-center gap-3">
              <Avatar size="sm" color="blue" initials={TEAM.initials} alt="" />
              <span className="flex min-w-0 flex-1 flex-col text-start">
                <span className="truncate text-body-sm-strong text-fg" title={TEAM.name}>{TEAM.name}</span>
                <span className="truncate text-caption text-fg-secondary" title={TEAM.email}>{TEAM.email}</span>
              </span>
              <ChevronsUpDownIcon aria-hidden className="size-4 shrink-0 text-icon-tertiary" />
            </span>
          </Button>
          <Menu
            placement="top start"
            onAction={(key) => {
              if (key === "settings") go("billing");
              else if (key === "invite") go("people");
              else toast.info("Signing out is not part of this demo");
            }}
          >
            <MenuItem id="invite" icon={UserPlusIcon}>Invite people</MenuItem>
            <MenuItem id="settings" icon={SettingsIcon}>Workspace settings</MenuItem>
            <MenuSeparator />
            <MenuItem id="logout" icon={LogOutIcon}>Sign out</MenuItem>
          </Menu>
        </MenuTrigger>
      </div>
    </div>
  );
}

/** ⌘K: jump to any place in the workspace, or start a ticket. */
export function SearchPalette({ isOpen, onOpenChange, go, onTicket }: { isOpen: boolean; onOpenChange: (open: boolean) => void; go: (view: ViewId) => void; onTicket: () => void }) {
  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      shortcut="k"
      placeholder={`Search ${APP}`}
      aria-label="Quick search"
      onAction={(key) => (key === "ticket" ? onTicket() : go(String(key) as ViewId))}
    >
      <CommandGroup title="Actions">
        <CommandItem id="ticket" icon={TicketIcon} className={HOVER}>Create a ticket</CommandItem>
      </CommandGroup>
      <CommandGroup title="Go to">
        {SEARCHABLE.map((id) => <CommandItem key={id} id={id} icon={viewOf(id).icon} className={HOVER} description={(VIEWS[id] as View).folder ?? (viewOf(id).mode === "home" ? undefined : viewOf(id).mode === "chat" ? "Chat" : "Team settings")}>{viewOf(id).label}</CommandItem>)}
      </CommandGroup>
    </CommandPalette>
  );
}
