"use client";
// Agent operations: reviewing what the agent wrote, planned and thought.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BulbIcon } from "../../icons/generated/bulb";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { CloseIcon } from "../../icons/generated/close";
import { EditIcon } from "../../icons/generated/edit";
import { FileTextIcon } from "../../icons/generated/file-text";
import { GripIcon } from "../../icons/generated/grip";
import { LinkIcon } from "../../icons/generated/link";
import { MoreVerticalIcon } from "../../icons/generated/more-vertical";
import { PlaySolidIcon } from "../../icons/generated/play";
import { PlusIcon } from "../../icons/generated/plus";
import { QuestionCircleIcon } from "../../icons/generated/question-circle";
import { SearchIcon } from "../../icons/generated/search";
import { SkipForwardIcon } from "../../icons/generated/skip-forward";
import { TrashIcon } from "../../icons/generated/trash";
import { UndoIcon } from "../../icons/generated/undo";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { Badge } from "../badges/badge";
import { Input } from "../input/input";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Chip } from "../badges/chip";
import { Spinner } from "../spinner/spinner";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { StatusDot } from "../status-dot/status-dot";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedTick } from "../../icons/animated-tick";
import { easing, layoutSpring } from "../../motion/tokens";
import { cx } from "../../utils/cx";
import {EASE_COLOR, EASE_MOVE, Frame, WASH, TONE_CHIP, TONE_DOT } from "./shared";

/* ----------------------------------------------------------------- TextDiff */

export interface DiffChange {
  id: string;
  /** Text removed; leave empty for a pure insert. */
  before: string;
  /** Text added; leave empty for a pure delete. */
  after: string;
  /** Why the agent made it. */
  reason?: string;
  /** The agent is not sure about this edit; `reason` says why. Marked in amber. */
  unsure?: boolean;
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
  // The change whose toolbar is open: clicked, tapped or focused.
  const [active, setActive] = useState<string | null>(null);
  const changes = parts.filter((p): p is DiffChange => typeof p !== "string");
  const pending = changes.filter((c) => !state[c.id]).length;
  const text = parts.map((p) => (typeof p === "string" ? p : state[p.id] === "rejected" ? p.before : state[p.id] === "accepted" ? p.after : p.after)).join("");
  const set = (id: string, v: "accepted" | "rejected") => { setState((s) => ({ ...s, [id]: v })); setActive(null); };
  const unsure = changes.filter((c) => c.unsure && !state[c.id]).length;
  const all = (v: "accepted" | "rejected") => setState(Object.fromEntries(changes.map((c) => [c.id, v])));
  return (
    <Frame
      title="Suggested edits"
      meta={pending ? `${pending} of ${changes.length} to review${unsure ? ` · ${unsure} unsure` : ""} · click a change` : "All reviewed"}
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
            <span
              key={p.id}
              tabIndex={0}
              role="button" // reuse-ok: an inline change in running text; a Button would break the line flow
              aria-expanded={active === p.id}
              aria-label={`${p.unsure ? "Unsure change" : "Change"}: ${p.before || "nothing"} to ${p.after || "nothing"}`}
              onClick={() => setActive(active === p.id ? null : p.id)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(active === p.id ? null : p.id); }
                if (e.key === "Escape") setActive(null);
              }}
              className={cx(
                "group/diff relative inline cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                "transition-[box-shadow] duration-(--ds-motion-duration-fast) ease-in-out motion-reduce:transition-none",
                active === p.id && "shadow-[0_0_0_2px_var(--ds-color-accent-600)]",
                p.unsure && "underline decoration-status-warning-solid decoration-dotted decoration-2 underline-offset-4",
              )}
            >
              {p.before && <del className="rounded-xs bg-status-danger px-0.5 text-fg line-through decoration-1">{p.before}</del>}
              {p.after && <ins className="rounded-xs bg-status-success px-0.5 text-fg underline decoration-1 underline-offset-2">{p.after}</ins>}
              {/* Floats above the change once picked, so the copy reads cleanly and nothing reflows. */}
              <span
                onClick={(e) => e.stopPropagation()}
                className={cx(
                  "absolute start-0 bottom-full z-10 pb-1 transition-[opacity,translate] duration-(--ds-motion-duration-base) ease-glide motion-reduce:transition-none",
                  active === p.id ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
                )}
              >
                <span className="flex items-center gap-0.5 rounded-control-sm border border-line bg-surface p-0.5 whitespace-nowrap shadow-overlay">
                  <Button size="xs" variant="tertiary" leadingIcon={CheckIcon} aria-label={`Accept: ${p.after || "delete"}`} excludeFromTabOrder={active !== p.id} onPress={() => set(p.id, "accepted")}>Accept</Button>
                  <Button size="xs" variant="tertiary" leadingIcon={CloseIcon} aria-label={`Reject: ${p.after || "delete"}`} excludeFromTabOrder={active !== p.id} onPress={() => set(p.id, "rejected")}>Reject</Button>
                  {p.reason && (
                    <span className={cx("flex items-center gap-1 border-s border-line px-1.5 text-caption", p.unsure ? "text-status-warning-text" : "text-fg-tertiary")}>
                      {p.unsure && <QuestionCircleIcon className="size-3.5" aria-hidden />}
                      {p.unsure ? `Unsure: ${p.reason}` : p.reason}
                    </span>
                  )}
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
  /** Called with the steps to run (skipped ones left out) once approved. */
  onRun?: (steps: PlanStep[]) => void;
  /**
   * While it runs, the index (in the steps sent to `onRun`) of the step
   * under way; past the end means done. Leave it out and each step takes
   * `stepMs` on its own, so the plan runs through in place.
   */
  current?: number;
  /** Milliseconds per step when `current` is not given. Default 1100. */
  stepMs?: number;
  className?: string;
}

/**
 * PlanEditor: check the agent's plan before it runs. Rewrite a step in place,
 * skip it, drag or keyboard-move it, add or remove steps, then approve. The
 * plan then runs through in place: each step turns from waiting to under way
 * to done.
 */
export function PlanEditor({ steps: initial, onRun, current, stepMs = 1100, className }: PlanEditorProps) {
  const [steps, setSteps] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [ownAt, setOwnAt] = useState(0);
  const seq = useRef(0);
  const reduce = useReducedMotion() ?? false;
  const runList = steps.filter((x) => !skipped.has(x.id));
  const at = current ?? ownAt;
  const done = running && at >= runList.length;
  useEffect(() => {
    if (!running || current !== undefined) return;
    if (ownAt >= runList.length) return;
    const id = window.setTimeout(() => setOwnAt((n) => n + 1), stepMs);
    return () => window.clearTimeout(id);
  }, [running, current, ownAt, runList.length, stepMs]);
  const skip = (id: string) => setSkipped((sk) => { const n = new Set(sk); if (n.has(id)) n.delete(id); else n.add(id); return n; });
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
      meta={
        <span key={done ? "done" : running ? "run" : "edit"} className="animate-reveal" aria-live="polite">
          {done ? `Done · ${runList.length} steps` : running ? `Step ${Math.min(at + 1, runList.length)} of ${runList.length}` : `${runList.length} steps${skipped.size ? ` · ${skipped.size} skipped` : ""} · edit before it runs`}
        </span>
      }
      className={className}
      panelClassName="flex flex-col p-2"
      action={running ? undefined : <Button size="sm" leadingIcon={PlaySolidIcon} isDisabled={runList.length === 0} onPress={() => { setRunning(true); setOwnAt(0); setEditing(null); onRun?.(runList); }}>Approve and run</Button>}
    >
      <ol className="flex flex-col gap-0.5" aria-label="Plan steps">
        {steps.map((s, i) => (
          // The row glides to its new place when the order changes (drag, or arrow
          // keys on the grip), on the system layout spring. Native drag events
          // live on the inner row, because `motion` keeps onDrag* for its own gesture.
          <motion.li key={s.id} layout={reduce ? false : "position"} transition={layoutSpring} aria-current={running && runList.indexOf(s) === at ? "step" : undefined}>
          <div
            draggable={!running && editing !== s.id}
            onDragStart={() => setDrag(s.id)}
            onDragEnd={() => setDrag(null)}
            onDragOver={(e) => { e.preventDefault(); if (drag && drag !== s.id) { const from = steps.findIndex((x) => x.id === drag); move(drag, i - from); } }}
            className={cx(
              "group/step flex min-w-0 items-center gap-2 rounded-item px-2 py-1.5",
              EASE_COLOR,
              "transition-[background-color,opacity]",
              drag === s.id ? "bg-accent-600/10 opacity-70" : running && runList.indexOf(s) === at ? "bg-accent-600/8" : WASH,
              skipped.has(s.id) && "opacity-55",
            )}
          >
            {running ? (
              <span className="grid size-8 shrink-0 place-items-center" aria-hidden>
                {skipped.has(s.id) ? <SkipForwardIcon className="size-4 text-icon-tertiary" />
                  : runList.indexOf(s) < at ? (
                    // A finished step: the system tick drawn in, on the success tint the status chips use.
                    <span key="d" className="grid size-5 animate-reveal place-items-center rounded-full bg-status-success text-status-success-text">
                      <AnimatedTick className="size-3.5" delay={80} />
                    </span>
                  )
                  : runList.indexOf(s) === at ? <Spinner size="sm" className="size-4" />
                  : <span className="size-2 rounded-full bg-strong" />}
              </span>
            ) : (
              <IconButton
                variant="ghost"
                size="sm"
                icon={GripIcon}
                aria-label={`Move step ${i + 1}. Use arrow up and down.`}
                onKeyDown={(e) => { if (e.key === "ArrowUp") { e.preventDefault(); move(s.id, -1); } if (e.key === "ArrowDown") { e.preventDefault(); move(s.id, 1); } }}
                className="cursor-grab"
              />
            )}
            <Badge color="neutral">{i + 1}</Badge>
            {editing === s.id ? (
              <Input
                autoFocus
                size="sm"
                className="min-w-0 flex-1"
                aria-label={`Step ${i + 1}`}
                value={s.text}
                onChange={(v) => update(s.id, v)}
                onBlur={() => { setEditing(null); if (!s.text.trim()) setSteps((x) => x.filter((y) => y.id !== s.id)); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur(); }}
                placeholder="Describe the step"
              />
            ) : (
              <span className={cx("min-w-0 flex-1 line-clamp-2 text-body-sm", skipped.has(s.id) ? "text-fg-tertiary line-through" : "text-fg")} title={s.text}>
                {s.text}
                {skipped.has(s.id) && <span className="sr-only"> (skipped)</span>}
              </span>
            )}
            {!running && editing !== s.id && (
              <MenuTrigger>
                <IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`Step ${i + 1} actions`} className="sm:hidden" />
                <Menu placement="bottom end" onAction={(k) => { if (k === "skip") skip(s.id); if (k === "edit") setEditing(s.id); if (k === "remove") setSteps((x) => x.filter((y) => y.id !== s.id)); }}>
                  <MenuItem id="skip" icon={skipped.has(s.id) ? UndoIcon : SkipForwardIcon}>{skipped.has(s.id) ? "Keep" : "Skip"}</MenuItem>
                  <MenuItem id="edit" icon={EditIcon}>Rewrite</MenuItem>
                  <MenuItem id="remove" icon={TrashIcon} variant="danger">Remove</MenuItem>
                </Menu>
              </MenuTrigger>
            )}
            {!running && editing !== s.id && (
              <span className="flex shrink-0 opacity-0 transition-opacity duration-(--ds-motion-duration-moderate) ease-in-out group-hover/step:opacity-100 group-focus-within/step:opacity-100 max-sm:hidden">
                <IconButton variant="ghost" size="sm" icon={skipped.has(s.id) ? UndoIcon : SkipForwardIcon} aria-label={`${skipped.has(s.id) ? "Keep" : "Skip"} step ${i + 1}`} onClick={() => skip(s.id)} />
                <IconButton variant="ghost" size="sm" icon={EditIcon} aria-label={`Rewrite step ${i + 1}`} onClick={() => setEditing(s.id)} />
                <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove step ${i + 1}`} onClick={() => setSteps((x) => x.filter((y) => y.id !== s.id))} />
              </span>
            )}
          </div>
          </motion.li>
        ))}
      </ol>
      {!running && (
        <Button size="sm" variant="tertiary" leadingIcon={PlusIcon} onPress={add} className="mt-1 self-start">Add a step</Button>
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
  /** When reasoning began (Date.now()). With no `finishedAt` the head shimmers "Reasoning" and counts. */
  startedAt?: number;
  /** When it finished; the head then says "Reasoned for Ns". */
  finishedAt?: number;
  className?: string;
}

type ThoughtTab = "plan" | "notes" | "sources" | "edits";

/**
 * ThoughtLog: what the agent planned, noticed, read and changed, folded
 * behind a one-line summary after it finishes thinking.
 */
export function ThoughtLog({ plan = [], notes = [], sources = [], edits = [], summary, defaultOpen = false, startedAt, finishedAt, className }: ThoughtLogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const thinking = startedAt != null && finishedAt == null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!thinking) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [thinking]);
  const secs = startedAt != null ? Math.max(0, Math.round(((finishedAt ?? now) - startedAt) / 1000)) : 0;
  const head = summary ?? (thinking ? "Reasoning" : startedAt != null ? `Reasoned for ${secs}s` : "Thought it through");
  const tabs = ([
    ["plan", "Plan", plan.length, BulbIcon],
    ["notes", "Notes", notes.length, EditIcon],
    ["sources", "Sources", sources.length, SearchIcon],
    ["edits", "Edits", edits.length, FileTextIcon],
  ] as const).filter((t) => t[2] > 0);
  const [tab, setTab] = useState<ThoughtTab>(tabs[0]?.[0] ?? "plan");
  const id = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-2", className)}>
      <Button
        size="xs"
        variant="tertiary"
        aria-expanded={open}
        aria-controls={id}
        onPress={() => setOpen(!open)}
        leadingIcon={BulbIcon}
        trailingIcon={ChevronDownIcon}
        className={cx("max-w-full self-start [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-(--ds-motion-duration-move)", open && "[&>svg:last-child]:rotate-180")}
      >
        <span key={thinking ? "on" : "off"} className={cx("animate-reveal truncate", thinking && "text-shimmer")}>{head}</span>
        {thinking && <span className="ms-1 shrink-0 tabular-nums text-fg-tertiary">{secs}s</span>}
        <span className="ms-1 shrink-0 text-fg-tertiary max-sm:hidden">· {tabs.map((t) => `${t[2]} ${t[1].toLowerCase()}`).join(", ")}</span>
      </Button>
      <div id={id} className={cx("grid transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-3 rounded-tile border border-line bg-sunken p-3">
            <SegmentedControl aria-label="Reasoning" className="max-w-full self-start overflow-x-auto" selectedKeys={[tab]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTab(v as ThoughtTab); }}>
              {tabs.map(([k, label, n, Icon]) => (
                <SegmentedControlItem key={k} id={k} className="gap-1.5">
                  <Icon className="size-3.5" aria-hidden />{label}<span className="tabular-nums opacity-60">{n}</span>
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <div key={tab} className="animate-reveal">
              {tab === "plan" && <ol className="flex list-decimal flex-col gap-1 ps-5 text-body-sm text-fg-secondary">{plan.map((p) => <li key={p}>{p}</li>)}</ol>}
              {tab === "notes" && <ul className="flex flex-col gap-1.5 text-body-sm text-fg-secondary">{notes.map((n) => <li key={n} className="border-s-2 border-accent-600/30 ps-2.5">{n}</li>)}</ul>}
              {tab === "sources" && (
                <ul className="flex flex-col gap-1">{sources.map((s) => (
                  <li key={s.title} className="flex min-w-0 items-center gap-2 text-body-sm"><LinkIcon className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden /><span className="min-w-0 truncate text-fg" title={s.title}>{s.title}</span><span className="shrink-0 text-caption text-fg-tertiary">{s.domain}</span></li>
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
  /** With no `preview`: a mini screen where a pointer glides to this button and presses it. */
  pointer?: string;
  tag?: string;
  urgent?: boolean;
}

export interface TaskCardsProps {
  cards: TaskCard[];
  onAction?: (id: string) => void;
  /** "grid" (default) or "row": one scrolling row that moves on as cards are done. */
  layout?: "grid" | "row";
  className?: string;
}

/**
 * PointerPreview: a mini screen where a pointer glides to a button and
 * presses it, on a loop: a picture of what the agent will do. Under reduced
 * motion the pointer rests on the button.
 */
export function PointerPreview({ label = "Approve", className }: { label?: string; className?: string }) {
  const still = useReducedMotion();
  const loop = { duration: 2.8, times: [0, 0.45, 0.55, 0.65, 1], repeat: Infinity, repeatDelay: 0.8, ease: easing.glide as [number, number, number, number] };
  return (
    <div aria-hidden className={cx("relative h-full w-full overflow-hidden p-3", className)}>
      <div className="flex h-full flex-col gap-1.5 rounded-xs border border-line bg-surface p-2.5 shadow-raised">
        <span className="h-1.5 w-1/2 rounded-full bg-muted" />
        <span className="h-1.5 w-3/4 rounded-full bg-muted" />
        <span className="h-1.5 w-2/3 rounded-full bg-muted" />
        <span className="relative mt-auto self-end overflow-hidden rounded-xs bg-accent-600 px-2 py-0.5 text-micro-emphasis text-on-action">
          {label}
          <motion.span className="absolute inset-0 bg-surface" initial={{ opacity: 0 }} animate={still ? { opacity: 0 } : { opacity: [0, 0, 0.35, 0, 0] }} transition={loop} />
        </span>
      </div>
      <motion.svg
        viewBox="0 0 16 16"
        className="absolute size-4 drop-shadow-sm"
        style={{ left: "18%", top: "22%" }}
        initial={false}
        animate={still ? { left: "78%", top: "70%", scale: 1 } : { left: ["18%", "78%", "78%", "78%", "18%"], top: ["22%", "70%", "70%", "70%", "22%"], scale: [1, 1, 0.82, 1, 1] }}
        transition={loop}
      >
        <path d="M2 1.5 L2 13 L5.2 10.2 L7.4 15 L9.4 14.1 L7.3 9.4 L11.6 9.4 Z" fill="var(--ds-color-text-primary)" stroke="var(--ds-color-bg-surface)" strokeWidth={1.2} strokeLinejoin="round" />
      </motion.svg>
    </div>
  );
}

/**
 * TaskCards: what is waiting on you, each card with its button and a small
 * picture of what it opens (or a pointer pressing that button). Done cards
 * fade out and the grid, or the row, closes up and moves on.
 */
export function TaskCards({ cards, onAction, layout = "grid", className }: TaskCardsProps) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [leaving, setLeaving] = useState<Set<string>>(new Set());
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const finish = (id: string) => {
    setLeaving((l) => new Set(l).add(id));
    timers.current.push(window.setTimeout(() => setDone((d) => new Set(d).add(id)), 300));
  };
  const left = cards.filter((c) => !done.has(c.id));
  const row = layout === "row";
  return (
    <div className={cx(row ? "-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-1 pb-2 motion-reduce:scroll-auto" : "grid gap-3 sm:grid-cols-2 xl:grid-cols-3", className)} aria-label={row ? "Waiting on you" : undefined}>
      {left.length === 0 && (
        <p className={cx("flex animate-reveal items-center justify-center gap-2 rounded-tile border border-dashed border-line py-10 text-body-sm text-fg-tertiary", row ? "w-full" : "col-span-full")}>
          <CheckIcon className="size-4 text-status-success-fg" aria-hidden />Nothing is waiting on you.
        </p>
      )}
      {left.map((c) => (
        <article
          key={c.id}
          className={cx(
            "bui-card-framed flex min-w-0 animate-reveal flex-col border border-line bg-muted p-1 shadow-raised",
            "transition-[opacity,scale,max-width,margin] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
            row && "w-64 max-w-64 shrink-0 snap-start",
            leaving.has(c.id) && cx("scale-95 opacity-0", row && "-me-3 max-w-0"),
          )}
        >
          <div className="bui-card-inset relative grid h-28 place-items-center overflow-hidden bg-sunken">
            {c.preview ?? (c.pointer ? <PointerPreview label={c.pointer} /> : <FileTextIcon className="size-8 text-icon-tertiary" aria-hidden />)}
            {c.tag && <Chip variant="compact" color={TONE_CHIP[c.urgent ? "warning" : "neutral"]} className="absolute start-2 top-2">{c.tag}</Chip>}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1 px-3 pt-3">
            <h3 className="truncate text-body-sm-strong text-fg" title={c.title}>{c.title}</h3>
            {c.detail && <p className="line-clamp-2 text-caption text-fg-tertiary" title={c.detail}>{c.detail}</p>}
          </div>
          <div className="flex justify-end gap-1 px-2 pt-3 pb-2">
            <Button size="sm" variant="tertiary" onPress={() => finish(c.id)}>Dismiss</Button>
            <Button size="sm" variant={c.urgent ? "primary" : "secondary"} onPress={() => { onAction?.(c.id); finish(c.id); }}>{c.action}</Button>
          </div>
        </article>
      ))}
    </div>
  );
}
