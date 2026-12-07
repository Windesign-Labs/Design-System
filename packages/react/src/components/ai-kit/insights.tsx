"use client";
// Numbers an agent watches and the time it plans around: today's pace, a
// health score, a meeting's state and dates said in words.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { getLocalTimeZone, today, type CalendarDate } from "@internationalized/date";
import { ArrowDownRightIcon } from "../../icons/generated/arrow-down-right";
import { ArrowUpRightIcon } from "../../icons/generated/arrow-up-right";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { SparklesIcon } from "../../icons/generated/sparkles";
import { VideoIcon } from "../../icons/generated/video";
import { Avatar } from "../avatar/avatar";
import { AvatarGroup } from "../avatar-group/avatar-group";
import { Button } from "../button/button";
import { Chip } from "../badges/chip";
import { Calendar } from "../calendar/calendar";
import { Input } from "../input/input";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { StatCard } from "../stat-card/stat-card";
import { StatusDot } from "../status-dot/status-dot";
import { Spinner } from "../spinner/spinner";
import type { IconComponent } from "../button/button";
import { cx } from "../../utils/cx";
import { EASE_COLOR, Frame, WASH, type Tone, TONE_CHIP, TONE_DOT } from "./shared";

/* ---------------------------------------------------------------- PaceChart */

export interface PaceChartProps {
  title: string;
  /** Values so far in the current period, one per slot. */
  current: number[];
  /** The same slots in the period before, for comparison. */
  previous: number[];
  /** Slots in the whole period, e.g. 24 hours. The rest are projected. */
  slots: number;
  /** Label for each slot index, e.g. i => `${i}:00`. */
  slotLabel?: (i: number) => string;
  format?: (n: number) => string;
  /** Names for the two series. */
  currentLabel?: string;
  previousLabel?: string;
  /** Range switch and other controls in the head. */
  action?: ReactNode;
  className?: string;
}

/**
 * PaceChart: a metric so far today against yesterday. The solid accent line
 * runs to Now (an open ring with its value) over a fading fill; a dotted
 * projection carries it to the end of the day over a fainter fill, and
 * yesterday is dotted in a second colour. Toggle either series from the
 * legend; the readout follows the pointer or the arrow keys.
 */
export function PaceChart({ title, current, previous, slots, slotLabel = (i) => `${i}:00`, format = (n) => n.toLocaleString(), currentLabel = "Today", previousLabel = "Yesterday", action, className }: PaceChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 220 });
  const [show, setShow] = useState({ current: true, previous: true });
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Projection: carry today's average step to the end of the period.
  const now = current.length - 1;
  // Projection: the rest of the previous period's shape, scaled by how far
  // ahead or behind this one runs so far.
  const projected = useMemo(() => {
    if (current.length < 2) return [];
    const soFar = current.reduce((a, b) => a + b, 0);
    const before = previous.slice(0, current.length).reduce((a, b) => a + b, 0);
    const ratio = before ? soFar / before : 1;
    return Array.from({ length: slots - current.length }, (_, i) => Math.max(0, (previous[current.length + i] ?? current[now]!) * ratio));
  }, [current, previous, slots, now]);
  const max = Math.max(1, ...current, ...previous, ...projected) * 1.1;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const x = (i: number) => pad.l + (i / Math.max(1, slots - 1)) * (size.w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (size.h - pad.t - pad.b);
  const path = (vals: number[], from = 0) => vals.map((v, i) => `${i ? "L" : "M"}${x(i + from).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const base = y(0);
  const curPath = path(current);
  const projPath = path([current[now]!, ...projected], now);
  const prevPath = path(previous);
  const total = current.reduce((a, b) => a + b, 0);
  const prevSoFar = previous.slice(0, current.length).reduce((a, b) => a + b, 0);
  const change = prevSoFar ? (total - prevSoFar) / prevSoFar : 0;
  const at = hover ?? now;
  const valueAt = (i: number) => (i <= now ? current[i] : projected[i - now - 1]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); setHover((h) => Math.max(0, (h ?? now) - 1)); }
    if (e.key === "ArrowRight") { e.preventDefault(); setHover((h) => Math.min(slots - 1, (h ?? now) + 1)); }
    if (e.key === "Escape") setHover(null);
  };

  return (
    <Frame title={title} meta={<span className="flex items-center gap-1.5"><span className="tabular-nums">{format(total)} so far</span><span className={cx("flex items-center tabular-nums", change >= 0 ? "text-status-success-text" : "text-status-danger-text")}>{change >= 0 ? <ArrowUpRightIcon className="size-3.5" aria-hidden /> : <ArrowDownRightIcon className="size-3.5" aria-hidden />}{Math.abs(change * 100).toFixed(1)}% vs {previousLabel.toLowerCase()}</span></span>} action={action} className={className} panelClassName="flex flex-col gap-2 p-3">
      <div className="flex flex-wrap items-center gap-2">
        {([["current", currentLabel, "bg-chart-1"], ["previous", previousLabel, "bg-chart-3"]] as const).map(([k, label, dot]) => (
          // reuse-ok: a legend key that toggles its series; a Button's chrome would outweigh the chart
          <button
            key={k}
            type="button"
            aria-pressed={show[k]}
            onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}
            className={cx("flex items-center gap-1.5 rounded-chip px-2 py-1 text-caption outline-none focus-visible:ring-2 focus-visible:ring-focus", EASE_COLOR, WASH, show[k] ? "text-fg-secondary" : "text-fg-tertiary line-through")}
          >
            <span className={cx("h-0.5 w-3 rounded-full", dot, k === "previous" && "opacity-80")} aria-hidden />
            {label}
          </button>
        ))}
        <span key={at} className="ms-auto animate-number-fade text-caption tabular-nums text-fg-secondary" aria-live="polite">
          {slotLabel(at)}: <span className="text-fg">{valueAt(at) != null ? format(Math.round(valueAt(at)!)) : "–"}</span>
          {show.previous && previous[at] != null && <span className="text-fg-tertiary">, {previousLabel.toLowerCase()} {format(previous[at]!)}</span>}
          {at > now && <span className="text-fg-tertiary"> (projected)</span>}
        </span>
      </div>
      <div
        ref={box}
        tabIndex={0}
        role="img"
        aria-label={`${title}: ${format(total)} so far, ${change >= 0 ? "up" : "down"} ${Math.abs(change * 100).toFixed(1)}% on ${previousLabel.toLowerCase()}. Use the arrow keys to read each point.`}
        onKeyDown={onKey}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left - pad.l) / (r.width - pad.l - pad.r)) * (slots - 1));
          setHover(Math.max(0, Math.min(slots - 1, i)));
        }}
        onMouseLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        className="relative h-56 w-full rounded-item outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        {size.w > 0 && (
          <svg width={size.w} height={size.h} className="absolute inset-0 overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={`${gid}-a`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--ds-color-chart-1)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--ds-color-chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`${gid}-p`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--ds-color-chart-1)" stopOpacity={0.08} />
                <stop offset="100%" stopColor="var(--ds-color-chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={pad.l} x2={size.w - pad.r} y1={y(max * f)} y2={y(max * f)} stroke="var(--ds-color-border-default)" strokeDasharray="2 4" />)}
            <g className={cx("transition-opacity duration-(--ds-motion-duration-moderate) ease-in-out", !show.previous && "opacity-0")}>
              <path d={prevPath} fill="none" stroke="var(--ds-color-chart-3)" strokeWidth={1.75} strokeDasharray="2 4" strokeLinecap="round" />
            </g>
            <g className={cx("transition-opacity duration-(--ds-motion-duration-moderate) ease-in-out", !show.current && "opacity-0")}>
              <path d={`${projPath} L${x(slots - 1)},${base} L${x(now)},${base} Z`} fill={`url(#${gid}-p)`} />
              <path d={projPath} fill="none" stroke="var(--ds-color-chart-1)" strokeOpacity={0.6} strokeWidth={2} strokeDasharray="1 5" strokeLinecap="round" />
              <path d={`${curPath} L${x(now)},${base} L${x(0)},${base} Z`} fill={`url(#${gid}-a)`} />
              <path d={curPath} fill="none" stroke="var(--ds-color-chart-1)" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={x(now)} cy={y(current[now]!)} r={5} fill="var(--ds-color-bg-surface)" stroke="var(--ds-color-chart-1)" strokeWidth={2} />
              <text x={x(now)} y={y(current[now]!) - 11} textAnchor="middle" className="fill-fg text-caption-strong">Now</text>
            </g>
            {hover != null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={base} stroke="var(--ds-color-chart-cursor)" />
                {valueAt(hover) != null && show.current && <circle cx={x(hover)} cy={y(valueAt(hover)!)} r={3.5} fill="var(--ds-color-chart-1)" />}
                {previous[hover] != null && show.previous && <circle cx={x(hover)} cy={y(previous[hover]!)} r={3} fill="var(--ds-color-chart-3)" />}
              </g>
            )}
            {[0, Math.round((slots - 1) / 2), slots - 1].map((i) => (
              <text key={i} x={x(i)} y={size.h - 4} textAnchor={i === 0 ? "start" : i === slots - 1 ? "end" : "middle"} className="fill-fg-tertiary text-caption tabular-nums">{slotLabel(i)}</text>
            ))}
          </svg>
        )}
      </div>
    </Frame>
  );
}

/* -------------------------------------------------------------- HealthScore */

export interface HealthFactor {
  id: string;
  label: string;
  /** The figure shown on the row, e.g. "92%". */
  value: string;
  status: "good" | "watch" | "risk";
  /** What sits behind it, shown when the row opens. */
  detail?: ReactNode;
}

export interface HealthScoreProps {
  title?: string;
  /** 0 to 100. */
  score: number;
  /** Change over the last 30 days, in points. */
  change?: number;
  factors: HealthFactor[];
  /** The agent's suggested next move, as a button. */
  nextMove?: { label: string; onApply: () => void | Promise<void> };
  className?: string;
}

const VERDICT = (s: number): { label: string; tone: Tone } => (s >= 75 ? { label: "Healthy", tone: "success" } : s >= 50 ? { label: "Watch", tone: "warning" } : { label: "At risk", tone: "danger" });
const FACTOR: Record<HealthFactor["status"], Tone> = { good: "success", watch: "warning", risk: "danger" };
// The state is said in a word next to the dot, so it never depends on colour.
const FACTOR_WORD: Record<HealthFactor["status"], string> = { good: "On track", watch: "Watch", risk: "At risk" };

function useCount(target: number, ms = 600) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const a = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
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
 * HealthScore: one score out of 100 in a ring, with its verdict (Healthy,
 * Watch, At risk), how many factors are on track and the 30-day move. Each
 * factor row opens to what sits behind it. The agent's next move is a
 * button; applying it updates the factors and the ring moves to the new
 * score.
 */
export function HealthScore({ title = "Account health", score, change, factors, nextMove, className }: HealthScoreProps) {
  const shown = useCount(score);
  const verdict = VERDICT(score);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const onTrack = factors.filter((f) => f.status === "good").length;
  const R = 44;
  const C = 2 * Math.PI * R;
  const ring = verdict.tone === "success" ? "var(--ds-color-status-success-solid)" : verdict.tone === "warning" ? "var(--ds-color-status-warning-solid)" : "var(--ds-color-status-danger-solid)";
  return (
    <Frame title={title} meta={`${onTrack} of ${factors.length} factors on track`} className={className} panelClassName="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative grid size-28 shrink-0 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx={50} cy={50} r={R} fill="none" stroke="var(--ds-color-bg-sunken)" strokeWidth={8} />
            <circle cx={50} cy={50} r={R} fill="none" stroke={ring} strokeWidth={8} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - shown / 100)} className="transition-[stroke] duration-(--ds-motion-duration-move)" />
          </svg>
          <span className="flex flex-col items-center">
            <span className="text-display-sm tabular-nums text-fg">{Math.round(shown)}</span>
            <span className="text-caption text-fg-tertiary">of 100</span>
          </span>
        </div>
        <div className="flex min-w-40 flex-1 flex-col gap-1.5">
          <Chip key={verdict.label} color={TONE_CHIP[verdict.tone]} className="animate-reveal self-start">{verdict.label}</Chip>
          {change != null && (
            <span className={cx("flex items-center gap-1 text-body-sm tabular-nums", change >= 0 ? "text-status-success-text" : "text-status-danger-text")}>
              {change >= 0 ? <ArrowUpRightIcon className="size-4" aria-hidden /> : <ArrowDownRightIcon className="size-4" aria-hidden />}
              {change >= 0 ? "+" : ""}{change} points in 30 days
            </span>
          )}
          {nextMove && (
            <Button
              size="sm"
              variant="secondary"
              leadingIcon={busy ? undefined : SparklesIcon}
              isDisabled={busy}
              onPress={async () => { setBusy(true); await nextMove.onApply(); setBusy(false); }}
              aria-label={busy ? "Working on it" : nextMove.label}
              className="mt-1 max-w-full self-start"
            >
              {busy ? <><Spinner size="sm" aria-hidden className="size-3.5" />Working on it</> : <span className="truncate" title={nextMove.label}>{nextMove.label}</span>}
            </Button>
          )}
        </div>
      </div>
      <ul className="flex flex-col divide-y divide-line rounded-item border border-line">
        {factors.map((f) => (
          <li key={f.id} className="flex flex-col">
            {/* reuse-ok: the factor row is the disclosure for its detail */}
            <button
              type="button"
              aria-expanded={open === f.id}
              onClick={() => setOpen(open === f.id ? null : f.id)}
              className={cx("flex min-w-0 items-center gap-3 px-3 py-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset", EASE_COLOR, WASH)}
            >
              <StatusDot color={TONE_DOT[FACTOR[f.status]]} />
              <span className="line-clamp-2 min-w-0 flex-1 break-words text-body-sm text-fg" title={f.label}>{f.label}</span>
              <span key={f.value} className="animate-number-fade text-body-sm-strong tabular-nums text-fg">{f.value}</span>
              <span className="w-14 shrink-0 text-caption text-fg-secondary">{FACTOR_WORD[f.status]}</span>
              <ChevronDownIcon aria-hidden className={cx("size-4 shrink-0 text-icon-tertiary transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open === f.id && "rotate-180")} />
            </button>
            <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open === f.id ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="min-h-0 overflow-hidden"><div className="px-3 pb-3 ps-8 text-caption text-fg-secondary">{f.detail}</div></div>
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/* -------------------------------------------------------------- PeriodStats */

export interface PeriodStat {
  label: string;
  icon?: IconComponent;
  format?: Intl.NumberFormatOptions;
  invertTrend?: boolean;
  /** Values by period id. */
  byPeriod: Record<string, { value: number; change: number; data: number[] }>;
}

export interface PeriodStatsProps {
  title: string;
  periods: { id: string; label: string; comparison: string }[];
  stats: PeriodStat[];
  defaultPeriod?: string;
  className?: string;
}

/**
 * PeriodStats: a row of stat cards (icon, value, change, sparkline) under one
 * head with a period switch. Switching rolls each number to its new value and
 * redraws each line.
 */
export function PeriodStats({ title, periods, stats, defaultPeriod, className }: PeriodStatsProps) {
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]!.id);
  const p = periods.find((x) => x.id === period)!;
  return (
    <section aria-label={title} className={cx("@container flex min-w-0 flex-col gap-3", className)}>
      <header className="flex flex-wrap items-center gap-3">
        <h3 className="me-auto text-title-sm-strong text-fg">{title}</h3>
        <SegmentedControl aria-label="Period" selectedKeys={[period]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setPeriod(String(v)); }}>
          {periods.map((x) => <SegmentedControlItem key={x.id} id={x.id}>{x.label}</SegmentedControlItem>)}
        </SegmentedControl>
      </header>
      <div className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-4">
        {stats.map((s) => {
          const v = s.byPeriod[period]!;
          return (
            <StatCard
              key={s.label}
              label={s.label}
              icon={s.icon}
              value={v.value}
              change={v.change}
              format={s.format}
              invertTrend={s.invertTrend}
              comparison={p.comparison}
              data={v.data}
            />
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- MeetingCard */

export interface MeetingSlot {
  id: string;
  title: string;
  /** Minutes from midnight. */
  start: number;
  end: number;
}

export interface MeetingCardProps {
  title: string;
  /** Minutes from midnight. */
  start: number;
  end: number;
  /** The current time in minutes from midnight. */
  now: number;
  /** Who is coming, as short names. */
  people?: string[];
  /** Other meetings on the morning's track. */
  track?: MeetingSlot[];
  /** Track range, minutes from midnight. Default 8:00 to 13:00. */
  trackFrom?: number;
  trackTo?: number;
  onJoin?: () => void;
  className?: string;
}

const hhmm = (m: number) => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, "0")}`;

/**
 * MeetingCard: the next meeting and its state. The chip counts down ("in
 * 12 min"), says Starting, then minutes left, then Ended. A track shows the
 * morning with time already gone hatched and this meeting picked out; Join
 * opens while the meeting is on.
 */
export function MeetingCard({ title, start, end, now, people = [], track = [], trackFrom = 480, trackTo = 780, onJoin, className }: MeetingCardProps) {
  const until = start - now;
  const left = end - now;
  const state: { label: string; tone: Tone } =
    until > 1 ? { label: `In ${Math.ceil(until)} min`, tone: "neutral" }
    : until > -1 ? { label: "Starting", tone: "accent" }
    : left > 0 ? { label: `${Math.ceil(left)} min left`, tone: "success" }
    : { label: "Ended", tone: "neutral" };
  const live = until <= 1 && left > 0;
  const span = trackTo - trackFrom;
  const pct = (m: number) => `${(Math.max(0, Math.min(span, m - trackFrom)) / span) * 100}%`;
  return (
    <Frame title={title} meta={`${hhmm(start)} to ${hhmm(end)}`} action={<Chip key={state.label.replace(/\d+/, "")} color={TONE_CHIP[state.tone]} className="animate-reveal tabular-nums">{live && <StatusDot color="green" pulse className="me-1" />}{state.label}</Chip>} className={className} panelClassName="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-1.5">
        <div className="relative h-8 overflow-hidden rounded-item bg-sunken" role="img" aria-label={`Morning from ${hhmm(trackFrom)} to ${hhmm(trackTo)}, now ${hhmm(now)}`}>
          {/* Time already gone, hatched. */}
          <span className="absolute inset-y-0 start-0 transition-[width] duration-(--ds-motion-duration-move) ease-linear motion-reduce:transition-none" style={{ width: pct(now), backgroundImage: "repeating-linear-gradient(135deg, var(--ds-color-border-default) 0 1px, transparent 1px 6px)" }} />
          {[...track, { id: "this", title, start, end }].map((m) => (
            <span
              key={m.id}
              title={`${m.title}, ${hhmm(m.start)} to ${hhmm(m.end)}`}
              // Blocks only: the strip shows where the day is busy. Each name is in
              // the tooltip, and the current meeting is named in the title.
              className={cx("absolute inset-y-1 rounded-xs", m.id === "this" ? "bg-accent-600" : "bg-surface ring-1 ring-line-field ring-inset")}
              style={{ insetInlineStart: pct(m.start), width: `calc(${pct(m.end)} - ${pct(m.start)})` }}
            />
          ))}
          <span aria-hidden className="absolute inset-y-0 w-0.5 bg-fg transition-[left] duration-(--ds-motion-duration-move) ease-linear motion-reduce:transition-none" style={{ left: pct(now) }} />
        </div>
        <div className="flex justify-between text-caption tabular-nums text-fg-tertiary"><span>{hhmm(trackFrom)}</span><span>{hhmm(trackTo)}</span></div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {people.length > 0 && (
          <AvatarGroup aria-label={people.join(", ")} size="md" max={4}>
            {people.map((p) => (
              <Avatar key={p} alt={p} initials={p.slice(0, 2).toUpperCase()} />
            ))}
          </AvatarGroup>
        )}
        <span className="min-w-0 flex-1 truncate text-caption text-fg-tertiary">{people.length ? `${people.length} people` : ""}</span>
        <Button size="sm" leadingIcon={VideoIcon} isDisabled={!live} onPress={onJoin}>Join</Button>
      </div>
    </Frame>
  );
}

/* ---------------------------------------------------------- SmartDatePicker */

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Reads a date said in words: today, tomorrow, next friday, in 2 weeks, end of month, 12 March. */
export function parseNaturalDate(text: string, from: CalendarDate = today(getLocalTimeZone())): CalendarDate | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, " ");
  if (!t) return null;
  if (t === "today" || t === "now") return from;
  if (t === "tomorrow") return from.add({ days: 1 });
  if (t === "yesterday") return from.subtract({ days: 1 });
  if (t === "end of month" || t === "end of the month") return from.set({ day: from.calendar.getDaysInMonth(from) });
  if (t === "next week") return from.add({ weeks: 1 });
  if (t === "next month") return from.add({ months: 1 }).set({ day: 1 });
  const rel = t.match(/^in (\d+|a|an|one|two|three|four) (day|days|week|weeks|month|months)$/);
  if (rel) {
    const n = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4 }[rel[1]!] ?? Number(rel[1]);
    const unit = rel[2]!.replace(/s$/, "");
    return from.add(unit === "day" ? { days: n } : unit === "week" ? { weeks: n } : { months: n });
  }
  const wd = t.match(/^(next |this )?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)[a-z]*$/);
  if (wd) {
    const idx = WEEKDAYS.findIndex((d) => d.startsWith(wd[2]!.slice(0, 3)));
    const dow = from.toDate(getLocalTimeZone()).getDay();
    // "this friday" can be today; "friday" and "next friday" mean the coming one.
    const diff = (idx - dow + 7) % 7;
    return from.add({ days: diff === 0 && wd[1] !== "this " ? 7 : diff });
  }
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const dm = t.match(/^(\d{1,2}) ([a-z]+)$/) ?? t.match(/^([a-z]+) (\d{1,2})$/);
  if (dm) {
    const [a, b] = /^\d/.test(dm[1]!) ? [dm[1]!, dm[2]!] : [dm[2]!, dm[1]!];
    const m = months.findIndex((x) => b.startsWith(x));
    const d = Number(a);
    if (m >= 0 && d >= 1 && d <= 31) {
      let date = from.set({ month: m + 1, day: d });
      if (date.compare(from) < 0) date = date.add({ years: 1 });
      return date;
    }
  }
  return null;
}

export interface SmartDatePickerProps {
  value?: CalendarDate | null;
  defaultValue?: CalendarDate | null;
  onChange?: (date: CalendarDate) => void;
  /** Quick picks under the box. Default Today, Tomorrow, Next Monday, In 2 weeks. */
  quickPicks?: string[];
  label?: string;
  className?: string;
}

/**
 * SmartDatePicker: a date said in words or picked. Type "next friday", "in 2
 * weeks" or "12 March" and it reads the date as you type; quick picks set
 * the common ones; the calendar grid works with the keyboard as usual.
 */
export function SmartDatePicker({ value, defaultValue = null, onChange, quickPicks = ["Today", "Tomorrow", "Next Monday", "In 2 weeks"], label = "When", className }: SmartDatePickerProps) {
  const [inner, setInner] = useState<CalendarDate | null>(defaultValue);
  const picked = value !== undefined ? value : inner;
  const [text, setText] = useState("");
  const parsed = parseNaturalDate(text);
  const fmt = (d: CalendarDate) => d.toDate(getLocalTimeZone()).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const set = (d: CalendarDate) => { if (value === undefined) setInner(d); onChange?.(d); };
  return (
    <div className={cx("flex w-full max-w-sm flex-col gap-3 rounded-panel border border-line bg-surface p-3 shadow-raised", className)}>
      <form onSubmit={(e) => { e.preventDefault(); if (parsed) { set(parsed); setText(""); } }} className="flex flex-col gap-1.5">
        <Input size="sm" label={label} placeholder="Try “next friday” or “in 2 weeks”" value={text} onChange={setText} />
        <span className="min-h-5 text-caption" aria-live="polite">
          {text && (parsed ? <span key={parsed.toString()} className="animate-reveal text-fg-secondary">{fmt(parsed)} <span className="text-fg-tertiary">· Enter to pick</span></span> : <span className="text-fg-tertiary">Not a date yet</span>)}
          {!text && picked && <span className="text-fg-secondary">Picked: <span className="text-fg">{fmt(picked)}</span></span>}
        </span>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {quickPicks.map((q) => {
          const d = parseNaturalDate(q);
          const on = d && picked && d.compare(picked) === 0;
          return (
            <Button key={q} size="xs" variant={on ? "primary" : "secondary"} isDisabled={!d} onPress={() => d && set(d)}>{q}</Button>
          );
        })}
      </div>
      <Calendar aria-label="Pick a date" value={picked} onChange={(d) => set(d as CalendarDate)} className="self-center" />
    </div>
  );
}
