"use client";
// Agent operations: what the agent remembers, knows, can reach and runs on a schedule.
import { useState } from "react";
import {
  RiAddLine, RiBrainLine, RiCalendarScheduleLine, RiCheckLine, RiDeleteBinLine, RiErrorWarningFill, RiFileTextLine,
  RiFolderLine, RiGlobalLine, RiPencilLine, RiPlug2Line, RiRefreshLine,
} from "@remixicon/react";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { Switch } from "../switch/switch";
import { cx } from "../../utils/cx";
import { Dot, EASE_COLOR, EASE_MOVE, Frame, ToneChip, WASH, type Tone } from "./shared";

/* --------------------------------------------------------------- MemoryList */

export interface Memory {
  id: string;
  text: string;
  /** Where it came from, e.g. "From a chat on 2 Dec". */
  source?: string;
  scope?: "team" | "personal";
}

export interface MemoryListProps {
  memories: Memory[];
  onChange?: (memories: Memory[]) => void;
  className?: string;
}

/**
 * MemoryList: what the agent remembers about your team, editable and
 * removable. Edits save on Enter; a removed memory can be brought back.
 */
export function MemoryList({ memories: initial, onChange, className }: MemoryListProps) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [removed, setRemoved] = useState<Memory | null>(null);
  const commit = (next: Memory[]) => { setItems(next); onChange?.(next); };
  const remove = (m: Memory) => { setRemoved(m); commit(items.filter((x) => x.id !== m.id)); };
  const save = (id: string) => { if (draft.trim()) commit(items.map((x) => (x.id === id ? { ...x, text: draft.trim() } : x))); setEditing(null); };
  return (
    <Frame title={<span className="flex items-center gap-2"><RiBrainLine className="size-4 text-icon-tertiary" aria-hidden />Memory</span>} meta={`${items.length} things the agent remembers`} className={className} panelClassName="flex flex-col p-2">
      <ul className="flex flex-col gap-0.5">
        {items.map((m) => (
          <li key={m.id} className={cx("group/mem flex min-w-0 items-start gap-3 rounded-item px-3 py-2.5", EASE_COLOR, WASH)}>
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-600" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {editing === m.id ? (
                <input autoFocus aria-label="Edit memory" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => save(m.id)} onKeyDown={(e) => { if (e.key === "Enter") save(m.id); if (e.key === "Escape") setEditing(null); }} className="rounded-control-sm border border-line-field bg-surface px-2 py-1 text-body-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" />
              ) : (
                <p className="line-clamp-2 text-body-sm text-fg" title={m.text}>{m.text}</p>
              )}
              <span className="flex min-w-0 items-center gap-2 text-caption text-fg-tertiary">
                {m.scope && <ToneChip tone={m.scope === "team" ? "accent" : "neutral"} className="py-0">{m.scope === "team" ? "Team" : "Personal"}</ToneChip>}
                {m.source && <span className="truncate">{m.source}</span>}
              </span>
            </div>
            <span className="flex shrink-0 opacity-0 transition-opacity duration-200 ease-in-out group-hover/mem:opacity-100 group-focus-within/mem:opacity-100 max-sm:opacity-100">
              <IconButton variant="ghost" size="sm" icon={RiPencilLine} aria-label="Edit memory" onClick={() => { setEditing(m.id); setDraft(m.text); }} />
              <IconButton variant="ghost" size="sm" icon={RiDeleteBinLine} aria-label="Forget this" onClick={() => remove(m)} />
            </span>
          </li>
        ))}
      </ul>
      {removed && (
        <div role="status" className="m-1 flex animate-reveal items-center gap-2 rounded-item bg-sunken px-3 py-2 text-caption text-fg-secondary">
          <span className="min-w-0 flex-1 truncate">Forgot “{removed.text}”</span>
          <button type="button" className="shrink-0 text-caption-strong text-action-tertiary-fg hover:underline" onClick={() => { commit([...items, removed]); setRemoved(null); }}>Undo</button>
        </div>
      )}
    </Frame>
  );
}

/* -------------------------------------------------------------- SourceIndex */

export interface KnowledgeSource {
  id: string;
  name: string;
  kind: "file" | "site" | "folder";
  /** 0 to 100. */
  indexed: number;
  /** e.g. "214 pages" or "1.2 GB". */
  size?: string;
  error?: string;
}

export interface SourceIndexProps {
  sources: KnowledgeSource[];
  onAdd?: () => void;
  onReindex?: (id: string) => void;
  className?: string;
}

const KIND_ICON = { file: RiFileTextLine, site: RiGlobalLine, folder: RiFolderLine };

/**
 * SourceIndex: the files, sites and folders the agent knows, and how far each
 * is indexed. Errors show in red with a re-index button.
 */
export function SourceIndex({ sources, onAdd, onReindex, className }: SourceIndexProps) {
  const ready = sources.filter((s) => s.indexed >= 100 && !s.error).length;
  return (
    <Frame title="Knowledge" meta={`${ready} of ${sources.length} ready`} action={onAdd && <Button size="sm" variant="secondary" leadingIcon={RiAddLine} onPress={onAdd}>Add source</Button>} className={className} panelClassName="flex flex-col divide-y divide-line">
      {sources.map((s) => {
        const Icon = KIND_ICON[s.kind];
        const done = s.indexed >= 100 && !s.error;
        return (
          <div key={s.id} className={cx("flex min-w-0 items-center gap-3 px-4 py-3", EASE_COLOR, WASH)}>
            <span className="grid size-9 shrink-0 place-items-center rounded-item bg-sunken text-icon-secondary"><Icon className="size-4" aria-hidden /></span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 truncate text-body-sm-strong text-fg" title={s.name}>{s.name}</span>
                {s.size && <span className="shrink-0 text-caption text-fg-tertiary">{s.size}</span>}
              </span>
              {s.error ? (
                <span className="flex min-w-0 items-center gap-1.5 text-caption text-status-danger-fg"><RiErrorWarningFill className="size-3.5 shrink-0" aria-hidden /><span className="truncate" title={s.error}>{s.error}</span></span>
              ) : (
                <span className="flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${s.name} indexed`} aria-valuenow={s.indexed} aria-valuemin={0} aria-valuemax={100}>
                    <span className={cx("block h-full rounded-full", EASE_MOVE, done ? "bg-status-success-solid" : "bg-accent-600")} style={{ width: `${Math.min(100, s.indexed)}%` }} />
                  </span>
                  <span className="w-10 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{done ? <RiCheckLine className="ms-auto size-4 text-status-success-fg" aria-label="Ready" /> : `${Math.round(s.indexed)}%`}</span>
                </span>
              )}
            </div>
            {onReindex && <IconButton variant="ghost" size="sm" icon={RiRefreshLine} aria-label={`Re-index ${s.name}`} onClick={() => onReindex(s.id)} />}
          </div>
        );
      })}
    </Frame>
  );
}

/* --------------------------------------------------------------- ToolAccess */

export type AccessLevel = "off" | "read" | "write" | "full";

export interface ToolConnection {
  id: string;
  name: string;
  description?: string;
  /** Short mark shown in the tile, e.g. two letters. */
  mark?: string;
  connected: boolean;
  access: AccessLevel;
}

export interface ToolAccessProps {
  tools: ToolConnection[];
  onChange?: (tools: ToolConnection[]) => void;
  className?: string;
}

const LEVELS: { id: Exclude<AccessLevel, "off">; label: string }[] = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "full", label: "Full" },
];

/**
 * ToolAccess: the tools the agent can reach, and how much it may do with
 * each. A switch connects the tool; the level picker sets read, write or
 * full access.
 */
export function ToolAccess({ tools: initial, onChange, className }: ToolAccessProps) {
  const [tools, setTools] = useState(initial);
  const set = (id: string, patch: Partial<ToolConnection>) => {
    const next = tools.map((t) => (t.id === id ? { ...t, ...patch } : t));
    setTools(next);
    onChange?.(next);
  };
  return (
    <Frame title={<span className="flex items-center gap-2"><RiPlug2Line className="size-4 text-icon-tertiary" aria-hidden />Tools</span>} meta={`${tools.filter((t) => t.connected).length} of ${tools.length} connected`} className={className} panelClassName="flex flex-col divide-y divide-line">
      {tools.map((t) => (
        <div key={t.id} className="flex min-w-0 flex-wrap items-center gap-3 px-4 py-3">
          <span className={cx("grid size-9 shrink-0 place-items-center rounded-item text-caption-strong uppercase", EASE_COLOR, t.connected ? "bg-accent-600 text-on-action" : "bg-sunken text-fg-tertiary")} aria-hidden>{t.mark ?? t.name.slice(0, 2)}</span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-body-sm-strong text-fg">{t.name}</span>
            {t.description && <span className="truncate text-caption text-fg-tertiary" title={t.description}>{t.description}</span>}
          </div>
          <div role="radiogroup" aria-label={`${t.name} access`} aria-disabled={!t.connected} className={cx("flex rounded-control-sm bg-sunken p-0.5", EASE_COLOR, !t.connected && "pointer-events-none opacity-40")}>
            {LEVELS.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={t.access === l.id} disabled={!t.connected} onClick={() => set(t.id, { access: l.id })} className={cx("cursor-pointer rounded-[calc(var(--radius-control-sm)-2px)] px-2 py-1 text-caption-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, t.access === l.id ? (l.id === "full" ? "bg-status-warning text-status-warning-fg" : "bg-surface text-fg shadow-raised") : "text-fg-tertiary hover:text-fg")}>
                {l.label}
              </button>
            ))}
          </div>
          <Switch size="sm" aria-label={`Connect ${t.name}`} isSelected={t.connected} onChange={(on) => set(t.id, { connected: on, access: on ? (t.access === "off" ? "read" : t.access) : t.access })} />
        </div>
      ))}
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
  last?: { result: "ok" | "failed" | "skipped"; when: string; note?: string };
  enabled: boolean;
}

export interface AutomationListProps {
  automations: Automation[];
  onChange?: (automations: Automation[]) => void;
  onRunNow?: (id: string) => void;
  className?: string;
}

const LAST: Record<"ok" | "failed" | "skipped", { label: string; tone: Tone }> = {
  ok: { label: "Succeeded", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  skipped: { label: "Skipped", tone: "neutral" },
};

/**
 * AutomationList: tasks the agent runs on a schedule, each with its last
 * result, next run and an on/off switch.
 */
export function AutomationList({ automations: initial, onChange, onRunNow, className }: AutomationListProps) {
  const [items, setItems] = useState(initial);
  const toggle = (id: string, on: boolean) => { const next = items.map((a) => (a.id === id ? { ...a, enabled: on } : a)); setItems(next); onChange?.(next); };
  return (
    <Frame title={<span className="flex items-center gap-2"><RiCalendarScheduleLine className="size-4 text-icon-tertiary" aria-hidden />Scheduled runs</span>} meta={`${items.filter((a) => a.enabled).length} active`} className={className} panelClassName="flex flex-col divide-y divide-line">
      {items.map((a) => (
        <div key={a.id} className={cx("flex min-w-0 items-center gap-3 px-4 py-3", EASE_COLOR, !a.enabled && "opacity-60")}>
          <Dot tone={a.enabled ? (a.last?.result === "failed" ? "danger" : "success") : "neutral"} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-body-sm-strong text-fg" title={a.name}>{a.name}</span>
            <span className="truncate text-caption text-fg-tertiary">{a.schedule}{a.enabled && a.next ? ` · next ${a.next}` : ""}</span>
          </div>
          {a.last && (
            <span className="hidden min-w-0 flex-col items-end sm:flex" title={a.last.note}>
              <ToneChip tone={LAST[a.last.result].tone} className="py-0">{LAST[a.last.result].label}</ToneChip>
              <span className="text-caption text-fg-tertiary">{a.last.when}</span>
            </span>
          )}
          {onRunNow && <Button size="sm" variant="tertiary" isDisabled={!a.enabled} onPress={() => onRunNow(a.id)}>Run now</Button>}
          <Switch size="sm" aria-label={`${a.enabled ? "Pause" : "Turn on"} ${a.name}`} isSelected={a.enabled} onChange={(on) => toggle(a.id, on)} />
        </div>
      ))}
    </Frame>
  );
}
