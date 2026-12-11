"use client";
// Small live signals for an agent at work: how full its context is, which
// step it is on, and that it is thinking.
import { useEffect, useState, type CSSProperties } from "react";
import { AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { CloseIcon } from "../../icons/generated/close";
import { CollapseIcon } from "../../icons/generated/collapse";
import { RotateRightIcon } from "../../icons/generated/rotate-right";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Spinner } from "../spinner/spinner";
import { IconButton } from "../buttons/icon-button";
import { AutoSize } from "../../motion/auto-size";
import { Expand } from "../../motion/expand";
import { cx } from "../../utils/cx";
import { EASE_COLOR, fmtTokens, WASH } from "./shared";

/* ------------------------------------------------------------- shared bits */

/** A small progress ring. `value` is 0 to 1. */
function Ring({ value, size = 16, className }: { value: number; size?: number; className?: string }) {
  const r = (size - 3) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className={cx("-rotate-90 shrink-0", className)}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={2.5} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
        className="transition-[stroke-dashoffset] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
      />
    </svg>
  );
}

/** Seconds since `since` (ms), ticking once a second while `live`. */
function useSeconds(since: number | undefined, live: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);
  return since ? Math.max(0, Math.floor((now - since) / 1000)) : 0;
}

/* ------------------------------------------------------------ ContextMeter */

export type ContextKind = "files" | "tools" | "chat" | "instructions";

export interface ContextMeterPart {
  kind: ContextKind;
  tokens: number;
  /** What is in it, listed when the row is hovered or focused. */
  items?: string[];
}

export interface ContextMeterProps {
  parts: ContextMeterPart[];
  /** The model's context window, in tokens. */
  limit: number;
  /** Free room. Return the tokens it freed; the meter says how much. */
  onCompact?: () => number | Promise<number>;
  className?: string;
}

const KIND: Record<ContextKind, { label: string; bar: string }> = {
  files: { label: "Files", bar: "bg-chart-1" },
  tools: { label: "Tool output", bar: "bg-chart-2" },
  chat: { label: "Conversation", bar: "bg-chart-3" },
  instructions: { label: "Instructions", bar: "bg-chart-4" },
};

/**
 * ContextMeter: how full the agent's context window is. The pill shows a
 * ring and the percent; it opens a panel with one stacked bar by kind
 * (files, tool output, conversation, instructions). Hover a row to see what
 * is in it, and Compact to free room: the panel says how much it freed.
 */
// reuse-ok: a composite named for its job; the bar is a stacked breakdown Meter can't draw.
export function ContextMeter({ parts, limit, onCompact, className }: ContextMeterProps) {
  const used = parts.reduce((a, p) => a + p.tokens, 0);
  const pct = used / limit;
  const [open, setOpen] = useState<ContextKind | null>(null);
  const [freed, setFreed] = useState<number | null>(null);
  const [compacting, setCompacting] = useState(false);
  const tone = pct >= 0.95 ? "text-status-danger-fg" : pct >= 0.8 ? "text-status-warning-fg" : "text-fg-accent";
  const compact = async () => {
    if (!onCompact) return;
    setCompacting(true);
    const n = await onCompact();
    setCompacting(false);
    setFreed(n);
  };
  return (
    <PopoverTrigger onOpenChange={(o) => !o && setFreed(null)}>
      <Button variant="secondary" size="sm" className={cx("gap-2 tabular-nums", className)} aria-label={`Context ${Math.round(pct * 100)}% full`}>
        {/* The ring and the number sit in their own row with a gap; the Button's label slot has none. */}
        <span className="inline-flex items-center gap-2">
          <Ring value={pct} className={cx(EASE_COLOR, tone)} />
          <span key={Math.round(pct * 100)} className="animate-number-fade">{Math.round(pct * 100)}%</span>
        </span>
      </Button>
      <Popover title="Context" placement="bottom start" className="w-80">
        <div className="flex flex-col gap-3">
          <p className="text-caption text-fg-tertiary">
            <span className="text-body-sm-strong text-fg tabular-nums">{fmtTokens(used)}</span> of {fmtTokens(limit)} tokens used
          </p>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-sunken" role="img" aria-label={parts.map((p) => `${KIND[p.kind].label} ${fmtTokens(p.tokens)}`).join(", ")}>
            {parts.map((p) => (
              <span
                key={p.kind}
                className={cx("h-full transition-[width,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", KIND[p.kind].bar, open && open !== p.kind && "opacity-35")}
                style={{ width: `${(p.tokens / limit) * 100}%` }}
              />
            ))}
          </div>
          <ul className="-mx-2 flex flex-col">
            {parts.map((p) => (
              <li
                key={p.kind}
                tabIndex={p.items?.length ? 0 : undefined}
                onMouseEnter={() => setOpen(p.kind)}
                onMouseLeave={() => setOpen(null)}
                onFocus={() => setOpen(p.kind)}
                onBlur={() => setOpen(null)}
                className={cx("flex flex-col rounded-item px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-focus", EASE_COLOR, WASH)}
              >
                <span className="flex items-center gap-2 text-body-sm">
                  <span className={cx("size-2 shrink-0 rounded-full", KIND[p.kind].bar)} aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-fg-secondary">{KIND[p.kind].label}</span>
                  <span key={p.tokens} className="animate-number-fade tabular-nums text-fg">{fmtTokens(p.tokens)}</span>
                </span>
                {p.items?.length ? (
                  <span className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open === p.kind ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <span className="min-h-0 overflow-hidden">
                      <span className="flex flex-col gap-0.5 ps-4 pt-1 text-caption text-fg-tertiary">
                        {p.items.map((it) => <span key={it} className="truncate" title={it}>{it}</span>)}
                      </span>
                    </span>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          {onCompact && (
            <div className="flex min-h-control-sm items-center gap-2 border-t border-line pt-3">
              {freed != null ? (
                <span role="status" className="flex min-w-0 flex-1 animate-reveal items-center gap-1.5 text-caption text-fg-secondary">
                  <CheckIcon className="size-4 shrink-0 text-status-success-fg" aria-hidden />Freed {fmtTokens(freed)} tokens
                </span>
              ) : (
                <span className="min-w-0 flex-1 text-caption text-fg-tertiary">Summarise older turns to free room.</span>
              )}
              <Button size="sm" variant="secondary" leadingIcon={compacting ? undefined : CollapseIcon} isDisabled={compacting} onPress={compact}>
                {compacting ? <><Spinner size="sm" aria-hidden className="size-3.5" />Compacting</> : "Compact"}
              </Button>
            </div>
          )}
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

/* --------------------------------------------------------------- LoaderMark */

export type LoaderMarkVariant = "radar" | "dots" | "ring" | "bars";

/** The four little loader marks the step loader can wear. */
export function LoaderMark({ variant = "ring", className }: { variant?: LoaderMarkVariant; className?: string }) {
  const base = cx("relative grid size-5 shrink-0 place-items-center text-accent-600", className);
  if (variant === "radar") {
    return (
      <span aria-hidden className={base}>
        <span className="absolute inset-0 rounded-full border border-current opacity-30" />
        <span className="absolute inset-1.5 rounded-full border border-current opacity-30" />
        <span
          className="absolute inset-0 animate-sweep rounded-full"
          style={{ background: "conic-gradient(from 0deg, transparent 0deg, transparent 270deg, currentColor 360deg)", mask: "radial-gradient(circle, black 60%, transparent 62%)" }}
        />
        <span className="size-1 rounded-full bg-current" />
      </span>
    );
  }
  if (variant === "dots") {
    return (
      <span aria-hidden className={cx(base, "flex gap-0.5")}>
        {[0, 1, 2].map((i) => <span key={i} className="size-1 animate-bounce rounded-full bg-current" style={{ animationDelay: `${i * 120}ms` }} />)}
      </span>
    );
  }
  if (variant === "bars") {
    return (
      <span aria-hidden className={cx(base, "flex h-4 items-center gap-0.5")}>
        {[0, 1, 2, 3].map((i) => <span key={i} className="h-full w-0.5 origin-center animate-level rounded-full bg-current" style={{ animationDelay: `${i * 110}ms` }} />)}
      </span>
    );
  }
  return <Spinner size="sm" aria-hidden className={cx("size-4 text-accent-600", className)} />;
}

/* --------------------------------------------------------------- StepLoader */

export interface StepLoaderProps {
  steps: string[];
  /** Index of the step in progress. Equal to steps.length when all are done. */
  current: number;
  variant?: LoaderMarkVariant;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * StepLoader: a named, multi-step wait. It shows the current step's name
 * (cross-fading as it moves on), a count such as 2/4 and a segmented track.
 * Press it to open the full list of done and waiting steps. Four marks:
 * Radar, Dots, Ring and Bars.
 */
export function StepLoader({ steps, current, variant = "ring", defaultOpen = false, className }: StepLoaderProps) {
  const [open, setOpen] = useState(defaultOpen);
  const done = current >= steps.length;
  const label = done ? "Done" : steps[current];
  return (
    <div className={cx("flex w-full max-w-sm flex-col rounded-panel border border-line bg-surface shadow-raised", className)}>
      {/* reuse-ok: the whole loader head is the disclosure; a Button would add its own chrome */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx("flex min-w-0 flex-col gap-2.5 rounded-panel p-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus", EASE_COLOR, WASH)}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {done ? <CheckIcon className="size-5 shrink-0 text-status-success-fg" aria-hidden /> : <LoaderMark variant={variant} />}
          <span key={label} className="min-w-0 flex-1 animate-reveal truncate text-body-sm-strong text-fg" aria-live="polite">{label}</span>
          <span className="shrink-0 text-caption tabular-nums text-fg-tertiary">{Math.min(current + (done ? 0 : 1), steps.length)}/{steps.length}</span>
          <ChevronDownIcon aria-hidden className={cx("size-4 shrink-0 text-icon-tertiary transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open && "rotate-180")} />
        </span>
        <span className="flex gap-1" aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className="relative h-1 flex-1 overflow-hidden rounded-full bg-sunken">
              <span
                className={cx(
                  "absolute inset-y-0 start-0 rounded-full bg-accent-600 transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
                  i < current ? "w-full" : i === current ? "w-1/2 animate-pulse" : "w-0",
                )}
              />
            </span>
          ))}
        </span>
      </button>
      <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ol className="min-h-0 overflow-hidden" aria-label="Steps">
          <div data-open={open} className="bui-stagger flex flex-col gap-1 border-t border-line px-3 py-2.5">
            {steps.map((s, i) => (
              <li key={s} className={cx("flex items-center gap-2.5 py-0.5 text-body-sm", EASE_COLOR, i < current ? "text-fg-secondary" : i === current ? "text-fg" : "text-fg-tertiary")}>
                <span className="grid size-4 shrink-0 place-items-center">
                  {i < current ? <CheckIcon className="size-4 text-status-success-fg" aria-label="Done" /> : i === current ? <Spinner size="sm" className="size-3.5" aria-label="In progress" /> : <span className="size-1.5 rounded-full bg-line-field" aria-label="Waiting" />}
                </span>
                <span className="truncate">{s}</span>
              </li>
            ))}
          </div>
        </ol>
      </div>
    </div>
  );
}

/* -------------------------------------------------------- ThinkingIndicator */

export type ThinkingVariant = "orbit" | "morph" | "scan" | "stream" | "matrix" | "stack";

export interface ThinkingIndicatorProps {
  variant?: ThinkingVariant;
  /** Status lines; it steps through them while it thinks. */
  status?: string[];
  /** How long each status line stays, in ms. Default 2200. */
  stepMs?: number;
  /** When thinking started (Date.now()); shows a seconds count. */
  startedAt?: number;
  className?: string;
}

/** The animated mark for each thinking style. */
export function ThinkingMark({ variant = "orbit", className }: { variant?: ThinkingVariant; className?: string }) {
  const box = cx("relative size-6 shrink-0 text-accent-600", className);
  switch (variant) {
    case "orbit":
      return (
        <span aria-hidden className={cx(box, "grid place-items-center")}>
          <span className="absolute inset-0.5 rounded-full border border-current opacity-25" />
          <span className="size-1.5 rounded-full bg-current" />
          {[0, 180].map((deg) => (
            <span key={deg} className="absolute size-1.5 animate-orbit rounded-full bg-current" style={{ "--orbit-radius": "0.5625rem", "--orbit-start": `${deg}deg`, "--orbit-speed": 0.12 } as CSSProperties} />
          ))}
        </span>
      );
    case "morph":
      return <span aria-hidden className={cx(box, "grid place-items-center")}><span className="size-4 animate-morph bg-current opacity-85" /></span>;
    case "scan":
      return (
        <span aria-hidden className={cx(box, "overflow-hidden rounded-chip border border-current/30")}>
          <span className="absolute inset-x-1 top-1.5 h-px bg-current opacity-30" />
          <span className="absolute inset-x-1 top-3 h-px bg-current opacity-30" />
          <span className="absolute inset-x-1 top-4.5 h-px bg-current opacity-30" />
          <span className="absolute inset-0 animate-scan bg-linear-to-b from-transparent via-current/35 to-transparent" />
        </span>
      );
    case "stream":
      return (
        <span aria-hidden className={cx(box, "flex items-center justify-center overflow-hidden")}>
          {[0, 1, 2].map((i) => <span key={i} className="absolute size-1.5 animate-stream rounded-full bg-current" style={{ animationDelay: `${i * 400}ms` }} />)}
        </span>
      );
    case "matrix":
      return (
        <span aria-hidden className={cx(box, "grid grid-cols-3 gap-0.5 p-0.5")}>
          {[0, 3, 1, 4, 7, 2, 6, 5, 8].map((d, i) => <span key={i} className="animate-blink rounded-xs bg-current" style={{ animationDelay: `${d * 110}ms` }} />)}
        </span>
      );
    case "stack":
      return (
        <span aria-hidden className={cx(box, "flex flex-col justify-center gap-0.5 px-0.5")}>
          {[0, 1, 2].map((i) => <span key={i} className="h-1 animate-stack rounded-full bg-current" style={{ animationDelay: `${i * 300}ms` }} />)}
        </span>
      );
  }
}

/**
 * ThinkingIndicator: the agent is thinking. An animated mark (Orbit, Morph,
 * Scan, Stream, Matrix or Stack), a status line that steps through what it
 * is doing, and a seconds count. Under reduced motion the mark holds still
 * and the words carry it.
 */
export function ThinkingIndicator({ variant = "orbit", status = ["Thinking"], stepMs = 2200, startedAt, className }: ThinkingIndicatorProps) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (status.length < 2) return;
    const id = setInterval(() => setI((n) => Math.min(n + 1, status.length - 1)), stepMs);
    return () => clearInterval(id);
  }, [status.length, stepMs]);
  const secs = useSeconds(startedAt, true);
  const line = status[Math.min(i, status.length - 1)];
  return (
    <div role="status" className={cx("flex min-w-0 items-center gap-2.5", className)}>
      <ThinkingMark variant={variant} />
      <span key={line} className="min-w-0 animate-reveal truncate text-body-sm text-shimmer">{line}</span>
      {startedAt != null && <span className="shrink-0 text-caption tabular-nums text-fg-tertiary">{secs}s</span>}
    </div>
  );
}

/* ------------------------------------------------------------ ThinkingSteps */

export type ThinkingStepStatus = "done" | "running" | "retrying" | "waiting";

export interface ThinkingStep {
  id: string;
  label: string;
  status: ThinkingStepStatus;
  /** A line under the step, e.g. why it is retrying. */
  detail?: string;
}

export interface ThinkingStepsProps {
  steps: ThinkingStep[];
  /** The head once every step is done, e.g. "Checked 3 sources in 12s". */
  summary?: string;
  /** Fold to the head when done. Default true. */
  foldWhenDone?: boolean;
  className?: string;
}

/**
 * ThinkingSteps: the agent's steps live, on one line that turns green as
 * each finishes. A step that hit a problem goes amber while it retries.
 * When all are done the head sums it up and the list folds away; press the
 * head to open it again.
 */
export function ThinkingSteps({ steps, summary, foldWhenDone = true, className }: ThinkingStepsProps) {
  const done = steps.length > 0 && steps.every((s) => s.status === "done");
  const [open, setOpen] = useState(true);
  useEffect(() => { if (done && foldWhenDone) setOpen(false); if (!done) setOpen(true); }, [done, foldWhenDone]);
  const current = steps.find((s) => s.status === "running" || s.status === "retrying");
  return (
    <div className={cx("flex min-w-0 flex-col gap-1", className)}>
      <Button
        size="xs"
        variant="tertiary"
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        trailingIcon={ChevronDownIcon}
        className={cx("max-w-full self-start text-fg-secondary [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-(--ds-motion-duration-move)", open && "[&>svg:last-child]:rotate-180")}
      >
        <span key={done ? "done" : current?.id} className={cx("animate-reveal truncate", !done && "text-shimmer")}>
          {done ? summary ?? `Thought through ${steps.length} steps` : current?.label ?? "Thinking"}
        </span>
      </Button>
      <div className={cx("grid transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        {/* Folding is the grid track; inside it the list eases to its new height as steps and details arrive. */}
        <div className="min-h-0 overflow-hidden">
        <AutoSize axis="height">
        <ol data-open={open} className="bui-stagger ps-2" aria-label="Thinking steps">
          {steps.map((s, i) => {
            const next = steps[i + 1];
            const tone = s.status === "done" ? "bg-status-success-solid" : s.status === "retrying" ? "bg-status-warning-solid" : s.status === "running" ? "bg-accent-600" : "bg-line-field";
            return (
              <li key={s.id} className="relative flex animate-reveal gap-3 pb-3 last:pb-0">
                {next && (
                  <span aria-hidden className="absolute start-1 top-3 bottom-0 w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-line rtl:translate-x-1/2">
                    <span className={cx("block w-full origin-top bg-status-success-solid transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", s.status === "done" ? "h-full scale-y-100" : "h-full scale-y-0")} />
                  </span>
                )}
                <span aria-hidden className="relative mt-1 grid size-2 shrink-0 place-items-center">
                  <span className={cx("size-2 rounded-full transition-colors duration-(--ds-motion-duration-moderate) ease-in-out", tone)} />
                  {(s.status === "running" || s.status === "retrying") && <span className={cx("absolute size-2 animate-ping rounded-full opacity-60 motion-reduce:animate-none", tone)} />}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className={cx("flex min-w-0 items-center gap-1.5 text-body-sm", s.status === "waiting" ? "text-fg-tertiary" : "text-fg")}>
                    <span className="truncate">{s.label}</span>
                    {s.status === "retrying" && <RotateRightIcon aria-label="Retrying" className="size-3.5 shrink-0 animate-spinner text-status-warning-fg" />}
                  </span>
                  {/* A detail line eases in and out, so the steps below glide instead of jumping. */}
                  <Expand open={Boolean(s.detail)} stagger={false}>
                    {s.detail && <span key={s.detail} className={cx("block animate-reveal text-caption", s.status === "retrying" ? "text-status-warning-text" : "text-fg-tertiary")}>{s.detail}</span>}
                  </Expand>
                </div>
              </li>
            );
          })}
        </ol>
        </AutoSize>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- JobToast */

export type JobState = "working" | "problem" | "done";

export interface JobToastProps {
  state: JobState;
  title: string;
  /** One line under the title; changes in place with the state. */
  detail?: string;
  /** Steps, opened inside the toast. */
  steps?: { label: string; done: boolean }[];
  /** The fix offered when there is a problem. */
  fix?: { label: string; onFix: () => void };
  /** A follow-up once done, e.g. Open. */
  action?: { label: string; onAction: () => void };
  onClose?: () => void;
  /** Once done, close after this many ms; the close button drains as it counts. Default 5000. */
  closeAfter?: number;
  className?: string;
}

/**
 * JobToast: a background job, told in one toast. A live glyph and the text
 * change in place as it works, hits a problem (with the fix as a button) or
 * finishes. Its steps open inside; once done, the close button drains a
 * countdown and the toast closes itself unless hovered.
 */
export function JobToast({ state, title, detail, steps, fix, action, onClose, closeAfter = 5000, className }: JobToastProps) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [left, setLeft] = useState(1);
  useEffect(() => {
    if (state !== "done" || !onClose) return;
    if (hover) return;
    const start = performance.now() - (1 - left) * closeAfter;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.max(0, 1 - (t - start) / closeAfter);
      setLeft(k);
      if (k <= 0) onClose();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, hover, closeAfter]);
  useEffect(() => { if (state !== "done") setLeft(1); }, [state]);
  const doneCount = steps?.filter((s) => s.done).length ?? 0;
  const glyph =
    state === "working" ? <LoaderMark variant="ring" />
    : state === "problem" ? <AlertCircleSolidIcon className="size-5 text-status-warning-fg" aria-hidden />
    : <span className="grid size-5 animate-reveal place-items-center rounded-full bg-status-success-solid text-on-action"><CheckIcon className="size-3.5" aria-hidden /></span>;
  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={cx("flex w-full max-w-sm min-w-0 flex-col rounded-overlay border border-line bg-surface p-3 shadow-overlay", className)}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 grid size-5 shrink-0 place-items-center">{glyph}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-body-sm-strong text-fg">{title}</span>
          {detail && <span key={detail} className={cx("animate-reveal text-caption", state === "problem" ? "text-status-warning-text" : "text-fg-secondary")}>{detail}</span>}
          {(steps?.length || fix || action) && (
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {state === "problem" && fix && <Button size="xs" variant="secondary" onPress={fix.onFix}>{fix.label}</Button>}
              {state === "done" && action && <Button size="xs" variant="secondary" onPress={action.onAction}>{action.label}</Button>}
              {steps?.length ? (
                <Button size="xs" variant="tertiary" aria-expanded={open} onPress={() => setOpen(!open)} trailingIcon={ChevronDownIcon} className={cx("[&>svg:last-child]:transition-transform [&>svg:last-child]:duration-(--ds-motion-duration-move)", open && "[&>svg:last-child]:rotate-180")}>
                  <span className="tabular-nums">{doneCount}/{steps.length} steps</span>
                </Button>
              ) : null}
            </span>
          )}
        </div>
        {onClose && (
          <span className="relative -me-1 -mt-1 shrink-0">
            {state === "done" && <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-accent-600"><Ring value={left} size={28} /></span>}
            <IconButton variant="ghost" size="sm" icon={CloseIcon} aria-label="Close" onClick={onClose} />
          </span>
        )}
      </div>
      {steps?.length ? (
        <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <ol className="min-h-0 overflow-hidden">
            <div data-open={open} className="bui-stagger mt-2.5 flex flex-col gap-1 border-t border-line ps-8 pt-2.5">
              {steps.map((s) => (
                <li key={s.label} className={cx("flex items-center gap-2 text-caption", EASE_COLOR, s.done ? "text-fg-secondary" : "text-fg-tertiary")}>
                  {s.done ? <CheckIcon className="size-3.5 shrink-0 text-status-success-fg" aria-label="Done" /> : <span className="grid size-3.5 shrink-0 place-items-center"><span className="size-1.5 rounded-full bg-line-field" /></span>}
                  <span className="truncate">{s.label}</span>
                </li>
              ))}
            </div>
          </ol>
        </div>
      ) : null}
    </div>
  );
}
