"use client";
// Agent operations: runs, their steps and their agents.
import { CopiedTick } from "../../icons/animated-tick";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { BotIcon } from "../../icons/generated/bot";
import { ChatIcon } from "../../icons/generated/chat";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { ClockIcon } from "../../icons/generated/clock";
import { CopyIcon } from "../../icons/generated/copy";
import { StopSolidIcon } from "../../icons/generated/stop";
import { TerminalIcon } from "../../icons/generated/terminal";
import { ToolsIcon } from "../../icons/generated/tools";
import { UserIcon } from "../../icons/generated/user";
import { WindowIcon } from "../../icons/generated/window";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Spinner } from "../spinner/spinner";
import { Chip } from "../badges/chip";
import { IconButton } from "../buttons/icon-button";
import { List, ListItem } from "../list/list";
import { StatusDot } from "../status-dot/status-dot";
import { Button } from "../button/button";
import { SlideHighlight, useFlip, useSlideBox } from "./slide";
import { cx } from "../../utils/cx";
import { EASE_COLOR, EASE_MOVE, Frame, WASH, revealInBox, fmtMs, fmtTokens, fmtUsd, type Tone, TONE_CHIP, TONE_DOT } from "./shared";

export type RunStatus = "needs-you" | "running" | "done" | "failed" | "queued";

const STATUS: Record<RunStatus, { label: string; tone: Tone }> = {
  "needs-you": { label: "Needs you", tone: "warning" },
  running: { label: "Running", tone: "accent" },
  done: { label: "Done", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  queued: { label: "Queued", tone: "neutral" },
};

function StatusIcon({ status }: { status: RunStatus }) {
  if (status === "running") return <Spinner size="sm" aria-hidden className="size-3.5" />;
  if (status === "done") return <CheckIcon className="size-4 text-status-success-fg" aria-hidden />;
  if (status === "failed") return <AlertCircleSolidIcon className="size-4 text-status-danger-fg" aria-hidden />;
  return <StatusDot color={TONE_DOT[STATUS[status].tone]} pulse={status === "needs-you"} />;
}

/* ----------------------------------------------------------------- RunInbox */

export interface InboxRun {
  id: string;
  title: string;
  agent: string;
  status: RunStatus;
  /** One line on where it stands, e.g. "Waiting for approval to send". */
  detail?: string;
  when: string;
  /** When it started (Date.now()); a running run shows a live clock. */
  startedAt?: number;
}

export interface RunInboxProps {
  runs: InboxRun[];
  onOpen?: (id: string) => void;
  /** "tabs" filters with a switch; "groups" stacks Needs you, Running and Done, and rows glide between them. */
  layout?: "tabs" | "groups";
  /** Shows Approve on runs that need you. */
  onApprove?: (id: string) => void;
  /** Shows Retry on failed runs. */
  onRetry?: (id: string) => void;
  className?: string;
}

type InboxFilter = "all" | "needs-you" | "running" | "done";

/**
 * RunInbox: every run that needs you, is running or is done, in one list.
 * The filter tabs slide; runs that need you sort first and pulse.
 */
export function RunInbox({ runs, onOpen, layout = "tabs", onApprove, onRetry, className }: RunInboxProps) {
  const [filter, setFilter] = useState<InboxFilter>("all");
  if (layout === "groups") return <RunQueue runs={runs} onOpen={onOpen} onApprove={onApprove} onRetry={onRetry} className={className} />;
  const order: Record<RunStatus, number> = { "needs-you": 0, running: 1, queued: 2, failed: 3, done: 4 };
  const list = runs
    .filter((r) => filter === "all" || r.status === filter || (filter === "done" && r.status === "failed"))
    .sort((a, b) => order[a.status] - order[b.status]);
  const count = (f: InboxFilter) => (f === "all" ? runs.length : runs.filter((r) => r.status === f || (f === "done" && r.status === "failed")).length);
  return (
    <Frame
      title="Runs"
      meta={`${count("needs-you")} need you · ${count("running")} running`}
      className={className}
      panelClassName="flex flex-col"
      action={
        <SegmentedControl aria-label="Filter runs" selectedKeys={[filter]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setFilter(v as InboxFilter); }}>
          {(["all", "needs-you", "running", "done"] as const).map((f) => (
            <SegmentedControlItem key={f} id={f}>
              {f === "all" ? "All" : STATUS[f].label}
              <span className="ms-1 tabular-nums text-fg-secondary">{count(f)}</span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      }
    >
      <List
        aria-label="Runs"
        framed={false}
        items={list}
        onAction={(key) => onOpen?.(String(key))}
        renderEmptyState={() => <p className="px-4 py-10 text-center text-body-sm text-fg-tertiary">Nothing here.</p>}
      >
        {(r) => (
          <ListItem
            id={r.id}
            textValue={r.title}
            leading={<span className="grid size-5 place-items-center"><StatusIcon status={r.status} /></span>}
            title={<span title={r.title}>{r.title}</span>}
            description={`${r.agent}${r.detail ? ` · ${r.detail}` : ""}`}
            trailing={
              <span className="flex items-center gap-3">
                <Chip variant="compact" color={TONE_CHIP[STATUS[r.status].tone]} className="max-sm:hidden">{STATUS[r.status].label}</Chip>
                <span className="w-10 text-end text-caption tabular-nums text-fg-tertiary">{r.when}</span>
              </span>
            }
          />
        )}
      </List>
    </Frame>
  );
}

const GROUPS: { id: string; label: string; has: RunStatus[] }[] = [
  { id: "needs", label: "Needs you", has: ["needs-you"] },
  { id: "running", label: "Running", has: ["running", "queued"] },
  { id: "done", label: "Done", has: ["done", "failed"] },
];

function LiveClock({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return <>{s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`}</>;
}

/** The grouped approval queue: Needs you, Running, Done. Rows glide to their new group. */
function RunQueue({ runs, onOpen, onApprove, onRetry, className }: Omit<RunInboxProps, "layout">) {
  const order = runs.map((r) => `${r.id}:${r.status}`).join("|");
  const ref = useFlip<HTMLDivElement>([order]);
  return (
    <Frame title="Approval queue" meta={`${runs.filter((r) => r.status === "needs-you").length} need you`} className={className} panelClassName="flex flex-col">
      <div ref={ref} className="flex flex-col">
        {GROUPS.map((g) => {
          const rows = runs.filter((r) => g.has.includes(r.status));
          return (
            <section key={g.id} aria-label={g.label} className="flex flex-col border-b border-line last:border-b-0">
              <h4 className="flex items-center gap-2 px-4 pt-3 pb-1 text-caption-strong text-fg-tertiary">
                {g.label}
                <span key={rows.length} className="animate-number-fade tabular-nums text-fg-tertiary/80">{rows.length}</span>
              </h4>
              <ul className="flex flex-col px-1.5 pb-1.5">
                {rows.length === 0 && <li className="px-2.5 py-2 text-caption text-fg-tertiary">Nothing here.</li>}
                {rows.map((r) => (
                  <li key={r.id} data-flip-id={r.id} className={cx("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-item px-2.5 py-2", EASE_COLOR, WASH)}>
                    <span className="grid size-5 shrink-0 place-items-center"><StatusIcon status={r.status} /></span>
                    <button type="button" onClick={() => onOpen?.(r.id)} className="flex min-w-40 flex-1 flex-col rounded-chip text-start outline-none focus-visible:ring-2 focus-visible:ring-focus" /* reuse-ok: the row's text opens the run; buttons sit beside it */>
                      <span className="truncate text-body-sm-strong text-fg" title={r.title}>{r.title}</span>
                      <span className="truncate text-caption text-fg-tertiary">{r.agent}{r.detail ? `, ${r.detail}` : ""}</span>
                    </button>
                    {r.status === "needs-you" && onApprove && <Button size="sm" variant="secondary" onPress={() => onApprove(r.id)}>Approve</Button>}
                    {r.status === "failed" && onRetry && <Button size="sm" variant="tertiary" onPress={() => onRetry(r.id)}>Retry</Button>}
                    <span className="ms-auto w-14 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">
                      {r.status === "running" && r.startedAt ? <LiveClock since={r.startedAt} /> : r.when}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------- StepTimeline */

export type StepKind = "model" | "tool" | "app" | "human" | "wait";

export interface TimelineStep {
  id: string;
  label: string;
  kind: StepKind;
  /** Milliseconds from the start of the run. */
  start: number;
  duration: number;
  tokens?: number;
  status?: "ok" | "error" | "running";
  /** This step tries a failed one again. */
  retry?: boolean;
}

export interface StepTimelineProps {
  steps: TimelineStep[];
  /** Playhead time in ms while the run is live: bars grow up to it and the active step shimmers. */
  now?: number;
  className?: string;
}

const KIND: Record<StepKind, { label: string; bar: string; icon: typeof BotIcon }> = {
  // Each kind takes its own chart colour, far apart in hue and the same in both themes.
  model: { label: "Model", bar: "bg-chart-1", icon: BotIcon },
  tool: { label: "Tool", bar: "bg-chart-2", icon: ToolsIcon },
  app: { label: "App", bar: "bg-chart-3", icon: WindowIcon },
  human: { label: "You", bar: "bg-chart-4", icon: UserIcon },
  wait: { label: "Wait", bar: "bg-icon-tertiary/50", icon: ClockIcon },
};

/**
 * StepTimeline: every model and tool step of a run on one time axis. Hover a
 * bar for its timing; the legend names each kind of step.
 */
export function StepTimeline({ steps, now, className }: StepTimelineProps) {
  const total = Math.max(1, ...steps.map((s) => s.start + s.duration));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const [hover, setHover] = useState<string | null>(null);
  const live = now != null && now < total;
  const kinds = (Object.keys(KIND) as StepKind[]).filter((k) => steps.some((s) => s.kind === k));
  return (
    <Frame
      title="Run timeline"
      meta={live ? `Running, ${fmtMs(now!)} so far` : `${steps.length} steps, ${fmtMs(total)}`}
      className={className}
      panelClassName="flex flex-col gap-3 p-4"
      action={
        <div className="hidden flex-wrap gap-3 sm:flex">
          {kinds.map((k) => (
            <span key={k} className="flex items-center gap-1.5 text-caption text-fg-tertiary"><span className={cx("size-2 rounded-full", KIND[k].bar)} />{KIND[k].label}</span>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-[9rem_minmax(0,1fr)] gap-2 max-sm:grid-cols-[5.5rem_minmax(0,1fr)]">
        <span />
        <div className="relative h-4 text-caption text-fg-tertiary" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className={cx("absolute -translate-x-1/2 tabular-nums first:translate-x-0 last:-translate-x-full", (t === 0.25 || t === 0.75) && "max-sm:hidden")} style={{ left: `${t * 100}%` }}>{fmtMs(total * t)}</span>
          ))}
        </div>
      </div>
      <div className="relative">
        {now != null && (
          // The playhead runs down the bar column with the time on top.
          <div aria-hidden className="pointer-events-none absolute inset-y-0 end-1 start-38 z-[1] max-sm:start-24">
            <span className="absolute inset-y-0 w-px bg-accent-600 transition-[left] duration-(--ds-motion-duration-fast) ease-linear motion-reduce:transition-none" style={{ left: `${(Math.min(now, total) / total) * 100}%` }}>
              <span className="absolute -top-1 -translate-x-1/2 -translate-y-full rounded-chip bg-accent-600 px-1.5 text-micro-emphasis tabular-nums text-on-action">{fmtMs(Math.min(now, total))}</span>
            </span>
          </div>
        )}
        <ol className="flex flex-col gap-1" aria-label="Steps">
          {steps.map((s) => {
            const K = KIND[s.kind];
            const started = now == null || now >= s.start;
            const shown = now == null ? s.duration : Math.max(0, Math.min(s.duration, now - s.start));
            const active = now != null && now >= s.start && now < s.start + s.duration;
            const status = active ? "running" : s.status === "running" && now != null ? "ok" : s.status;
            return (
              <li key={s.id} className={cx("grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-2 rounded-item py-1 pe-1 max-sm:grid-cols-[5.5rem_minmax(0,1fr)]", EASE_COLOR, !started && "opacity-40", hover === s.id && "bg-[color-mix(in_oklch,var(--ds-color-text-primary)_4%,transparent)]")} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}>
                <span className="flex min-w-0 items-center gap-1.5 ps-1">
                  <K.icon className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden />
                  <span className={cx("truncate text-caption", active ? "text-shimmer" : "text-fg-secondary")} title={s.label}>{s.label}</span>
                  {s.retry && <Chip variant="compact" color="yellow" className="shrink-0">Retry</Chip>}
                </span>
                <span className="relative h-5">
                  <span className="absolute inset-y-[9px] start-0 end-0 rounded-full bg-muted" aria-hidden />
                  {started && (
                    <span
                      className={cx("absolute inset-y-0.5 min-w-1.5 rounded-sm transition-[width] duration-(--ds-motion-duration-fast) ease-linear motion-reduce:transition-none", K.bar, status === "error" && "bg-status-danger-solid", status === "running" && "animate-pulse motion-reduce:animate-none")}
                      style={{ left: `${(s.start / total) * 100}%`, width: `${(shown / total) * 100}%` }}
                      title={`${s.label}: ${fmtMs(s.duration)}${s.tokens ? `, ${fmtTokens(s.tokens)} tokens` : ""}`}
                    />
                  )}
                  {status === "error" && (!now || now >= s.start + s.duration) && (
                    <AlertCircleSolidIcon aria-label="Failed" className="absolute top-0.5 size-4 animate-reveal text-status-danger-fg" style={{ left: `calc(${((s.start + s.duration) / total) * 100}% + 4px)` }} />
                  )}
                  {hover === s.id && (
                    <span className="pointer-events-none absolute -top-1 z-10 -translate-y-full animate-reveal rounded-item bg-fg px-2 py-1 text-caption whitespace-nowrap text-surface shadow-raised" style={{ left: `min(${(s.start / total) * 100}%, calc(100% - 8rem))` }}>
                      {fmtMs(s.duration)}{s.tokens ? `, ${fmtTokens(s.tokens)} tok` : ""}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------ SpanWaterfall */

export interface Span {
  id: string;
  name: string;
  /** Parent span id; root spans have none. */
  parent?: string;
  start: number;
  duration: number;
  tokens?: number;
  error?: boolean;
  /** What the span is; colours its bar and counts in the key. */
  kind?: SpanKind;
  /** Extra facts shown when the span is opened, e.g. { model: "Large", cache: "hit" }. */
  detail?: Record<string, ReactNode>;
}

export type SpanKind = "llm" | "tool" | "retrieval" | "agent";

export interface SpanWaterfallProps {
  spans: Span[];
  /** Playhead in ms while the trace streams in: spans grow to it and later ones wait. */
  now?: number;
  /** Tool spans slower than this (ms) turn amber and say "slow". */
  slowMs?: number;
  className?: string;
}

const SPAN_KIND: Record<SpanKind, { label: string; bar: string }> = {
  // Each kind takes its own chart colour, far apart in hue and the same in both themes.
  llm: { label: "LLM", bar: "bg-chart-1" },
  tool: { label: "Tool", bar: "bg-chart-2" },
  retrieval: { label: "Retrieval", bar: "bg-chart-3" },
  agent: { label: "Sub-agent", bar: "bg-chart-4" },
};

/**
 * SpanWaterfall: one run as a waterfall of nested spans, with latency and
 * tokens. Collapse a branch to hide its children; the slowest span is
 * marked so it's the first thing you see.
 */
export function SpanWaterfall({ spans, now, slowMs, className }: SpanWaterfallProps) {
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [opened, setOpened] = useState<string | null>(null);
  const total = Math.max(1, ...spans.map((s) => s.start + s.duration));
  const parents = new Set(spans.map((s) => s.parent));
  // Mark the slowest leaf: the root always "wins" otherwise and tells you nothing.
  const slowest = slowMs == null ? spans.filter((s) => !parents.has(s.id)).reduce<Span | undefined>((a, s) => (!a || s.duration > a.duration ? s : a), undefined)?.id : undefined;
  const children = useMemo(() => {
    const m = new Map<string | undefined, Span[]>();
    spans.forEach((s) => m.set(s.parent, [...(m.get(s.parent) ?? []), s]));
    return m;
  }, [spans]);
  const kinds = (Object.keys(SPAN_KIND) as SpanKind[]).map((k) => [k, spans.filter((s) => s.kind === k).length] as const).filter(([, n]) => n > 0);
  const rows: { s: Span; depth: number; last: boolean[] }[] = [];
  const walk = (parent: string | undefined, depth: number, last: boolean[]) => {
    const list = children.get(parent) ?? [];
    list.forEach((s, i) => {
      if (now != null && s.start > now) return;
      const l = [...last, i === list.length - 1];
      rows.push({ s, depth, last: l });
      if (!closed.has(s.id)) walk(s.id, depth + 1, l);
    });
  };
  walk(undefined, 0, []);
  const toggle = (id: string) => setClosed((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const live = now != null && now < total;
  const COLS = "grid grid-cols-[minmax(0,16rem)_4.5rem_4rem_minmax(0,1fr)] gap-3";
  return (
    <Frame
      title="Trace"
      meta={live ? `Streaming, ${fmtMs(now!)}` : `${spans.length} spans, ${fmtMs(total)} total`}
      toolbar={kinds.length > 0 && kinds.map(([k, n]) => (
        <span key={k} className="flex shrink-0 items-center gap-1.5 rounded-chip bg-surface/60 px-2 py-0.5 text-caption text-fg-secondary">
          <span className={cx("size-2 rounded-full", SPAN_KIND[k].bar)} aria-hidden />{SPAN_KIND[k].label}<span className="tabular-nums text-fg-tertiary">{n}</span>
        </span>
      ))}
      className={className}
      panelClassName="overflow-x-auto"
    >
      <div role="treegrid" aria-label="Spans" className="min-w-xl">
        <div role="row" className={cx(COLS, "border-b border-line px-4 py-2 text-caption text-fg-tertiary")}>
          <span role="columnheader">Span</span><span role="columnheader" className="text-end">Latency</span><span role="columnheader" className="text-end">Tokens</span><span role="columnheader">Timeline</span>
        </div>
        <div className="relative">
          {now != null && (
            <div aria-hidden className="pointer-events-none absolute inset-y-0 end-4 z-[1]" style={{ insetInlineStart: "calc(1rem + min(16rem, 100%) + 0.75rem * 3 + 8.5rem)" }}>
              <span className="absolute inset-y-0 w-px bg-accent-600 transition-[left] duration-(--ds-motion-duration-fast) ease-linear motion-reduce:transition-none" style={{ left: `${(Math.min(now, total) / total) * 100}%` }} />
            </div>
          )}
          {rows.map(({ s, depth, last }) => {
            const kids = (children.get(s.id) ?? []).length;
            const slow = slowMs != null && s.kind === "tool" && s.duration > slowMs && (now == null || now >= s.start + slowMs);
            const shown = now == null ? s.duration : Math.max(0, Math.min(s.duration, now - s.start));
            const running = now != null && now < s.start + s.duration;
            const isOpen = opened === s.id;
            const bar = s.error ? "bg-status-danger-solid" : slow ? "bg-status-warning-solid" : s.kind ? SPAN_KIND[s.kind].bar : depth === 0 ? "bg-accent-600" : "bg-accent-600/55";
            return (
              <div key={s.id} className="animate-reveal">
                <div
                  role="row"
                  aria-level={depth + 1}
                  aria-expanded={isOpen}
                  tabIndex={0}
                  onClick={() => setOpened(isOpen ? null : s.id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpened(isOpen ? null : s.id); } }}
                  className={cx(COLS, "cursor-pointer items-center px-4 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset", EASE_COLOR, WASH, isOpen && "bg-sunken")}
                >
                  <span role="gridcell" className="flex min-w-0 items-center gap-1">
                    {/* Tree guides: one rule per level, an elbow on the last child. */}
                    {last.slice(1).map((isLast, i) => (
                      <span key={i} aria-hidden className="relative h-7 w-3.5 shrink-0">
                        {i === last.length - 2 ? (
                          <><span className={cx("absolute start-1.5 top-0 w-px bg-line", isLast ? "h-1/2" : "h-full")} /><span className="absolute start-1.5 top-1/2 h-px w-2 bg-line" /></>
                        ) : !last[i + 1] ? <span className="absolute start-1.5 inset-y-0 w-px bg-line" /> : null}
                      </span>
                    ))}
                    {kids ? (
                      <IconButton variant="ghost" size="sm" icon={ChevronRightIcon} aria-expanded={!closed.has(s.id)} aria-label={`${closed.has(s.id) ? "Expand" : "Collapse"} ${s.name}`} onClick={(e) => { e.stopPropagation(); toggle(s.id); }} className={cx("[&>svg]:transition-transform [&>svg]:duration-(--ds-motion-duration-move)", !closed.has(s.id) && "[&>svg]:rotate-90")} />
                    ) : <span className="size-2 shrink-0" />}
                    <span className={cx("truncate font-mono text-caption", s.error ? "text-status-danger-fg" : running ? "text-shimmer" : "text-fg")} title={s.name}>{s.name}</span>
                    {s.id === slowest && <Chip variant="compact" color={TONE_CHIP.warning} className="ms-1 text-micro-emphasis">slowest</Chip>}
                    {slow && <Chip variant="compact" color={TONE_CHIP.warning} className="ms-1 animate-reveal text-micro-emphasis">slow</Chip>}
                  </span>
                  <span role="gridcell" className="text-end text-caption tabular-nums text-fg-secondary">{running ? "…" : fmtMs(s.duration)}</span>
                  <span role="gridcell" className="text-end text-caption tabular-nums text-fg-tertiary">{s.tokens && !running ? fmtTokens(s.tokens) : "–"}</span>
                  <span role="gridcell" className="relative h-4">
                    <span className={cx("absolute inset-y-0.5 min-w-1 rounded-xs transition-[width,background-color] duration-(--ds-motion-duration-fast) ease-linear motion-reduce:transition-none", bar)} style={{ left: `${(s.start / total) * 100}%`, width: `${(shown / total) * 100}%` }} />
                  </span>
                </div>
                <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="min-h-0 overflow-hidden">
                    <dl className="mx-4 my-1.5 grid grid-cols-2 gap-x-6 gap-y-1 rounded-item bg-sunken px-3 py-2 text-caption sm:grid-cols-4">
                      {[["Kind", s.kind ? SPAN_KIND[s.kind].label : "Span"], ["Starts at", fmtMs(s.start)], ["Latency", fmtMs(s.duration)], ["Tokens", s.tokens ? fmtTokens(s.tokens) : "–"], ...Object.entries(s.detail ?? {})].map(([k, v]) => (
                        <div key={String(k)} className="flex min-w-0 flex-col"><dt className="text-fg-tertiary">{k}</dt><dd className="truncate text-fg">{v}</dd></div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}

/* ----------------------------------------------------------- AgentHierarchy */

export interface AgentNode {
  id: string;
  name: string;
  role?: string;
  status: RunStatus;
  /** This agent's own spend, in dollars. Children roll up into the branch total. */
  cost: number;
  children?: AgentNode[];
}

export interface AgentHierarchyProps {
  root: AgentNode;
  /** "default" is the tree; "cost" adds a spend bar to each row; "map" draws spend as nested blocks. */
  variant?: "default" | "cost" | "map";
  /** Run time to show in the head, e.g. "1m 12s". */
  elapsed?: string;
  className?: string;
}

const rollup = (n: AgentNode): number => n.cost + (n.children ?? []).reduce((a, c) => a + rollup(c), 0);

function AgentRow({ node, depth, open, onToggle, active, grand, showCost }: { node: AgentNode; depth: number; open: Set<string>; onToggle: (id: string) => void; active?: string; grand: number; showCost?: boolean }) {
  const kids = node.children ?? [];
  const isOpen = open.has(node.id);
  const total = rollup(node);
  return (
    <li className="min-w-0 animate-reveal">
      <div data-active={active === node.id || undefined} className={cx("relative flex min-w-0 items-center gap-2 rounded-item py-1.5 pe-2", EASE_COLOR, WASH)} style={{ paddingInlineStart: `calc(0.5rem + ${depth} * var(--tree-indent))` }}>
        {kids.length ? (
          <IconButton variant="ghost" size="sm" icon={ChevronRightIcon} aria-expanded={isOpen} aria-label={`${isOpen ? "Collapse" : "Expand"} ${node.name}`} onClick={() => onToggle(node.id)} className={cx("[&>svg]:transition-transform [&>svg]:duration-(--ds-motion-duration-move)", isOpen && "[&>svg]:rotate-90")} />
        ) : <span className="size-control-sm shrink-0" />}
        <span className={cx("grid size-7 shrink-0 place-items-center rounded-item max-sm:hidden", depth === 0 ? "bg-accent-600 text-on-action" : "bg-accent-600/12 text-action-tertiary-fg")}><BotIcon className="size-4" aria-hidden /></span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body-sm-strong text-fg" title={node.name}>{node.name}</span>
          {node.role && <span className="truncate text-caption text-fg-tertiary">{node.role}</span>}
          {showCost && (
            <span aria-hidden className="mt-1 h-1 w-full max-w-48 overflow-hidden rounded-full bg-sunken">
              <span className="block h-full rounded-full bg-accent-600 transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none" style={{ width: `${grand ? (total / grand) * 100 : 0}%` }} />
            </span>
          )}
        </span>
        <span className="grid size-5 shrink-0 place-items-center"><StatusIcon status={node.status} /></span>
        <span className="w-16 shrink-0 text-end text-caption-strong tabular-nums text-fg" title={kids.length ? `Own ${fmtUsd(node.cost)}, branch ${fmtUsd(total)}` : undefined}>{fmtUsd(total)}</span>
      </div>
      {kids.length > 0 && (
        <div className={cx("grid transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
          <ul data-open={isOpen} className="bui-stagger relative min-h-0 overflow-hidden">
            <span aria-hidden className="absolute top-0 bottom-3 w-px bg-line" style={{ insetInlineStart: `calc(1.125rem + ${depth} * var(--tree-indent))` }} />
            {kids.map((c) => <AgentRow key={c.id} node={c} depth={depth + 1} open={open} onToggle={onToggle} active={active} grand={grand} showCost={showCost} />)}
          </ul>
        </div>
      )}
    </li>
  );
}

/**
 * AgentHierarchy: an orchestrator and its sub-agents, with each branch's
 * spend rolled up. Branches fold open with a soft height transition.
 */
export function AgentHierarchy({ root, variant = "default", elapsed, className }: AgentHierarchyProps) {
  const all = useMemo(() => {
    const ids: string[] = [];
    const walk = (n: AgentNode) => { ids.push(n.id); (n.children ?? []).forEach(walk); };
    walk(root);
    return ids;
  }, [root]);
  // The band sits on the deepest agent still running.
  const active = useMemo(() => {
    let id: string | undefined;
    const walk = (n: AgentNode) => { if (n.status === "running") id = n.id; (n.children ?? []).forEach(walk); };
    walk(root);
    return id;
  }, [root]);
  const [open, setOpen] = useState<Set<string>>(() => new Set(all));
  useEffect(() => setOpen((o) => new Set([...o, ...all.filter((id) => !o.has(id))])), [all]);
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const grand = rollup(root);
  const { ref, box, ready } = useSlideBox<HTMLUListElement>("[data-active]", [active, all.length, open.size, variant]);
  return (
    <Frame
      title="Agents"
      meta={
        <span className="flex items-center gap-1.5">
          <StatusIcon status={root.status} />
          <span>{STATUS[root.status].label}, {all.length} agents{elapsed ? `, ${elapsed}` : ""}</span>
        </span>
      }
      action={<span key={grand.toFixed(2)} className="animate-number-fade text-body-md-strong tabular-nums text-fg">{fmtUsd(grand)}</span>}
      className={className}
      panelClassName="p-2"
    >
      {variant === "map" ? (
        <CostMap root={root} />
      ) : (
        <ul ref={ref} aria-label="Agent tree" className="relative [--tree-indent:1.25rem] max-sm:[--tree-indent:0.625rem]">
          {/* The accent band eases from agent to agent as the work moves. */}
          {active && <SlideHighlight box={box} ready={ready} className="rounded-item bg-accent-600/8 before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-accent-600" />}
          <AgentRow node={root} depth={0} open={open} onToggle={toggle} active={active} grand={grand} showCost={variant === "cost"} />
        </ul>
      )}
    </Frame>
  );
}

const MAP_TONE = ["bg-accent-600/14", "bg-chart-2/20", "bg-chart-4/20", "bg-chart-5/20", "bg-chart-3/20"];

/** Spend as nested blocks: each agent's area follows its rolled-up cost. */
function CostMap({ root }: { root: AgentNode }) {
  const kids = root.children ?? [];
  if (!kids.length) return null;
  return (
    <div className="flex min-h-56 flex-wrap gap-1" role="list" aria-label="Spend by agent">
      {kids.map((c, i) => {
        const total = rollup(c);
        const grand = c.children?.length ? c.children : [];
        return (
          <div
            key={c.id}
            role="listitem"
            className={cx("flex min-w-28 animate-reveal flex-col gap-1 rounded-item p-2 transition-[flex-grow] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", MAP_TONE[i % MAP_TONE.length])}
            style={{ flexGrow: Math.max(0.01, total), flexBasis: 0 }}
          >
            <span className="flex min-w-0 items-center justify-between gap-2">
              <span className="truncate text-caption-strong text-fg" title={c.name}>{c.name}</span>
              <span className="shrink-0 text-caption tabular-nums text-fg-secondary">{fmtUsd(total)}</span>
            </span>
            {grand.length > 0 && (
              <div className="flex flex-1 flex-wrap gap-1">
                {grand.map((g) => (
                  <span key={g.id} className="flex min-w-16 flex-col justify-end rounded-xs bg-surface/70 p-1.5 transition-[flex-grow] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none" style={{ flexGrow: Math.max(0.01, rollup(g)), flexBasis: 0 }}>
                    <span className="truncate text-micro-emphasis text-fg-secondary" title={g.name}>{g.name}</span>
                    <span className="text-micro-emphasis font-normal tabular-nums text-fg-tertiary">{fmtUsd(rollup(g))}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------- AgentSwimlanes */

export interface LaneTask {
  id: string;
  label: string;
  start: number;
  duration: number;
  status?: "ok" | "running" | "error";
  /** Lane id this task hands off to when it ends. */
  handoffTo?: string;
}

export interface Lane {
  id: string;
  agent: string;
  tasks: LaneTask[];
}

export interface AgentSwimlanesProps {
  lanes: Lane[];
  className?: string;
}

/**
 * AgentSwimlanes: several agents working in parallel, each in its own lane,
 * with hand-offs drawn as a short arrow into the next lane.
 */
export function AgentSwimlanes({ lanes, className }: AgentSwimlanesProps) {
  const total = Math.max(1, ...lanes.flatMap((l) => l.tasks.map((t) => t.start + t.duration)));
  const laneIndex = new Map(lanes.map((l, i) => [l.id, i]));
  const ROW = 44;
  return (
    <Frame title="Agents in parallel" meta={`${lanes.length} lanes · ${fmtMs(total)}`} className={className} panelClassName="overflow-x-auto p-4">
      <div className="relative min-w-lg">
        {lanes.map((l, i) => (
          <div key={l.id} className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-3" style={{ height: ROW }}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="grid size-6 shrink-0 place-items-center rounded-item bg-accent-600/12 text-action-tertiary-fg"><BotIcon className="size-3.5" aria-hidden /></span>
              <span className="truncate text-caption-strong text-fg" title={l.agent}>{l.agent}</span>
            </span>
            <span className={cx("relative h-full", i < lanes.length - 1 && "border-b border-dashed border-line")}>
              {l.tasks.map((t) => (
                <span
                  key={t.id}
                  title={`${t.label}: ${fmtMs(t.duration)}`}
                  className={cx(
                    "absolute top-2 bottom-2 flex min-w-6 items-center overflow-hidden rounded-md px-2 text-caption-strong whitespace-nowrap",
                    t.status === "error" ? "bg-status-danger text-status-danger-fg" : t.status === "running" ? "animate-pulse bg-accent-600/20 text-action-tertiary-fg motion-reduce:animate-none" : "bg-accent-600/12 text-action-tertiary-fg",
                  )}
                  style={{ left: `${(t.start / total) * 100}%`, width: `${(t.duration / total) * 100}%` }}
                >
                  <span className="truncate">{t.label}</span>
                </span>
              ))}
            </span>
          </div>
        ))}
        <svg aria-hidden className="pointer-events-none absolute inset-y-0 end-0 h-full overflow-visible" style={{ left: "calc(8rem + 0.75rem)", width: "calc(100% - 8.75rem)" }}>
          {lanes.flatMap((l, i) =>
            l.tasks.filter((t) => t.handoffTo && laneIndex.has(t.handoffTo)).map((t) => {
              const j = laneIndex.get(t.handoffTo!)!;
              const x = `${((t.start + t.duration) / total) * 100}%`;
              const y1 = i * ROW + ROW / 2;
              const y2 = j * ROW + ROW / 2;
              return (
                <g key={`${t.id}-h`} className="text-icon-tertiary">
                  <line x1={x} x2={x} y1={y1} y2={y2 + (y2 > y1 ? -8 : 8)} stroke="currentColor" strokeWidth={1.5} strokeDasharray="3 3" />
                  <circle cx={x} cy={y2 + (y2 > y1 ? -8 : 8)} r={2.5} fill="currentColor" />
                </g>
              );
            }),
          )}
        </svg>
      </div>
    </Frame>
  );
}

/* --------------------------------------------------------------- RunConsole */

export interface ConsoleStep {
  id: string;
  label: string;
  status: "ok" | "running" | "error" | "queued";
  duration?: number;
}

export interface RunConsoleProps {
  steps: ConsoleStep[];
  log: string[];
  /** Rows of output data; keys become columns. */
  data?: Record<string, ReactNode>[];
  defaultTab?: "steps" | "log" | "data";
  className?: string;
}

/**
 * RunConsole: a workflow run under its canvas: the steps, the log and the
 * output data, in three tabs with a sliding indicator.
 */
export function RunConsole({ steps, log, data = [], defaultTab = "steps", className }: RunConsoleProps) {
  const [tab, setTab] = useState(defaultTab);
  const cols = Object.keys(data[0] ?? {});
  const failed = steps.some((s) => s.status === "error");
  const running = steps.some((s) => s.status === "running");
  return (
    <Frame
      title="Run"
      meta={failed ? "Stopped with an error" : running ? "Running" : "Finished"}
      className={className}
      panelClassName="flex flex-col"
      action={
        <SegmentedControl aria-label="Run views" variant="plain" selectedKeys={[tab]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTab(v as "steps" | "log" | "data"); }}>
          <SegmentedControlItem id="steps">Steps</SegmentedControlItem>
          <SegmentedControlItem id="log">Log</SegmentedControlItem>
          <SegmentedControlItem id="data">Data</SegmentedControlItem>
        </SegmentedControl>
      }
    >
      <div key={tab} className="max-h-72 min-h-40 animate-reveal overflow-auto">
        {tab === "steps" && (
          <ol className="flex flex-col p-2">
            {steps.map((s, i) => (
              <li key={s.id} className={cx("flex min-w-0 items-center gap-3 rounded-item px-2 py-2", EASE_COLOR, WASH)}>
                <span className="w-5 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{i + 1}</span>
                <span className="grid size-5 shrink-0 place-items-center">
                  {s.status === "running" ? <Spinner size="sm" aria-hidden className="size-3.5" /> : s.status === "ok" ? <CheckIcon className="size-4 text-status-success-fg" aria-hidden /> : s.status === "error" ? <AlertCircleSolidIcon className="size-4 text-status-danger-fg" aria-hidden /> : <StatusDot color="gray" />}
                </span>
                <span className={cx("min-w-0 flex-1 truncate text-body-sm", s.status === "queued" ? "text-fg-tertiary" : "text-fg")} title={s.label}>{s.label}</span>
                <span className="shrink-0 text-caption tabular-nums text-fg-tertiary">{s.duration != null ? fmtMs(s.duration) : ""}</span>
              </li>
            ))}
          </ol>
        )}
        {tab === "log" && (
          <pre className="m-0 p-4 font-mono text-caption leading-5 whitespace-pre-wrap text-fg-secondary">
            {log.map((l, i) => (
              <span key={i} className={cx("block", /error|fail/i.test(l) && "text-status-danger-text")}>
                <span className="me-3 inline-block w-6 text-end text-fg-tertiary select-none">{i + 1}</span>{l}
              </span>
            ))}
          </pre>
        )}
        {tab === "data" && (
          cols.length === 0 ? <p className="p-8 text-center text-body-sm text-fg-tertiary">No output yet.</p> : (
            <table className="w-full text-start text-caption">
              <thead className="sticky top-0 bg-surface"><tr>{cols.map((c) => <th key={c} className="border-b border-line px-4 py-2 text-start font-medium text-fg-tertiary">{c}</th>)}</tr></thead>
              <tbody>{data.map((r, i) => <tr key={i} className={cx(EASE_COLOR, WASH)}>{cols.map((c) => <td key={c} className="max-w-48 truncate border-b border-line px-4 py-2 text-fg">{r[c]}</td>)}</tr>)}</tbody>
            </table>
          )
        )}
      </div>
    </Frame>
  );
}

/* ----------------------------------------------------------------- ShellLog */

export interface ShellCommand {
  command: string;
  output: string[];
  /** Exit code once finished; leave out while it's running. */
  exitCode?: number;
  duration?: number;
}

export interface ShellLogProps {
  commands: ShellCommand[];
  /** Reveal output lines one by one (every 90ms) for the last command. */
  stream?: boolean;
  /** The working folder, shown in the head. */
  cwd?: string;
  /** Shows Stop while a command runs. */
  onStop?: () => void;
  /** Output longer than this folds to its last 4 lines. Default 5. */
  foldAfter?: number;
  className?: string;
}

/**
 * ShellLog: shell commands the agent runs, with their output as it streams
 * in. Each command folds; the exit code shows as a green or red chip, and the
 * view keeps to the bottom while new lines arrive.
 */
export function ShellLog({ commands, stream = true, cwd, onStop, foldAfter = 5, className }: ShellLogProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);
  const lastIdx = commands.length - 1;
  const last = commands[lastIdx];
  const [lines, setLines] = useState(stream ? 0 : (last?.output.length ?? 0));
  const [closed, setClosed] = useState<Set<number>>(new Set());
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!stream || !last) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setLines(last.output.length); return; }
    setLines(0);
    const id = window.setInterval(() => setLines((n) => { if (n >= last.output.length) { window.clearInterval(id); return n; } return n + 1; }), 90);
    return () => window.clearInterval(id);
  }, [stream, last]);
  useEffect(() => { if (stream) revealInBox(end.current); }, [lines, stream]);
  const toggle = (i: number) => setClosed((c) => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const lastDone = !last || (lines >= last.output.length && last.exitCode != null);
  const failed = commands.some((c, i) => (i !== lastIdx || lastDone) && c.exitCode != null && c.exitCode !== 0);
  const state = !lastDone ? "Running" : failed ? "Failed" : "Done";
  const copy = async () => {
    const all = commands.map((c) => [`$ ${c.command}`, ...c.output].join("\n")).join("\n");
    try { await navigator.clipboard?.writeText(all); } catch { /* clipboard may be blocked */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <Frame
      title={<span className="flex items-center gap-2"><TerminalIcon className="size-4 text-icon-tertiary" aria-hidden />Terminal</span>}
      meta={
        <span className="flex min-w-0 items-center gap-1.5">
          {cwd && <span className="min-w-0 truncate font-mono" title={cwd}>{cwd}</span>}
          {cwd && <span aria-hidden>·</span>}
          <span key={state} className={cx("flex shrink-0 animate-reveal items-center gap-1", state === "Failed" ? "text-status-danger-text" : state === "Done" ? "text-status-success-text" : "text-fg-accent")} aria-live="polite">
            <StatusDot color={state === "Failed" ? TONE_DOT.danger : state === "Done" ? TONE_DOT.success : TONE_DOT.accent} pulse={state === "Running"} />
            {state}
          </span>
        </span>
      }
      action={
        <span className="flex items-center gap-1">
          {onStop && !lastDone && <Button size="xs" variant="secondary" leadingIcon={StopSolidIcon} onPress={onStop}>Stop</Button>}
          <IconButton variant="ghost" size="sm" icon={copied ? CopiedTick : CopyIcon} aria-label={copied ? "Copied" : "Copy output"} onClick={copy} className={copied ? "text-status-success-fg" : undefined} />
        </span>
      }
      className={className}
      panelClassName="max-h-[28rem] overflow-auto bg-[color-mix(in_oklch,var(--ds-color-text-primary)_3%,var(--ds-color-bg-surface))]"
    >
      <div className="flex flex-col p-2 font-mono text-caption leading-5" role="log" aria-live="polite">
        {commands.map((c, i) => {
          const shown = i === lastIdx ? c.output.slice(0, lines) : c.output;
          const finished = i !== lastIdx || lines >= c.output.length;
          const open = !closed.has(i);
          return (
            <div key={i} className="min-w-0">
              <div className="flex w-full min-w-0 items-center gap-2 px-1 py-0.5">
                <IconButton variant="ghost" size="sm" icon={ChevronDownIcon} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} output of ${c.command}`} onClick={() => toggle(i)} className={cx("[&>svg]:transition-transform [&>svg]:duration-(--ds-motion-duration-move)", !open && "[&>svg]:-rotate-90")} />
                <span className="shrink-0 text-action-tertiary-fg">$</span>
                <span className="min-w-0 flex-1 truncate text-fg" title={c.command}>{c.command}</span>
                {finished && c.exitCode != null ? (
                  c.exitCode === 0
                    ? <CheckIcon className="size-4 shrink-0 animate-reveal text-status-success-fg" aria-label="Exit 0" />
                    : <Chip variant="compact" color="rose" className="animate-reveal font-mono">exit {c.exitCode}</Chip>
                ) : !finished || c.exitCode == null ? <Spinner size="sm" aria-label="Running" className="size-3.5 shrink-0" /> : null}
                {finished && c.duration != null && <span className="shrink-0 text-fg-tertiary">{fmtMs(c.duration)}</span>}
              </div>
              {open && shown.length > 0 && (() => {
                // Long output folds to its last 4 lines behind "Show N more lines".
                const fold = shown.length > foldAfter && !expanded.has(i);
                const hidden = fold ? shown.length - 4 : 0;
                return (
                  <div className="ms-8 border-s border-line ps-3 pb-1 text-fg-secondary">
                    {fold && (
                      <Button size="xs" variant="tertiary" className="-ms-2 my-0.5 font-sans" onPress={() => setExpanded((e) => new Set(e).add(i))}>
                        Show {hidden} more {hidden === 1 ? "line" : "lines"}
                      </Button>
                    )}
                    {shown.slice(hidden).map((l, j) => <span key={j + hidden} className={cx("block break-all", i === lastIdx && "animate-reveal", /✗|\bfail(ed|ure)?\b|(?<!\b0 )\berrors?\b/i.test(l) && "text-status-danger-fg")}>{l || " "}</span>)}
                  </div>
                );
              })()}
            </div>
          );
        })}
        <div ref={end} />
      </div>
    </Frame>
  );
}
