import { useEffect, useRef, useState } from "react";
import { ChatIcon, ListCheckIcon, NoteIcon } from "@agenticuix/react";
import {
  AttachmentTray, Composer, LiveAnswer, ModelSelect, ReplyActions, ReplyFeedback, ReplyText, SegmentedControl, SegmentedControlItem, SmoothHeight, VersionSwitcher,
  type LiveTurn, type ModelOption, type ReplySource, type TrayFile,
} from "@agenticuix/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only: made-up sites, people and numbers. */

const SOURCES: ReplySource[] = [
  { title: "Quarterly retention report", domain: "northwind.test", quote: "Teams that set a weekly goal kept 31% more users after 90 days." },
  { title: "Onboarding checklist notes", domain: "fieldnotes.test" },
  { title: "How we cut churn in half", domain: "blog.acme.test", quote: "The biggest lift came from the second-week email." },
];

const ANSWERS: Record<string, Omit<LiveTurn, "id" | "question">> = {
  "What keeps new users around?": {
    answer: "Retention improves most when new users set a goal in their first week [1]. A short checklist helps them reach the first win sooner [2], and a follow-up email in week two brings back people who stalled [3].",
    sources: SOURCES,
    thinking: ["Reading 3 sources", "Comparing the cohorts", "Writing the answer"],
    suggestions: ["Draft the week-two email", "Show the checklist steps"],
  },
  "Draft the week-two email": {
    answer: "Subject: Your first week, in one minute. Hi Sam, you set a goal on Monday and you're halfway there. Pick up where you left off: one more step gets you to your first report [3].",
    sources: [SOURCES[2]!],
    thinking: ["Reading the email notes", "Writing a draft"],
    suggestions: ["Make it shorter", "Show the checklist steps"],
  },
  "Show the checklist steps": {
    answer: "Four steps: set a goal, invite one teammate, connect a data source, and share the first report [2]. Most people finish in under ten minutes.",
    sources: [SOURCES[1]!],
    thinking: ["Reading the checklist notes"],
    suggestions: ["Draft the week-two email"],
  },
  "Make it shorter": {
    answer: "Subject: Halfway there. Hi Sam, one more step gets you to your first report. Pick up where you left off.",
    thinking: ["Trimming the draft"],
    suggestions: ["Show the checklist steps"],
  },
};

const turn = (q: string, i: number): LiveTurn => ({ id: `t${i}-${q}`, question: q, ...(ANSWERS[q] ?? ANSWERS["Make it shorter"]!) });

export function LiveAnswerDemo() {
  const [turns, setTurns] = useState<LiveTurn[]>([turn("What keeps new users around?", 0)]);
  return (
    <Stage onReplay={() => setTurns([turn("What keeps new users around?", Date.now())])} minHeight={520} className="items-start">
      <div className="flex w-full max-w-xl flex-col rounded-panel border border-line bg-surface p-4 shadow-raised sm:p-5">
        <LiveAnswer turns={turns} onFollowUp={(q) => setTurns((list) => [...list, turn(q, list.length)])} />
      </div>
    </Stage>
  );
}

/* ── Composer ── */

const MODES = [
  { id: "ask", label: "Ask", icon: ChatIcon, description: "Answers, no changes" },
  { id: "edit", label: "Edit", icon: NoteIcon, description: "Changes what you're working on" },
  { id: "plan", label: "Plan", icon: ListCheckIcon, description: "Writes a plan for you to approve" },
];

/** A made-up hero shot for the upload demo, drawn in the theme's own colours. */
function drawSampleShot(from: Element): Promise<File | null> {
  const css = getComputedStyle(from);
  const c = (name: string) => css.getPropertyValue(`--ds-color-${name}`).trim();
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  const block = (fill: string, x: number, y: number, w: number, h: number, r: number) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const sky = ctx.createLinearGradient(0, 0, 400, 400);
  sky.addColorStop(0, c("accent-600"));
  sky.addColorStop(1, c("tag-purple-fg"));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 400, 400);
  // A page floating on it: a bar, a headline, two lines of copy and a button.
  block(c("bg-surface"), 64, 84, 272, 232, 28);
  block(c("bg-muted"), 88, 108, 224, 18, 9);
  block(c("text-primary"), 88, 150, 184, 26, 8);
  block(c("text-secondary"), 88, 194, 216, 12, 6);
  block(c("text-secondary"), 88, 216, 152, 12, 6);
  block(c("accent-600"), 88, 252, 112, 40, 14);
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ? new File([blob], "hero-shot.png", { type: "image/png" }) : null), "image/png"),
  );
}

/** A pretend upload: about two and a half seconds, in uneven steps like a real transfer. */
function fakeUpload(_file: File, report: (fraction: number) => void, signal: AbortSignal) {
  const steps = [0.08, 0.17, 0.24, 0.38, 0.45, 0.57, 0.66, 0.78, 0.86, 0.93, 1];
  return new Promise<void>((resolve, reject) => {
    let i = 0;
    const timer = window.setInterval(() => {
      report(steps[i]!);
      i += 1;
      if (i === steps.length) {
        window.clearInterval(timer);
        resolve();
      }
    }, 240);
    signal.addEventListener("abort", () => {
      window.clearInterval(timer);
      reject(signal.reason);
    });
  });
}

export function ComposerDemo() {
  const [working, setWorking] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [shot, setShot] = useState<File | null>(null);
  const [run, setRun] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // The demo opens with a picture already uploading; Replay uploads it again.
  useEffect(() => {
    let live = true;
    if (box.current) void drawSampleShot(box.current).then((file) => live && setShot(file));
    return () => {
      live = false;
    };
  }, []);
  return (
    <Stage onReplay={() => { setSent(null); setWorking(false); setRun((n) => n + 1); }} minHeight={380}>
      <div ref={box} className="flex w-full max-w-xl flex-col gap-3">
        {sent && <p key={sent} className="animate-reveal self-end rounded-panel bg-accent-600/10 px-3.5 py-2 text-body-sm text-fg">{sent}</p>}
        <Composer
          key={`${run}-${shot ? "shot" : "none"}`}
          placeholder="Ask, edit or plan…"
          modes={MODES}
          targets={[{ id: "page", label: "Pricing page" }, { id: "hero", label: "Hero frame" }, { id: "sel", label: "Selection (3 layers)" }]}
          frames={[{ id: "f1", label: "Hero" }, { id: "f2", label: "Plans table" }, { id: "f3", label: "FAQ" }]}
          defaultFiles={shot ? [shot] : undefined}
          onUpload={fakeUpload}
          onVoiceChange={() => {}}
          isWorking={working}
          onStop={() => setWorking(false)}
          onSubmit={(m) => {
            const target = m.target === "hero" ? "Hero frame" : m.target === "sel" ? "the selection" : "Pricing page";
            const extras = [
              (m.frames ?? []).length ? `${(m.frames ?? []).length} frame${(m.frames ?? []).length > 1 ? "s" : ""}` : "",
              m.files.length ? `${m.files.length} file${m.files.length > 1 ? "s" : ""}` : "",
            ].filter(Boolean);
            setSent(`${m.text || "(no text)"} · ${m.mode} · on ${target}${extras.map((x) => ` · ${x}`).join("")}`);
            setWorking(true);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setWorking(false), 2600);
          }}
          status={{ project: "pricing-site", mode: working ? "Working" : undefined, context: 0.34 }}
        />
      </div>
    </Stage>
  );
}

/* ── Answer action bar ── */

const VERSIONS = [
  "Send the reminder on day eight, when most people who stall have stopped opening the app.",
  "Send the reminder on day six, before most people who stall have stopped opening the app, and keep it short.",
  "Send a short reminder on day six, before people who stall stop opening the app, with one button back in.",
];

export function AnswerActionsDemo() {
  const [count, setCount] = useState(1);
  const [index, setIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const { t, replay } = useReplayClock(5000, 250);
  useEffect(() => {
    // The run regenerates twice, then reads the answer aloud.
    if (t >= 1200 && count === 1) { setCount(2); setPrevIndex(0); setIndex(1); }
    if (t >= 2800 && count === 2) { setCount(3); setPrevIndex(1); setIndex(2); }
    if (t >= 4200 && !reading && count === 3 && t < 4500) setReading(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  const regenerate = () => {
    if (count >= VERSIONS.length) return;
    setPrevIndex(index);
    setCount(count + 1);
    setIndex(count);
  };
  return (
    <Stage onReplay={() => { setCount(1); setIndex(0); setPrevIndex(null); setReading(false); replay(); }} minHeight={300}>
      <div className="flex w-full max-w-lg flex-col gap-2 rounded-panel border border-line bg-surface p-4 shadow-raised">
        <ReplyText text={VERSIONS[index]!} previous={prevIndex != null ? VERSIONS[prevIndex] : undefined} reading={reading} onReadEnd={() => setReading(false)} />
        <ReplyActions
          className="-ms-1.5"
          text={VERSIONS[index]!}
          onRegenerate={count < VERSIONS.length ? regenerate : undefined}
          version={{ index, count, onChange: (i) => { setPrevIndex(null); setIndex(i); } }}
          speaking={reading}
          onSpeak={setReading}
          reasons={["Not accurate", "Missed the point", "Too long", "Wrong tone"]}
        />
      </div>
    </Stage>
  );
}

/* ── Response versions ── */

const DRAFTS = [
  "Thanks for the order! It ships Thursday and you'll get a tracking link by email.",
  "Your order is packed and ships Thursday. We'll email a tracking link the moment it leaves.",
  "Good news: it ships Thursday. Watch your inbox for the tracking link.",
];

export function ResponseVersionsDemo() {
  const [count, setCount] = useState(1);
  const [generating, setGenerating] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const { t, replay } = useReplayClock(3600, 200);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const regenerate = () => {
    if (generating) return;
    setGenerating(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setCount((c) => Math.min(DRAFTS.length, c + 1)); setGenerating(false); }, 1100);
  };
  useEffect(() => {
    if ((t >= 400 && count === 1 && !generating) || (t >= 2000 && count === 2 && !generating)) regenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  return (
    <Stage onReplay={() => { setCount(1); setGenerating(false); replay(); }} minHeight={260}>
      <div className="w-full max-w-lg rounded-panel border border-line bg-surface p-4 shadow-raised">
        <VersionSwitcher
          versions={DRAFTS.slice(0, count).map((d) => <p key={d} className="text-body-md text-fg">{d}</p>)}
          onRegenerate={count < DRAFTS.length ? regenerate : undefined}
          isGenerating={generating}
          copyText={(i) => DRAFTS[i]!}
        />
      </div>
    </Stage>
  );
}

/* ── Model picker ── */

const MODELS: ModelOption[] = [
  { id: "swift", name: "Swift", note: "Quick answers and edits", speed: 5, quality: 3, cost: 1, figures: { speed: "~180 tokens/s", quality: "Good on short tasks", cost: "$0.40 per 1M" }, unavailable: "It can't read images", fallback: "balanced" },
  { id: "balanced", name: "Balanced", note: "Everyday work", speed: 4, quality: 4, cost: 2, figures: { speed: "~110 tokens/s", quality: "Strong on most tasks", cost: "$3 per 1M" } },
  { id: "deep", name: "Deep", note: "Hard problems and long tasks", speed: 2, quality: 5, cost: 4, figures: { speed: "~45 tokens/s", quality: "Best on hard reasoning", cost: "$15 per 1M" } },
];

export function ModelPickerDemo() {
  const [model, setModel] = useState("swift");
  return (
    <Stage onReplay={() => setModel("swift")} minHeight={460}>
      <div className="flex w-full max-w-lg flex-col gap-4">
        <ModelSelect models={MODELS} value={model} onChange={setModel} />
        <div className="flex items-center gap-2 rounded-panel border border-line bg-surface p-2 shadow-raised">
          <span className="min-w-0 flex-1 truncate px-2 text-body-sm text-fg-tertiary">Describe this screenshot…</span>
          <ModelSelect models={MODELS} value={model} onChange={setModel} variant="menu" />
        </div>
      </div>
    </Stage>
  );
}

/* ── Attachment tray ── */

const TRAY: (TrayFile & { at: number; takes: number })[] = [
  { id: "a", name: "Q3 board deck.pdf", size: 4_200_000, found: "24 pages", tokens: 38_000, at: 0, takes: 1600 },
  { id: "b", name: "signups-by-week.csv", size: 820_000, found: "2 sheets, 5,120 rows", tokens: 52_000, at: 600, takes: 1400 },
  { id: "c", name: "pricing-hero.png", size: 1_400_000, found: "1 image", tokens: 1_600, at: 1400, takes: 900 },
  { id: "d", name: "onboarding-notes.md", size: 64_000, found: "12 sections", tokens: 9_800, at: 2000, takes: 600 },
];

export function AttachmentTrayDemo() {
  const [variant, setVariant] = useState<"default" | "composer" | "budget">("default");
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<TrayFile[]>([]);
  const { t, replay } = useReplayClock(3200, 100);
  const files: TrayFile[] = [
    ...TRAY.filter((f) => t >= f.at && !removed.includes(f.id)).map(({ at, takes, ...f }) => {
      const p = (t - at) / takes;
      return { ...f, progress: p >= 1 ? undefined : Math.max(0, p) };
    }),
    ...added,
  ];
  return (
    <Stage onReplay={() => { setRemoved([]); setAdded([]); replay(); }} minHeight={460} className="items-start">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <SegmentedControl aria-label="Variant" selectedKeys={[variant]} onSelectionChange={(k) => setVariant(([...k][0] as typeof variant) ?? "default")} className="self-start">
          <SegmentedControlItem id="default">Default</SegmentedControlItem>
          <SegmentedControlItem id="composer">Composer</SegmentedControlItem>
          <SegmentedControlItem id="budget">Context budget</SegmentedControlItem>
        </SegmentedControl>
        {/* One box for every variant, so switching eases to the new height. */}
        <SmoothHeight className={`rounded-panel border ${variant === "composer" ? "border-transparent" : "border-line bg-surface shadow-raised"}`} innerClassName={variant === "composer" ? "" : "p-4"}>
          <AttachmentTray
            key={variant}
            variant={variant}
            files={files}
            maxFiles={6}
            budget={100_000}
            onRemove={(id) => { setRemoved((r) => [...r, id]); setAdded((a) => a.filter((f) => f.id !== id)); }}
            onAdd={(list) => setAdded((a) => [...a, ...list.map((f, i) => ({ id: `${f.name}-${Date.now()}-${i}`, name: f.name, size: f.size, found: "Ready", tokens: Math.round(f.size / 40) }))])}
          />
        </SmoothHeight>
      </div>
    </Stage>
  );
}

/* ── Feedback sheet ── */

export function FeedbackSheetDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={360}>
      <div className="flex w-full max-w-md flex-col gap-3">
        <p className="rounded-panel border border-line bg-surface p-4 text-body-md text-fg shadow-raised">Your plan renews on 1 January at $24 a month. You can switch to yearly billing any time before then.</p>
        <ReplyFeedback key={run} reasons={["Not accurate", "Missed the point", "Too long", "Outdated", "Other"]} />
      </div>
    </Stage>
  );
}
