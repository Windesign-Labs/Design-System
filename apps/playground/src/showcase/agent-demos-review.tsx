import { useMemo, useState } from "react";
import {
  ApprovalRequest, CitationCard, DecisionPrompt, PlanEditor, ShellLog, SourcePile, TaskCards, TextDiff,
  type ReplySource, type ShellCommand,
} from "@windesign-ds/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only: made-up sites, files and numbers. */

export function PlanReviewDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={420}>
      <PlanEditor
        key={run}
        className="w-full max-w-lg"
        steps={[
          { id: "p1", text: "Read last quarter's churn report" },
          { id: "p2", text: "Group the leavers by plan and month" },
          { id: "p3", text: "Draft three win-back emails" },
          { id: "p4", text: "Post a summary in the team channel" },
        ]}
      />
    </Stage>
  );
}

export function PermissionGateDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={380}>
      <ApprovalRequest
        key={run}
        className="w-full max-w-lg"
        action="use your calendar"
        target="calendar.northwind.test"
        risk="medium"
        scopes={[
          { id: "read", label: "See your events", required: true },
          { id: "create", label: "Create events for you", defaultOn: true },
          { id: "invite", label: "Invite other people" },
        ]}
        durations={[
          { id: "once", label: "Just this once" },
          { id: "hour", label: "For 1 hour" },
          { id: "today", label: "For today" },
          { id: "always", label: "Always" },
        ]}
      />
    </Stage>
  );
}

export function DecisionPromptDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={480}>
      <DecisionPrompt
        key={run}
        className="w-full max-w-lg"
        questions={[
          { id: "who", question: "Who is the launch post for?", options: [{ id: "new", label: "New visitors", hint: "Explain what the product does" }, { id: "users", label: "Current customers", hint: "Lead with what changed" }], allowOther: true },
          { id: "tone", question: "What tone should it take?", options: [{ id: "plain", label: "Plain and direct" }, { id: "warm", label: "Warm and friendly" }, { id: "bold", label: "Bold and punchy" }] },
          { id: "len", question: "How long?", options: [{ id: "short", label: "Short", hint: "Under 200 words" }, { id: "long", label: "Long", hint: "A full article" }] },
        ]}
      />
    </Stage>
  );
}

export function ActionCardsDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={340} className="items-start">
      <TaskCards
        key={run}
        layout="row"
        className="w-full max-w-3xl"
        cards={[
          { id: "a", title: "Approve the refund for order 4471", detail: "Over the $500 limit, so it needs you.", action: "Approve", pointer: "Approve", tag: "Needs you", urgent: true },
          { id: "b", title: "Review the pricing page draft", detail: "Three sections changed since Monday.", action: "Review", pointer: "Review" },
          { id: "c", title: "Send the weekly report", detail: "Ready to go to 12 people.", action: "Send", pointer: "Send" },
          { id: "d", title: "Merge the copy fixes", detail: "All checks passed.", action: "Merge", pointer: "Merge" },
        ]}
      />
    </Stage>
  );
}

export function InlineDiffDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={320}>
      <TextDiff
        key={run}
        className="w-full max-w-xl"
        parts={[
          "Our new plan gives small teams ",
          { id: "a", before: "a lot of", after: "more", reason: "Shorter" },
          " room to grow. It costs ",
          { id: "b", before: "$12", after: "$10", reason: "The price list says $10 from January", unsure: true },
          " a seat each month, and ",
          { id: "c", before: "you can cancel whenever you want", after: "you can cancel any time", reason: "Plainer" },
          ".",
        ]}
        onResolve={() => {}}
      />
    </Stage>
  );
}

const SHELL: (ShellCommand & { at: number })[] = [
  { at: 0, command: "npm install", output: ["added 412 packages in 6s", "found 0 vulnerabilities"], exitCode: 0, duration: 6100 },
  { at: 1200, command: "npm run lint", output: ["src/app.tsx", "  12:7  warning  'user' is assigned but never used", "src/pricing.tsx", "  40:3  warning  Unexpected console statement", "src/hero.tsx", "  8:1   warning  Missing return type", "3 warnings, 0 errors"], exitCode: 0, duration: 2400 },
  { at: 2800, command: "npm test", output: ["RUN  v3.2.7", "✓ pricing.test.tsx (8 tests)", "✓ hero.test.tsx (4 tests)", "✗ checkout.test.tsx > applies the coupon", "  expected 9 to be 10", "Tests  1 failed | 12 passed (13)"], exitCode: 1, duration: 3900 },
];

const SHELL_DONE: ShellCommand[] = SHELL.map(({ at, ...c }) => c);

/** Opens on the finished run, so nothing shifts while you read; Replay plays it line by line. */
export function TerminalStreamDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={420}>
      {run === 0 ? (
        <ShellLog className="w-full max-w-xl" cwd="~/projects/pricing-site" commands={SHELL_DONE} stream={false} />
      ) : (
        <TerminalRun key={run} />
      )}
    </Stage>
  );
}

function TerminalRun() {
  const { t } = useReplayClock(6000, 200);
  const [stopped, setStopped] = useState(false);
  const commands = useMemo(() => SHELL.filter((c) => c.at <= t).map(({ at, ...c }) => c), [t]);
  return <ShellLog className="w-full max-w-xl" cwd="~/projects/pricing-site" commands={stopped ? commands.map((c) => ({ ...c, exitCode: c.exitCode ?? 130 })) : commands} onStop={() => setStopped(true)} />;
}

const CITED = [
  { site: "northwind.test", title: "Quarterly retention report", passage: "Teams that set a weekly goal in their first week kept 31% more users after 90 days than teams that did not.", highlight: ["weekly goal", "31% more users"] },
  { site: "fieldnotes.test", title: "Onboarding checklist notes", passage: "A four-step checklist cut the time to the first report from two days to under ten minutes.", highlight: ["four-step checklist", "under ten minutes"] },
];

export function CitationCardDemo() {
  return (
    <Stage minHeight={300}>
      <p className="max-w-lg rounded-panel border border-line bg-surface p-5 text-body-md leading-7 text-fg shadow-raised">
        Retention improves most when new users set a goal in their first week
        <CitationCard n={1} source={CITED[0]!} />. A short checklist helps them reach the first win sooner
        <CitationCard n={2} source={CITED[1]!} />. Hover, focus or tap a number to see the passage.
      </p>
    </Stage>
  );
}

const PILE: ReplySource[] = [
  { title: "Quarterly retention report", domain: "northwind.test", kind: "Docs", contribution: 0.46, quote: "Teams that set a weekly goal kept 31% more users after 90 days." },
  { title: "Signups by week", domain: "data.northwind.test", kind: "Data", contribution: 0.24 },
  { title: "How we cut churn in half", domain: "blog.acme.test", kind: "Web", contribution: 0.14 },
  { title: "Onboarding checklist notes", domain: "fieldnotes.test", kind: "Docs", contribution: 0.1 },
  { title: "Survey: why users leave", domain: "research.example.test", kind: "Web", contribution: 0.06 },
];

export function SourceStackDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={420} className="items-start">
      <div className="w-full max-w-lg rounded-panel border border-line bg-surface p-4 shadow-raised">
        <SourcePile key={run} sources={PILE} defaultOpen />
      </div>
    </Stage>
  );
}
