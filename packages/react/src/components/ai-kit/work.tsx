"use client";
// Agent operations: reviewing what the agent wrote, planned and thought.
import { useId, useRef, useState, type ReactNode } from "react";
import {
  RiAddLine, RiArrowRightUpLine, RiCheckLine, RiCloseLine, RiDeleteBinLine, RiDraggable, RiFileTextLine,
  RiLightbulbLine, RiLink, RiPencilLine, RiPlayFill, RiSearchLine,
} from "@remixicon/react";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { cx } from "../../utils/cx";
import { EASE_COLOR, EASE_MOVE, Frame, ToneChip, WASH } from "./shared";

/* ----------------------------------------------------------------- TextDiff */

export interface DiffChange {
  id: string;
  /** Text removed; leave empty for a pure insert. */
  before: string;
  /** Text added; leave empty for a pure delete. */
  after: string;
  /** Why the agent made it. */
  reason?: string;
}

/** A piece of copy: plain strings stay as they are, changes can be accepted or rejected. */
export type DiffPart = string | DiffChange;

export interface TextDiffProps {
  parts: DiffPart[];
  onResolve?: (text: string) => void;
  className?: string;
}

/**
 * TextDiff: the agent's edits to a piece of copy, accepted or rejected one by
 * one. Removed words are struck through in red, added words are tinted
 * green, and each change carries its reason on hover.
 */
export function TextDiff({ parts, onResolve, className }: TextDiffProps) {
  const [state, setState] = useState<Record<string, "accepted" | "rejected">>({});
  const changes = parts.filter((p): p is DiffChange => typeof p !== "string");
  const pending = changes.filter((c) => !state[c.id]).length;
  const text = parts.map((p) => (typeof p === "string" ? p : state[p.id] === "rejected" ? p.before : state[p.id] === "accepted" ? p.after : p.after)).join("");
  const set = (id: string, v: "accepted" | "rejected") => setState((s) => ({ ...s, [id]: v }));
  const all = (v: "accepted" | "rejected") => setState(Object.fromEntries(changes.map((c) => [c.id, v])));
  return (
    <Frame
      title="Suggested edits"
      meta={pending ? `${pending} of ${changes.length} to review · hover a change` : "All reviewed"}
      className={className}
      panelClassName="flex flex-col gap-4 overflow-visible p-4"
      action={
        <div className="flex gap-1">
          <Button size="sm" variant="tertiary" isDisabled={!pending} onPress={() => all("rejected")}>Reject all</Button>
          <Button size="sm" variant="secondary" isDisabled={!pending} onPress={() => all("accepted")}>Accept all</Button>
        </div>
      }
    >
      <p className="text-body-md leading-7 text-fg">
        {parts.map((p, i) => {
          if (typeof p === "string") return <span key={i}>{p}</span>;
          const s = state[p.id];
          if (s === "accepted") return <span key={p.id} className="animate-reveal">{p.after}</span>;
          if (s === "rejected") return <span key={p.id} className="animate-reveal">{p.before}</span>;
          return (
            <span key={p.id} tabIndex={0} aria-label={`Change: ${p.before || "nothing"} to ${p.after || "nothing"}`} className="group/diff relative inline rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              {p.before && <del className="rounded-xs bg-status-danger px-0.5 text-status-danger-fg decoration-1">{p.before}</del>}
              {p.after && <ins className="rounded-xs bg-status-success px-0.5 text-status-success-fg no-underline">{p.after}</ins>}
              {/* Floats above the change on hover or focus, so the copy reads cleanly and nothing reflows. */}
              <span className="pointer-events-none absolute start-0 bottom-full z-10 pb-1 opacity-0 transition-opacity duration-150 ease-in-out group-hover/diff:pointer-events-auto group-hover/diff:opacity-100 group-focus-within/diff:pointer-events-auto group-focus-within/diff:opacity-100 motion-reduce:transition-none">
                <span className="flex items-center gap-0.5 rounded-control-sm border border-line bg-surface p-0.5 whitespace-nowrap shadow-overlay">
                  <button type="button" aria-label={`Accept: ${p.after || "delete"}`} onClick={() => set(p.id, "accepted")} className={cx("flex cursor-pointer items-center gap-1 rounded-xs px-1.5 py-0.5 text-caption-strong text-status-success-fg focus-visible:outline-2 focus-visible:outline-focus", EASE_COLOR, "hover:bg-status-success")}>
                    <RiCheckLine className="size-3.5" aria-hidden />Accept
                  </button>
                  <button type="button" aria-label={`Reject: ${p.after || "delete"}`} onClick={() => set(p.id, "rejected")} className={cx("flex cursor-pointer items-center gap-1 rounded-xs px-1.5 py-0.5 text-caption-strong text-status-danger-fg focus-visible:outline-2 focus-visible:outline-focus", EASE_COLOR, "hover:bg-status-danger")}>
                    <RiCloseLine className="size-3.5" aria-hidden />Reject
                  </button>
                  {p.reason && <span className="border-s border-line px-1.5 text-caption text-fg-tertiary">{p.reason}</span>}
                </span>
              </span>
            </span>
          );
        })}
      </p>
      {!pending && onResolve && (
        <div className="flex animate-reveal justify-end"><Button size="sm" onPress={() => onResolve(text)}>Use this copy</Button></div>
      )}
    </Frame>
  );
}

/* --------------------------------------------------------------- PlanEditor */

export interface PlanStep {
  id: string;
  text: string;
}

export interface PlanEditorProps {
  steps: PlanStep[];
  onRun?: (steps: PlanStep[]) => void;
  className?: string;
}

/**
 * PlanEditor: check the agent's plan before it runs. Edit a step in place,
 * drag or keyboard-move it, add or remove steps, then let it run.
 */
export function PlanEditor({ steps: initial, onRun, className }: PlanEditorProps) {
  const [steps, setSteps] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const seq = useRef(0);
  const move = (id: string, by: number) => setSteps((s) => {
    const i = s.findIndex((x) => x.id === id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= s.length) return s;
    const n = [...s];
    const [it] = n.splice(i, 1);
    n.splice(j, 0, it!);
    return n;
  });
  const update = (id: string, text: string) => setSteps((s) => s.map((x) => (x.id === id ? { ...x, text } : x)));
  const add = () => {
    const id = `new-${++seq.current}`;
    setSteps((s) => [...s, { id, text: "" }]);
    setEditing(id);
  };
  return (
    <Frame
      title="Plan"
      meta={running ? "Running…" : `${steps.length} steps · edit before it runs`}
      className={className}
      panelClassName="flex flex-col p-2"
      action={<Button size="sm" leadingIcon={RiPlayFill} isDisabled={running || steps.length === 0} onPress={() => { setRunning(true); onRun?.(steps); }}>Run plan</Button>}
    >
      <ol className="flex flex-col gap-0.5" aria-label="Plan steps">
        {steps.map((s, i) => (
          <li
            key={s.id}
            draggable={!running && editing !== s.id}
            onDragStart={() => setDrag(s.id)}
            onDragEnd={() => setDrag(null)}
            onDragOver={(e) => { e.preventDefault(); if (drag && drag !== s.id) { const from = steps.findIndex((x) => x.id === drag); move(drag, i - from); } }}
            className={cx("group/step flex min-w-0 items-center gap-2 rounded-item px-2 py-1.5", EASE_COLOR, drag === s.id ? "bg-accent-600/10 opacity-70" : WASH)}
          >
            <span
              tabIndex={running ? -1 : 0}
              role="button"
              aria-label={`Move step ${i + 1}. Use arrow up and down.`}
              onKeyDown={(e) => { if (e.key === "ArrowUp") { e.preventDefault(); move(s.id, -1); } if (e.key === "ArrowDown") { e.preventDefault(); move(s.id, 1); } }}
              className="grid size-6 shrink-0 cursor-grab place-items-center rounded-chip text-icon-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <RiDraggable className="size-4" aria-hidden />
            </span>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-600/12 text-caption-strong tabular-nums text-action-tertiary-fg">{i + 1}</span>
            {editing === s.id ? (
              <input
                autoFocus
                aria-label={`Step ${i + 1}`}
                value={s.text}
                onChange={(e) => update(s.id, e.target.value)}
                onBlur={() => { setEditing(null); if (!s.text.trim()) setSteps((x) => x.filter((y) => y.id !== s.id)); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur(); }}
                placeholder="Describe the step"
                className="min-w-0 flex-1 rounded-control-sm border border-line-field bg-surface px-2 py-1 text-body-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              />
            ) : (
              <span className="min-w-0 flex-1 line-clamp-2 text-body-sm text-fg" title={s.text}>{s.text}</span>
            )}
            {!running && editing !== s.id && (
              <span className="flex shrink-0 opacity-0 transition-opacity duration-200 ease-in-out group-hover/step:opacity-100 group-focus-within/step:opacity-100 max-sm:opacity-100">
                <IconButton variant="ghost" size="sm" icon={RiPencilLine} aria-label={`Edit step ${i + 1}`} onClick={() => setEditing(s.id)} />
                <IconButton variant="ghost" size="sm" icon={RiDeleteBinLine} aria-label={`Remove step ${i + 1}`} onClick={() => setSteps((x) => x.filter((y) => y.id !== s.id))} />
              </span>
            )}
          </li>
        ))}
      </ol>
      {!running && (
        <button type="button" onClick={add} className={cx("mt-1 flex cursor-pointer items-center gap-2 rounded-item px-2 py-2 text-body-sm-strong text-action-tertiary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH)}>
          <RiAddLine className="size-4" aria-hidden />Add a step
        </button>
      )}
    </Frame>
  );
}

/* --------------------------------------------------------------- ThoughtLog */

export interface ThoughtLogProps {
  plan?: string[];
  notes?: string[];
  sources?: { title: string; domain: string }[];
  edits?: { file: string; summary: string }[];
  /** How long it thought, e.g. "Thought for 14s". */
  summary?: string;
  defaultOpen?: boolean;
  className?: string;
}

type ThoughtTab = "plan" | "notes" | "sources" | "edits";

/**
 * ThoughtLog: what the agent planned, noticed, read and changed, folded
 * behind a one-line summary after it finishes thinking.
 */
export function ThoughtLog({ plan = [], notes = [], sources = [], edits = [], summary = "Thought it through", defaultOpen = false, className }: ThoughtLogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const tabs = ([
    ["plan", "Plan", plan.length, RiLightbulbLine],
    ["notes", "Notes", notes.length, RiPencilLine],
    ["sources", "Sources", sources.length, RiSearchLine],
    ["edits", "Edits", edits.length, RiFileTextLine],
  ] as const).filter((t) => t[2] > 0);
  const [tab, setTab] = useState<ThoughtTab>(tabs[0]?.[0] ?? "plan");
  const id = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-2", className)}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={cx("flex w-fit max-w-full cursor-pointer items-center gap-2 rounded-chip px-2 py-1 text-caption-strong text-fg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH)}>
        <RiLightbulbLine className="size-4 shrink-0 text-action-tertiary-fg" aria-hidden />
        <span className="truncate">{summary}</span>
        <span className="shrink-0 text-fg-tertiary max-sm:hidden">· {tabs.map((t) => `${t[2]} ${t[1].toLowerCase()}`).join(", ")}</span>
        <RiArrowRightUpLine className={cx("size-3.5 shrink-0 text-icon-tertiary", EASE_MOVE, open && "rotate-90")} aria-hidden />
      </button>
      <div id={id} className={cx("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-3 rounded-tile border border-line bg-sunken p-3">
            <div role="tablist" aria-label="Reasoning" className="flex flex-wrap gap-1">
              {tabs.map(([k, label, n, Icon]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} tabIndex={open ? 0 : -1} onClick={() => setTab(k)} className={cx("flex cursor-pointer items-center gap-1.5 rounded-control-sm px-2.5 py-1 text-caption-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, tab === k ? "bg-surface text-fg shadow-raised" : "text-fg-tertiary hover:text-fg")}>
                  <Icon className="size-3.5" aria-hidden />{label}<span className="tabular-nums text-fg-tertiary">{n}</span>
                </button>
              ))}
            </div>
            <div key={tab} role="tabpanel" className="animate-reveal">
              {tab === "plan" && <ol className="flex list-decimal flex-col gap-1 ps-5 text-body-sm text-fg-secondary">{plan.map((p) => <li key={p}>{p}</li>)}</ol>}
              {tab === "notes" && <ul className="flex flex-col gap-1.5 text-body-sm text-fg-secondary">{notes.map((n) => <li key={n} className="border-s-2 border-accent-600/30 ps-2.5">{n}</li>)}</ul>}
              {tab === "sources" && (
                <ul className="flex flex-col gap-1">{sources.map((s) => (
                  <li key={s.title} className="flex min-w-0 items-center gap-2 text-body-sm"><RiLink className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden /><span className="min-w-0 truncate text-fg" title={s.title}>{s.title}</span><span className="shrink-0 text-caption text-fg-tertiary">{s.domain}</span></li>
                ))}</ul>
              )}
              {tab === "edits" && (
                <ul className="flex flex-col gap-1">{edits.map((e) => (
                  <li key={e.file} className="flex min-w-0 items-center gap-2 text-body-sm"><code className="shrink-0 rounded-chip bg-surface px-1.5 font-mono text-caption text-fg">{e.file}</code><span className="min-w-0 truncate text-fg-secondary" title={e.summary}>{e.summary}</span></li>
                ))}</ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- TaskCards */

export interface TaskCard {
  id: string;
  title: string;
  detail?: string;
  /** What the button says, e.g. "Review draft". */
  action: string;
  /** A small picture of what the card opens. */
  preview?: ReactNode;
  tag?: string;
  urgent?: boolean;
}

export interface TaskCardsProps {
  cards: TaskCard[];
  onAction?: (id: string) => void;
  className?: string;
}

/**
 * TaskCards: what is waiting on you, each card with its button and a small
 * picture of what it opens. Done cards fold out of the grid.
 */
export function TaskCards({ cards, onAction, className }: TaskCardsProps) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const left = cards.filter((c) => !done.has(c.id));
  return (
    <div className={cx("grid gap-3 sm:grid-cols-2 xl:grid-cols-3", className)}>
      {left.length === 0 && (
        <p className="col-span-full flex animate-reveal items-center justify-center gap-2 rounded-tile border border-dashed border-line py-10 text-body-sm text-fg-tertiary">
          <RiCheckLine className="size-4 text-status-success-fg" aria-hidden />Nothing is waiting on you.
        </p>
      )}
      {left.map((c) => (
        <article key={c.id} className="bui-card-framed flex min-w-0 animate-reveal flex-col border border-line bg-muted p-1 shadow-raised">
          <div className="bui-card-inset relative grid h-28 place-items-center overflow-hidden bg-sunken">
            {c.preview ?? <RiFileTextLine className="size-8 text-icon-tertiary" aria-hidden />}
            {c.tag && <ToneChip tone={c.urgent ? "warning" : "neutral"} className="absolute start-2 top-2">{c.tag}</ToneChip>}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1 px-3 pt-3">
            <h3 className="truncate text-body-sm-strong text-fg" title={c.title}>{c.title}</h3>
            {c.detail && <p className="line-clamp-2 text-caption text-fg-tertiary" title={c.detail}>{c.detail}</p>}
          </div>
          <div className="flex justify-end gap-1 px-2 pt-3 pb-2">
            <Button size="sm" variant="tertiary" onPress={() => setDone((d) => new Set(d).add(c.id))}>Dismiss</Button>
            <Button size="sm" variant={c.urgent ? "primary" : "secondary"} onPress={() => { onAction?.(c.id); setDone((d) => new Set(d).add(c.id)); }}>{c.action}</Button>
          </div>
        </article>
      ))}
    </div>
  );
}
