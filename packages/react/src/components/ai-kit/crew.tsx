"use client";
// Several agents at work at once, and the moments they hand work to each other.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "../../icons/generated/arrow-right";
import { Chip } from "../badges/chip";
import { cx } from "../../utils/cx";
import { EASE_COLOR, Frame, WASH, type Tone, TONE_CHIP } from "./shared";

export type CrewStatus = "running" | "waiting" | "done" | "failed";

export interface CrewAgent {
  id: string;
  name: string;
  /** What it is doing now, one line. */
  doing: string;
  /** Steps in its plan, and how many are done. */
  steps: number;
  done: number;
  status: CrewStatus;
}

export interface CrewHandoff {
  from: string;
  to: string;
  /** What was handed over, e.g. "the venue list". */
  what: string;
}

export interface ParallelAgentsProps {
  agents: CrewAgent[];
  /** Hand-offs so far, oldest first. The newest one plays its light. */
  handoffs?: CrewHandoff[];
  /** "rows" lists agents on a relay line; "crew" lays them out as cards. */
  variant?: "rows" | "crew";
  className?: string;
}

const CREW_STATUS: Record<CrewStatus, { label: string; tone: Tone }> = {
  running: { label: "Working", tone: "accent" },
  waiting: { label: "Waiting", tone: "neutral" },
  done: { label: "Done", tone: "success" },
  failed: { label: "Stuck", tone: "danger" },
};
/** Each agent keeps one colour everywhere: badge, track and light. */
const AGENT_BG = ["bg-chart-1", "bg-chart-2", "bg-chart-4", "bg-chart-5", "bg-chart-3"];

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function StepTrack({ steps, done, color, live }: { steps: number; done: number; color: string; live: boolean }) {
  return (
    <span className="flex w-full max-w-40 gap-0.5" aria-label={`${done} of ${steps} steps`}>
      {Array.from({ length: steps }, (_, i) => (
        <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-sunken">
          <span className={cx("absolute inset-0 origin-left transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none rtl:origin-right", color, i < done ? "scale-x-100" : "scale-x-0", i === done && live && "scale-x-50 animate-pulse")} />
        </span>
      ))}
    </span>
  );
}

/**
 * ParallelAgents: several agents working at once, each in its own colour,
 * with what it is doing now, its step track and a status tag. Their badges
 * sit on one relay line; when one hands work to another, a light runs down
 * the line between them, a note says who handed what to whom, and the
 * stretch it crossed stays lit. The Crew variant lays the agents out as cards.
 */
export function ParallelAgents({ agents, handoffs = [], variant = "rows", className }: ParallelAgentsProps) {
  const index = new Map(agents.map((a, i) => [a.id, i]));
  const latest = handoffs[handoffs.length - 1];
  const working = agents.filter((a) => a.status === "running").length;

  return (
    <Frame title="Agents in parallel" meta={`${working} working, ${handoffs.length} hand-offs`} className={className} panelClassName={variant === "crew" ? "p-3" : "p-2"}>
      {variant === "crew" ? (
        <div className="flex flex-col gap-3">
          {latest && <HandoffNote key={handoffs.length} h={latest} agents={agents} />}
          <div className="grid gap-2 sm:grid-cols-2">
            {agents.map((a, i) => {
              const live = a.status === "running";
              return (
                <div key={a.id} className={cx("flex min-w-0 flex-col gap-2 rounded-item border border-line p-3", EASE_COLOR, latest?.to === a.id && "border-accent-600/40 bg-accent-600/5")}>
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={cx("grid size-8 shrink-0 place-items-center rounded-full text-caption-strong text-on-action", AGENT_BG[i % AGENT_BG.length], live && "ring-2 ring-accent-600/25 ring-offset-2 ring-offset-surface")}>{initials(a.name)}</span>
                    <span className="min-w-0 flex-1 truncate text-body-sm-strong text-fg">{a.name}</span>
                    <Chip variant="compact" color={TONE_CHIP[CREW_STATUS[a.status].tone]}>{CREW_STATUS[a.status].label}</Chip>
                  </span>
                  <span key={a.doing} className={cx("animate-reveal truncate text-caption", live ? "text-shimmer" : "text-fg-tertiary")} title={a.doing}>{a.doing}</span>
                  <StepTrack steps={a.steps} done={a.done} color={AGENT_BG[i % AGENT_BG.length]!} live={live} />
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <RelayRows agents={agents} handoffs={handoffs} index={index} />
      )}
    </Frame>
  );
}

function HandoffNote({ h, agents }: { h: CrewHandoff; agents: CrewAgent[] }) {
  const from = agents.find((a) => a.id === h.from)?.name ?? h.from;
  const to = agents.find((a) => a.id === h.to)?.name ?? h.to;
  return (
    <p role="status" className="flex min-w-0 animate-reveal items-center gap-1.5 rounded-item bg-accent-600/8 px-3 py-2 text-caption text-fg-secondary">
      <span className="truncate"><span className="text-fg">{from}</span> handed {h.what} to <span className="text-fg">{to}</span></span>
      <ArrowRightIcon aria-hidden className="size-3.5 shrink-0 text-accent-600" />
    </p>
  );
}

function RelayRows({ agents, handoffs, index }: { agents: CrewAgent[]; handoffs: CrewHandoff[]; index: Map<string, number> }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [centres, setCentres] = useState<number[]>([]);
  // Badge centres along the relay line, measured so rows of any height line up.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      setCentres([...el.querySelectorAll<HTMLElement>("[data-badge]")].map((b) => { const r = b.getBoundingClientRect(); return r.top - top + r.height / 2; }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [agents.length]);

  const latest = handoffs[handoffs.length - 1];
  const lit = handoffs.map((h) => [index.get(h.from), index.get(h.to)] as const).filter((p): p is readonly [number, number] => p[0] != null && p[1] != null);

  // The light travels from the giver's badge to the taker's.
  const [light, setLight] = useState<{ y: number; on: boolean } | null>(null);
  useEffect(() => {
    if (!latest || !centres.length) return;
    const a = centres[index.get(latest.from) ?? -1];
    const b = centres[index.get(latest.to) ?? -1];
    if (a == null || b == null) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return setLight(null);
    setLight({ y: a, on: false });
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setLight({ y: b, on: true })));
    const t = setTimeout(() => setLight(null), 1300);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handoffs.length, centres.join(",")]);

  return (
    <ol ref={listRef} className="relative flex flex-col" aria-label="Agents">
      {centres.length > 1 && (
        <span aria-hidden className="pointer-events-none absolute start-6 w-0.5 -translate-x-1/2 rounded-full bg-line rtl:translate-x-1/2" style={{ top: centres[0], height: centres[centres.length - 1]! - centres[0]! }} />
      )}
      {lit.map(([i, j], k) => {
        const y1 = Math.min(centres[i] ?? 0, centres[j] ?? 0);
        const y2 = Math.max(centres[i] ?? 0, centres[j] ?? 0);
        return <span key={k} aria-hidden className="pointer-events-none absolute start-6 w-0.5 -translate-x-1/2 animate-reveal rounded-full bg-accent-600/60 rtl:translate-x-1/2" style={{ top: y1, height: y2 - y1 }} />;
      })}
      {light && (
        <span
          aria-hidden
          className={cx("pointer-events-none absolute start-6 z-[2] size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-600 ring-4 ring-accent-600/25 rtl:translate-x-1/2", light.on && "transition-[top] duration-(--ds-motion-duration-hold) ease-glide motion-reduce:transition-none")}
          style={{ top: light.y }}
        />
      )}
      {agents.map((a, i) => {
        const live = a.status === "running";
        const got = latest?.to === a.id ? latest : undefined;
        return (
          <li key={a.id} className={cx("relative flex min-w-0 flex-col rounded-item px-2 py-2", EASE_COLOR, WASH)}>
            <div className="flex min-w-0 items-center gap-3">
              <span data-badge className={cx("relative z-[1] grid size-8 shrink-0 place-items-center rounded-full text-caption-strong text-on-action ring-4 ring-surface", AGENT_BG[i % AGENT_BG.length])}>{initials(a.name)}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-body-sm-strong text-fg">{a.name}</span>
                  <Chip variant="compact" color={TONE_CHIP[CREW_STATUS[a.status].tone]} className="shrink-0">{CREW_STATUS[a.status].label}</Chip>
                </span>
                <span key={a.doing} className={cx("animate-reveal truncate text-caption", live ? "text-shimmer" : "text-fg-tertiary")} title={a.doing}>{a.doing}</span>
              </div>
              <span className="hidden w-32 shrink-0 sm:block"><StepTrack steps={a.steps} done={a.done} color={AGENT_BG[i % AGENT_BG.length]!} live={live} /></span>
            </div>
            {got && <div key={handoffs.length} className="ps-11 pt-1.5"><HandoffNote h={got} agents={agents} /></div>}
          </li>
        );
      })}
    </ol>
  );
}
