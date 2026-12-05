import { useEffect, useRef, useState } from "react";
import { AutomationList, MemoryList, SourceIndex, ToolAccess, type Automation, type KnowledgeSource, type Memory, type ToolConnection } from "@windesign-ds/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only: names, numbers and tools are made up for the demos. */

const MEMORIES: Memory[] = [
  { id: "m1", text: "Weekly reports go out on Monday before 10:00.", kind: "process", from: "chat", source: "From a chat on 2 Dec", scope: "team" },
  { id: "m2", text: "Priya prefers short bullet summaries over long paragraphs.", kind: "person", from: "person", source: "Told by Sam", scope: "team" },
  { id: "m3", text: "Prices are shown in euros, without VAT.", kind: "fact", from: "doc", source: "From Pricing guide.pdf", scope: "team" },
  { id: "m4", text: "Keep my drafts in a casual tone.", kind: "preference", from: "chat", source: "From a chat yesterday", scope: "personal" },
];
const LEARNED: Memory = { id: "m5", text: "Launch emails need a review from Legal before they go out.", kind: "process", from: "agent", source: "Noticed in 3 recent threads", scope: "team", isNew: true };

/** Team memory: the agent learns a new memory a moment in; it arrives shimmering. */
export function TeamMemoryDemo() {
  const { t, replay } = useReplayClock(2600, 200);
  const memories = t >= 2400 ? [LEARNED, ...MEMORIES] : MEMORIES;
  const list = useStable(memories);
  return (
    <Stage onReplay={replay} minHeight={460}>
      <MemoryList key={t < 200 ? "fresh" : "run"} memories={list} className="w-full max-w-xl" />
    </Stage>
  );
}

/** Keep one array per content, so a list that didn't change isn't handed in again. */
function useStable<T>(value: T[]): T[] {
  const ref = useRef(value);
  if (ref.current.length !== value.length || ref.current.some((v, i) => v !== value[i])) ref.current = value;
  return ref.current;
}

const TOOLS: ToolConnection[] = [
  { id: "mail", name: "Mail", mark: "Ml", description: "Read and draft email", connected: true, access: "write", permission: "ask" },
  { id: "cal", name: "Calendar", mark: "Ca", description: "See free time, book meetings", connected: true, access: "write", permission: "allow" },
  { id: "crm", name: "CRM", mark: "Cr", description: "Accounts, deals and notes", connected: true, access: "read", permission: "allow", failed: true, error: "Sign-in expired 2 days ago" },
  { id: "files", name: "Files", mark: "Fi", description: "Shared drive", connected: false, access: "off", permission: "off" },
];
const AVAILABLE = [
  { id: "chat", name: "Team chat", mark: "Tc", description: "Read channels, post replies" },
  { id: "tickets", name: "Tickets", mark: "Tk", description: "Support queue" },
  { id: "sheets", name: "Spreadsheets", mark: "Sh", description: "Read and update sheets" },
];

export function ToolsConnectionsDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={420}>
      <ToolAccess key={run} tools={TOOLS} available={AVAILABLE} className="w-full max-w-2xl" />
    </Stage>
  );
}

const SOURCES_AT = (t: number): KnowledgeSource[] => {
  const pages = Math.min(214, Math.round((t / 6000) * 214));
  const second = Math.max(0, Math.min(86, Math.round(((t - 6000) / 3000) * 86)));
  return [
    { id: "s1", name: "Help center", kind: "site", indexed: 100, size: "1,280 pages", status: "ready", count: { done: 1280, total: 1280, unit: "pages" }, synced: "2 hours ago" },
    { id: "s2", name: "Product handbook", kind: "folder", indexed: (pages / 214) * 100, size: "38 MB", status: pages >= 214 ? "ready" : "indexing", count: { done: pages, total: 214, unit: "files" }, synced: "just now" },
    { id: "s3", name: "Contracts 2025", kind: "folder", indexed: (second / 86) * 100, status: t < 6000 ? "queued" : second >= 86 ? "ready" : "indexing", count: { done: second, total: 86, unit: "files" }, synced: "just now" },
    { id: "s4", name: "Scanned invoices.pdf", kind: "file", indexed: 0, size: "12 MB", status: "failed", error: "The pages are images, so there is no text to read", fix: "Turn on OCR" },
  ];
};

export function KnowledgeSourcesDemo() {
  const { t, replay } = useReplayClock(9200, 120);
  const [removed, setRemoved] = useState<string[]>([]);
  const [fixed, setFixed] = useState<number | null>(null);
  useEffect(() => { if (t < 150) { setRemoved([]); setFixed(null); } }, [t]);
  const sources = SOURCES_AT(t)
    .map((s) => (s.id === "s4" && fixed !== null ? { ...s, status: (t - fixed > 2500 ? "ready" : "indexing") as KnowledgeSource["status"], indexed: Math.min(100, ((t - fixed) / 2500) * 100), count: { done: Math.min(48, Math.round(((t - fixed) / 2500) * 48)), total: 48, unit: "pages" }, error: undefined, synced: "just now" } : s))
    .filter((s) => !removed.includes(s.id));
  return (
    <Stage onReplay={replay} minHeight={420}>
      <SourceIndex
        sources={sources}
        onAdd={() => {}}
        onReindex={() => replay()}
        onRemove={(id) => setRemoved((r) => [...r, id])}
        onFix={() => setFixed(t)}
        className="w-full max-w-xl"
      />
    </Stage>
  );
}

const JOBS: Automation[] = [
  { id: "j1", name: "Weekly pipeline summary", schedule: "Every Monday at 9:00", next: "Monday at 9:00", last: { result: "ok", when: "Mon 9:01" }, enabled: true },
  { id: "j2", name: "Chase overdue invoices", schedule: "Weekdays at 16:00", next: "today at 16:00", last: { result: "failed", when: "yesterday", note: "The CRM sign-in expired", fix: "Reconnect CRM" }, enabled: true },
  { id: "j3", name: "Tidy the shared inbox", schedule: "Every day at 7:30", last: { result: "skipped", when: "3 days ago" }, enabled: false },
];

export function RecurringJobsDemo() {
  const [run, setRun] = useState(0);
  const [jobs, setJobs] = useState(JOBS);
  return (
    <Stage onReplay={() => { setJobs(JOBS); setRun((r) => r + 1); }} minHeight={380}>
      <AutomationList
        key={run}
        automations={jobs}
        allowCreate
        onFix={(id) => setJobs((list) => list.map((j) => (j.id === id ? { ...j, last: { result: "ok", when: "just now" } } : j)))}
        className="w-full max-w-2xl"
      />
    </Stage>
  );
}
