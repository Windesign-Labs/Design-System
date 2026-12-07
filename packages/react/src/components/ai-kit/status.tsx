"use client";
// Chat blocks: what the agent is doing, which model runs it, what it may do and what it costs.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircleIcon, AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { BoltIcon } from "../../icons/generated/bolt";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { CloseIcon } from "../../icons/generated/close";
import { LockIcon } from "../../icons/generated/lock";
import { PauseSolidIcon } from "../../icons/generated/pause";
import { PlaySolidIcon } from "../../icons/generated/play";
import { ShieldLockIcon } from "../../icons/generated/shield-lock";
import { SparklesIcon } from "../../icons/generated/sparkles";
import { Button } from "../button/button";
import { Spinner } from "../spinner/spinner";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Chip } from "../badges/chip";
import { StatusDot } from "../status-dot/status-dot";
import { Meter } from "../meter/meter";
import { Switch } from "../switch/switch";
import { RadioCard } from "../radio/radio-card";
import { RadioGroup } from "../radio/radio";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Checkbox } from "../checkbox/checkbox";
import { Select, SelectItem } from "../select/select";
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
    : state === "done" ? <CheckIcon className="size-4 text-status-success-fg" aria-hidden />
    : state === "error" ? <AlertCircleSolidIcon className="size-4 text-status-danger-fg" aria-hidden />
    : <PauseSolidIcon className="size-4 text-status-warning-fg" aria-hidden />;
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
  /** The figures behind each rating, shown on hover, e.g. { speed: "~140 tokens/s" }. */
  figures?: { speed?: string; quality?: string; cost?: string };
  /** Why this model can't take the current request, e.g. "Can't read images". */
  unavailable?: string;
  /** The model to offer instead when it can't. */
  fallback?: string;
}

export type Effort = "low" | "medium" | "high";

export interface ModelSelectProps {
  models?: ModelOption[];
  value?: string;
  onChange?: (id: string) => void;
  effort?: Effort;
  onEffortChange?: (e: Effort) => void;
  /** "card" (default) shows the list in a framed card; "menu" folds it behind a button, for a composer. */
  variant?: "card" | "menu";
  className?: string;
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: "swift", name: "Swift", note: "Quick answers and edits", speed: 5, quality: 3, cost: 1, figures: { speed: "~180 tokens/s", quality: "Good for short tasks", cost: "$0.40 per 1M tokens" } },
  { id: "balanced", name: "Balanced", note: "Everyday work", speed: 4, quality: 4, cost: 2, figures: { speed: "~110 tokens/s", quality: "Strong on most tasks", cost: "$3 per 1M tokens" } },
  { id: "deep", name: "Deep", note: "Hard problems and long tasks", speed: 2, quality: 5, cost: 4, figures: { speed: "~45 tokens/s", quality: "Best on hard reasoning", cost: "$15 per 1M tokens" } },
];

/** A five-step meter; the figure behind it fades in on hover or focus of its row. */
function Pips({ value, label, tone, figure }: { value: number; label: string; tone: "accent" | "warning"; figure?: string }) {
  return (
    <span className="group/pips relative flex items-center gap-1.5" aria-label={`${label} ${value} of 5${figure ? `, ${figure}` : ""}`}>
      <span className="w-12 text-caption text-fg-tertiary">{label}</span>
      <span className="flex gap-0.5 transition-opacity duration-(--ds-motion-duration-fast) ease-in-out group-hover/models:opacity-0 motion-reduce:transition-none" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={cx("h-1.5 w-2.5 rounded-full transition-colors duration-(--ds-motion-duration-move)", i <= value ? (tone === "accent" ? "bg-accent-600" : "bg-status-warning-solid") : "bg-muted")} />
        ))}
      </span>
      {figure && (
        <span aria-hidden className="absolute start-13.5 truncate text-caption tabular-nums text-fg-secondary opacity-0 transition-opacity duration-(--ds-motion-duration-fast) ease-in-out group-hover/models:opacity-100 motion-reduce:transition-none">
          {figure}
        </span>
      )}
    </span>
  );
}

function ModelList({ models, cur, eff, pick, setEffort }: { models: ModelOption[]; cur: string; eff: Effort; pick: (id: string) => void; setEffort: (e: Effort) => void }) {
  const current = models.find((m) => m.id === cur);
  const fallback = current?.unavailable ? models.find((m) => m.id === current.fallback && !m.unavailable) : undefined;
  return (
    <>
      <RadioGroup aria-label="Model" value={cur} onChange={pick} className="gap-1.5">
        {models.map((m) => (
          <RadioCard
            key={m.id}
            value={m.id}
            title={m.name}
            description={m.unavailable ? <span className="text-status-warning-text">{m.unavailable}</span> : m.note}
            className="group/models"
            extra={
              <span className="hidden w-44 flex-col gap-0.5 sm:flex">
                <Pips value={m.speed} label="Speed" tone="accent" figure={m.figures?.speed} />
                <Pips value={m.quality} label="Quality" tone="accent" figure={m.figures?.quality} />
                <Pips value={m.cost} label="Cost" tone="warning" figure={m.figures?.cost} />
              </span>
            }
          />
        ))}
      </RadioGroup>
      {current?.unavailable && (
        <div role="status" className="mx-1 mt-1 flex animate-reveal flex-wrap items-center gap-2 rounded-item bg-status-warning px-3 py-2 text-body-sm">
          <span className="min-w-48 flex-1 text-fg">
            <AlertCircleIcon className="me-1.5 inline size-4 align-[-3px] text-status-warning-fg" aria-hidden />{current.name} can't take this request. {current.unavailable}.</span>
          {fallback && <Button size="xs" variant="secondary" className="ms-auto" onPress={() => pick(fallback.id)}>Use {fallback.name}</Button>}
        </div>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-3 border-t border-line px-3 pt-3 pb-1">
        <span className="flex items-center gap-1.5 text-caption-strong text-fg-secondary"><BoltIcon className="size-4 text-icon-tertiary" aria-hidden />Thinking effort</span>
        <SegmentedControl className="ms-auto" aria-label="Thinking effort" selectedKeys={[eff]} onSelectionChange={(k) => { const v = [...k][0] as Effort | undefined; if (v) setEffort(v); }}>
          <SegmentedControlItem id="low">Low</SegmentedControlItem>
          <SegmentedControlItem id="medium">Medium</SegmentedControlItem>
          <SegmentedControlItem id="high">High</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </>
  );
}

/**
 * ModelSelect: pick a model by speed, quality and cost, and set how hard it
 * thinks. Each option shows its three ratings, so the trade-off is visible
 * before you choose; hovering a model shows the figures behind them. When
 * the picked model can't take the request, it says why and offers another.
 */
// reuse-ok: a composite named for its job, built from base components.
export function ModelSelect({ models = DEFAULT_MODELS, value, onChange, effort, onEffortChange, variant = "card", className }: ModelSelectProps) {
  const [own, setOwn] = useState(value ?? models[0]?.id ?? "");
  const [ownEffort, setOwnEffort] = useState<Effort>(effort ?? "medium");
  const cur = value ?? own;
  const eff = effort ?? ownEffort;
  const pick = (v: string) => { setOwn(v); onChange?.(v); };
  const setEffort = (v: Effort) => { setOwnEffort(v); onEffortChange?.(v); };
  const list = <ModelList models={models} cur={cur} eff={eff} pick={pick} setEffort={setEffort} />;
  if (variant === "menu") {
    const m = models.find((x) => x.id === cur);
    return (
      <PopoverTrigger>
        <Button size="sm" variant="tertiary" trailingIcon={ChevronDownIcon} aria-label={`Model: ${m?.name ?? cur}, ${eff} effort`} className={cx("max-w-full", className)}>
          {m?.unavailable && <AlertCircleIcon className="size-4 text-status-warning-fg" aria-hidden />}
          <span className="truncate">{m?.name ?? cur}</span>
          <span className="ms-1 text-fg-tertiary">· {eff}</span>
        </Button>
        <Popover aria-label="Model" placement="top start" showArrow={false} className="w-[min(30rem,calc(100vw-24px))]">
          <div className="-m-2 flex flex-col gap-1">{list}</div>
        </Popover>
      </PopoverTrigger>
    );
  }
  return (
    <Frame title="Model" meta="Pick by speed, quality and cost" className={className} panelClassName="flex flex-col gap-1 p-2">
      {list}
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
  /**
   * Scopes to tick. Giving `scopes` or `durations` turns the card into a
   * gate: tick what to allow, pick for how long, then Allow or Decline.
   */
  scopes?: { id: string; label: string; defaultOn?: boolean; required?: boolean }[];
  /** How long the permission lasts, e.g. Just this once, 1 hour, Today. The first is the default. */
  durations?: { id: string; label: string }[];
  onAllow?: (grant: { scopes: string[]; duration?: string }) => void;
  onDecline?: () => void;
  /** Called when an allowed permission is revoked from the folded line. */
  onRevoke?: () => void;
  className?: string;
}

function PermissionGate({ actor = "The agent", action, target, risk = "medium", scopes = [], durations = [], onAllow, onDecline, onRevoke, className }: ApprovalRequestProps) {
  const [ticked, setTicked] = useState<string[]>(() => scopes.filter((x) => x.defaultOn || x.required).map((x) => x.id));
  const [duration, setDuration] = useState(durations[0]?.id);
  const [result, setResult] = useState<"allowed" | "declined" | "revoked" | null>(null);
  const riskTone = risk === "high" ? "danger" : risk === "medium" ? "warning" : "success";
  const durationLabel = durations.find((d) => d.id === duration)?.label;
  if (result) {
    return (
      <div role="status" className={cx("flex min-w-0 animate-reveal flex-wrap items-center gap-2 rounded-control-md border border-line bg-surface px-3 py-2 text-body-sm", className)}>
        {result === "allowed" ? <CheckIcon className="size-4 shrink-0 text-status-success-fg" aria-hidden /> : <CloseIcon className="size-4 shrink-0 text-status-danger-fg" aria-hidden />}
        <span key={result} className="min-w-0 flex-1 animate-reveal truncate text-fg-secondary">
          {result === "allowed" ? `Allowed: ${action}` : result === "revoked" ? `Revoked: ${action}` : `Declined: ${action}`}
          {result === "allowed" && scopes.length ? ` · ${ticked.length} of ${scopes.length} scopes` : ""}
          {result === "allowed" && durationLabel ? ` · ${durationLabel.toLowerCase()}` : ""}
        </span>
        {result === "allowed" ? (
          <Button size="xs" variant="tertiary" onPress={() => { setResult("revoked"); onRevoke?.(); }}>Revoke</Button>
        ) : (
          <Button size="xs" variant="tertiary" onPress={() => setResult(null)}>{result === "revoked" ? "Allow again" : "Undo"}</Button>
        )}
      </div>
    );
  }
  return (
    <Frame label="Permission request" className={className} panelClassName="flex flex-col gap-4 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-item bg-accent-600/12 text-action-tertiary-fg"><ShieldLockIcon className="size-5" aria-hidden /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body-md-strong text-fg">{actor} wants to {action}</p>
          {target && <p className="truncate font-mono text-caption text-fg-secondary" title={target}>{target}</p>}
          <Chip variant="compact" color={TONE_CHIP[riskTone]} className="self-start sm:hidden">{risk} risk</Chip>
        </div>
        <Chip variant="compact" color={TONE_CHIP[riskTone]} className="max-sm:hidden">{risk} risk</Chip>
      </div>
      {scopes.length > 0 && (
        <div role="group" aria-label="What to allow" className="flex flex-col gap-2 rounded-item bg-sunken px-3 py-2.5">
          {scopes.map((x) => (
            <Checkbox
              key={x.id}
              size="sm"
              isDisabled={x.required}
              isSelected={ticked.includes(x.id)}
              onChange={(on) => setTicked((t) => (on ? [...t, x.id] : t.filter((y) => y !== x.id)))}
            >
              <span className="text-body-sm text-fg-secondary">{x.label}{x.required && <span className="text-fg-tertiary"> (needed)</span>}</span>
            </Checkbox>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {durations.length > 0 && (
          <Select aria-label="For how long" size="sm" selectedKey={duration} onSelectionChange={(k) => setDuration(String(k))} className="me-auto w-40">
            {durations.map((d) => <SelectItem key={d.id} id={d.id}>{d.label}</SelectItem>)}
          </Select>
        )}
        <Button variant="tertiary" size="sm" onPress={() => { setResult("declined"); onDecline?.(); }}>Decline</Button>
        <Button size="sm" isDisabled={scopes.length > 0 && ticked.length === 0} onPress={() => { setResult("allowed"); onAllow?.({ scopes: ticked, duration }); }}>Allow</Button>
      </div>
    </Frame>
  );
}

/**
 * ApprovalRequest: the agent asks before it touches something new. Deny,
 * allow once, or always allow; the card then folds into a line that records
 * the answer. With `scopes` or `durations` it becomes a permission gate:
 * tick what to allow and for how long; once allowed, the line can revoke it.
 */
export function ApprovalRequest(props: ApprovalRequestProps) {
  if (props.scopes?.length || props.durations?.length) return <PermissionGate {...props} />;
  return <ApprovalCard {...props} />;
}

function ApprovalCard({ actor = "The agent", action, target, scope = [], risk = "medium", onDecide, className }: ApprovalRequestProps) {
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  const decide = (d: ApprovalDecision) => { setDecision(d); onDecide?.(d); };
  if (decision) {
    return (
      <div role="status" className={cx("flex min-w-0 animate-reveal items-center gap-2 rounded-control-md border border-line bg-surface px-3 py-2 text-body-sm", className)}>
        {decision === "deny" ? <CloseIcon className="size-4 shrink-0 text-status-danger-fg" aria-hidden /> : <CheckIcon className="size-4 shrink-0 text-status-success-fg" aria-hidden />}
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
        <span className="grid size-10 shrink-0 place-items-center rounded-item bg-accent-600/12 text-action-tertiary-fg"><ShieldLockIcon className="size-5" aria-hidden /></span>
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
              <LockIcon className="size-3.5 shrink-0 text-icon-tertiary" aria-hidden />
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
          : <Button size="sm" variant="secondary" leadingIcon={live ? PauseSolidIcon : PlaySolidIcon} onPress={() => onToggle?.(!running)}>{live ? "Pause" : "Resume"}</Button>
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
      {/* The notice opens with the card's height easing, so the card grows instead of jumping. */}
      <div className={cx("grid transition-[grid-template-rows,opacity,margin] duration-(--ds-motion-duration-move) ease-standard motion-reduce:transition-none", atCap ? "grid-rows-[1fr] opacity-100" : "-mt-3 grid-rows-[0fr] opacity-0")} aria-hidden={!atCap}>
        <p className="flex min-h-0 items-center gap-2 overflow-hidden text-caption text-status-danger-text">
          <SparklesIcon className="size-4 shrink-0" aria-hidden />
          The run is paused so it can't spend more than you set.
        </p>
      </div>
    </Frame>
  );
}
