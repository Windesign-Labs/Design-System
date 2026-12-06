"use client";
// Working with people and agents: comment threads, person cards, the inbox
// and the profile menu.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { CheckIcon } from "../../icons/generated/check";
import { CheckDoubleIcon } from "../../icons/generated/check-double";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { KeyboardIcon } from "../../icons/generated/keyboard";
import { LogOutIcon } from "../../icons/generated/log-out";
import { MonitorIcon } from "../../icons/generated/monitor";
import { MoonIcon } from "../../icons/generated/moon";
import { MoreVerticalIcon } from "../../icons/generated/more-vertical";
import { SendIcon } from "../../icons/generated/send";
import { SettingsIcon } from "../../icons/generated/settings";
import { SunIcon } from "../../icons/generated/sun";
import { ThumbUpIcon } from "../../icons/generated/thumb-up";
import { UserIcon } from "../../icons/generated/user";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { Chip } from "../badges/chip";
import { HoverCard } from "../hover-card/hover-card";
import { Input } from "../input/input";
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from "../menu/menu";
import { StatusDot } from "../status-dot/status-dot";
import { Tab, TabList, Tabs } from "../tabs/tabs";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import type { ThemeChoice } from "../../foundations/theme";
import { EASE_COLOR, WASH } from "./shared";
import { StreamingReply } from "./reply";
import { ThinkingMark } from "./signals";

type AvatarColor = "neutral" | "blue" | "lime" | "pink";

export interface Person {
  name: string;
  initials: string;
  color?: AvatarColor;
  /** Shown under the name, e.g. "Designer". */
  role?: string;
  /** An agent gets a thinking mark and what it is doing. */
  agent?: boolean;
  /** What they are doing now, e.g. "Editing the pricing page". */
  doing?: string;
  /** For an agent: the step it is on. */
  step?: string;
  online?: boolean;
}

/* -------------------------------------------------------------- PersonCard */

/**
 * PersonCard: an avatar that opens a richer card on hover, focus or tap:
 * name, role and what they are doing now. An agent's card carries its
 * thinking mark and the step it is on.
 */
export function PersonCard({ person, size = "sm" }: { person: Person; size?: "xs" | "sm" | "md" }) {
  return (
    <span className="inline-flex shrink-0 self-start">
    <HoverCard
      openOnTap
      delay={350}
      className="w-72"
      trigger={
        <AriaButton aria-label={`${person.name}${person.doing ? `, ${person.doing}` : ""}`} className={cx("relative inline-flex cursor-pointer rounded-full", focusRing)}>
          <Avatar size={size} initials={person.initials} color={person.color} />
          {person.online && <span aria-hidden className="absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface bg-status-success-solid" />}
        </AriaButton>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Avatar size="md" initials={person.initials} color={person.color} />
          <div className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5 text-body-sm-strong text-fg">
              <span className="truncate">{person.name}</span>
              {person.agent && <Chip variant="compact" color="blue">Agent</Chip>}
            </span>
            {person.role && <span className="truncate text-caption text-fg-tertiary">{person.role}</span>}
          </div>
        </div>
        {person.doing && (
          <div className="flex items-start gap-2 rounded-item bg-sunken px-3 py-2 text-body-sm">
            {person.agent ? <ThinkingMark variant="orbit" className="mt-0.5" /> : <StatusDot color={person.online ? "green" : "gray"} className="mt-1.5" />}
            <span className="flex min-w-0 flex-col">
              <span className={person.agent ? "text-shimmer" : "text-fg"}>{person.doing}</span>
              {person.step && <span className="text-caption text-fg-tertiary">{person.step}</span>}
            </span>
          </div>
        )}
      </div>
    </HoverCard>
    </span>
  );
}

/* ----------------------------------------------------------- CommentThread */

export interface ThreadComment {
  id: string;
  author: Person;
  body: string;
  time: string;
  agrees?: number;
  /** Buttons under an agent's comment, e.g. "Apply the fix". */
  actions?: string[];
}

export interface CommentThreadProps {
  /** The pin number on the canvas. */
  pin?: number;
  /** What the thread is about, e.g. "Hero headline". */
  title?: string;
  /** The first comment, then the replies. */
  comments: ThreadComment[];
  /** Who is replying. */
  me: Person;
  /** The agent that answers "@agent". Return its reply for the text. */
  agent?: { person: Person; reply: (text: string) => { body: string; actions?: string[] } };
  onResolve?: (resolved: boolean) => void;
  className?: string;
}

/**
 * CommentThread: a pinned thread. Replies sit indented on a thin line, and
 * Agree shows on hover or focus. Mention "@agent" and its reply comes in: a
 * thinking mark, then the words fade in, with action buttons that turn into a
 * note once used. Resolve turns the pin green, adds a Resolved chip and folds
 * the reply field away.
 */
export function CommentThread({ pin = 1, title = "Comment", comments: initial, me, agent, onResolve, className }: CommentThreadProps) {
  const [comments, setComments] = useState(initial);
  const [agreed, setAgreed] = useState<Set<string>>(new Set());
  const [used, setUsed] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const [resolved, setResolved] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const send = () => {
    const body = text.trim();
    if (!body) return;
    setComments((c) => [...c, { id: `c${Date.now()}`, author: me, body, time: "now" }]);
    setText("");
    if (agent && /@agent\b/i.test(body)) {
      setThinking(true);
      timer.current = window.setTimeout(() => {
        const r = agent.reply(body);
        setThinking(false);
        setComments((c) => [...c, { id: `a${Date.now()}`, author: agent.person, body: r.body, actions: r.actions, time: "now" }]);
      }, 1300);
    }
  };
  const resolve = () => { const v = !resolved; setResolved(v); onResolve?.(v); };
  const [root, ...replies] = comments;
  const row = (c: ThreadComment, isNew: boolean) => {
    const n = (c.agrees ?? 0) + (agreed.has(c.id) ? 1 : 0);
    return (
      <div key={c.id} className="group/comment flex min-w-0 animate-reveal gap-2.5">
        <PersonCard person={c.author} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-body-sm-strong text-fg">{c.author.name}</span>
            <span className="shrink-0 text-caption text-fg-tertiary">{c.time}</span>
          </div>
          {c.author.agent && isNew ? (
            <StreamingReply text={c.body} unit="word" speed={1} bare className="[&>p]:text-body-sm" />
          ) : (
            <p className="text-body-sm break-words text-fg-secondary">{c.body}</p>
          )}
          {c.actions?.length ? (
            used[c.id] ? (
              <p className="mt-1 flex animate-reveal items-center gap-1.5 text-caption text-status-success-text"><CheckIcon className="size-3.5" aria-hidden />{used[c.id]} done</p>
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {c.actions.map((a, i) => <Button key={a} size="xs" variant={i === 0 ? "primary" : "secondary"} onPress={() => setUsed((u) => ({ ...u, [c.id]: a }))}>{a}</Button>)}
              </div>
            )
          ) : null}
          <div className={cx("flex items-center gap-1 transition-opacity duration-(--ds-motion-duration-fast) ease-in-out motion-reduce:transition-none", n || agreed.has(c.id) ? "opacity-100" : "opacity-0 group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 max-sm:opacity-100")}>
            <Button size="xs" variant="tertiary" leadingIcon={ThumbUpIcon} aria-pressed={agreed.has(c.id)} onPress={() => setAgreed((s) => { const x = new Set(s); if (x.has(c.id)) x.delete(c.id); else x.add(c.id); return x; })} className={cx("-ms-2", agreed.has(c.id) && "text-accent-600")}>
              Agree{n ? <span key={n} className="animate-number-fade tabular-nums"> · {n}</span> : null}
            </Button>
          </div>
        </div>
      </div>
    );
  };
  return (
    <section aria-label={`Thread ${pin}: ${title}`} className={cx("flex min-w-0 flex-col gap-3 rounded-panel border border-line bg-surface p-4 shadow-raised", className)}>
      <header className="flex items-center gap-2">
        <span
          aria-hidden
          className={cx(
            "grid size-6 shrink-0 place-items-center rounded-full rounded-es-xs text-caption-strong text-on-action transition-colors duration-(--ds-motion-duration-move) motion-reduce:transition-none",
            resolved ? "bg-status-success-solid" : "bg-accent-600",
          )}
        >
          {resolved ? <CheckIcon className="size-3.5" /> : pin}
        </span>
        <span className="min-w-0 flex-1 truncate text-body-sm-strong text-fg">{title}</span>
        {resolved && <Chip key="r" variant="compact" color="lime" className="animate-reveal">Resolved</Chip>}
        <Button size="xs" variant="tertiary" leadingIcon={resolved ? undefined : CheckDoubleIcon} onPress={resolve}>{resolved ? "Reopen" : "Resolve"}</Button>
      </header>
      {root && row(root, false)}
      {(replies.length > 0 || thinking) && (
        <div className="ms-3 flex flex-col gap-3 border-s border-line ps-4">
          {replies.map((c) => row(c, !initial.includes(c)))}
          {thinking && agent && (
            <div role="status" className="flex animate-reveal items-center gap-2.5">
              <Avatar size="sm" initials={agent.person.initials} color={agent.person.color} />
              <ThinkingMark variant="orbit" />
              <span className="text-body-sm text-shimmer">{agent.person.name} is thinking</span>
            </div>
          )}
        </div>
      )}
      <div className={cx("grid transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", resolved ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100")}>
        <form className="flex min-h-0 items-end gap-2 overflow-hidden p-0.5" onSubmit={(e) => { e.preventDefault(); send(); }} aria-hidden={resolved}>
          <Input size="sm" aria-label="Reply" placeholder={agent ? "Reply, or ask @agent" : "Reply"} value={text} onChange={setText} className="min-w-0 flex-1" isDisabled={resolved} />
          <IconButton type="submit" size="sm" variant="secondary" icon={SendIcon} aria-label="Send reply" disabled={resolved || !text.trim()} />
        </form>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- AgentInbox */

export interface InboxItem {
  id: string;
  kind: "agent" | "mention" | "system";
  from: Person;
  title: string;
  body?: string;
  time: string;
  unread?: boolean;
}

export interface AgentInboxProps {
  /** Newest first. Items that arrive later drop in at the top. */
  items: InboxItem[];
  onOpen?: (item: InboxItem) => void;
  title?: string;
  className?: string;
}

/**
 * AgentInbox: notifications from people and agents. New items drop in at the
 * top and bump the unread count; underline tabs split All, Agent and
 * Mentions. Opening an item marks it read; each has Mark as unread, and the
 * head has Mark all read.
 */
export function AgentInbox({ items, onOpen, title = "Notifications", className }: AgentInboxProps) {
  const [tab, setTab] = useState<"all" | "agent" | "mention">("all");
  const [read, setRead] = useState<Record<string, boolean>>({});
  const seen = useRef<Set<string> | null>(null);
  if (!seen.current) seen.current = new Set(items.map((i) => i.id));
  const fresh = items.filter((i) => !seen.current!.has(i.id)).map((i) => i.id);
  useEffect(() => {
    const t = window.setTimeout(() => fresh.forEach((id) => seen.current!.add(id)), 1600);
    return () => window.clearTimeout(t);
  });
  const isUnread = (i: InboxItem) => read[i.id] === undefined ? Boolean(i.unread) : !read[i.id];
  const unread = items.filter(isUnread);
  const count = (k: "agent" | "mention") => items.filter((i) => i.kind === k && isUnread(i)).length;
  const shown = items.filter((i) => tab === "all" || i.kind === tab);
  return (
    <section aria-label={title} className={cx("flex min-w-0 flex-col rounded-panel border border-line bg-surface shadow-raised", className)}>
      <header className="flex items-center gap-2 px-4 pt-3">
        <h3 className="text-body-md-strong text-fg">{title}</h3>
        {unread.length > 0 && <span key={unread.length} className="grid h-5 min-w-5 animate-number-fade place-items-center rounded-full bg-accent-600 px-1.5 text-micro-emphasis tabular-nums text-on-action" aria-label={`${unread.length} unread`}>{unread.length}</span>}
        <Button size="xs" variant="tertiary" leadingIcon={CheckDoubleIcon} className="ms-auto" isDisabled={!unread.length} onPress={() => setRead(Object.fromEntries(items.map((i) => [i.id, true])))}>Mark all read</Button>
      </header>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(k as typeof tab)} className="px-4">
        <TabList aria-label="Filter notifications">
          <Tab id="all">All</Tab>
          <Tab id="agent" count={count("agent") || undefined}>Agent</Tab>
          <Tab id="mention" count={count("mention") || undefined}>Mentions</Tab>
        </TabList>
      </Tabs>
      <ul className="flex max-h-96 flex-col overflow-auto p-1.5" aria-label={`${tab === "all" ? "All" : tab === "agent" ? "Agent" : "Mentions"} notifications`}>
        {shown.length === 0 && <li className="px-3 py-8 text-center text-body-sm text-fg-tertiary">Nothing here yet.</li>}
        {shown.map((i) => {
          const u = isUnread(i);
          const isFresh = fresh.includes(i.id);
          return (
            <li key={i.id} className={cx("group/n relative flex min-w-0 items-start gap-3 rounded-item px-2.5 py-2.5", EASE_COLOR, WASH, isFresh ? "animate-reveal bg-accent-600/6" : "")}>
              <Avatar size="sm" initials={i.from.initials} color={i.from.color} />
              <AriaButton
                onPress={() => { setRead((r) => ({ ...r, [i.id]: true })); onOpen?.(i); }}
                className={cx("flex min-w-0 flex-1 cursor-pointer flex-col items-start text-start outline-none after:absolute after:inset-0 after:rounded-item focus-visible:after:ring-2 focus-visible:after:ring-focus")}
              >
                <span className={cx("line-clamp-2 text-body-sm", u ? "text-fg" : "text-fg-secondary")}>
                  <span className={u ? "font-semibold" : undefined}>{i.from.name}</span> {i.title}
                </span>
                {i.body && <span className="line-clamp-1 text-caption text-fg-tertiary">{i.body}</span>}
                <span className="text-caption text-fg-tertiary">{i.time}</span>
              </AriaButton>
              <span className={cx("mt-1.5 size-2 shrink-0 rounded-full transition-[background-color,scale] duration-(--ds-motion-duration-move) motion-reduce:transition-none", u ? "scale-100 bg-accent-600" : "scale-0 bg-transparent")} aria-hidden />
              <MenuTrigger>
                <IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`More for: ${i.title}`} className="relative z-10 -my-1 opacity-0 group-hover/n:opacity-100 group-focus-within/n:opacity-100 data-[pressed]:opacity-100 max-sm:opacity-100" />
                <Menu placement="bottom end" onAction={() => setRead((r) => ({ ...r, [i.id]: u }))}>
                  <MenuItem id="toggle">{u ? "Mark as read" : "Mark as unread"}</MenuItem>
                </Menu>
              </MenuTrigger>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------- ProfileMenu */


export interface ProfileMenuProps {
  user: { name: string; email: string; initials: string; color?: AvatarColor };
  workspaces?: { id: string; name: string }[];
  workspace?: string;
  onWorkspaceChange?: (id: string) => void;
  theme?: ThemeChoice;
  onThemeChange?: (theme: ThemeChoice) => void;
  onAction?: (key: "profile" | "settings" | "shortcuts" | "sign-out") => void;
  /** Extra items above Sign out. */
  children?: ReactNode;
  className?: string;
}

/**
 * ProfileMenu: who is signed in, their workspaces, the theme (System, Light,
 * Dark), keyboard shortcuts and Sign out, as one menu that works from the
 * keyboard: arrows move, Enter picks, typing jumps.
 */
export function ProfileMenu({ user, workspaces = [], workspace, onWorkspaceChange, theme = "system", onThemeChange, onAction, children, className }: ProfileMenuProps) {
  return (
    <MenuTrigger>
      <AriaButton
        aria-label={`Account: ${user.name}`}
        className={cx("flex min-w-0 cursor-pointer items-center gap-3 rounded-control py-2 ps-2 pe-3 text-start", EASE_COLOR, "data-[hovered]:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_5%,transparent)] data-[pressed]:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_8%,transparent)]", focusRing, className)}
      >
        <Avatar size="sm" initials={user.initials} color={user.color} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-body-sm-strong text-fg">{user.name}</span>
          <span className="truncate text-caption text-fg-tertiary">{workspaces.find((w) => w.id === workspace)?.name ?? user.email}</span>
        </span>
        <ChevronDownIcon className="ms-auto size-4 shrink-0 text-icon-tertiary" aria-hidden />
      </AriaButton>
      <Menu placement="bottom start" onAction={(k) => { if (["profile", "settings", "shortcuts", "sign-out"].includes(String(k))) onAction?.(k as "profile"); }} className="min-w-64">
        <MenuSection title={<span className="flex flex-col font-sans normal-case tracking-normal"><span className="text-body-sm-strong text-fg">{user.name}</span><span className="text-caption text-fg-tertiary">{user.email}</span></span>} aria-label="Account">
          <MenuItem id="profile" icon={UserIcon}>Profile</MenuItem>
          <MenuItem id="settings" icon={SettingsIcon} shortcut="⌘,">Settings</MenuItem>
        </MenuSection>
        {workspaces.length > 0 && (
          <>
            <MenuSeparator />
            <MenuSection title="Workspaces" selectionMode="single" selectedKeys={workspace ? [workspace] : []} onSelectionChange={(k) => { const v = [...k][0]; if (v) onWorkspaceChange?.(String(v)); }}>
              {workspaces.map((w) => <MenuItem key={w.id} id={w.id}>{w.name}</MenuItem>)}
            </MenuSection>
          </>
        )}
        <MenuSeparator />
        <MenuSection title="Theme" selectionMode="single" selectedKeys={[theme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) onThemeChange?.(String(v) as ThemeChoice); }}>
          <MenuItem id="system" icon={MonitorIcon}>System</MenuItem>
          <MenuItem id="light" icon={SunIcon}>Light</MenuItem>
          <MenuItem id="dark" icon={MoonIcon}>Dark</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuSection aria-label="More">
          <MenuItem id="shortcuts" icon={KeyboardIcon} shortcut="?">Keyboard shortcuts</MenuItem>
          {children}
          <MenuItem id="sign-out" icon={LogOutIcon} variant="danger">Sign out</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}
