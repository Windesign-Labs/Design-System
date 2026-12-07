"use client";
// Agent operations: what the agent remembers, knows, can reach and runs on a schedule.
import { useEffect, useMemo, useRef, useState } from "react";
import { Time } from "@internationalized/date";
import { AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { BrainIcon } from "../../icons/generated/brain";
import { CalendarClockIcon } from "../../icons/generated/calendar-clock";
import { ChatIcon } from "../../icons/generated/chat";
import { CheckIcon } from "../../icons/generated/check";
import { EditIcon } from "../../icons/generated/edit";
import { FileTextIcon } from "../../icons/generated/file-text";
import { FolderIcon } from "../../icons/generated/folder";
import { GlobeIcon } from "../../icons/generated/globe";
import { MoreVerticalIcon } from "../../icons/generated/more-vertical";
import { PlugIcon } from "../../icons/generated/plug";
import { PlusIcon } from "../../icons/generated/plus";
import { RefreshIcon } from "../../icons/generated/refresh";
import { SparklesIcon } from "../../icons/generated/sparkles";
import { TrashIcon } from "../../icons/generated/trash";
import { UserIcon } from "../../icons/generated/user";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { Switch } from "../switch/switch";
import { Input } from "../input/input";
import { ProgressBar } from "../progress-bar/progress-bar";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Chip, type ChipColor } from "../badges/chip";
import { StatusDot } from "../status-dot/status-dot";
import { Spinner } from "../spinner/spinner";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";
import { ToggleButton, ToggleButtonGroup } from "../toggle-button/toggle-button";
import { TimePicker } from "../time-picker/time-picker";
import { cx } from "../../utils/cx";
import { EASE_COLOR, Frame, WASH, type Tone, TONE_CHIP, TONE_DOT } from "./shared";

/** How long a just-arrived item keeps its shimmer before it settles. */
const FRESH_MS = 2400;

/* --------------------------------------------------------------- MemoryList */

export type MemoryKind = "preference" | "fact" | "process" | "person";

export interface Memory {
  id: string;
  text: string;
  /** Where it came from, e.g. "From a chat on 2 Dec". */
  source?: string;
  scope?: "team" | "personal";
  /** What sort of thing it is. Gives the row its colour and the list its filter. */
  kind?: MemoryKind;
  /** What it was learned from; drawn as a small mark before the text. */
  from?: "chat" | "doc" | "agent" | "person";
  /** Just learned: it arrives with a shimmer and a New tag. */
  isNew?: boolean;
}

export interface MemoryListProps {
  memories: Memory[];
  onChange?: (memories: Memory[]) => void;
  className?: string;
}

const MEMORY_KIND: Record<MemoryKind, { label: string; color: ChipColor }> = {
  // All neutral: a category is not a status, and the icon at the start of the
  // row already shows where the memory came from.
  preference: { label: "Preference", color: "neutral" },
  fact: { label: "Fact", color: "neutral" },
  process: { label: "Process", color: "neutral" },
  person: { label: "Person", color: "neutral" },
};
const FROM_ICON = { chat: ChatIcon, doc: FileTextIcon, agent: SparklesIcon, person: UserIcon };
const FROM_LABEL = { chat: "Learned in a chat", doc: "Learned from a document", agent: "Noticed by the agent", person: "Told by a teammate" };

/** Ids of items that just arrived, cleared after FRESH_MS. */
function useFresh(ids: string[]) {
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  useEffect(() => {
    // The first list is what was already there; only later arrivals shimmer.
    if (!seen.current) {
      seen.current = new Set(ids);
      return;
    }
    const added = ids.filter((id) => !seen.current!.has(id));
    added.forEach((id) => seen.current!.add(id));
    if (!added.length) return;
    setFresh((f) => new Set([...f, ...added]));
    const t = setTimeout(() => setFresh((f) => new Set([...f].filter((id) => !added.includes(id)))), FRESH_MS);
    return () => clearTimeout(t);
  }, [ids.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  return fresh;
}

/**
 * MemoryList: what the agent remembers about your team. Each memory shows
 * where it came from and what kind it is; filter by kind, edit in place
 * (Enter saves, Escape cancels) or forget it, with Undo. A memory the agent
 * just learned arrives with a shimmer and a New tag.
 */
export function MemoryList({ memories: incoming, onChange, className }: MemoryListProps) {
  const [items, setItems] = useState(incoming);
  useEffect(() => setItems(incoming), [incoming]);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [removed, setRemoved] = useState<Memory | null>(null);
  const [kind, setKind] = useState<MemoryKind | "all">("all");
  const fresh = useFresh(items.map((m) => m.id));
  const kinds = useMemo(() => (Object.keys(MEMORY_KIND) as MemoryKind[]).filter((k) => items.some((m) => m.kind === k)), [items]);
  const shown = kind === "all" ? items : items.filter((m) => m.kind === kind);

  const commit = (next: Memory[]) => { setItems(next); onChange?.(next); };
  const remove = (m: Memory) => { setRemoved(m); commit(items.filter((x) => x.id !== m.id)); };
  // Editing a memory makes it yours, so the New tag goes.
  const save = (id: string) => { if (draft.trim()) commit(items.map((x) => (x.id === id ? { ...x, text: draft.trim(), isNew: false } : x))); setEditing(null); };

  return (
    <Frame
      title={<span className="flex items-center gap-2"><BrainIcon className="size-4 text-icon-tertiary" aria-hidden />Memory</span>}
      meta={`${items.length} things the agent remembers`}
      toolbar={kinds.length > 1 && (
        <SegmentedControl aria-label="Show" selectedKeys={[kind]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setKind(v as MemoryKind | "all"); }}>
          <SegmentedControlItem id="all">All</SegmentedControlItem>
          {kinds.map((k) => <SegmentedControlItem key={k} id={k}>{MEMORY_KIND[k].label}</SegmentedControlItem>)}
        </SegmentedControl>
      )}
      className={className}
      panelClassName="flex flex-col p-2"
    >
      <ul className="flex flex-col gap-0.5">
        {shown.map((m) => {
          const From = m.from ? FROM_ICON[m.from] : null;
          const isFresh = fresh.has(m.id);
          return (
            <li key={m.id} className={cx("group/mem flex min-w-0 items-start gap-3 rounded-item px-3 py-2.5", EASE_COLOR, WASH, isFresh && "animate-reveal")}>
              {From ? (
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-chip bg-sunken text-icon-secondary" title={FROM_LABEL[m.from!]}>
                  <From className="size-3.5" aria-label={FROM_LABEL[m.from!]} />
                </span>
              ) : (
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-600" aria-hidden />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {editing === m.id ? (
                  <Input autoFocus size="sm" aria-label="Edit memory" value={draft} onChange={setDraft} onBlur={() => save(m.id)} onKeyDown={(e) => { if (e.key === "Enter") save(m.id); if (e.key === "Escape") setEditing(null); }} />
                ) : (
                  <p className={cx("line-clamp-2 break-words text-body-sm", isFresh ? "text-shimmer" : "text-fg")} title={m.text}>{m.text}</p>
                )}
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-caption text-fg-tertiary">
                  {m.isNew && <Chip variant="compact" color="blue">New</Chip>}
                  {m.kind && <Chip variant="compact" color={MEMORY_KIND[m.kind].color}>{MEMORY_KIND[m.kind].label}</Chip>}
                  {m.scope && <Chip variant="compact" color={TONE_CHIP[m.scope === "team" ? "accent" : "neutral"]}>{m.scope === "team" ? "Team" : "Personal"}</Chip>}
                  {m.source && <span className="min-w-0 truncate" title={m.source}>{m.source}</span>}
                </span>
              </div>
              <span className="hidden shrink-0 opacity-0 transition-opacity duration-(--ds-motion-duration-moderate) ease-in-out group-hover/mem:opacity-100 group-focus-within/mem:opacity-100 motion-reduce:transition-none sm:flex">
                <IconButton variant="ghost" size="sm" icon={EditIcon} aria-label="Edit memory" onClick={() => { setEditing(m.id); setDraft(m.text); }} />
                <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label="Forget this" onClick={() => remove(m)} />
              </span>
              {/* On a phone there is no hover, so the two actions sit in one menu. */}
              <MenuTrigger>
                <IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`More for this memory`} className="-me-1 sm:hidden" />
                <Menu placement="bottom end" onAction={(key) => (key === "edit" ? (setEditing(m.id), setDraft(m.text)) : remove(m))}>
                  <MenuItem id="edit" icon={EditIcon}>Edit</MenuItem>
                  <MenuItem id="forget" icon={TrashIcon} variant="danger">Forget</MenuItem>
                </Menu>
              </MenuTrigger>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-3 py-6 text-center text-body-sm text-fg-tertiary">Nothing of this kind yet.</li>}
      </ul>
      {removed && (
        <div role="status" className="m-1 flex animate-reveal items-center gap-2 rounded-item bg-sunken px-3 py-2 text-caption text-fg-secondary">
          <span className="min-w-0 flex-1 truncate">Forgot “{removed.text}”</span>
          <Button size="xs" variant="tertiary" onPress={() => { commit([...items, removed]); setRemoved(null); }}>Undo</Button>
        </div>
      )}
    </Frame>
  );
}

/* -------------------------------------------------------------- SourceIndex */

export type SourceStatus = "queued" | "indexing" | "ready" | "failed";

export interface KnowledgeSource {
  id: string;
  name: string;
  kind: "file" | "site" | "folder";
  /** 0 to 100. */
  indexed: number;
  /** e.g. "214 pages" or "1.2 GB". */
  size?: string;
  /** Why it failed. */
  error?: string;
  /** Left out, it follows from `indexed` and `error`. */
  status?: SourceStatus;
  /** Items read so far, e.g. { done: 120, total: 214, unit: "pages" }. */
  count?: { done: number; total: number; unit?: string };
  /** When it last synced, e.g. "2 hours ago". */
  synced?: string;
  /** The fix for a failure, as a button label, e.g. "Turn on OCR". */
  fix?: string;
}

export interface SourceIndexProps {
  sources: KnowledgeSource[];
  onAdd?: () => void;
  /** Re-sync one source (also "Re-index"). */
  onReindex?: (id: string) => void;
  onRemove?: (id: string) => void;
  /** The failed source's fix button. */
  onFix?: (id: string) => void;
  className?: string;
}

const KIND_ICON = { file: FileTextIcon, site: GlobeIcon, folder: FolderIcon };

const statusOf = (s: KnowledgeSource): SourceStatus => s.status ?? (s.error ? "failed" : s.indexed >= 100 ? "ready" : "indexing");

/**
 * SourceIndex: the files, sites and folders the agent knows. Each one is
 * queued, indexing (with progress and a count), ready (with its last sync)
 * or failed (with the reason and its fix). Re-sync or remove from the row's
 * menu.
 */
export function SourceIndex({ sources, onAdd, onReindex, onRemove, onFix, className }: SourceIndexProps) {
  const ready = sources.filter((s) => statusOf(s) === "ready").length;
  return (
    <Frame title="Knowledge" meta={`${ready} of ${sources.length} ready`} action={onAdd && <Button size="sm" variant="secondary" leadingIcon={PlusIcon} onPress={onAdd}>Add source</Button>} className={className} panelClassName="flex flex-col divide-y divide-line">
      {sources.map((s) => {
        const Icon = KIND_ICON[s.kind];
        const status = statusOf(s);
        return (
          <div key={s.id} className={cx("flex min-w-0 animate-reveal items-center gap-3 px-4 py-3", EASE_COLOR, WASH, status === "queued" && "opacity-70")}>
            <span className={cx("grid size-9 shrink-0 place-items-center rounded-item", EASE_COLOR, status === "failed" ? "bg-status-danger-bg text-status-danger-fg" : "bg-sunken text-icon-secondary")}>
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 truncate text-body-sm-strong text-fg" title={s.name}>{s.name}</span>
                {s.size && <span className="hidden shrink-0 text-caption text-fg-tertiary sm:inline">{s.size}</span>}
              </span>
              {status === "failed" ? (
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-caption text-status-danger-fg">
                  <span className="flex min-w-0 items-center gap-1.5"><AlertCircleSolidIcon className="size-3.5 shrink-0" aria-hidden /><span className="truncate" title={s.error}>{s.error ?? "Couldn't read this source"}</span></span>
                  {s.fix && onFix && <Button size="xs" variant="tertiary" onPress={() => onFix(s.id)}>{s.fix}</Button>}
                </span>
              ) : status === "queued" ? (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-fg-tertiary"><Chip variant="compact" color="neutral">Queued</Chip>Starts when the current source is done</span>
              ) : status === "ready" ? (
                <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-tertiary">
                  <CheckIcon className="size-3.5 shrink-0 text-status-success-fg" aria-hidden />
                  <span className="truncate">Ready{s.count ? `, ${s.count.total.toLocaleString()} ${s.count.unit ?? "items"}` : ""}{s.synced ? `, synced ${s.synced}` : ""}</span>
                </span>
              ) : (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <ProgressBar size="sm" className="min-w-20 flex-1" aria-label={`${s.name} indexed`} value={Math.min(100, s.indexed)} />
                  <span className="shrink-0 text-end text-caption tabular-nums text-fg-tertiary">
                    {s.count ? `${s.count.done.toLocaleString()} of ${s.count.total.toLocaleString()}${s.count.unit ? ` ${s.count.unit}` : ""}` : `${Math.round(s.indexed)}%`}
                  </span>
                </span>
              )}
            </div>
            {onRemove ? (
              <MenuTrigger>
                <IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`More for ${s.name}`} />
                <Menu placement="bottom end" onAction={(key) => (key === "sync" ? onReindex?.(s.id) : onRemove(s.id))}>
                  {onReindex && <MenuItem id="sync" icon={RefreshIcon}>Re-sync</MenuItem>}
                  <MenuItem id="remove" icon={TrashIcon} variant="danger">Remove</MenuItem>
                </Menu>
              </MenuTrigger>
            ) : (
              onReindex && <IconButton variant="ghost" size="sm" icon={RefreshIcon} aria-label={`Re-index ${s.name}`} onClick={() => onReindex(s.id)} />
            )}
          </div>
        );
      })}
    </Frame>
  );
}

/* --------------------------------------------------------------- ToolAccess */

export type AccessLevel = "off" | "read" | "write" | "full";
/** What the agent may do with a tool: nothing, ask you first, or go ahead. */
export type ToolPermission = "off" | "ask" | "allow";

export interface ToolConnection {
  id: string;
  name: string;
  description?: string;
  /** Short mark shown in the tile, e.g. two letters. */
  mark?: string;
  connected: boolean;
  access: AccessLevel;
  /** Set it to use the Off / Ask / Allow switch instead of the access levels. */
  permission?: ToolPermission;
  /** A connection that broke; the row offers Reconnect. */
  failed?: boolean;
  error?: string;
}

export interface ToolOption {
  id: string;
  name: string;
  description?: string;
  mark?: string;
}

export interface ToolAccessProps {
  tools: ToolConnection[];
  onChange?: (tools: ToolConnection[]) => void;
  /** Tools that can be connected, listed in the Connect menu. */
  available?: ToolOption[];
  /** Check a connection. Resolve true when it works. Left out, a test passes unless the tool is failed. */
  onTest?: (id: string) => Promise<boolean> | boolean;
  onReconnect?: (id: string) => void;
  className?: string;
}

const LEVELS: { id: Exclude<AccessLevel, "off">; label: string }[] = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "full", label: "Full" },
];
const PERMISSIONS: { id: ToolPermission; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "ask", label: "Ask" },
  { id: "allow", label: "Allow" },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * ToolAccess: the tools the agent can reach, and how much it may do with
 * each. With `permission` set, a three-way switch says Off, Ask first or
 * Allow; each row can be tested, a broken one reconnected, and more tools
 * added from the Connect menu. Without it, a switch connects the tool and a
 * level picker sets read, write or full access.
 */
export function ToolAccess({ tools: incoming, onChange, available, onTest, onReconnect, className }: ToolAccessProps) {
  const [tools, setTools] = useState(incoming);
  useEffect(() => setTools(incoming), [incoming]);
  const [tests, setTests] = useState<Record<string, "testing" | "ok" | "failed">>({});
  const commit = (next: ToolConnection[]) => { setTools(next); onChange?.(next); };
  const set = (id: string, patch: Partial<ToolConnection>) => commit(tools.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const test = async (t: ToolConnection) => {
    setTests((s) => ({ ...s, [t.id]: "testing" }));
    const ok = onTest ? await onTest(t.id) : (await wait(900), !t.failed);
    setTests((s) => ({ ...s, [t.id]: ok ? "ok" : "failed" }));
    await wait(FRESH_MS);
    setTests(({ [t.id]: _, ...rest }) => rest);
  };
  const reconnect = (t: ToolConnection) => {
    if (onReconnect) onReconnect(t.id);
    else set(t.id, { failed: false, error: undefined, connected: true });
  };
  const toAdd = (available ?? []).filter((o) => !tools.some((t) => t.id === o.id));
  const live = tools.filter((t) => (t.permission ? t.permission !== "off" && !t.failed : t.connected)).length;

  return (
    <Frame
      title={<span className="flex items-center gap-2"><PlugIcon className="size-4 text-icon-tertiary" aria-hidden />Tools</span>}
      meta={`${live} of ${tools.length} connected`}
      action={toAdd.length > 0 && (
        <MenuTrigger>
          <Button size="sm" variant="secondary" leadingIcon={PlusIcon}>Connect</Button>
          <Menu placement="bottom end" onAction={(key) => {
            const o = toAdd.find((x) => x.id === key);
            if (o) commit([...tools, { ...o, connected: true, access: "read", permission: "ask" }]);
          }}>
            {toAdd.map((o) => <MenuItem key={o.id} id={o.id} description={o.description}>{o.name}</MenuItem>)}
          </Menu>
        </MenuTrigger>
      )}
      className={className}
      panelClassName="flex flex-col divide-y divide-line"
    >
      {tools.map((t) => {
        const on = t.permission ? t.permission !== "off" && !t.failed : t.connected;
        const result = tests[t.id];
        return (
          <div key={t.id} className="flex min-w-0 animate-reveal flex-wrap items-center gap-3 px-4 py-3">
            <span className={cx("grid size-9 shrink-0 place-items-center rounded-item text-caption-strong uppercase", EASE_COLOR, t.failed ? "bg-status-danger-bg text-status-danger-fg" : on ? "bg-muted text-fg" : "bg-sunken text-fg-tertiary")} aria-hidden>{t.mark ?? t.name.slice(0, 2)}</span>
            <div className="flex min-w-32 flex-1 flex-col">
              <span className="truncate text-body-sm-strong text-fg">{t.name}</span>
              {t.failed ? (
                <span className="flex min-w-0 items-center gap-1 text-caption text-status-danger-fg"><AlertCircleSolidIcon className="size-3.5 shrink-0" aria-hidden /><span className="truncate" title={t.error}>{t.error ?? "Connection lost"}</span></span>
              ) : (
                t.description && <span className="truncate text-caption text-fg-tertiary" title={t.description}>{t.description}</span>
              )}
            </div>
            {t.permission !== undefined ? (
              <>
                {t.failed ? (
                  <Button size="sm" variant="secondary" leadingIcon={RefreshIcon} onPress={() => reconnect(t)}>Reconnect</Button>
                ) : result ? (
                  <span role="status" className="flex h-control-sm animate-reveal items-center gap-1.5 px-2 text-caption text-fg-secondary">
                    {result === "testing" ? <><Spinner size="sm" aria-hidden className="size-3.5" />Testing</> : result === "ok" ? <><CheckIcon className="size-4 text-status-success-fg" aria-hidden />Works</> : <><AlertCircleSolidIcon className="size-4 text-status-danger-fg" aria-hidden />No answer</>}
                  </span>
                ) : (
                  <Button size="sm" variant="tertiary" isDisabled={t.permission === "off"} onPress={() => test(t)}>Test</Button>
                )}
                <SegmentedControl aria-label={`${t.name} permission`} isDisabled={t.failed} selectedKeys={[t.permission]} onSelectionChange={(k) => { const v = [...k][0]; if (v) set(t.id, { permission: v as ToolPermission, connected: v !== "off" }); }}>
                  {PERMISSIONS.map((p) => <SegmentedControlItem key={p.id} id={p.id}>{p.label}</SegmentedControlItem>)}
                </SegmentedControl>
              </>
            ) : (
              <>
                <SegmentedControl aria-label={`${t.name} access`} isDisabled={!t.connected} selectedKeys={t.access === "off" ? [] : [t.access]} onSelectionChange={(k) => { const v = [...k][0]; if (v) set(t.id, { access: v as AccessLevel }); }}>
                  {LEVELS.map((l) => <SegmentedControlItem key={l.id} id={l.id}>{l.label}</SegmentedControlItem>)}
                </SegmentedControl>
                <Switch size="sm" aria-label={`Connect ${t.name}`} isSelected={t.connected} onChange={(v) => set(t.id, { connected: v, access: v ? (t.access === "off" ? "read" : t.access) : t.access })} />
              </>
            )}
          </div>
        );
      })}
    </Frame>
  );
}

/* ----------------------------------------------------------- AutomationList */

export interface Automation {
  id: string;
  name: string;
  /** Human schedule, e.g. "Weekdays at 9:00". */
  schedule: string;
  next?: string;
  last?: { result: "ok" | "failed" | "skipped"; when: string; note?: string; fix?: string };
  enabled: boolean;
}

export interface AutomationListProps {
  automations: Automation[];
  onChange?: (automations: Automation[]) => void;
  /** Run one now. Return a promise to show it running until it settles (resolve false for a failure). */
  onRunNow?: (id: string) => void | Promise<boolean | void>;
  /** The failed run's fix button. */
  onFix?: (id: string) => void;
  /** Show "New schedule" in the head. */
  allowCreate?: boolean;
  className?: string;
}

const LAST: Record<"ok" | "failed" | "skipped", { label: string; tone: Tone }> = {
  ok: { label: "Succeeded", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  skipped: { label: "Skipped", tone: "neutral" },
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
type Repeat = "daily" | "monday" | "custom";
const hhmm = (t: Time) => `${t.hour}:${String(t.minute).padStart(2, "0")}`;
function describe(repeat: Repeat, days: string[], at: Time) {
  if (repeat === "daily") return `Every day at ${hhmm(at)}`;
  if (repeat === "monday") return `Every Monday at ${hhmm(at)}`;
  const picked = DAYS.filter((d) => days.includes(d));
  if (picked.length === 5 && !picked.includes("Sat") && !picked.includes("Sun")) return `Weekdays at ${hhmm(at)}`;
  return `${picked.join(", ")} at ${hhmm(at)}`;
}

/** The New schedule form: a name, how often, which days and when. */
function NewSchedule({ onCreate }: { onCreate: (a: Automation) => void }) {
  const [name, setName] = useState("");
  const [repeat, setRepeat] = useState<Repeat>("daily");
  const [days, setDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [at, setAt] = useState<Time>(new Time(9));
  const valid = name.trim() && (repeat !== "custom" || days.length > 0);
  return (
    <PopoverTrigger>
      <Button size="sm" variant="secondary" leadingIcon={PlusIcon}>New schedule</Button>
      <Popover title="New schedule" placement="bottom end" className="w-80">
        {({ close }) => (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              onCreate({ id: `new-${Date.now()}`, name: name.trim(), schedule: describe(repeat, days, at), next: repeat === "daily" ? `tomorrow at ${hhmm(at)}` : `${repeat === "monday" ? "Monday" : DAYS.find((d) => days.includes(d))} at ${hhmm(at)}`, enabled: true });
              close();
            }}
          >
            <Input autoFocus size="sm" label="What should the agent do?" placeholder="Send the weekly pipeline summary" value={name} onChange={setName} />
            <SegmentedControl aria-label="How often" selectedKeys={[repeat]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setRepeat(v as Repeat); }}>
              <SegmentedControlItem id="daily">Every day</SegmentedControlItem>
              <SegmentedControlItem id="monday">Mondays</SegmentedControlItem>
              <SegmentedControlItem id="custom">Custom</SegmentedControlItem>
            </SegmentedControl>
            <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", repeat === "custom" ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="min-h-0 overflow-hidden">
                <ToggleButtonGroup aria-label="Days" selectionMode="multiple" selectedKeys={days} onSelectionChange={(k) => setDays([...k].map(String))} className="flex w-full justify-between">
                  {DAYS.map((d) => <ToggleButton key={d} id={d} size="sm" aria-label={d} className="flex-1 px-0">{d.slice(0, 2)}</ToggleButton>)}
                </ToggleButtonGroup>
              </div>
            </div>
            <TimePicker size="sm" label="At" value={at} onChange={(v) => v && setAt(v)} />
            <p className="text-caption text-fg-tertiary">{describe(repeat, days, at)}</p>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="tertiary" onPress={close}>Cancel</Button>
              <Button size="sm" type="submit" isDisabled={!valid}>Create</Button>
            </div>
          </form>
        )}
      </Popover>
    </PopoverTrigger>
  );
}

/**
 * AutomationList: tasks the agent runs on a schedule, written in words, each
 * with its next run and last result. Run now shows it running; a failed run
 * says why and offers its fix; a paused one dims. New schedule adds one:
 * every day, every Monday or custom days, at a time.
 */
export function AutomationList({ automations: incoming, onChange, onRunNow, onFix, allowCreate, className }: AutomationListProps) {
  const [items, setItems] = useState(incoming);
  useEffect(() => setItems(incoming), [incoming]);
  const [running, setRunning] = useState<Set<string>>(new Set());
  const commit = (next: Automation[]) => { setItems(next); onChange?.(next); };
  const toggle = (id: string, on: boolean) => commit(items.map((a) => (a.id === id ? { ...a, enabled: on } : a)));
  const runNow = async (id: string) => {
    setRunning((s) => new Set(s).add(id));
    const res = onRunNow?.(id);
    const ok = res instanceof Promise ? await res : (await wait(1600), true);
    setRunning((s) => { const n = new Set(s); n.delete(id); return n; });
    setItems((list) => {
      const next = list.map((a) => (a.id === id ? { ...a, last: ok === false ? { result: "failed" as const, when: "just now", note: "The run stopped before it finished" } : { result: "ok" as const, when: "just now" } } : a));
      onChange?.(next);
      return next;
    });
  };
  return (
    <Frame
      title={<span className="flex items-center gap-2"><CalendarClockIcon className="size-4 text-icon-tertiary" aria-hidden />Scheduled runs</span>}
      meta={`${items.filter((a) => a.enabled).length} active`}
      action={allowCreate && <NewSchedule onCreate={(a) => commit([...items, a])} />}
      className={className}
      panelClassName="flex flex-col divide-y divide-line"
    >
      {items.map((a) => {
        const isRunning = running.has(a.id);
        const failed = a.last?.result === "failed";
        return (
          <div key={a.id} className={cx("flex min-w-0 animate-reveal flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3", EASE_COLOR, !a.enabled && "opacity-60")}>
            <StatusDot color={TONE_DOT[isRunning ? "accent" : a.enabled ? (failed ? "danger" : "success") : "neutral"]} />
            <div className="flex min-w-32 flex-1 flex-col gap-0.5">
              <span className="truncate text-body-sm-strong text-fg" title={a.name}>{a.name}</span>
              <span className="truncate text-caption text-fg-tertiary">{a.schedule}{a.enabled ? (a.next ? `, next run ${a.next}` : "") : ", paused"}</span>
              {failed && a.last?.note && (
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 text-caption text-status-danger-fg">
                  <span className="flex min-w-0 items-center gap-1"><AlertCircleSolidIcon className="size-3.5 shrink-0" aria-hidden /><span className="truncate" title={a.last.note}>{a.last.note}</span></span>
                  {a.last.fix && onFix && <Button size="xs" variant="tertiary" onPress={() => onFix(a.id)}>{a.last.fix}</Button>}
                </span>
              )}
            </div>
            {isRunning ? (
              <span role="status" className="flex animate-reveal items-center gap-1.5 text-caption text-fg-secondary"><Spinner size="sm" aria-hidden className="size-3.5" />Running</span>
            ) : (
              a.last && (
                <span key={a.last.when + a.last.result} className="hidden min-w-0 animate-reveal flex-col items-end sm:flex" title={a.last.note}>
                  <Chip variant="compact" color={TONE_CHIP[LAST[a.last.result].tone]}>{LAST[a.last.result].label}</Chip>
                  <span className="text-caption text-fg-tertiary">{a.last.when}</span>
                </span>
              )
            )}
            {(onRunNow || allowCreate) && <Button size="sm" variant="tertiary" isDisabled={!a.enabled || isRunning} onPress={() => runNow(a.id)}>Run now</Button>}
            <Switch size="sm" aria-label={`${a.enabled ? "Pause" : "Turn on"} ${a.name}`} isSelected={a.enabled} onChange={(on) => toggle(a.id, on)} />
          </div>
        );
      })}
    </Frame>
  );
}
