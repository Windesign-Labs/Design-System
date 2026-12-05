"use client";
// Chat blocks: what the agent is doing, which model runs it, what it may do and what it costs.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  RiCheckLine, RiCloseLine, RiErrorWarningFill, RiFlashlightLine, RiLockLine, RiPauseFill, RiPlayFill,
  RiShieldKeyholeLine, RiSparkling2Line,
} from "@remixicon/react";
import { Button } from "../button/button";
import { Spinner } from "../spinner/spinner";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Chip } from "../badges/chip";
import { StatusDot } from "../status-dot/status-dot";
import { Meter } from "../meter/meter";
import { Switch } from "../switch/switch";
import { RadioCard } from "../radio/radio-card";
import { RadioGroup } from "../radio/radio";
import { cx } from "../../utils/cx";
import {EASE_COLOR, EASE_MOVE, Frame, WASH, fmtTokens, fmtUsd, TONE_CHIP, TONE_DOT } from "./shared";

/* ------------------------------------------------------------- ActivityPill */

export type ActivityState = "running" | "done" | "error" | "paused";

export interface ActivityPillProps {
  /** What the agent is doing right now, e.g. "Reading 4 files". */
  activity: string;
  state?: ActivityState;
  /** When the run started; shows a live elapsed timer. */
  startedAt?: number;
  /** "pill" hugs its words and resizes as they change; "bar" spans its row with a live line under it. */
  variant?: "pill" | "bar";
  /** A button that rides along, e.g. Stop or View. */
  action?: ReactNode;
  className?: string;
}

const elapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`;
};

/**
 * ActivityPill: one live line for what the agent is doing now. The line
 * cross-fades as the activity changes and the pill eases to the new width;
 * a timer counts while it runs and it can carry a button. The Bar variant
 * spans its row with a live line along the bottom.
 */
// reuse-ok: a composite named for its job, built from base components.
export function ActivityPill({ activity, state = "running", startedAt, variant = "pill", action, className }: ActivityPillProps) {
  const [now, setNow] = useState(() => Date.now());
  const [label, setLabel] = useState(activity);
  const [fade, setFade] = useState(false);
  const measure = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    if (state !== "running" || !startedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state, startedAt]);
  useEffect(() => {
    if (activity === label) return;
    setFade(true);
    const t = window.setTimeout(() => { setLabel(activity); setFade(false); }, 160);
    return () => window.clearTimeout(t);
  }, [activity, label]);
  // The pill eases to the width of the next line, measured off-screen.
  useLayoutEffect(() => {
    const el = measure.current;
    if (variant !== "pill" || !el) return;
    // Round up: a box a fraction narrower than its text shows an ellipsis.
    const fit = () => setWidth(Math.ceil(el.getBoundingClientRect().width) + 1);
    fit();
    // Fonts can arrive after the first measure; follow the measured line.
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activity, variant]);
  const icon =
    state === "running" ? <Spinner size="sm" aria-hidden className="size-3.5" />
    : state === "done" ? <RiCheckLine className="size-4 text-status-success-fg" aria-hidden />
    : state === "error" ? <RiErrorWarningFill className="size-4 text-status-danger-fg" aria-hidden />
    : <RiPauseFill className="size-4 text-status-warning-fg" aria-hidden />;
  const bar = variant === "bar";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx(
        "relative flex min-w-0 items-center gap-2 overflow-hidden border border-line bg-surface shadow-raised",
        bar ? "h-10 w-full rounded-control-md ps-3 pe-2" : "inline-flex h-8 max-w-full rounded-control-sm ps-2.5 pe-3",
        action && !bar && "pe-1",
        className,
      )}
    >
      <span className="grid size-4 shrink-0 place-items-center">{icon}</span>
      <span
        className={cx("relative min-w-0 overflow-hidden", bar ? "flex-1" : "transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none")}
        style={!bar && width != null ? { width } : undefined}
      >
        {!bar && <span ref={measure} aria-hidden className="invisible absolute whitespace-nowrap text-body-sm">{activity}</span>}
        <span className={cx("block truncate text-body-sm text-fg transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none", fade ? "opacity-0 blur-[2px]" : "opacity-100")} title={label}>
          {label}
        </span>
      </span>
      {startedAt && <span className="shrink-0 text-caption tabular-nums text-fg-tertiary">{elapsed(now - startedAt)}</span>}
      {action && <span className="flex shrink-0 items-center">{action}</span>}
      {bar && state === "running" && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-accent-600/15">
          <span className="block h-full w-1/3 animate-progress-indeterminate rounded-full bg-accent-600" />
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- ModelSelect */

export interface ModelOption {
  id: string;
  name: string;
  note?: string;
  /** 1 to 5 for each. */
  speed: number;
  quality: number;
  cost: number;
}

export type Effort = "low" | "medium" | "high";

export interface ModelSelectProps {
  models?: ModelOption[];
  value?: string;
  onChange?: (id: string) => void;
  effort?: Effort;
  onEffortChange?: (e: Effort) => void;
  className?: string;
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: "swift", name: "Swift", note: "Quick answers and edits", speed: 5, quality: 3, cost: 1 },
  { id: "balanced", name: "Balanced", note: "Everyday work", speed: 4, quality: 4, cost: 2 },
  { id: "deep", name: "Deep", note: "Hard problems and long tasks", speed: 2, quality: 5, cost: 4 },
];

function Pips({ value, label, tone }: { value: number; label: string; tone: "accent" | "warning" }) {
  return (
    <span className="flex items-center gap-1.5" aria-label={`${label} ${value} of 5`}>
      <span className="w-12 text-caption text-fg-tertiary">{label}</span>
      <span className="flex gap-0.5" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={cx("h-1.5 w-2.5 rounded-full", i <= value ? (tone === "accent" ? "bg-accent-600" : "bg-status-warning-solid") : "bg-muted")} />
        ))}
      </span>
    </span>
  );
}

/**
 * ModelSelect: pick a model by speed, quality and cost, and set how hard it
 * thinks. Each option shows its three ratings, so the trade-off is visible
 * before you choose.
 */
// reuse-ok: a composite named for its job, built from base components.
export function ModelSelect({ models = DEFAULT_MODELS, value, onChange, effort, onEffortChange, className }: ModelSelectProps) {
  const [own, setOwn] = useState(value ?? models[0]?.id ?? "");
  const [ownEffort, setOwnEffort] = useState<Effort>(effort ?? "medium");
  const cur = value ?? own;
  const eff = effort ?? ownEffort;
  return (
    <Frame title="Model" meta="Pick by speed, quality and cost" className={className} panelClassName="flex flex-col gap-1 p-2">
      <RadioGroup aria-label="Model" value={cur} onChange={(v) => { setOwn(v); onChange?.(v); }} className="gap-1.5">
        {models.map((m) => (
          <RadioCard
            key={m.id}
            value={m.id}
            title={m.name}
            description={m.note}
            extra={
              <span className="hidden flex-col gap-0.5 sm:flex">
                <Pips value={m.speed} label="Speed" tone="accent" />
                <Pips value={m.quality} label="Quality" tone="accent" />
                <Pips value={m.cost} label="Cost" tone="warning" />
              </span>
            }
          />
        ))}
      </RadioGroup>
      <div className="mt-1 flex flex-wrap items-center gap-3 border-t border-line px-3 pt-3 pb-1">
        <span className="flex items-center gap-1.5 text-caption-strong text-fg-secondary"><RiFlashlightLine className="size-4 text-icon-tertiary" aria-hidden />Thinking effort</span>
        <SegmentedControl className="ms-auto" aria-label="Thinking effort" selectedKeys={[eff]} onSelectionChange={(k) => { const v = [...k][0] as Effort | undefined; if (v) { setOwnEffort(v); onEffortChange?.(v); } }}>
          <SegmentedControlItem id="low">Low</SegmentedControlItem>
          <SegmentedControlItem id="medium">Medium</SegmentedControlItem>
          <SegmentedControlItem id="high">High</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </Frame>
  );
}

/* ---------------------------------------------------------- ApprovalRequest */

export type ApprovalDecision = "deny" | "once" | "always";

export interface ApprovalRequestProps {
  /** Who is asking. Default "The agent". */
  actor?: string;
  /** The action, e.g. "send an email". */
  action: string;
  /** What it touches, e.g. "billing@acme.co". */
  target?: string;
  /** What the permission covers, one line each. */
  scope?: string[];
  risk?: "low" | "medium" | "high";
  onDecide?: (d: ApprovalDecision) => void;
  className?: string;
}

/**
 * ApprovalRequest: the agent asks before it touches something new. Deny,
 * allow once, or always allow; the card then folds into a line that records
 * the answer.
 */
export function ApprovalRequest({ actor = "The agent", action, target, scope = [], risk = "medium", onDecide, className }: ApprovalRequestProps) {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  const decide = (d: ApprovalDecision) => { setDecision(d); onDecide?.(d); };
  if (decision) {
    return (
      <div role="status" className={cx("flex min-w-0 animate-reveal items-center gap-2 rounded-control-md border border-line bg-surface px-3 py-2 text-body-sm", className)}>
        {decision === "deny" ? <RiCloseLine className="size-4 shrink-0 text-status-danger-fg" aria-hidden /> : <RiCheckLine className="size-4 shrink-0 text-status-success-fg" aria-hidden />}
        <span className="min-w-0 truncate text-fg-secondary">
          {decision === "deny" ? "Denied" : decision === "once" ? "Allowed once" : "Always allowed"}: {action}{target ? ` · ${target}` : ""}
        </span>
        <Button size="xs" variant="tertiary" className="ms-auto" onPress={() => setDecision(null)}>Undo</Button>
      </div>
    );
  }
  const riskTone = risk === "high" ? "danger" : risk === "medium" ? "warning" : "success";
  return (
    <Frame label="Permission request" className={className} panelClassName="flex flex-col gap-4 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-item bg-accent-600/12 text-action-tertiary-fg"><RiShieldKeyholeLine className="size-5" aria-hidden /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-md-strong text-fg">{actor} wants to {action}</p>
          {target && <p className="truncate font-mono text-caption text-fg-secondary" title={target}>{target}</p>}
        </div>
        <Chip variant="compact" color={TONE_CHIP[riskTone]}>{risk} risk</Chip>
      </div>
      {scope.length > 0 && (
        <ul className="flex flex-col gap-1.5 rounded-item bg-sunken px-3 py-2.5">
          {scope.map((s) => (
            <li key={s} className="flex min-w-0 items-center gap-2 text-body-sm text-fg-secondary">
              <RiLockLine className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden />
              <span className="min-w-0 truncate" title={s}>{s}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="tertiary" size="sm" onPress={() => decide("deny")}>Deny</Button>
        <Button variant="secondary" size="sm" onPress={() => decide("always")}>Always allow</Button>
        <Button size="sm" onPress={() => decide("once")}>Allow once</Button>
      </div>
    </Frame>
  );
}

/* --------------------------------------------------------------- SpendMeter */

export interface SpendMeterProps {
  /** Dollars spent so far. */
  spent: number;
  /** The cap; the run pauses when spend reaches it. */
  cap: number;
  tokensIn?: number;
  tokensOut?: number;
  /** Whether the run is live. Paused automatically at the cap. */
  running?: boolean;
  onRaiseCap?: () => void;
  onToggle?: (running: boolean) => void;
  /** Tool calls made so far; shown beside the token counts. */
  toolCalls?: number;
  /** Show a "Pause at the cap" switch with this value. */
  pauseAtCap?: boolean;
  onPauseAtCapChange?: (on: boolean) => void;
  className?: string;
}

function useTween(target: number, ms = 400) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const cur = a + (target - a) * (1 - Math.pow(1 - k, 3));
      setV(cur);
      from.current = cur;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/**
 * SpendMeter: live credit and token spend against a cap. The bar turns amber
 * near the cap; at the cap the run pauses and offers to raise it.
 */
// reuse-ok: a composite named for its job, built from base components.
export function SpendMeter({ spent, cap, tokensIn = 0, tokensOut = 0, running = true, onRaiseCap, onToggle, toolCalls, pauseAtCap, onPauseAtCapChange, className }: SpendMeterProps) {
  const shown = useTween(spent);
  const pct = cap > 0 ? Math.min(100, (spent / cap) * 100) : 0;
  const atCap = spent >= cap && pauseAtCap !== false;
  const live = running && !atCap;
  const tone = atCap ? "danger" : pct >= 80 ? "warning" : "accent";
  return (
    <Frame
      title="Run spend"
      meta={atCap ? "Paused at the cap" : live ? "Counting as the agent works" : "Paused"}
      action={
        atCap
          ? <Button size="sm" variant="secondary" onPress={onRaiseCap}>Raise cap</Button>
          : <Button size="sm" variant="secondary" leadingIcon={live ? RiPauseFill : RiPlayFill} onPress={() => onToggle?.(!running)}>{live ? "Pause" : "Resume"}</Button>
      }
      className={className}
      panelClassName="flex flex-col gap-3 p-4"
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="text-display-sm tabular-nums text-fg">{fmtUsd(shown)}</span>
        <span className="truncate text-body-sm text-fg-tertiary">of {fmtUsd(cap)} cap</span>
        <span className="ms-auto flex shrink-0 items-center gap-1.5 text-caption text-fg-tertiary">
          <StatusDot color={TONE_DOT[live ? "success" : atCap ? "danger" : "warning"]} pulse={live} />
          {live ? "Live" : atCap ? "Stopped" : "Paused"}
        </span>
      </div>
      <Meter aria-label="Spend against cap" showValue={false} thresholds={null} tone={tone === "danger" ? "danger" : tone === "warning" ? "warning" : "neutral"} minValue={0} maxValue={cap} value={Math.min(cap, spent)} />
      <dl className={cx("grid gap-2", toolCalls != null ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
        {[{ k: "Tokens in", v: fmtTokens(tokensIn) }, { k: "Tokens out", v: fmtTokens(tokensOut) }, ...(toolCalls != null ? [{ k: "Tool calls", v: String(toolCalls) }] : [])].map((r) => (
          <div key={r.k} className="flex min-w-0 flex-col rounded-item bg-sunken px-3 py-2">
            <dt className="truncate text-caption text-fg-tertiary">{r.k}</dt>
            <dd key={r.v} className="animate-number-fade text-body-md-strong tabular-nums text-fg">{r.v}</dd>
          </div>
        ))}
      </dl>
      {onPauseAtCapChange && (
        <Switch size="sm" isSelected={pauseAtCap !== false} onChange={onPauseAtCapChange}>
          Pause runs at the cap
        </Switch>
      )}
      {atCap && (
        <p className="flex animate-reveal items-center gap-2 text-caption text-status-danger-fg">
          <RiSparkling2Line className="size-4 shrink-0" aria-hidden />
          The run is paused so it can't spend more than you set.
        </p>
      )}
    </Frame>
  );
}
