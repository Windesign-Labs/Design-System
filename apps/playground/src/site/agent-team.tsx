import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CheckIcon, PauseIcon, PlayIcon, RefreshIcon } from "@agenticuix/react";
import { Avatar, Button, Card, CardHeader, CardPanel, Chip, SegmentedControl, SegmentedControlItem, Spinner, StatusDot } from "@agenticuix/react";

/**
 * The design team, as a live demo: the five agents of the hero on a curve,
 * each working, resting or waiting on the person, with the nine gates beside them.
 * A simulated run of the rules in packages/react/rules; sample data.
 */

/* ------------------------------------------------------------------ team */

type RoleId = "dm" | "pd" | "md" | "cr" | "qa";
// The agents of the hero: the same names and pictures everywhere on the site.
const ROLES: Record<RoleId, { name: string; role: string; model: string; initials: string; color: "blue" | "lime" | "pink" | "neutral" }> = {
  dm: { name: "Nimbus", role: "Design manager", model: "manager", initials: "NI", color: "blue" },
  pd: { name: "Pixel", role: "Product designer", model: "designer", initials: "PX", color: "lime" },
  md: { name: "Flick", role: "Motion designer", model: "motion", initials: "FL", color: "pink" },
  cr: { name: "Echo", role: "Content reviewer", model: "reviewer", initials: "EC", color: "neutral" },
  qa: { name: "Scout", role: "QA checker", model: "checker", initials: "SC", color: "blue" },
};
const ROLE_ORDER: RoleId[] = ["dm", "pd", "md", "cr", "qa"];

/* --------------------------------------------------------------- the run */

type Wait = "radius" | "deploy";
interface Step {
  id: string;
  gate: number;
  role: RoleId;
  label: string;
  dur: number;
  wait?: Wait;
  events: [number, string][];
}

const STEPS: Step[] = [
  { id: "intake", gate: 0, role: "dm", label: "Intake", dur: 3200, wait: "radius", events: [
    [0, "Read windesign.json: no confirmed answers yet"],
    [900, "Branding assets: logo and Cobalt accent found in src/assets"],
    [1800, "Customizations: Tabs keep the neutral grey hover"],
    [2800, "Asked you: which corner radius?"],
  ] },
  { id: "plan", gate: 1, role: "dm", label: "Plan", dur: 3000, events: [
    [0, "Planned Invoices: header, 3 KPIs, filter, invoice table"],
    [1500, "Mapped 12 system components, 0 hand-built"],
  ] },
  { id: "gaps", gate: 2, role: "pd", label: "System gaps", dur: 2600, events: [
    [0, "Checked base-components.json for every piece"],
    [1400, "Select needed a visible label: added to the system, tests green"],
  ] },
  { id: "build", gate: 3, role: "pd", label: "Build", dur: 7000, events: [
    [0, "Laying out the page in framed cards"],
    [1600, "Header and actions placed"],
    [3200, "KPI card with dividers built"],
    [4900, "Invoice table streaming in from sample data"],
  ] },
  { id: "motion", gate: 4, role: "md", label: "Motion pass", dur: 4200, events: [
    [0, "Status filter: highlight slides over 300ms (move + glide)"],
    [1600, "Rows fade in with animate-reveal; hovers ease over 200ms"],
    [3000, "motion-check: 0 raw durations, reduced motion covered"],
  ] },
  { id: "content", gate: 5, role: "cr", label: "Content pass", dur: 3400, events: [
    [0, "Long client name truncates with a title"],
    [1500, "Every field and icon button has a label; focus rings visible"],
  ] },
  { id: "deploy", gate: 6, role: "dm", label: "Deploy", dur: 1200, wait: "deploy", events: [
    [0, "Build zip ready. Waiting for you to deploy"],
  ] },
  { id: "qa1", gate: 7, role: "qa", label: "Visual QA", dur: 4600, events: [
    [0, "agenticuix check: light and dark, 1440 and 390"],
    [1800, "Found: amount column clips at 390px"],
    [3000, "Found: Export button hover is invisible in dark"],
  ] },
  { id: "fix", gate: 7, role: "pd", label: "Fix QA issues", dur: 3000, events: [
    [0, "Amounts no longer wrap; table scrolls inside its card on phones"],
    [1500, "Export uses the secondary button hover wash"],
  ] },
  { id: "qa2", gate: 7, role: "qa", label: "Visual QA again", dur: 3000, events: [
    [0, "Re-running the check on all 4 views"],
    [2200, "0 failures. 24 of 24 checks passed"],
  ] },
  { id: "signoff", gate: 8, role: "dm", label: "Sign-off", dur: 2400, events: [
    [0, "Every gate passed"],
    [1400, "Sent you the report with light and dark screenshots"],
  ] },
];

const GATES = ["Intake", "Plan", "System gaps", "Build", "Motion pass", "Content pass", "Deploy", "Visual QA", "Sign-off"];
const AUTO_ANSWER = 6000;

/* -------------------------------------------------------------- the clock */

interface Run {
  step: number;
  t: number; // ms into the current step
  waiting: Wait | null;
  waitedFor: number;
  radius: "smaller" | "standard";
  log: { at: number; role: RoleId; text: string }[];
  clock: number;
  done: boolean;
}

const fresh = (): Run => ({ step: 0, t: 0, waiting: null, waitedFor: 0, radius: "smaller", log: [], clock: 0, done: false });

function useRun() {
  const [run, setRun] = useState<Run>(fresh);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setRun((r) => {
        if (r.done) return r;
        const step = STEPS[r.step]!;
        if (r.waiting) {
          const waitedFor = r.waitedFor + 100;
          if (waitedFor < AUTO_ANSWER) return { ...r, waitedFor, clock: r.clock + 100 };
          return resolve({ ...r, clock: r.clock + 100 }, r.waiting === "radius" ? "Used the recommended option: smaller corners" : "Marked as deployed");
        }
        const t = r.t + 100;
        const log = [...r.log];
        for (const [at, text] of step.events) if (at >= r.t && at < t) log.push({ at: r.clock, role: step.role, text });
        if (t < step.dur) return { ...r, t, log, clock: r.clock + 100 };
        if (step.wait) return { ...r, t: step.dur, log, waiting: step.wait, waitedFor: 0, clock: r.clock + 100 };
        return advance({ ...r, log, clock: r.clock + 100 });
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [paused]);
  const answer = (radius?: Run["radius"]) =>
    setRun((r) =>
      r.waiting === "radius" && radius
        ? resolve({ ...r, radius }, `You chose ${radius === "smaller" ? "B, smaller corners" : "A, standard corners"}`, true)
        : r.waiting === "deploy"
          ? resolve(r, "You deployed. Starting the visual check", true)
          : r,
    );
  return { run, paused, setPaused, answer, restart: () => { setRun(fresh()); setPaused(false); } };
}

function advance(r: Run): Run {
  if (r.step >= STEPS.length - 1) return { ...r, done: true };
  return { ...r, step: r.step + 1, t: 0, waiting: null };
}
function resolve(r: Run, text: string, byYou = false): Run {
  return advance({ ...r, log: [...r.log, { at: r.clock, role: byYou ? "you" as RoleId : STEPS[r.step]!.role, text }] });
}

/* ------------------------------------------------------------- the pieces */

const HOVER = "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
const mmss = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

type AgentState = "waiting" | "working" | "needs-you" | "done";
function agentState(role: RoleId, run: Run): AgentState {
  const cur = STEPS[run.step]!;
  if (!run.done && cur.role === role) return run.waiting ? "needs-you" : "working";
  const later = STEPS.slice(run.step + (run.done ? 1 : 0)).some((s) => s.role === role);
  const earlier = STEPS.slice(0, run.step + (run.done ? 1 : 0)).some((s) => s.role === role);
  if (run.done || (earlier && !later)) return "done";
  return earlier ? "waiting" : "waiting";
}

const STATE_CHIP: Record<AgentState, { label: string; color: "blue" | "yellow" | "lime" | "soft" }> = {
  working: { label: "Working", color: "blue" },
  "needs-you": { label: "Needs you", color: "yellow" },
  done: { label: "Done", color: "lime" },
  waiting: { label: "Waiting", color: "soft" },
};

function GateRow({ i, run }: { i: number; run: Run }) {
  const cur = STEPS[run.step]!;
  const stepsHere = STEPS.filter((s) => s.gate === i);
  const lastIdx = STEPS.indexOf(stepsHere[stepsHere.length - 1]!);
  const done = run.done || run.step > lastIdx;
  const active = !run.done && cur.gate === i;
  const needs = active && run.waiting;
  const qaNote = i === 7 && (run.step > STEPS.findIndex((s) => s.id === "qa1") || run.done) ? (done ? "2 issues fixed" : "2 issues found") : null;
  return (
    <li className="flex min-w-0 items-center gap-3 py-2">
      <span className="grid size-6 shrink-0 place-items-center">
        {done ? <CheckIcon className="size-4 text-status-success-fg" aria-hidden />
          : needs ? <StatusDot color="yellow" pulse />
          : active ? <Spinner size="sm" aria-hidden />
          : <StatusDot color="gray" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-body-sm ${active ? "text-fg" : done ? "text-fg-secondary" : "text-fg-tertiary"}`}>{i + 1}. {GATES[i]}</span>
        {qaNote ? <span className="block truncate text-caption text-fg-tertiary">{qaNote}</span> : null}
      </span>
      {needs ? <Chip variant="compact" color="yellow" className="shrink-0">You</Chip> : null}
    </li>
  );
}

function Feed({ run }: { run: Run }) {
  const items = [...run.log].reverse().slice(0, 12);
  return (
    <ol className="flex flex-col" aria-live="polite" aria-label="Activity">
      {items.map((l) => {
        const you = (l.role as string) === "you";
        const r = you ? null : ROLES[l.role];
        return (
          <li key={`${l.at}-${l.text}`} className="flex animate-reveal gap-3 border-b border-line px-4 py-2.5 last:border-b-0">
            {you ? <Avatar size="xs" color="neutral" initials="You" /> : <Avatar size="xs" initials={r!.initials} color={r!.color} />}
            <div className="min-w-0 flex-1">
              <p className="text-body-sm text-fg">{l.text}</p>
              <p className="text-caption text-fg-tertiary">{you ? "You" : r!.name} · {mmss(l.at)}</p>
            </div>
          </li>
        );
      })}
      {!items.length ? <li className="px-4 py-6 text-body-sm text-fg-tertiary">The manager is starting the intake…</li> : null}
    </ol>
  );
}

function stepIndex(id: string) { return STEPS.findIndex((s) => s.id === id); }

/* ------------------------------------------------------------ characters */

// The five agents of the hero, as pictures, standing on a curve with the
// manager at its top. Each one moves for what it's doing: it bobs while it
// works, hops when it needs you, breathes while it sleeps and sways at rest.
type Pose = "working" | "sleeping" | "coffee" | "chilling" | "needs-you";

const POSE_CSS = `
.agent .bod{transform-origin:50% 100%}
.agent[data-p=working] .bod{animation:agent-bob .7s var(--ds-motion-easing-standard) infinite alternate}
.agent[data-p=needs-you] .bod{animation:agent-hop 1.1s var(--ds-motion-easing-overshoot) infinite}
.agent[data-p=sleeping] .bod{animation:agent-breathe 3s var(--ds-motion-easing-standard) infinite alternate}
.agent[data-p=coffee] .bod,.agent[data-p=chilling] .bod{animation:agent-sway 2.6s var(--ds-motion-easing-standard) infinite alternate}
.agent .z{animation:agent-z 3s var(--ds-motion-easing-out) infinite;opacity:0}
.agent .z:nth-child(2){animation-delay:1s}.agent .z:nth-child(3){animation-delay:2s}
.agent .spark{animation:agent-rise 1.4s var(--ds-motion-easing-out) infinite;opacity:0}
.agent .spark:nth-child(2){animation-delay:.6s}
.agent .pop{animation:agent-pop var(--ds-motion-duration-move) var(--ds-motion-easing-overshoot) both}
.agent-flow{animation:agent-flow 1s linear infinite}
@keyframes agent-bob{to{transform:scale(1.04,.95)}}
@keyframes agent-hop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-10%)}}
@keyframes agent-breathe{to{transform:scale(1.02,1.04)}}
@keyframes agent-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes agent-z{0%{opacity:0;transform:translate(0,4px) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px) scale(1.1)}}
@keyframes agent-rise{0%{opacity:0;transform:translateY(6px) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translateY(-14px) scale(1)}}
@keyframes agent-pop{from{opacity:0;transform:scale(.4)}}
@keyframes agent-flow{to{stroke-dashoffset:-20}}
@media (prefers-reduced-motion:reduce){.agent *,.agent-flow{animation:none!important;opacity:1}}
`;

function Agent({ role, pose, done }: { role: RoleId; pose: Pose; done: boolean }) {
  return (
    <div className="agent relative mx-auto aspect-square h-full" data-p={pose}>
      <img src={`/agents/${ROLES[role].model}.webp`} alt="" width={320} height={320} draggable={false} className="bod size-full object-contain object-bottom select-none" />
      {pose === "working" && (
        <span aria-hidden className="absolute -top-1 end-0 flex flex-col items-center text-accent-600">
          <span className="spark text-caption-strong">✦</span>
          <span className="spark -ms-3 text-caption">✦</span>
        </span>
      )}
      {pose === "sleeping" && (
        <span aria-hidden className="absolute -top-2 end-0 flex flex-col items-end font-semibold text-fg-tertiary">
          <span className="z text-caption">z</span>
          <span className="z text-body-sm">z</span>
          <span className="z text-body-md">Z</span>
        </span>
      )}
      {pose === "needs-you" && (
        <span aria-hidden className="pop absolute -top-2 -end-1 grid size-6 place-items-center rounded-full bg-status-warning-solid text-caption-strong text-fg shadow-raised sm:size-7">?</span>
      )}
      {done && (
        <span aria-hidden className="pop absolute end-0 bottom-0 grid size-5 place-items-center rounded-full bg-status-success-solid text-on-action ring-2 ring-surface sm:size-6">
          <CheckIcon className="size-3.5" />
        </span>
      )}
    </div>
  );
}

/** What an agent does when it isn't working: before its turn, and after. */
const REST: Record<RoleId, { before: Pose; after: Pose }> = {
  dm: { before: "coffee", after: "coffee" },
  pd: { before: "coffee", after: "chilling" },
  md: { before: "sleeping", after: "coffee" },
  cr: { before: "chilling", after: "coffee" },
  qa: { before: "sleeping", after: "chilling" },
};
const POSE_LABEL: Record<Pose, string> = { working: "Working", sleeping: "Sleeping", coffee: "Coffee break", chilling: "Chilling", "needs-you": "Needs you" };

function poseOf(role: RoleId, run: Run): { pose: Pose; done: boolean } {
  const state = agentState(role, run);
  if (state === "working") return { pose: "working", done: false };
  if (state === "needs-you") return { pose: "needs-you", done: false };
  const idx = STEPS.findIndex((s) => s.role === role);
  const started = run.done || idx <= run.step;
  return state === "done" ? { pose: REST[role].after, done: true } : { pose: started ? REST[role].after : REST[role].before, done: false };
}

function Member({ role, run }: { role: RoleId; run: Run }) {
  const r = ROLES[role];
  const { pose, done } = poseOf(role, run);
  const live = pose === "working" || pose === "needs-you";
  const chip = done ? { label: "Done", color: "lime" as const }
    : live ? { label: POSE_LABEL[pose], color: pose === "working" ? ("blue" as const) : ("yellow" as const) }
    : { label: POSE_LABEL[pose], color: "soft" as const };
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 text-center">
      <div className="h-16 w-full sm:h-24">
        <Agent role={role} pose={pose} done={done} />
      </div>
      <p className="mt-1 max-w-full truncate text-body-sm-strong text-fg sm:text-body-md-strong" title={`${r.name}, ${r.role}`}>
        {r.name}
        <span className="sr-only">, {r.role}</span>
      </p>
      <p aria-hidden className="max-w-full truncate text-caption text-fg-tertiary max-sm:hidden">{r.role}</p>
      <Chip variant="compact" color={chip.color} className="max-w-full truncate max-sm:hidden">{chip.label}</Chip>
      {/* A phone's column is too narrow for the label: a dot says the same, and the label stays for screen readers. */}
      <span className="sm:hidden">
        <StatusDot color={done ? "green" : pose === "working" ? "indigo" : pose === "needs-you" ? "yellow" : "gray"} pulse={live} aria-hidden />
        <span className="sr-only">{chip.label}</span>
      </span>
    </div>
  );
}

/** Where each agent stands on the curve, left to right: the manager at the top, the ones who report further down. */
const CURVE: { role: RoleId; drop: string }[] = [
  { role: "md", drop: "pt-10 sm:pt-16" },
  { role: "pd", drop: "pt-2.5 sm:pt-4" },
  { role: "dm", drop: "" },
  { role: "cr", drop: "pt-2.5 sm:pt-4" },
  { role: "qa", drop: "pt-10 sm:pt-16" },
];

/** How far along each half of the curve, from the top, the line is lit for the agent at work. */
const LIT: Record<RoleId, { side: "left" | "right" | null; length: number }> = {
  dm: { side: null, length: 0 },
  pd: { side: "left", length: 46 },
  md: { side: "left", length: 100 },
  cr: { side: "right", length: 46 },
  qa: { side: "right", length: 100 },
};

/** The curve the agents stand on. The half that leads to the agent at work turns accent, with work flowing along it. */
function Curve({ run }: { run: Run }) {
  const box = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cur = STEPS[run.step]!;
  const lit = run.done ? { side: null, length: 0 } : LIT[cur.role];
  const { w, h } = size;
  // Two halves of one curve, in pixels, each drawn from the top (the manager) outwards to the outer agents.
  const halves = { left: `M${w / 2} 0 Q${w * 0.3} 0 ${w * 0.1} ${h}`, right: `M${w / 2} 0 Q${w * 0.7} 0 ${w * 0.9} ${h}` };
  return (
    <svg ref={box} aria-hidden viewBox={`0 0 ${w || 1} ${h || 1}`} className="pointer-events-none absolute inset-x-0 top-8 h-10 w-full overflow-visible sm:top-12 sm:h-16">
      {w > 0 &&
        (["left", "right"] as const).map((side) => (
          <g key={side}>
            <path d={halves[side]} fill="none" className="stroke-line" strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
            <path
              d={halves[side]}
              pathLength={100}
              fill="none"
              strokeWidth={2.5}
              strokeLinecap="round"
              className="stroke-accent-600 transition-[stroke-dashoffset] duration-(--ds-motion-duration-slow) ease-out motion-reduce:transition-none"
              strokeDasharray="100 100"
              strokeDashoffset={lit.side === side ? 100 - lit.length : 100}
            />
          </g>
        ))}
    </svg>
  );
}

function Stage({ run }: { run: Run }) {
  return (
    <div className="relative px-2 pt-4 pb-5 sm:px-6 sm:pt-6">
      <style>{POSE_CSS}</style>
      <Curve run={run} />
      <div className="relative grid grid-cols-5">
        {CURVE.map(({ role, drop }) => (
          <div key={role} className={`min-w-0 px-1 ${drop}`}>
            <Member role={role} run={run} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- questions */

function Ask({ run, answer }: { run: Run; answer: (r?: Run["radius"]) => void }) {
  const [pick, setPick] = useState<Run["radius"]>("smaller");
  if (!run.waiting) return null;
  const left = Math.max(0, Math.ceil((AUTO_ANSWER - run.waitedFor) / 1000));
  return (
    <Card variant="framed" className="animate-reveal">
      <CardHeader
        title={run.waiting === "radius" ? "Which corner radius should this use?" : "Ready to deploy"}
        description={run.waiting === "radius" ? "Nimbus won't build until you answer." : "Agents never deploy on their own. Deploy, then tell the team."}
        action={<Chip variant="compact" color="yellow">Needs you</Chip>}
      />
      <CardPanel className="flex flex-wrap items-center gap-3 p-4">
        {run.waiting === "radius" ? (
          <>
            <SegmentedControl aria-label="Corner radius" selectedKeys={[pick]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setPick(v as Run["radius"]); }}>
              <SegmentedControlItem id="smaller">B. Smaller (recommended)</SegmentedControlItem>
              <SegmentedControlItem id="standard">A. Standard</SegmentedControlItem>
            </SegmentedControl>
            <Button size="sm" onPress={() => answer(pick)}>Answer</Button>
          </>
        ) : (
          <Button size="sm" onPress={() => answer()}>I've deployed</Button>
        )}
        <span className="text-caption text-fg-tertiary">Demo: answers itself in {left}s</span>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------- intake, as answered */

function Answers({ run }: { run: Run }) {
  const asked = run.done || run.step > 0;
  const rows: [string, string | null][] = [
    ["Branding assets", run.log.length > 1 ? "Logo and Cobalt accent" : null],
    ["Customizations", run.log.length > 2 ? "Tabs: neutral grey hover" : null],
    ["Corner radius", asked ? (run.radius === "smaller" ? "B. Smaller corners" : "A. Standard") : null],
    ["Themes", asked ? "Light and dark" : null],
  ];
  return (
    <div className="px-4 py-3">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-body-sm text-fg-tertiary">{k}</dt>
            <dd className="min-w-0 truncate text-end text-body-sm text-fg" title={v ?? undefined}>{v ?? <span className="text-fg-tertiary">Not asked yet</span>}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}


/* ------------------------------------------------------------------ card */

/** The team and its gates in framed cards, running on a loop. */
export function AgentTeam({ compact = false }: { compact?: boolean }) {
  const { run, paused, setPaused, answer, restart } = useRun();
  const cur = STEPS[run.step]!;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Ask run={run} answer={answer} />
      <Card variant="framed">
        <CardHeader
          title="The design team"
          description={run.done ? "Every agent finished its part" : run.waiting ? `${ROLES[cur.role].name} is waiting for you` : `${ROLES[cur.role].name} is on ${cur.label.toLowerCase()}`}
          action={
            <span className="flex items-center gap-2">
              <Button variant="secondary" size="sm" leadingIcon={paused ? PlayIcon : PauseIcon} onPress={() => setPaused(!paused)} isDisabled={run.done}>
                {paused ? "Resume" : "Pause"}
              </Button>
              <Button variant="secondary" size="sm" leadingIcon={RefreshIcon} onPress={restart}>
                Replay
              </Button>
            </span>
          }
        />
        <CardPanel>
          <Stage run={run} />
        </CardPanel>
      </Card>
      {!compact && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Card variant="framed">
            <CardHeader title="Gates" description="A failed gate sends work back to its owner" />
            <CardPanel className="px-3 py-1">
              <ol className="grid gap-x-6 sm:grid-cols-2">
                {GATES.map((_, i) => (
                  <GateRow key={i} i={i} run={run} />
                ))}
              </ol>
            </CardPanel>
          </Card>
          <Card variant="framed">
            <CardHeader title="Project answers" description="Saved in the project's config file" />
            <CardPanel>
              <Answers run={run} />
            </CardPanel>
          </Card>
        </div>
      )}
    </div>
  );
}
