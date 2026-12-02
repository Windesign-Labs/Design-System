// Sample data for the AI kit gallery and tests. Not exported from the package.
import type { AgentNode, ConsoleStep, InboxRun, Lane, ShellCommand, Span, TimelineStep } from "./runs";
import type { ReplySource } from "./reply";
import type { DiffPart, PlanStep, TaskCard } from "./work";
import type { Automation, KnowledgeSource, Memory, ToolConnection } from "./knowledge";

export const SOURCES: ReplySource[] = [
  { title: "Quarterly retention report", domain: "northwind.dev", quote: "Teams that set a weekly goal kept 31% more users after 90 days." },
  { title: "Onboarding checklist best practice", domain: "fieldnotes.io" },
  { title: "How we cut churn in half", domain: "blog.acme.test", quote: "The biggest lift came from the second-week email." },
  { title: "Activation metrics glossary", domain: "docs.metricly.app" },
  { title: "Survey: why users leave", domain: "research.example.org" },
];

export const REPLY_TEXT =
  "Retention improves most when new users set a goal in their first week [1]. A short checklist helps them reach the first win sooner [2], and a follow-up email in week two brings back people who stalled [3].";

export const SUGGESTIONS = ["Draft the week-two email", "Show the checklist steps", "Compare with last quarter"];

export const INBOX: InboxRun[] = [
  { id: "r1", title: "Refund over the limit for order 4471", agent: "Support agent", status: "needs-you", detail: "Asks to approve $640", when: "2m" },
  { id: "r2", title: "Weekly pipeline summary", agent: "Sales analyst", status: "running", detail: "Reading 312 deals", when: "now" },
  { id: "r3", title: "Translate the pricing page into Spanish and Portuguese for the launch", agent: "Writer", status: "done", when: "18m" },
  { id: "r4", title: "Sync invoices to the ledger", agent: "Finance bot", status: "failed", detail: "Ledger timed out", when: "1h" },
  { id: "r5", title: "Clean up stale feature flags", agent: "Code agent", status: "queued", when: "1h" },
  { id: "r6", title: "Contract renewal for Linden & Co", agent: "Legal reviewer", status: "needs-you", detail: "Clause 7 changed", when: "3h" },
];

export const TIMELINE: TimelineStep[] = [
  { id: "t1", label: "Read the request", kind: "model", start: 0, duration: 900, tokens: 1200, status: "ok" },
  { id: "t2", label: "Search the docs", kind: "tool", start: 900, duration: 2100, status: "ok" },
  { id: "t3", label: "Draft the answer", kind: "model", start: 3000, duration: 2600, tokens: 4100, status: "ok" },
  { id: "t4", label: "Wait for approval", kind: "human", start: 5600, duration: 3200, status: "ok" },
  { id: "t5", label: "Rate limit", kind: "wait", start: 8800, duration: 700 },
  { id: "t6", label: "Send the reply", kind: "tool", start: 9500, duration: 800, status: "running" },
];

export const SPANS: Span[] = [
  { id: "s1", name: "answer_question", start: 0, duration: 8400, tokens: 6200 },
  { id: "s2", name: "plan", parent: "s1", start: 0, duration: 1100, tokens: 900 },
  { id: "s3", name: "retrieve", parent: "s1", start: 1100, duration: 3900 },
  { id: "s4", name: "vector_search", parent: "s3", start: 1150, duration: 1200 },
  { id: "s5", name: "fetch_page", parent: "s3", start: 2400, duration: 2500, error: true },
  { id: "s6", name: "write", parent: "s1", start: 5000, duration: 3200, tokens: 5300 },
  { id: "s7", name: "self_check", parent: "s6", start: 7400, duration: 800, tokens: 400 },
];

export const HIERARCHY: AgentNode = {
  id: "a0", name: "Launch planner", role: "Orchestrator", status: "running", cost: 0.42,
  children: [
    { id: "a1", name: "Researcher", role: "Market scan", status: "done", cost: 1.18, children: [
      { id: "a11", name: "Web reader", status: "done", cost: 0.36 },
      { id: "a12", name: "Summariser", status: "done", cost: 0.21 },
    ] },
    { id: "a2", name: "Copywriter", role: "Landing page", status: "running", cost: 0.74 },
    { id: "a3", name: "Reviewer", role: "Brand and legal", status: "needs-you", cost: 0.09 },
  ],
};

export const LANES: Lane[] = [
  { id: "l1", agent: "Researcher", tasks: [
    { id: "x1", label: "Scan competitors", start: 0, duration: 3000, status: "ok" },
    { id: "x2", label: "Pull pricing", start: 3200, duration: 2200, status: "ok", handoffTo: "l2" },
  ] },
  { id: "l2", agent: "Writer", tasks: [
    { id: "x3", label: "Outline", start: 1000, duration: 1800, status: "ok" },
    { id: "x4", label: "Draft page", start: 5600, duration: 3400, status: "running", handoffTo: "l3" },
  ] },
  { id: "l3", agent: "Reviewer", tasks: [
    { id: "x5", label: "Check claims", start: 9200, duration: 1600, status: "error" },
  ] },
];

export const CONSOLE_STEPS: ConsoleStep[] = [
  { id: "c1", label: "Trigger: new form entry", status: "ok", duration: 40 },
  { id: "c2", label: "Enrich the company", status: "ok", duration: 1820 },
  { id: "c3", label: "Score the lead", status: "ok", duration: 640 },
  { id: "c4", label: "Write to CRM", status: "running" },
  { id: "c5", label: "Notify the owner", status: "queued" },
];

export const CONSOLE_LOG = [
  "09:41:02  run started by form entry 8812",
  "09:41:02  enrich: looking up domain lindenco.test",
  "09:41:04  enrich: 214 employees, industry Logistics",
  "09:41:04  score: 82 (fit 0.9, intent 0.7)",
  "09:41:05  crm: upserting contact",
];

export const CONSOLE_DATA = [
  { company: "Linden & Co", score: 82, owner: "Priya" },
  { company: "Harbor Freight Partners", score: 64, owner: "Marco" },
  { company: "Oakline", score: 41, owner: "Unassigned" },
];

export const SHELL: ShellCommand[] = [
  { command: "npm ci", output: ["added 812 packages in 14s"], exitCode: 0, duration: 14200 },
  { command: "npm run lint", output: ["src/app.tsx", "  12:7  warning  'user' is unused"], exitCode: 1, duration: 3100 },
  { command: "npm test -- --run", output: ["✓ cart.test.ts (12 tests)", "✓ checkout.test.ts (8 tests)", "✓ search.test.ts (21 tests)", "Test files  3 passed (3)", "Tests  41 passed (41)"], exitCode: 0, duration: 6400 },
];

export const DIFF: DiffPart[] = [
  "Our new plan gives teams ",
  { id: "d1", before: "a lot of", after: "unlimited", reason: "Be specific" },
  " projects and ",
  { id: "d2", before: "really fast", after: "same-day", reason: "Concrete promise" },
  " support. ",
  { id: "d3", before: "Sign up today and you won't regret it.", after: "", reason: "Cut filler" },
  { id: "d4", before: "", after: "Start free for 14 days.", reason: "Clear next step" },
];

export const PLAN: PlanStep[] = [
  { id: "p1", text: "Pull last month's signups from the warehouse" },
  { id: "p2", text: "Group them by acquisition channel and plan" },
  { id: "p3", text: "Compare week-one activation against the previous month" },
  { id: "p4", text: "Write a one-page summary with the three biggest changes" },
];

export const THOUGHT = {
  plan: ["Find last month's activation rate", "Split by channel", "Explain the drop"],
  notes: ["Paid social signups doubled but activate at half the rate.", "The onboarding email failed to send on 14 Nov for six hours."],
  sources: [{ title: "Activation dashboard", domain: "metrics.internal.test" }, { title: "Email delivery log", domain: "mailer.internal.test" }],
  edits: [{ file: "report.md", summary: "Added the channel breakdown table" }],
};

export const TASKS: TaskCard[] = [
  { id: "k1", title: "Approve the launch email", detail: "Goes to 12,400 customers at 10:00 tomorrow.", action: "Review draft", tag: "Due today", urgent: true },
  { id: "k2", title: "Pick a header image", detail: "Three options generated for the pricing page.", action: "Choose one", tag: "Design" },
  { id: "k3", title: "Answer two questions from the researcher", detail: "It needs your target region and budget range before it continues.", action: "Answer", tag: "Blocked" },
];

export const MEMORIES: Memory[] = [
  { id: "m1", text: "Reports go out on Mondays before 10:00, in the team's time zone.", source: "From a chat on 14 Nov", scope: "team" },
  { id: "m2", text: "Use metric units and euros in customer-facing copy.", source: "From the style guide", scope: "team" },
  { id: "m3", text: "Priya prefers short bullet summaries over long paragraphs.", source: "From a chat on 2 Dec", scope: "personal" },
];

export const KNOWLEDGE: KnowledgeSource[] = [
  { id: "k1", name: "Product handbook.pdf", kind: "file", indexed: 100, size: "84 pages" },
  { id: "k2", name: "help.northwind.dev", kind: "site", indexed: 62, size: "214 pages" },
  { id: "k3", name: "Sales playbooks", kind: "folder", indexed: 100, size: "38 files" },
  { id: "k4", name: "Pricing 2027 draft.xlsx", kind: "file", indexed: 0, error: "Couldn't open: the file is password protected" },
];

export const TOOLS: ToolConnection[] = [
  { id: "t1", name: "Calendar", description: "Read and create events", mark: "Ca", connected: true, access: "write" },
  { id: "t2", name: "CRM", description: "Contacts, deals and notes", mark: "Cr", connected: true, access: "read" },
  { id: "t3", name: "Code repository", description: "Branches, pull requests and checks", mark: "Gi", connected: false, access: "off" },
  { id: "t4", name: "Billing", description: "Invoices and refunds", mark: "Bi", connected: true, access: "full" },
];

export const AUTOMATIONS: Automation[] = [
  { id: "u1", name: "Monday pipeline summary", schedule: "Mondays at 9:00", next: "in 2 days", last: { result: "ok", when: "25 Nov" }, enabled: true },
  { id: "u2", name: "Chase overdue invoices", schedule: "Every day at 16:00", next: "today 16:00", last: { result: "failed", when: "Yesterday", note: "Billing timed out" }, enabled: true },
  { id: "u3", name: "Tidy the support inbox", schedule: "Every hour", last: { result: "skipped", when: "1h ago" }, enabled: false },
];
