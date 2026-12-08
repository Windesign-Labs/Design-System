import { useMemo, useRef } from "react";
import {
  BarChartIcon, ChatIcon, ChatQuestionIcon, ChevronDownIcon, CodeIcon, CommandGroup, CommandItem, CommandPalette, CreditCardIcon, DownloadIcon,
  FolderIcon, GiftIcon, LayersIcon, LogOutIcon, MegaphoneIcon, MoonIcon, PlugIcon, PlusIcon, SearchIcon, SettingsIcon, SidebarLeftCloseIcon, SparklesIcon,
  SunIcon, TimerIcon, TranslateIcon,
  Avatar, Button, IconButton, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, SegmentedControl, SegmentedControlItem, SideNavigation, toast, useTheme,
} from "@agenticuix/react";
import type { SideNavSection } from "@agenticuix/react";
import { ALL_SESSIONS, APP, ARTIFACTS, PROJECTS, USER, findProject, findSession } from "./data";

export type View = "new" | "fresh" | "missing" | "projects" | "artifacts" | "plugins" | "scheduled" | `s:${string}` | `p:${string}`;
export type Mode = "chat" | "code";

/** The app's mark: a tile in the accent with a spark, beside the name. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden className="flex size-7 items-center justify-center rounded-control-xs bg-accent-600 text-on-action">
        <SparklesIcon className="size-4" />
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
        size="sm"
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

const MAIN: SideNavSection = {
  items: [
    { id: "new", label: "New session", icon: PlusIcon, href: "#new" },
    { id: "search", label: "Search", icon: SearchIcon, href: "#search", badge: "⌘K" },
    { id: "projects", label: "Projects", icon: FolderIcon, href: "#projects", badge: "Beta" },
    { id: "artifacts", label: "Artifacts", icon: LayersIcon, href: "#artifacts" },
    { id: "plugins", label: "Plugins", icon: PlugIcon, href: "#plugins" },
    { id: "scheduled", label: "Scheduled", icon: TimerIcon, href: "#scheduled" },
  ],
};

const PINNED = ["harbor-1", "reels-1"];

export function SidebarBody({
  view, go, mode, setMode, onSearch, onSettings, onCollapse,
}: {
  view: View;
  go: (view: View) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  onSearch: () => void;
  onSettings: (section?: string) => void;
  onCollapse?: () => void;
}) {
  const sections = useMemo<SideNavSection[]>(
    () => [
      MAIN,
      { title: "Pinned", items: PINNED.map((id) => ({ id: `s:${id}`, label: findSession(id)!.title, href: `#${id}` })) },
      {
        title: "Projects",
        items: PROJECTS.map((p) => ({
          id: `g:${p.id}`,
          label: p.name,
          items: [
            { id: `p:${p.id}`, label: "Project home", href: `#${p.id}` },
            ...p.sessions.filter((s) => !PINNED.includes(s.id)).map((s) => ({ id: `s:${s.id}`, label: s.title, href: `#${s.id}` })),
          ],
        })),
      },
    ],
    [],
  );
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-3 p-3 pb-2">
        <div className="flex items-center justify-between gap-2 ps-1">
          <Logo />
          <span className="flex items-center gap-0.5">
            <ThemeButton />
            {onCollapse && <span data-hide-nav className="flex"><IconButton variant="ghost" size="sm" icon={SidebarLeftCloseIcon} aria-label="Hide sidebar" tooltip="Hide sidebar" onClick={onCollapse} /></span>}
          </span>
        </div>
        <SegmentedControl
          fill
          aria-label="Kind of session"
          selectedKeys={[mode]}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next) setMode(next as Mode);
          }}
        >
          <SegmentedControlItem id="chat" icon={ChatIcon}>Chat</SegmentedControlItem>
          <SegmentedControlItem id="code" icon={CodeIcon}>Code</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <SideNavigation
          aria-label="Main"
          sections={sections}
          currentId={view}
          onNavigate={(id, event) => {
            event.preventDefault();
            if (id === "search") onSearch();
            else go(id as View);
          }}
        />
      </div>
      <div className="border-t border-line p-2">
        <MenuTrigger>
          <Button variant="ghost" className="h-12 w-full justify-start py-2 ps-2 pe-3" aria-label={`${USER.name}, ${USER.plan} plan. Account menu`}>
            <span className="flex w-full min-w-0 items-center gap-3">
              <Avatar size="sm" color="blue" initials={USER.initials} alt="" />
              <span className="flex min-w-0 flex-1 flex-col text-start">
                <span className="truncate text-body-sm-strong text-fg" title={USER.name}>{USER.name}</span>
                <span className="truncate text-caption text-fg-secondary">{USER.plan} plan</span>
              </span>
              <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-icon-tertiary" />
            </span>
          </Button>
          <Menu
            placement="top start"
            onAction={(key) => {
              if (key === "settings") onSettings();
              else if (key === "usage") onSettings("usage");
              else if (key === "plans") onSettings("billing");
              else toast.info("That is not part of this demo");
            }}
          >
            <MenuSection aria-label="Account">
              <MenuItem id="settings" icon={SettingsIcon} shortcut="⌘,">Settings</MenuItem>
              <MenuItem id="usage" icon={BarChartIcon}>Usage</MenuItem>
              <MenuItem id="language" icon={TranslateIcon}>Language</MenuItem>
              <MenuItem id="help" icon={ChatQuestionIcon}>Help</MenuItem>
              <MenuItem id="feedback" icon={MegaphoneIcon}>Send feedback</MenuItem>
            </MenuSection>
            <MenuSeparator />
            <MenuSection aria-label="Plan and apps">
              <MenuItem id="plans" icon={CreditCardIcon}>Compare plans</MenuItem>
              <MenuItem id="apps" icon={DownloadIcon}>Download the apps</MenuItem>
              <MenuItem id="guest" icon={GiftIcon}>Invite a friend</MenuItem>
            </MenuSection>
            <MenuSeparator />
            <MenuItem id="logout" icon={LogOutIcon}>Sign out</MenuItem>
          </Menu>
        </MenuTrigger>
      </div>
    </div>
  );
}

/** ⌘K: jump to a session, a project or an artifact, or start something new. */
export function SearchPalette({ isOpen, onOpenChange, go, onSettings, onArtifact }: { isOpen: boolean; onOpenChange: (open: boolean) => void; go: (view: View) => void; onSettings: () => void; onArtifact: (id: string) => void }) {
  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      shortcut="k"
      placeholder="Search sessions and projects"
      aria-label="Search"
      onAction={(key) => {
        const id = String(key);
        if (id === "settings") onSettings();
        else if (id.startsWith("a:")) onArtifact(id.slice(2));
        else go(id as View);
      }}
    >
      <CommandGroup title="Sessions">
        {ALL_SESSIONS.map((session) => (
          <CommandItem key={session.id} id={`s:${session.id}`} icon={CodeIcon} description={findProject(session.project)!.name}>{session.title}</CommandItem>
        ))}
      </CommandGroup>
      <CommandGroup title="Artifacts">
        {ARTIFACTS.map((a) => (
          <CommandItem key={a.id} id={`a:${a.id}`} icon={LayersIcon} description={`${a.kind}, ${a.when}`}>{a.name}</CommandItem>
        ))}
      </CommandGroup>
      <CommandGroup title="Projects">
        {PROJECTS.map((p) => (
          <CommandItem key={p.id} id={`p:${p.id}`} icon={FolderIcon} description={`Updated ${p.updated}`}>{p.name}</CommandItem>
        ))}
      </CommandGroup>
      <CommandGroup title="Actions">
        <CommandItem id="new" icon={PlusIcon}>New session</CommandItem>
        <CommandItem id="scheduled" icon={TimerIcon}>Scheduled tasks</CommandItem>
        <CommandItem id="plugins" icon={PlugIcon} keywords={["connectors", "skills"]}>Browse plugins</CommandItem>
        <CommandItem id="settings" icon={SettingsIcon} shortcut={["⌘", ","]}>Open settings</CommandItem>
      </CommandGroup>
    </CommandPalette>
  );
}
