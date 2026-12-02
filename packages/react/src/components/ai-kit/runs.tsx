"use client";
// Agent operations: runs, their steps and their agents.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiErrorWarningFill, RiRobot2Line, RiTerminalBoxLine, RiToolsLine,
  RiChat3Line, RiTimeLine, RiUserLine,
} from "@remixicon/react";
import { Spinner } from "../spinner/spinner";
import { cx } from "../../utils/cx";
import { Dot, EASE_COLOR, EASE_MOVE, Frame, ToneChip, WASH, fmtMs, fmtTokens, fmtUsd, type Tone } from "./shared";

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
  if (status === "done") return <RiCheckLine className="size-4 text-status-success-fg" aria-hidden />;
  if (status === "failed") return <RiErrorWarningFill className="size-4 text-status-danger-fg" aria-hidden />;
  return <Dot tone={STATUS[status].tone} pulse={status === "needs-you"} />;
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
}

export interface RunInboxProps {
  runs: InboxRun[];
  onOpen?: (id: string) => void;
  className?: string;
}

type InboxFilter = "all" | "needs-you" | "running" | "done";

/**
 * RunInbox: every run that needs you, is running or is done, in one list.
 * The filter tabs slide; runs that need you sort first and pulse.
 */
export function RunInbox({ runs, onOpen, className }: RunInboxProps) {
  const [filter, setFilter] = useState<InboxFilter>("all");
  const tabs = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>(`[data-key="${filter}"]`);
    if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth });
  }, [filter]);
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
        <div ref={tabs} role="tablist" aria-label="Filter runs" className="relative flex rounded-control-sm bg-sunken p-0.5">
          {box && <span aria-hidden className={cx("absolute top-0.5 bottom-0.5 left-0 rounded-[calc(var(--radius-control-sm)-2px)] bg-surface shadow-raised", EASE_MOVE)} style={{ transform: `translateX(${box.x}px)`, width: box.w }} />}
          {(["all", "needs-you", "running", "done"] as const).map((f) => (
            <button key={f} type="button" role="tab" data-key={f} aria-selected={filter === f} onClick={() => setFilter(f)} className={cx("relative z-10 cursor-pointer rounded-[calc(var(--radius-control-sm)-2px)] px-2.5 py-1 text-caption-strong whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, filter === f ? "text-fg" : "text-fg-tertiary hover:text-fg")}>
              {f === "all" ? "All" : STATUS[f].label}
              <span className="ms-1 tabular-nums text-fg-tertiary">{count(f)}</span>
            </button>
          ))}
        </div>
      }
    >
      <ul className="flex flex-col divide-y divide-line" aria-label="Runs">
        {list.length === 0 && <li className="px-4 py-10 text-center text-body-sm text-fg-tertiary">Nothing here.</li>}
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => onOpen?.(r.id)} className={cx("flex w-full min-w-0 cursor-pointer items-center gap-3 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:ring-inset", EASE_COLOR, WASH)}>
              <span className="grid size-5 shrink-0 place-items-center"><StatusIcon status={r.status} /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body-sm-strong text-fg" title={r.title}>{r.title}</span>
                <span className="truncate text-caption text-fg-tertiary" title={r.detail}>{r.agent}{r.detail ? ` · ${r.detail}` : ""}</span>
              </span>
              <ToneChip tone={STATUS[r.status].tone} className="max-sm:hidden">{STATUS[r.status].label}</ToneChip>
              <span className="w-14 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{r.when}</span>
            </button>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/* ------------------------------------------------------------- StepTimeline */

export type StepKind = "model" | "tool" | "human" | "wait";

export interface TimelineStep {
  id: string;
  label: string;
  kind: StepKind;
  /** Milliseconds from the start of the run. */
  start: number;
  duration: number;
  tokens?: number;
  status?: "ok" | "error" | "running";
}

export interface StepTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

const KIND: Record<StepKind, { label: string; bar: string; icon: typeof RiRobot2Line }> = {
  model: { label: "Model", bar: "bg-accent-600", icon: RiRobot2Line },
  tool: { label: "Tool", bar: "bg-chart-4", icon: RiToolsLine },
  human: { label: "You", bar: "bg-status-warning-solid", icon: RiUserLine },
  wait: { label: "Wait", bar: "bg-icon-tertiary/50", icon: RiTimeLine },
};

/**
 * StepTimeline: every model and tool step of a run on one time axis. Hover a
 * bar for its timing; the legend names each kind of step.
 */
export function StepTimeline({ steps, className }: StepTimelineProps) {
  const total = Math.max(1, ...steps.map((s) => s.start + s.duration));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const [hover, setHover] = useState<string | null>(null);
  return (
    <Frame
      title="Run timeline"
      meta={`${steps.length} steps · ${fmtMs(total)}`}
      className={className}
      panelClassName="flex flex-col gap-3 p-4"
      action={
        <div className="hidden flex-wrap gap-3 sm:flex">
          {(Object.keys(KIND) as StepKind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5 text-caption text-fg-tertiary"><span className={cx("size-2 rounded-full", KIND[k].bar)} />{KIND[k].label}</span>
          ))}
        </div>
      }
    >
      <div className="relative ms-[9.5rem] h-4 text-caption text-fg-tertiary max-sm:ms-24" aria-hidden>
        {ticks.map((t) => (
          <span key={t} className="absolute -translate-x-1/2 tabular-nums first:translate-x-0 last:-translate-x-full" style={{ left: `${t * 100}%` }}>{fmtMs(total * t)}</span>
        ))}
      </div>
      <ol className="flex flex-col gap-1" aria-label="Steps">
        {steps.map((s) => {
          const K = KIND[s.kind];
          return (
            <li key={s.id} className={cx("grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-2 rounded-item py-1 pe-1 max-sm:grid-cols-[5.5rem_minmax(0,1fr)]", EASE_COLOR, hover === s.id && "bg-[color-mix(in_oklch,var(--ds-color-text-primary)_4%,transparent)]")} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}>
              <span className="flex min-w-0 items-center gap-1.5 ps-1">
                <K.icon className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden />
                <span className="truncate text-caption text-fg-secondary" title={s.label}>{s.label}</span>
              </span>
              <span className="relative h-5">
                <span className="absolute inset-y-[9px] start-0 end-0 rounded-full bg-muted" aria-hidden />
                <span
                  className={cx("absolute inset-y-0.5 min-w-1.5 rounded-sm", K.bar, s.status === "error" && "bg-status-danger-solid", s.status === "running" && "animate-pulse motion-reduce:animate-none")}
                  style={{ left: `${(s.start / total) * 100}%`, width: `${(s.duration / total) * 100}%` }}
                  title={`${s.label}: ${fmtMs(s.duration)}${s.tokens ? ` · ${fmtTokens(s.tokens)} tokens` : ""}`}
                />
                {hover === s.id && (
                  <span className="pointer-events-none absolute -top-1 z-10 -translate-y-full animate-reveal rounded-item bg-fg px-2 py-1 text-caption whitespace-nowrap text-surface shadow-raised" style={{ left: `min(${(s.start / total) * 100}%, calc(100% - 8rem))` }}>
                    {fmtMs(s.duration)}{s.tokens ? ` · ${fmtTokens(s.tokens)} tok` : ""}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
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
}

export interface SpanWaterfallProps {
  spans: Span[];
  className?: string;
}

/**
 * SpanWaterfall: one run as a waterfall of nested spans, with latency and
 * tokens. Collapse a branch to hide its children; the slowest span is
 * marked so it's the first thing you see.
 */
export function SpanWaterfall({ spans, className }: SpanWaterfallProps) {
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const total = Math.max(1, ...spans.map((s) => s.start + s.duration));
  const parents = new Set(spans.map((s) => s.parent));
  // Mark the slowest leaf: the root always "wins" otherwise and tells you nothing.
  const slowest = spans.filter((s) => !parents.has(s.id)).reduce<Span | undefined>((a, s) => (!a || s.duration > a.duration ? s : a), undefined)?.id;
  const children = useMemo(() => {
    const m = new Map<string | undefined, Span[]>();
    spans.forEach((s) => m.set(s.parent, [...(m.get(s.parent) ?? []), s]));
    return m;
  }, [spans]);
  const rows: { s: Span; depth: number }[] = [];
  const walk = (parent: string | undefined, depth: number) => {
    for (const s of children.get(parent) ?? []) {
      rows.push({ s, depth });
      if (!closed.has(s.id)) walk(s.id, depth + 1);
    }
  };
  walk(undefined, 0);
  const toggle = (id: string) => setClosed((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <Frame title="Trace" meta={`${spans.length} spans · ${fmtMs(total)} total`} className={className} panelClassName="overflow-x-auto">
      <div role="treegrid" aria-label="Spans" className="min-w-xl">
        <div role="row" className="grid grid-cols-[minmax(0,15rem)_4.5rem_4rem_minmax(0,1fr)] gap-3 border-b border-line px-4 py-2 text-caption text-fg-tertiary">
          <span role="columnheader">Span</span><span role="columnheader" className="text-end">Latency</span><span role="columnheader" className="text-end">Tokens</span><span role="columnheader">Timeline</span>
        </div>
        {rows.map(({ s, depth }) => {
          const kids = (children.get(s.id) ?? []).length;
          return (
            <div role="row" key={s.id} aria-level={depth + 1} className={cx("grid grid-cols-[minmax(0,15rem)_4.5rem_4rem_minmax(0,1fr)] items-center gap-3 px-4 py-1.5", EASE_COLOR, WASH)}>
              <span role="gridcell" className="flex min-w-0 items-center gap-1" style={{ paddingInlineStart: depth * 14 }}>
                {kids ? (
                  <button type="button" aria-expanded={!closed.has(s.id)} aria-label={`${closed.has(s.id) ? "Expand" : "Collapse"} ${s.name}`} onClick={() => toggle(s.id)} className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-chip text-icon-tertiary hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                    <RiArrowRightSLine className={cx("size-4", EASE_MOVE, !closed.has(s.id) && "rotate-90")} aria-hidden />
                  </button>
                ) : <span className="size-5 shrink-0" />}
                <span className={cx("truncate font-mono text-caption", s.error ? "text-status-danger-fg" : "text-fg")} title={s.name}>{s.name}</span>
                {s.id === slowest && <ToneChip tone="warning" className="ms-1 px-1 py-0 text-micro-emphasis">slowest</ToneChip>}
              </span>
              <span role="gridcell" className="text-end text-caption tabular-nums text-fg-secondary">{fmtMs(s.duration)}</span>
              <span role="gridcell" className="text-end text-caption tabular-nums text-fg-tertiary">{s.tokens ? fmtTokens(s.tokens) : "–"}</span>
              <span role="gridcell" className="relative h-4">
                <span className={cx("absolute inset-y-0.5 min-w-1 rounded-xs", s.error ? "bg-status-danger-solid" : depth === 0 ? "bg-accent-600" : "bg-accent-600/55")} style={{ left: `${(s.start / total) * 100}%`, width: `${(s.duration / total) * 100}%` }} />
              </span>
            </div>
          );
        })}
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
  className?: string;
}

const rollup = (n: AgentNode): number => n.cost + (n.children ?? []).reduce((a, c) => a + rollup(c), 0);

function AgentRow({ node, depth, open, onToggle }: { node: AgentNode; depth: number; open: Set<string>; onToggle: (id: string) => void }) {
  const kids = node.children ?? [];
  const isOpen = open.has(node.id);
  const total = rollup(node);
  return (
    <li className="min-w-0">
      <div className={cx("flex min-w-0 items-center gap-2 rounded-item py-1.5 pe-2", EASE_COLOR, WASH)} style={{ paddingInlineStart: 8 + depth * 20 }}>
        {kids.length ? (
          <button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? "Collapse" : "Expand"} ${node.name}`} onClick={() => onToggle(node.id)} className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-chip text-icon-tertiary hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <RiArrowRightSLine className={cx("size-4", EASE_MOVE, isOpen && "rotate-90")} aria-hidden />
          </button>
        ) : <span className="size-5 shrink-0" />}
        <span className={cx("grid size-7 shrink-0 place-items-center rounded-item", depth === 0 ? "bg-accent-600 text-on-action" : "bg-accent-600/12 text-action-tertiary-fg")}><RiRobot2Line className="size-4" aria-hidden /></span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body-sm-strong text-fg" title={node.name}>{node.name}</span>
          {node.role && <span className="truncate text-caption text-fg-tertiary">{node.role}</span>}
        </span>
        <span className="grid size-5 shrink-0 place-items-center"><StatusIcon status={node.status} /></span>
        <span className="w-16 shrink-0 text-end text-caption-strong tabular-nums text-fg" title={kids.length ? `Own ${fmtUsd(node.cost)}, branch ${fmtUsd(total)}` : undefined}>{fmtUsd(total)}</span>
      </div>
      {kids.length > 0 && (
        <div className={cx("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
          <ul className="relative min-h-0 overflow-hidden">
            <span aria-hidden className="absolute top-0 bottom-3 w-px bg-line" style={{ insetInlineStart: 18 + depth * 20 }} />
            {kids.map((c) => <AgentRow key={c.id} node={c} depth={depth + 1} open={open} onToggle={onToggle} />)}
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
export function AgentHierarchy({ root, className }: AgentHierarchyProps) {
  const all = useMemo(() => {
    const ids: string[] = [];
    const walk = (n: AgentNode) => { ids.push(n.id); (n.children ?? []).forEach(walk); };
    walk(root);
    return ids;
  }, [root]);
  const [open, setOpen] = useState<Set<string>>(() => new Set(all));
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <Frame title="Agents" meta={`${all.length} agents · ${fmtUsd(rollup(root))} total`} className={className} panelClassName="p-2">
      <ul aria-label="Agent tree"><AgentRow node={root} depth={0} open={open} onToggle={toggle} /></ul>
    </Frame>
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
              <span className="grid size-6 shrink-0 place-items-center rounded-item bg-accent-600/12 text-action-tertiary-fg"><RiRobot2Line className="size-3.5" aria-hidden /></span>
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
  const bar = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-key="${tab}"]`);
    if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth });
  }, [tab]);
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
        <div ref={bar} role="tablist" aria-label="Run views" className="relative flex gap-1">
          {box && <span aria-hidden className={cx("absolute -bottom-2.5 left-0 h-0.5 rounded-full bg-accent-600", EASE_MOVE)} style={{ transform: `translateX(${box.x}px)`, width: box.w }} />}
          {(["steps", "log", "data"] as const).map((t) => (
            <button key={t} type="button" role="tab" data-key={t} aria-selected={tab === t} onClick={() => setTab(t)} className={cx("cursor-pointer rounded-item px-2 py-1 text-caption-strong capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, tab === t ? "text-fg" : "text-fg-tertiary hover:text-fg")}>
              {t}
            </button>
          ))}
        </div>
      }
    >
      <div key={tab} className="max-h-72 min-h-40 animate-reveal overflow-auto">
        {tab === "steps" && (
          <ol className="flex flex-col p-2">
            {steps.map((s, i) => (
              <li key={s.id} className={cx("flex min-w-0 items-center gap-3 rounded-item px-2 py-2", EASE_COLOR, WASH)}>
                <span className="w-5 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{i + 1}</span>
                <span className="grid size-5 shrink-0 place-items-center">
                  {s.status === "running" ? <Spinner size="sm" aria-hidden className="size-3.5" /> : s.status === "ok" ? <RiCheckLine className="size-4 text-status-success-fg" aria-hidden /> : s.status === "error" ? <RiErrorWarningFill className="size-4 text-status-danger-fg" aria-hidden /> : <Dot />}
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
              <span key={i} className={cx("block", /error|fail/i.test(l) && "text-status-danger-fg")}>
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
  className?: string;
}

/**
 * ShellLog: shell commands the agent runs, with their output as it streams
 * in. Each command folds; the exit code shows as a green or red chip, and the
 * view keeps to the bottom while new lines arrive.
 */
export function ShellLog({ commands, stream = true, className }: ShellLogProps) {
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
  useEffect(() => { end.current?.scrollIntoView?.({ block: "nearest" }); }, [lines]);
  const toggle = (i: number) => setClosed((c) => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  return (
    <Frame title={<span className="flex items-center gap-2"><RiTerminalBoxLine className="size-4 text-icon-tertiary" aria-hidden />Terminal</span>} meta={`${commands.length} commands`} className={className} panelClassName="max-h-80 overflow-auto bg-[color-mix(in_oklch,var(--ds-color-text-primary)_3%,var(--ds-color-bg-surface))]">
      <div className="flex flex-col p-2 font-mono text-caption leading-5" role="log" aria-live="polite">
        {commands.map((c, i) => {
          const shown = i === lastIdx ? c.output.slice(0, lines) : c.output;
          const finished = i !== lastIdx || lines >= c.output.length;
          const open = !closed.has(i);
          return (
            <div key={i} className="min-w-0">
              <button type="button" aria-expanded={open} onClick={() => toggle(i)} className={cx("flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-item px-2 py-1 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH)}>
                <RiArrowDownSLine className={cx("size-4 shrink-0 text-icon-tertiary", EASE_MOVE, !open && "-rotate-90")} aria-hidden />
                <span className="shrink-0 text-action-tertiary-fg">$</span>
                <span className="min-w-0 flex-1 truncate text-fg" title={c.command}>{c.command}</span>
                {finished && c.exitCode != null ? (
                  <span className={cx("shrink-0 rounded-chip px-1.5 text-micro-emphasis", c.exitCode === 0 ? "bg-status-success text-status-success-fg" : "bg-status-danger text-status-danger-fg")}>exit {c.exitCode}</span>
                ) : !finished || c.exitCode == null ? <Spinner size="sm" aria-label="Running" className="size-3.5 shrink-0" /> : null}
                {finished && c.duration != null && <span className="shrink-0 text-fg-tertiary">{fmtMs(c.duration)}</span>}
              </button>
              {open && shown.length > 0 && (
                <div className="ms-8 border-s border-line ps-3 pb-1 text-fg-secondary">
                  {shown.map((l, j) => <span key={j} className={cx("block break-all", i === lastIdx && "animate-reveal", /error|failed|✗/i.test(l) && "text-status-danger-fg")}>{l || " "}</span>)}
                </div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>
    </Frame>
  );
}
