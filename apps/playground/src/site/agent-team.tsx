import { useEffect, useId, useState, type ReactNode } from "react";
import { RiCheckLine, RiPauseLine, RiPlayLine, RiRestartLine } from "@remixicon/react";
import { Avatar, Button, Card, CardHeader, CardPanel, Chip, SegmentedControl, SegmentedControlItem, Spinner, StatusDot } from "@windesign-ds/react";

/**
 * The design team, as a live demo: five agents in their hierarchy, each
 * working, resting or waiting on the person, with the nine gates beside them.
 * A simulated run of the rules in packages/react/rules; sample data.
 */

/* ------------------------------------------------------------------ team */

type RoleId = "dm" | "pd" | "md" | "cr" | "qa";
const ROLES: Record<RoleId, { name: string; initials: string; color: "blue" | "lime" | "pink" | "neutral"; job: string }> = {
  dm: { name: "Design manager", initials: "DM", color: "blue", job: "Intake, plan, sign-off" },
  pd: { name: "Product designer", initials: "PD", color: "lime", job: "Layout from system components" },
  md: { name: "Motion designer", initials: "MD", color: "pink", job: "Tokens, easing, reduced motion" },
  cr: { name: "Content & access", initials: "CA", color: "neutral", job: "Long content, focus, labels" },
  qa: { name: "QA checker", initials: "QA", color: "blue", job: "Visual check after deploy" },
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
    [0, "windesign-ds check: light and dark, 1440 and 390"],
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
        {done ? <RiCheckLine className="size-4 text-status-success-fg" aria-hidden />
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

// Each agent is a soft character of its own shape. Fills come from the
// colour primitives; the face ink stays dark in both themes, like the toys.
type Pose = "working" | "sleeping" | "coffee" | "chilling" | "needs-you";

const INK = "var(--ds-color-neutral-950)";
const PALE = "var(--ds-color-neutral-50)";
const LIGHT = "var(--ds-color-bg-surface)";

interface Look {
  fill: string;
  deep: string;
  texture: "ribs" | "knit" | "speck" | "bricks";
  top: number; // y of the head top, for headphones and bubbles
  eyes: [number, number][];
  eyeR: number;
  hand: [number, number]; // where a held tool sits
  shape: (fill: string) => ReactNode;
}

const LOOKS: Record<RoleId, Look> = {
  dm: {
    fill: "var(--ds-color-purple-400)", deep: "var(--ds-color-purple-600)", texture: "ribs", top: 38, eyeR: 3.6,
    eyes: [[70, 70], [88, 70]], hand: [136, 108],
    shape: (f) => <path d="M26 140V92a54 54 0 0 1 108 0v48h-28V98a26 26 0 0 0-52 0v42z" fill={f} />,
  },
  pd: {
    fill: "var(--ds-color-teal-300)", deep: "var(--ds-color-teal-600)", texture: "bricks", top: 46, eyeR: 3.2,
    eyes: [[90, 106], [100, 106]], hand: [136, 116],
    shape: (f) => <path d="M80 44c6 0 10 3 14 9l40 70c6 11 0 17-10 17H36c-10 0-16-6-10-17l40-70c4-6 8-9 14-9z" fill={f} />,
  },
  md: {
    fill: "var(--ds-color-yellow-400)", deep: "var(--ds-color-yellow-600)", texture: "knit", top: 52, eyeR: 3.4,
    eyes: [[72, 100], [88, 100]], hand: [138, 106],
    shape: (f) => (
      <g fill={f}>
        <circle cx="80" cy="100" r="30" /><circle cx="80" cy="70" r="20" /><circle cx="108" cy="92" r="20" />
        <circle cx="52" cy="92" r="20" /><circle cx="98" cy="122" r="18" /><circle cx="62" cy="122" r="18" />
      </g>
    ),
  },
  cr: {
    fill: "var(--ds-color-indigo-500)", deep: "var(--ds-color-indigo-800)", texture: "speck", top: 42, eyeR: 3,
    eyes: [[70, 66], [84, 66]], hand: [128, 104],
    shape: (f) => <rect x="52" y="42" width="56" height="98" rx="26" fill={f} />,
  },
  qa: {
    fill: "var(--ds-color-rose-500)", deep: "var(--ds-color-rose-700)", texture: "speck", top: 46, eyeR: 7,
    eyes: [[86, 84]], hand: [130, 112],
    shape: (f) => (
      <g fill={f}>
        <path d="M48 140l20-72h24l20 72z" />
        <path d="M54 72c10-20 46-30 66-24-8 6-10 14-30 18-14 3-26 4-36 6z" />
        <path d="M44 110c18-10 52-14 74-8-6 7-14 10-34 12-16 2-28 0-40-4z" />
      </g>
    ),
  },
};

const PAL_CSS = `
.pal .bod{transform-box:fill-box;transform-origin:50% 100%}
.pal[data-p=working] .bod{animation:pal-squash .7s var(--ds-motion-easing-standard) infinite alternate}
.pal[data-p=working] .tool{transform-box:fill-box;transform-origin:50% 100%;animation:pal-wiggle .7s var(--ds-motion-easing-standard) infinite alternate}
.pal[data-p=working] .spark{animation:pal-rise 1.4s var(--ds-motion-easing-out) infinite}
.pal[data-p=working] .spark:nth-of-type(2){animation-delay:.5s}
.pal[data-p=sleeping] .bod{animation:pal-breathe 3s var(--ds-motion-easing-standard) infinite alternate}
.pal .z{animation:pal-z 3s var(--ds-motion-easing-out) infinite;opacity:0}
.pal .z:nth-of-type(2){animation-delay:1s}.pal .z:nth-of-type(3){animation-delay:2s}
.pal[data-p=coffee] .mug{transform-box:fill-box;transform-origin:20% 80%;animation:pal-sip 4s var(--ds-motion-easing-standard) infinite}
.pal .steam{animation:pal-steam 2.4s var(--ds-motion-easing-out) infinite;opacity:0}
.pal .steam:nth-of-type(2){animation-delay:1.2s}
.pal[data-p=chilling] .bod{transform-box:fill-box;transform-origin:50% 100%;animation:pal-sway 2.4s var(--ds-motion-easing-standard) infinite alternate}
.pal .note{animation:pal-rise 2.4s var(--ds-motion-easing-out) infinite;opacity:0}
.pal .note:nth-of-type(2){animation-delay:1.2s}
.pal[data-p=needs-you] .bod{animation:pal-hop 1.1s var(--ds-motion-easing-overshoot) infinite}
.pal .bubble{transform-box:fill-box;transform-origin:0 100%;animation:pal-pop var(--ds-motion-duration-move) var(--ds-motion-easing-overshoot) both}
.pal .badge{transform-box:fill-box;transform-origin:50% 50%;animation:pal-pop var(--ds-motion-duration-move) var(--ds-motion-easing-overshoot) both}
.pal .lid{animation:pal-blink 5s steps(1) infinite}
@keyframes pal-squash{to{transform:scale(1.03,.95)}}
@keyframes pal-breathe{to{transform:scale(1.015,1.03)}}
@keyframes pal-sway{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes pal-hop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-8px)}}
@keyframes pal-wiggle{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(-2px)}}
@keyframes pal-rise{0%{opacity:0;transform:translateY(6px)}30%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}
@keyframes pal-z{0%{opacity:0;transform:translate(0,4px) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-18px) scale(1.1)}}
@keyframes pal-steam{0%{opacity:0;transform:translateY(2px) scaleY(.6)}40%{opacity:.8}100%{opacity:0;transform:translateY(-12px) scaleY(1)}}
@keyframes pal-sip{0%,60%,100%{transform:rotate(0)}70%,85%{transform:rotate(-22deg) translate(4px,-6px)}}
@keyframes pal-pop{from{opacity:0;transform:scale(.4)}}
@keyframes pal-blink{0%,92%,100%{opacity:0}94%{opacity:1}}
@media (prefers-reduced-motion:reduce){.pal *{animation:none!important;opacity:1}}
`;

function Texture({ id, kind, color }: { id: string; kind: Look["texture"]; color: string }) {
  if (kind === "ribs") return <pattern id={id} width="7" height="10" patternUnits="userSpaceOnUse"><rect width="3" height="10" fill={color} opacity=".18" /></pattern>;
  if (kind === "knit") return <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3l3-2 3 2M0 6l3-2 3 2" fill="none" stroke={color} strokeWidth=".9" opacity=".25" /></pattern>;
  if (kind === "bricks") return <pattern id={id} width="34" height="22" patternUnits="userSpaceOnUse"><path d="M0 21h34M17 0v11M0 11h34M0 11v10" fill="none" stroke={color} strokeWidth="1.2" opacity=".22" /></pattern>;
  return <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2 2l2 1M6 6l1 2M7 2l-1 1" stroke={color} strokeWidth=".9" opacity=".3" /></pattern>;
}

function Eyes({ look, pose }: { look: Look; pose: Pose }) {
  const r = look.eyeR;
  return (
    <g>
      {look.eyes.map(([x, y], i) => {
        if (pose === "sleeping") return <path key={i} d={`M${x - r} ${y}q${r} ${r * 0.9} ${r * 2} 0`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />;
        if (pose === "chilling") return <path key={i} d={`M${x - r} ${y + 1}q${r} ${-r * 1.1} ${r * 2} 0`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />;
        const dx = pose === "working" ? r * 0.35 : 0;
        const big = pose === "needs-you" ? 1.25 : 1;
        return (
          <g key={i}>
            <circle cx={x + dx} cy={y} r={r * big} fill={INK} />
            <circle cx={x + dx - r * 0.35} cy={y - r * 0.4} r={r * 0.32} fill={PALE} />
            {pose === "coffee" ? <rect x={x - r - 0.5} y={y - r - 0.5} width={r * 2 + 1} height={r} fill={look.fill} /> : null}
            {pose === "working" ? <rect className="lid" x={x - r - 0.5} y={y - r - 0.5} width={r * 2 + 1} height={r * 2 + 1} fill={look.fill} /> : null}
          </g>
        );
      })}
    </g>
  );
}

/** The thing each agent holds while working. */
function WorkTool({ role, at: [x, y] }: { role: RoleId; at: [number, number] }) {
  const t = `translate(${x - 12} ${y - 22})`;
  const card = <rect x="0" y="2" width="24" height="28" rx="4" fill={LIGHT} stroke={INK} strokeWidth="1.4" />;
  return (
    <g transform={t}><g className="tool">
      {role === "dm" ? (<>{card}<rect x="8" y="0" width="8" height="5" rx="2" fill={INK} /><path d="M5 12l2 2 4-4M5 21l2 2 4-4" fill="none" stroke="var(--ds-color-emerald-600)" strokeWidth="1.6" strokeLinecap="round" /><path d="M14 12h6M14 21h6" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity=".4" /></>)
        : role === "pd" ? (<>{card}<rect x="4" y="7" width="7" height="7" rx="2" fill="var(--ds-color-accent-600)" /><rect x="13" y="7" width="7" height="7" rx="2" fill="var(--ds-color-yellow-400)" /><rect x="4" y="17" width="16" height="8" rx="2" fill="var(--ds-color-teal-300)" /></>)
        : role === "md" ? (<><path d="M-2 22c5-14 10-14 14 0s9 14 14 0" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" /><circle cx="26" cy="20" r="3" fill="var(--ds-color-accent-600)" /></>)
        : role === "cr" ? (<><circle cx="10" cy="12" r="9" fill={LIGHT} stroke={INK} strokeWidth="1.6" /><path d="M6 12h8M6 9h5" stroke="var(--ds-color-accent-600)" strokeWidth="1.4" strokeLinecap="round" /><path d="m17 19 7 8" stroke={INK} strokeWidth="3" strokeLinecap="round" /></>)
        : (<>{card}<path d="M5 10l2 2 4-4M5 18l2 2 4-4" fill="none" stroke="var(--ds-color-emerald-600)" strokeWidth="1.6" strokeLinecap="round" /><path d="M5 26h14" stroke="var(--ds-color-rose-500)" strokeWidth="1.6" strokeLinecap="round" /></>)}
    </g></g>
  );
}

function Pal({ role, pose, done }: { role: RoleId; pose: Pose; done: boolean }) {
  const look = LOOKS[role];
  const uid = useId().replace(/:/g, "");
  const [hx, hy] = look.hand;
  return (
    <svg viewBox="0 0 160 150" className="pal h-auto w-full" data-p={pose} aria-hidden>
      <defs>
        <Texture id={`tx${uid}`} kind={look.texture} color={look.deep} />
        <radialGradient id={`sh${uid}`} cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor={PALE} stopOpacity=".35" />
          <stop offset=".55" stopColor={PALE} stopOpacity="0" />
          <stop offset="1" stopColor={INK} stopOpacity=".22" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="142" rx="50" ry="5" fill={INK} opacity=".1" />
      <g className="bod">
        {look.shape(look.fill)}
        {look.shape(`url(#tx${uid})`)}
        {look.shape(`url(#sh${uid})`)}
        <Eyes look={look} pose={pose} />
        {pose === "chilling" ? (
          <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
            <path d={`M58 ${look.top + 22}c0-26 44-26 44 0`} />
            <rect x="52" y={look.top + 18} width="9" height="14" rx="4" fill={INK} />
            <rect x="99" y={look.top + 18} width="9" height="14" rx="4" fill={INK} />
          </g>
        ) : null}
      </g>

      {pose === "working" ? (
        <>
          <WorkTool role={role} at={[hx, hy]} />
          <path className="spark" d={`M${hx + 8} ${hy - 34}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z`} fill="var(--ds-color-accent-600)" />
          <path className="spark" d={`M${hx - 10} ${hy - 40}l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z`} fill="var(--ds-color-yellow-500)" />
        </>
      ) : null}

      {pose === "sleeping" ? (
        <g fill={INK} fontWeight="700" fontFamily="inherit">
          <text className="z" x="112" y={look.top + 6} fontSize="13">z</text>
          <text className="z" x="118" y={look.top - 2} fontSize="16">z</text>
          <text className="z" x="124" y={look.top - 10} fontSize="19">Z</text>
        </g>
      ) : null}

      {pose === "coffee" ? (
        <g>
          <g className="mug">
            <rect x="18" y="114" width="18" height="20" rx="4" fill={LIGHT} stroke={INK} strokeWidth="1.6" />
            <path d="M36 119c6 0 6 10 0 10" fill="none" stroke={INK} strokeWidth="1.6" />
            <rect x="21" y="120" width="12" height="4" rx="2" fill="var(--ds-color-terracotta-500)" />
          </g>
          <path className="steam" d="M24 110c-3-4 3-6 0-10" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity=".5" />
          <path className="steam" d="M30 110c-3-4 3-6 0-10" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity=".5" />
        </g>
      ) : null}

      {pose === "chilling" ? (
        <g fill={INK}>
          <text className="note" x="120" y={look.top + 10} fontSize="14">♪</text>
          <text className="note" x="128" y={look.top} fontSize="16">♫</text>
        </g>
      ) : null}

      {pose === "needs-you" ? (
        <g className="bubble">
          <rect x="112" y={look.top - 34} width="34" height="26" rx="11" fill="var(--ds-color-status-warning-solid)" />
          <path d={`M118 ${look.top - 10}l-6 9 12-7z`} fill="var(--ds-color-status-warning-solid)" />
          <text x="129" y={look.top - 15} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>?</text>
        </g>
      ) : null}

      {done ? (
        <g className="badge">
          <circle cx="132" cy="128" r="11" fill="var(--ds-color-status-success-solid)" stroke={LIGHT} strokeWidth="2.5" />
          <path d="m127 128 3.5 3.5 6.5-7" fill="none" stroke={PALE} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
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

const TITLE: Record<RoleId, string> = { dm: "Lead", pd: "Reports to the manager", md: "Reports to the designer", cr: "Reports to the designer", qa: "Reports to the designer" };

function Member({ role, run, level }: { role: RoleId; run: Run; level: 1 | 2 | 3 }) {
  const r = ROLES[role];
  const { pose, done } = poseOf(role, run);
  const last = [...run.log].reverse().find((l) => l.role === role);
  const live = pose === "working" || pose === "needs-you";
  const chip = done ? { label: <>Done<span className="max-sm:hidden"> · {POSE_LABEL[pose].toLowerCase()}</span></>, color: "lime" as const }
    : live ? { label: POSE_LABEL[pose], color: pose === "working" ? ("blue" as const) : ("yellow" as const) }
    : { label: POSE_LABEL[pose], color: "soft" as const };
  const width = level === 1 ? "max-w-40 sm:max-w-48" : level === 2 ? "max-w-32 sm:max-w-44" : "max-w-28 sm:max-w-40";
  return (
    <div className={`relative flex w-full min-w-0 flex-col items-center gap-1.5 rounded-item px-2 pt-2 pb-3 text-center transition-[background-color] duration-(--ds-motion-duration-move) ease-out motion-reduce:transition-none ${live ? "bg-accent-600/8" : ""}`}>
      <div className={`w-full ${width}`}><Pal role={role} pose={pose} done={done} /></div>
      <p className={`max-w-full truncate text-fg ${level === 1 ? "text-title-md-strong" : "text-body-md-strong"}`} title={r.name}>{r.name}</p>
      <p className="max-w-full truncate text-caption text-fg-tertiary max-sm:hidden" title={TITLE[role]}>{TITLE[role]}</p>
      <Chip variant="compact" color={chip.color}>{chip.label}</Chip>
      <p key={last?.text ?? r.job} className="line-clamp-2 min-h-8 max-w-60 animate-reveal text-caption text-fg-secondary" title={last?.text ?? r.job}>{live || done ? last?.text ?? r.job : r.job}</p>
    </div>
  );
}

/** One connector between levels; it turns accent while work flows down it. */
function Link({ on, className = "" }: { on: boolean; className?: string }) {
  return <span aria-hidden className={`block transition-colors duration-(--ds-motion-duration-move) ease-out motion-reduce:transition-none ${on ? "bg-accent-600" : "bg-line"} ${className}`} />;
}

function Stage({ run }: { run: Run }) {
  const cur = STEPS[run.step]!;
  const below = run.done ? false : ["pd", "md", "cr", "qa"].includes(cur.role);
  const third = run.done ? false : ["md", "cr", "qa"].includes(cur.role);
  return (
    <div className="flex flex-col items-center px-3 pt-2 pb-4">
      <style>{PAL_CSS}</style>
      <Member role="dm" run={run} level={1} />
      <Link on={below} className="h-6 w-0.5" />
      <Member role="pd" run={run} level={2} />
      <Link on={third} className="h-5 w-0.5" />
      <div className="relative grid w-full max-w-3xl grid-cols-3 gap-2">
        <Link on={third} className="absolute top-0 left-[16.66%] h-0.5 w-[66.66%]" />
        {(["md", "cr", "qa"] as RoleId[]).map((role) => (
          <div key={role} className="flex min-w-0 flex-col items-center">
            <Link on={!run.done && cur.role === role} className="h-5 w-0.5" />
            <Member role={role} run={run} level={3} />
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
        description={run.waiting === "radius" ? "The manager won't build until you answer." : "Agents never deploy on their own. Deploy, then tell the team."}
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
              <Button variant="secondary" size="sm" leadingIcon={paused ? RiPlayLine : RiPauseLine} onPress={() => setPaused(!paused)} isDisabled={run.done}>
                {paused ? "Resume" : "Pause"}
              </Button>
              <Button variant="secondary" size="sm" leadingIcon={RiRestartLine} onPress={restart}>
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
