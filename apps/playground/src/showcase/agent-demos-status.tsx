import { useEffect, useRef, useState } from "react";
import {
  ActivityPill, AgentHierarchy, AgentSwimlanes, Button, ContextMeter, ParallelAgents, RunInbox, SegmentedControl, SegmentedControlItem, SmoothHeight, SpanWaterfall, SpendMeter,
  StepLoader, StepTimeline, ThinkingIndicator, JobToast, Toaster, createToastQueue, WebSearch, ThinkingSteps, ThoughtLog,
  type AgentNode, type JobState, type ResearchStep, type ThinkingStep, type ContextMeterPart, type CrewAgent, type CrewHandoff, type InboxRun, type Lane, type LoaderMarkVariant, type Span, type ThinkingVariant, type TimelineStep,
} from "@agenticuix/react";
import { StopSolidIcon } from "@agenticuix/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only. */

const PARTS: ContextMeterPart[] = [
  { kind: "instructions", tokens: 6200, items: ["System prompt", "Team style guide", "Project rules"] },
  { kind: "files", tokens: 48_000, items: ["pricing.tsx", "plans.json", "Pricing guide.pdf (12 pages)"] },
  { kind: "tools", tokens: 31_500, items: ["Search results ×3", "CRM lookup", "Test run output"] },
  { kind: "chat", tokens: 74_000, items: ["42 turns since 9:10", "3 pasted screenshots"] },
];

export function ContextMeterDemo() {
  const { t, replay } = useReplayClock(4000, 200);
  const [compacted, setCompacted] = useState(false);
  useEffect(() => { if (t < 250) setCompacted(false); }, [t]);
  // The conversation grows while the demo plays; Compact folds it down.
  const grow = Math.round((t / 4000) * 9000);
  const parts = PARTS.map((p) => (p.kind === "chat" ? { ...p, tokens: compacted ? 22_000 : p.tokens + grow } : p.kind === "tools" && compacted ? { ...p, tokens: 12_000 } : p));
  const chatNow = PARTS[3]!.tokens + grow;
  return (
    <Stage onReplay={replay} minHeight={360} className="items-start">
      <div className="flex flex-col items-center gap-3">
        <ContextMeter
          parts={parts}
          limit={200_000}
          onCompact={() => new Promise<number>((r) => setTimeout(() => { setCompacted(true); r(chatNow - 22_000 + (31_500 - 12_000)); }, 900))}
        />
        <p className="max-w-56 text-center text-caption text-fg-tertiary">Open it to see what fills the context, then Compact.</p>
      </div>
    </Stage>
  );
}

const STEPS = ["Reading the brief", "Finding three venues", "Checking dates and prices", "Drafting the summary"];

export function StepLoaderDemo() {
  const { t, replay } = useReplayClock(10_000, 200);
  const [variant, setVariant] = useState<LoaderMarkVariant>("radar");
  const current = Math.min(STEPS.length, Math.floor(t / 2200));
  return (
    <Stage onReplay={replay} minHeight={380} className="items-start">
      <div className="flex w-full max-w-sm flex-col items-center gap-5">
        <SegmentedControl aria-label="Loader mark" selectedKeys={[variant]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setVariant(v as LoaderMarkVariant); }}>
          <SegmentedControlItem id="radar">Radar</SegmentedControlItem>
          <SegmentedControlItem id="dots">Dots</SegmentedControlItem>
          <SegmentedControlItem id="ring">Ring</SegmentedControlItem>
          <SegmentedControlItem id="bars">Bars</SegmentedControlItem>
        </SegmentedControl>
        <StepLoader steps={STEPS} current={current} variant={variant} defaultOpen />
      </div>
    </Stage>
  );
}

const STATUS = ["Reading your question", "Looking through 3 files", "Comparing the two plans", "Writing the answer"];
const VARIANTS: ThinkingVariant[] = ["orbit", "morph", "scan", "stream", "matrix", "stack"];

export function ThinkingStatesDemo() {
  const [run, setRun] = useState(0);
  const started = useRef(Date.now());
  return (
    <Stage onReplay={() => { started.current = Date.now(); setRun((r) => r + 1); }} minHeight={360}>
      <div key={run} className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        {VARIANTS.map((v) => (
          <div key={v} className="flex min-w-0 flex-col gap-2 rounded-panel border border-line bg-surface p-4 shadow-raised">
            <span className="text-caption capitalize text-fg-tertiary">{v}</span>
            <ThinkingIndicator variant={v} status={STATUS} startedAt={started.current} />
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* ── Status pill ── */

const PILL_LINES = ["Reading 4 files", "Searching the help center", "Comparing the pricing tables side by side", "Writing the summary", "Done, 3 changes ready"];

export function StatusPillDemo() {
  const { t, replay } = useReplayClock(9000, 200);
  const i = Math.min(PILL_LINES.length - 1, Math.floor(t / 2000));
  const done = i === PILL_LINES.length - 1;
  const started = useRef(Date.now());
  return (
    <Stage onReplay={() => { started.current = Date.now(); replay(); }} minHeight={300}>
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        <ActivityPill activity={PILL_LINES[i]!} state={done ? "done" : "running"} startedAt={started.current} />
        <ActivityPill
          variant="bar"
          activity={PILL_LINES[i]!}
          state={done ? "done" : "running"}
          startedAt={started.current}
          action={done ? <Button size="xs" variant="secondary">Review</Button> : <Button size="xs" variant="tertiary" leadingIcon={StopSolidIcon}>Stop</Button>}
        />
      </div>
    </Stage>
  );
}

/* ── Run cost ── */

export function RunCostDemo() {
  const { t, replay } = useReplayClock(8000, 150);
  const [paused, setPaused] = useState(false);
  const [cap, setCap] = useState(5);
  const [pauseAtCap, setPauseAtCap] = useState(true);
  const pausedAt = useRef<number | null>(null);
  useEffect(() => { if (t < 200) { setPaused(false); setCap(5); pausedAt.current = null; } }, [t]);
  if (paused && pausedAt.current == null) pausedAt.current = t;
  if (!paused) pausedAt.current = null;
  const at = paused && pausedAt.current != null ? pausedAt.current : t;
  const spent = Math.min(pauseAtCap ? cap : 99, (at / 8000) * 6.4);
  return (
    <Stage onReplay={replay} minHeight={360}>
      <SpendMeter
        spent={spent}
        cap={cap}
        running={!paused}
        tokensIn={Math.round(at * 21)}
        tokensOut={Math.round(at * 4.2)}
        toolCalls={Math.floor(at / 650)}
        pauseAtCap={pauseAtCap}
        onPauseAtCapChange={setPauseAtCap}
        onToggle={(r) => setPaused(!r)}
        onRaiseCap={() => setCap((c) => c + 5)}
        className="w-full max-w-md"
      />
    </Stage>
  );
}

/* ── Approval queue ── */

const QUEUE: InboxRun[] = [
  { id: "q1", title: "Send the renewal offer to 24 accounts", agent: "Outreach agent", status: "needs-you", detail: "waiting to send", when: "2m" },
  { id: "q2", title: "Refund order 4471", agent: "Support agent", status: "needs-you", detail: "over the auto limit", when: "6m" },
  { id: "q3", title: "Draft the board update", agent: "Writer", status: "running", when: "", startedAt: Date.now() - 42_000 },
  { id: "q4", title: "Import March invoices", agent: "Finance agent", status: "failed", detail: "the file had no header row", when: "12m" },
  { id: "q5", title: "Tag new tickets", agent: "Support agent", status: "done", when: "20m" },
];

export function ApprovalQueueDemo() {
  const [runs, setRuns] = useState(QUEUE);
  const { t, replay } = useReplayClock(6000, 250);
  useEffect(() => { if (t < 300) setRuns(QUEUE.map((r) => (r.status === "running" ? { ...r, startedAt: Date.now() - 42_000 } : r))); }, [t]);
  // The running draft finishes on its own after a moment.
  useEffect(() => { if (t >= 5000) setRuns((rs) => rs.map((r) => (r.id === "q3" && r.status === "running" ? { ...r, status: "done", when: "now" } : r))); }, [t]);
  const set = (id: string, patch: Partial<InboxRun>) => setRuns((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <Stage onReplay={replay} minHeight={460}>
      <RunInbox
        layout="groups"
        runs={runs}
        onApprove={(id) => { set(id, { status: "running", startedAt: Date.now(), detail: "approved, working" }); setTimeout(() => set(id, { status: "done", when: "now", detail: undefined }), 2600); }}
        onRetry={(id) => { set(id, { status: "running", startedAt: Date.now(), detail: "trying again" }); setTimeout(() => set(id, { status: "done", when: "now", detail: undefined }), 2600); }}
        className="w-full max-w-xl"
      />
    </Stage>
  );
}

/* ── Agent run timeline ── */

const TL: TimelineStep[] = [
  { id: "a", label: "Plan the work", kind: "model", start: 0, duration: 900, tokens: 1800 },
  { id: "b", label: "Search the CRM", kind: "tool", start: 900, duration: 1400 },
  { id: "c", label: "Read the pricing sheet", kind: "app", start: 900, duration: 2100 },
  { id: "d", label: "Send the draft", kind: "tool", start: 3000, duration: 700, status: "error" },
  { id: "e", label: "Send the draft", kind: "tool", start: 3900, duration: 800, retry: true },
  { id: "f", label: "Write the summary", kind: "model", start: 4700, duration: 1500, tokens: 3200 },
];

export function RunTimelineDemo() {
  const { t, replay } = useReplayClock(6600, 100);
  return (
    <Stage onReplay={replay} minHeight={360}>
      <StepTimeline steps={TL} now={t} className="w-full max-w-2xl" />
    </Stage>
  );
}

/* ── Trace view ── */

const SPANS: Span[] = [
  { id: "r", name: "answer_question", start: 0, duration: 5200, tokens: 6400, kind: "agent" },
  { id: "p", parent: "r", name: "plan", start: 0, duration: 800, tokens: 900, kind: "llm", detail: { model: "Large", cache: "hit" } },
  { id: "k", parent: "r", name: "search_docs", start: 800, duration: 900, kind: "retrieval", detail: { results: 12 } },
  { id: "t", parent: "r", name: "crm.lookup", start: 1700, duration: 2100, kind: "tool", detail: { status: 200, rows: 3 } },
  { id: "s", parent: "r", name: "research_agent", start: 1700, duration: 1600, kind: "agent" },
  { id: "s1", parent: "s", name: "web.search", start: 1750, duration: 700, kind: "tool" },
  { id: "s2", parent: "s", name: "summarise", start: 2450, duration: 850, tokens: 1500, kind: "llm" },
  { id: "w", parent: "r", name: "write_answer", start: 3800, duration: 1400, tokens: 4000, kind: "llm" },
];

export function TraceViewDemo() {
  const { t, replay } = useReplayClock(5400, 100);
  return (
    <Stage onReplay={replay} minHeight={440}>
      <SpanWaterfall spans={SPANS} now={t} slowMs={1500} className="w-full max-w-3xl" />
    </Stage>
  );
}

/* ── Delegation tree ── */

function treeAt(t: number): AgentNode {
  const st = (from: number, to: number) => (t < from ? "queued" : t < to ? "running" : "done") as AgentNode["status"];
  const cost = (from: number, to: number, max: number) => Math.max(0, Math.min(max, ((t - from) / (to - from)) * max));
  const kids: AgentNode[] = [
    { id: "res", name: "Researcher", role: "Finds three venues", status: st(600, 3600), cost: cost(600, 3600, 0.42), children: t > 1200 ? [
      { id: "web", name: "Web searcher", role: "Venue sites", status: st(1200, 2600), cost: cost(1200, 2600, 0.12) },
      { id: "rev", name: "Review reader", role: "Ratings and notes", status: st(1800, 3300), cost: cost(1800, 3300, 0.18) },
    ] : undefined },
  ];
  if (t > 3000) kids.push({ id: "bud", name: "Budget checker", role: "Prices against the cap", status: st(3000, 4800), cost: cost(3000, 4800, 0.21) });
  if (t > 4400) kids.push({ id: "wri", name: "Writer", role: "Drafts the summary", status: st(4400, 6400), cost: cost(4400, 6400, 0.33) });
  return { id: "root", name: "Planner", role: "Offsite plan", status: t < 6400 ? "running" : "done", cost: 0.08 + cost(0, 6400, 0.1), children: kids };
}

export function DelegationTreeDemo() {
  const { t, replay } = useReplayClock(6600, 150);
  const [variant, setVariant] = useState<"default" | "cost" | "map">("default");
  const s = Math.floor(t / 1000);
  return (
    <Stage onReplay={replay} minHeight={500} className="items-start">
      <div className="flex w-full max-w-xl flex-col items-center gap-4">
        <SegmentedControl aria-label="View" selectedKeys={[variant]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setVariant(v as typeof variant); }}>
          <SegmentedControlItem id="default">Default</SegmentedControlItem>
          <SegmentedControlItem id="cost">Cost tree</SegmentedControlItem>
          <SegmentedControlItem id="map">Cost map</SegmentedControlItem>
        </SegmentedControl>
        <AgentHierarchy root={treeAt(t)} variant={variant} elapsed={`${s}s`} className="w-full" />
      </div>
    </Stage>
  );
}

/* ── Parallel agents ── */

function crewAt(t: number): { agents: CrewAgent[]; handoffs: CrewHandoff[] } {
  const step = (from: number, every: number, n: number) => Math.max(0, Math.min(n, Math.floor((t - from) / every)));
  const handoffs: CrewHandoff[] = [];
  if (t > 2600) handoffs.push({ from: "res", to: "bud", what: "the venue list" });
  if (t > 5200) handoffs.push({ from: "bud", to: "wri", what: "the costed shortlist" });
  const agents: CrewAgent[] = [
    { id: "res", name: "Researcher", doing: t < 2600 ? "Reading venue sites" : "Handed over, standing by", steps: 4, done: step(0, 650, 4), status: t < 2600 ? "running" : "done" },
    { id: "cal", name: "Calendar keeper", doing: t < 4000 ? "Checking who is free in May" : "Found two good weeks", steps: 3, done: step(300, 1300, 3), status: t < 4000 ? "running" : "done" },
    { id: "bud", name: "Budget checker", doing: t < 2600 ? "Waiting for venues" : t < 5200 ? "Pricing three venues" : "Handed over", steps: 3, done: step(2600, 860, 3), status: t < 2600 ? "waiting" : t < 5200 ? "running" : "done" },
    { id: "wri", name: "Writer", doing: t < 5200 ? "Waiting for the shortlist" : t < 7600 ? "Drafting the summary" : "Summary ready", steps: 3, done: step(5200, 800, 3), status: t < 5200 ? "waiting" : t < 7600 ? "running" : "done" },
  ];
  return { agents, handoffs };
}

const LANES: Lane[] = [
  { id: "res", agent: "Researcher", tasks: [{ id: "r1", label: "Venue sites", start: 0, duration: 2600, handoffTo: "bud" }] },
  { id: "cal", agent: "Calendar keeper", tasks: [{ id: "c1", label: "Free weeks", start: 300, duration: 3700 }] },
  { id: "bud", agent: "Budget checker", tasks: [{ id: "b1", label: "Pricing", start: 2600, duration: 2600, handoffTo: "wri" }] },
  { id: "wri", agent: "Writer", tasks: [{ id: "w1", label: "Summary", start: 5200, duration: 2400 }] },
];

export function ParallelAgentsDemo() {
  const { t, replay } = useReplayClock(8000, 150);
  const [variant, setVariant] = useState<"rows" | "lanes" | "crew">("rows");
  const { agents, handoffs } = crewAt(t);
  return (
    <Stage onReplay={replay} minHeight={480} className="items-start">
      <div className="flex w-full max-w-2xl flex-col items-center gap-4">
        <SegmentedControl aria-label="View" selectedKeys={[variant]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setVariant(v as typeof variant); }}>
          <SegmentedControlItem id="rows">Default</SegmentedControlItem>
          <SegmentedControlItem id="lanes">Swimlanes</SegmentedControlItem>
          <SegmentedControlItem id="crew">Crew</SegmentedControlItem>
        </SegmentedControl>
        {/* One box for every view, so switching eases to the new height. */}
        <SmoothHeight className="w-full">
          {variant === "lanes" ? <AgentSwimlanes lanes={LANES} className="w-full" /> : <ParallelAgents agents={agents} handoffs={handoffs} variant={variant} className="w-full" />}
        </SmoothHeight>
      </div>
    </Stage>
  );
}

/* ── Toast (background job) ── */

const JOB_STEPS = ["Collect the March orders", "Build the charts", "Write the PDF"];

export function JobToastDemo() {
  const [state, setState] = useState<JobState | null>(null);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
  const start = () => {
    clear(); setState("working"); setStep(0); setRun((r) => r + 1);
    later(1400, () => setStep(1));
    later(2600, () => setState("problem"));
  };
  const fix = () => { setState("working"); later(1200, () => setStep(2)); later(2400, () => { setStep(3); setState("done"); }); };
  useEffect(() => { start(); return () => clear(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const detail = state === "working" ? (step === 0 ? "Collecting 1,284 orders" : step === 1 ? "Building 6 charts" : "Writing the PDF") : state === "problem" ? "Two charts have no data for March" : "Ready, 14 pages";
  return (
    <Stage onReplay={start} minHeight={360} className="flex-col gap-6">
      <Button variant="secondary" onPress={start} isDisabled={state === "working" || state === "problem"}>Export the March report</Button>
      <div className="flex min-h-36 w-full items-start justify-center">
        {state && (
          <JobToast
            key={run}
            state={state}
            title="March report"
            detail={detail}
            steps={JOB_STEPS.map((l, i) => ({ label: l, done: i < step }))}
            fix={{ label: "Leave them out", onFix: fix }}
            action={{ label: "Open", onAction: () => setState(null) }}
            onClose={() => { clear(); setState(null); }}
            className="origin-top animate-plate-in"
          />
        )}
      </div>
    </Stage>
  );
}

/* ── Toast stack ── */

const deck = createToastQueue(4);
const NOTES = [
  () => deck.toast.success("Invoice 2041 sent", { description: "To the finance team" }),
  () => deck.toast.info("Research agent finished", { description: "3 venues, all under budget", action: { label: "Open", onAction: () => {} } }),
  () => deck.toast.warning("CRM sign-in expires tomorrow"),
  () => deck.toast.loading("Importing 1,284 orders"),
];

export function ToastStackDemo() {
  const play = () => { deck.queue.visibleToasts.forEach((t) => deck.queue.close(t.key)); NOTES.forEach((f, i) => window.setTimeout(f, 300 + i * 700)); };
  useEffect(() => { play(); return () => deck.queue.visibleToasts.forEach((t) => deck.queue.close(t.key)); }, []);
  return (
    <Stage onReplay={play} minHeight={380} className="items-end overflow-hidden">
      <p className="absolute start-6 top-6 max-w-56 text-caption text-fg-tertiary">Newest in front. Hover or Tab into the deck to fan it out.</p>
      <Toaster queue={deck.queue} inline position="bottom-end" aria-label="Demo notifications" />
    </Stage>
  );
}

/* ── Web search ── */

function searchAt(t: number): { steps: ResearchStep[]; status: "searching" | "done"; cite: number } {
  const steps: ResearchStep[] = [];
  steps.push({ query: "team offsite venues near Lisbon", results: t > 600 ? 42 : undefined, ms: t > 600 ? 820 : undefined, sources: [
    ...(t > 1100 ? [{ title: "12 offsite venues by the coast", url: "https://venues.example.com/lisbon", read: "read" as const }] : []),
    ...(t > 1500 ? [{ title: "Quinta with meeting rooms for 30", url: "https://quinta.example.org/offsites", read: "read" as const }] : []),
    ...(t > 1900 ? [{ title: "Top 50 venues 2019", url: "https://oldlist.example.net/2019", read: "skipped" as const, reason: "older than five years" }] : []),
  ] });
  if (t > 2400) steps.push({ query: "Lisbon venue May availability 30 people", results: 0, ms: 610, reasked: t > 2900 ? "Lisbon offsite venue May 2026" : undefined, sources: [] });
  if (t > 3300) steps.push({ query: "Lisbon offsite venue May 2026", results: t > 3700 ? 18 : undefined, ms: t > 3700 ? 940 : undefined, sources: [
    ...(t > 4100 ? [{ title: "Spring dates open at the river hotel", url: "https://riverhotel.example.com/events", read: "read" as const }] : []),
    ...(t > 4500 ? [{ title: "Venue price guide", url: "https://priceguide.example.com/pt", read: "skimmed" as const, reason: "only the summary table was useful" }] : []),
  ] });
  const cite = t < 5200 ? 0 : t < 6200 ? 1 : t < 7200 ? 2 : 3;
  const lit = [[], ["venues.example.com"], ["quinta.example.org"], ["riverhotel.example.com"]][cite]!;
  steps.forEach((st) => st.sources.forEach((src) => { src.lit = lit.some((d) => src.url.includes(d)); }));
  return { steps, status: t < 5000 ? "searching" : "done", cite };
}

const ANSWER = ["Three venues fit.", "The coastal list has the widest choice [1],", "the quinta has rooms for all 30 [2],", "and the river hotel still has dates in May [3]."];

export function WebSearchDemo() {
  const { t, replay } = useReplayClock(8200, 120);
  const { steps, status, cite } = searchAt(t);
  return (
    <Stage onReplay={replay} minHeight={520} className="items-start">
      <SmoothHeight className="w-full max-w-xl" innerClassName="flex flex-col gap-4">
        <WebSearch key={t < 150 ? "a" : "b"} steps={steps} status={status} />
        {cite > 0 && <p className="animate-reveal text-body-md text-fg">{ANSWER.slice(0, cite + 1).join(" ")}</p>}
      </SmoothHeight>
    </Stage>
  );
}

/* ── Thinking ── */

function thinkingAt(t: number): ThinkingStep[] {
  const st = (a: number, b: number): ThinkingStep["status"] => (t < a ? "waiting" : t < b ? "running" : "done");
  return [
    { id: "1", label: "Read the question", status: st(0, 1000) },
    { id: "2", label: "Pull last quarter's numbers", status: t < 1000 ? "waiting" : t < 2000 ? "running" : t < 3600 ? "retrying" : "done", detail: t >= 2000 && t < 3600 ? "The sheet timed out, trying again" : undefined },
    { id: "3", label: "Compare with the plan", status: st(3600, 4800) },
    { id: "4", label: "Write it up", status: st(4800, 6000) },
  ];
}

export function ThinkingDemo() {
  const { t, replay } = useReplayClock(6200, 150);
  return (
    <Stage onReplay={replay} minHeight={320} className="items-start">
      <div className="w-full max-w-md rounded-panel border border-line bg-surface p-4 shadow-raised">
        <ThinkingSteps steps={thinkingAt(t)} summary="Thought through 4 steps in 6s" />
      </div>
    </Stage>
  );
}

/* ── Reasoning trail ── */

export function ReasoningTrailDemo() {
  const { t, replay } = useReplayClock(5000, 250);
  const start = useRef(Date.now());
  const done = t >= 5000;
  return (
    <Stage onReplay={() => { start.current = Date.now(); replay(); }} minHeight={420} className="items-start">
      <div className="w-full max-w-xl rounded-panel border border-line bg-surface p-4 shadow-raised">
        <ThoughtLog
          defaultOpen
          startedAt={start.current}
          finishedAt={done ? start.current + 5000 : undefined}
          plan={["Find where the price is set", "Change the yearly discount to 20%", "Update the tests"]}
          notes={["Two components read the same constant, so one change covers both.", "The marketing page has its own copy of the number."]}
          sources={[{ title: "Pricing rules", domain: "docs.example.com" }, { title: "Discount policy 2026", domain: "wiki.example.com" }]}
          edits={[{ file: "plans.ts", summary: "Yearly discount 15% to 20%" }, { file: "plans.test.ts", summary: "Expect the new yearly price" }]}
        />
      </div>
    </Stage>
  );
}
