import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { InPreview } from "./fit-preview";
import { EditIcon, FileTextIcon, GitBranchIcon, HashtagIcon, MailIcon, RefreshIcon, SparklesIcon, UserIcon } from "@agenticuix/react";
import {
  Button,
  CommandGroup,
  CommandItem,
  CommandMenu,
  FileExplorer,
  RunDrawer,
  SmoothHeight,
  ToolRail,
  ZoomBar,
  type FileNode,
  type RunDrawerStep,
  type RunLogLine,
} from "@agenticuix/react";
import { CalendarIcon, HomeIcon, PlusIcon, SearchIcon, SettingsIcon, UsersIcon } from "@agenticuix/react";

/* ── Story helpers ──────────────────────────────────────────────────────── */

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * A clock that runs from 0 to `total` ms and stops, for demos that play a
 * scripted run. `replay` starts it again. Under reduced motion it jumps to
 * the end so the finished state shows at once.
 */
export function useReplayClock(total: number, tick = 100) {
  const [t, setT] = useState(() => (reduceMotion() ? total : 0));
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduceMotion()) {
      setT(total);
      return;
    }
    const start = performance.now();
    setT(0);
    const id = window.setInterval(() => {
      const now = Math.min(total, performance.now() - start);
      setT(now);
      if (now >= total) window.clearInterval(id);
    }, tick);
    return () => window.clearInterval(id);
  }, [run, total, tick]);
  return { t, replay: () => setRun((r) => r + 1), done: t >= total };
}

/** The stage every agent demo sits on, with Replay in its corner like a player. */
export function Stage({ children, onReplay, className = "", minHeight = 320 }: { children: ReactNode; onReplay?: () => void; className?: string; minHeight?: number }) {
  // In a card the demo plays by itself: no Replay, no inner panel, and only the room the component needs.
  if (useContext(InPreview)) {
    return (
      <div className={`relative flex w-full items-center justify-center ${className}`} style={{ minHeight: Math.max(0, minHeight - 120) }}>
        {children}
      </div>
    );
  }
  return (
    <div className={`relative flex w-full items-center justify-center rounded-panel bg-sunken p-6 pt-12 sm:p-10 ${className}`} style={{ minHeight }}>
      {onReplay && (
        <Button size="xs" variant="secondary" leadingIcon={RefreshIcon} onPress={onReplay} className="absolute end-3 top-3">
          Replay
        </Button>
      )}
      {children}
    </div>
  );
}

/* ── Workspace ──────────────────────────────────────────────────────────── */

export function ToolRailDemo() {
  const [tool, setTool] = useState("select");
  const { t, replay } = useReplayClock(9000, 250);
  const script = ["select", "pen", "sticky", "comment", "select"];
  const last = useRef(-1);
  useEffect(() => {
    const i = Math.min(script.length - 1, Math.floor(t / 2000));
    if (i !== last.current) {
      last.current = i;
      setTool(script[i]!);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  return (
    <Stage onReplay={() => { last.current = -1; replay(); }}>
      <div className="flex items-center gap-6">
        <ToolRail value={tool} onChange={setTool} />
        {/* Room for three lines, so a longer tool name never shifts the line up. */}
        <p className="min-h-[3lh] w-40 text-body-sm text-fg-secondary">
          Picked: <span className="text-body-sm-strong text-fg">{tool}</span>. Focus the rail and press V, P, S or C.
        </p>
      </div>
    </Stage>
  );
}

export function ZoomBarDemo() {
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState<number[]>([]);
  const [future, setFuture] = useState<number[]>([]);
  const change = (z: number) => {
    setHistory((h) => [...h, zoom]);
    setFuture([]);
    setZoom(z);
  };
  return (
    <Stage>
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        <div className="relative grid h-40 w-full place-items-center overflow-hidden rounded-tile border border-line bg-surface">
          <div
            className="size-20 rounded-tile bg-accent-600/15 ring-1 ring-accent-600/40 transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
            style={{ transform: `scale(${zoom})` }}
          />
        </div>
        <ZoomBar
          zoom={zoom}
          onZoomChange={change}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          onUndo={() => { const prev = history[history.length - 1]; if (prev === undefined) return; setFuture((f) => [zoom, ...f]); setHistory((h) => h.slice(0, -1)); setZoom(prev); }}
          onRedo={() => { const next = future[0]; if (next === undefined) return; setHistory((h) => [...h, zoom]); setFuture((f) => f.slice(1)); setZoom(next); }}
          onFit={() => change(0.75)}
        />
      </div>
    </Stage>
  );
}

const RUN_PLAN: (Omit<RunDrawerStep, "status" | "duration"> & { duration: number; log: [number, RunLogLine["level"], string][] })[] = [
  { id: "form", label: "Demo request form", icon: FileTextIcon, start: 0, duration: 300, input: { trigger: "form.submitted" }, output: { company: "Northwind", seats: "40" }, log: [[0, "info", "Run 2088 started by a form submission"], [280, "debug", "Parsed 6 fields"]] },
  { id: "score", label: "Research and score", icon: SparklesIcon, start: 300, duration: 2600, calls: [{ id: "c1", label: "Model, reads the input", start: 320, duration: 600 }, { id: "c2", label: "Web search, company size", start: 950, duration: 1100 }, { id: "c3", label: "Model, writes the score", start: 2100, duration: 760 }], input: { company: "Northwind" }, output: { score: "82", segment: "Mid-market" }, log: [[320, "info", "Reading the request"], [950, "info", "Searching for northwind.test"], [2050, "warn", "One source timed out, using the other two"], [2850, "info", "Scored 82 of 100"]] },
  { id: "route", label: "Route by score", icon: GitBranchIcon, start: 2900, duration: 200, input: { score: "82" }, output: { branch: "Sales" }, log: [[3050, "debug", "82 ≥ 70, routing to Sales"]] },
  { id: "draft", label: "Draft the reply", icon: EditIcon, start: 3100, duration: 2200, calls: [{ id: "c4", label: "Model, drafts the email", start: 3120, duration: 2100 }], input: { tone: "Warm" }, output: { words: "142" }, log: [[3150, "info", "Drafting a reply in a warm tone"], [5250, "info", "Draft ready, 142 words"]] },
  { id: "owner", label: "Assign an owner", icon: UserIcon, start: 5300, duration: 400, input: { region: "EMEA" }, output: { owner: "Sam" }, log: [[5650, "info", "Assigned to Sam"]] },
  { id: "send", label: "Send the email", icon: MailIcon, start: 5700, duration: 900, input: { to: "lead@northwind.test" }, output: { status: "Sent" }, log: [[6550, "info", "Email sent"]] },
  { id: "notify", label: "Post to #leads", icon: HashtagIcon, start: 6600, duration: 500, input: { channel: "#leads" }, output: { status: "Posted" }, log: [[7050, "info", "Posted to #leads"], [7100, "info", "Run succeeded"]] },
];
const RUN_TOTAL = 7100;

export function RunDrawerDemo() {
  const { t, replay, done } = useReplayClock(RUN_TOTAL);
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const now = stoppedAt ?? t;
  const steps: RunDrawerStep[] = RUN_PLAN.filter((s) => s.start <= now).map(({ log: _log, duration, calls, ...s }) => {
    const finished = now >= s.start + duration;
    return {
      ...s,
      duration: finished ? duration : undefined,
      status: finished ? "ok" : stoppedAt != null ? "error" : "running",
      calls: calls?.filter((c) => c.start <= now).map((c) => ({ ...c, duration: now >= c.start + (c.duration ?? 0) ? c.duration : undefined })),
      output: finished ? s.output : undefined,
    };
  });
  const log: RunLogLine[] = RUN_PLAN.flatMap((s) => s.log).filter(([at]) => at <= now).map(([at, level, text]) => ({ at, level, text }));
  if (stoppedAt != null) log.push({ at: stoppedAt, level: "error", text: "Stopped by you" });
  const state = stoppedAt != null ? "stopped" : done ? "done" : "running";
  const tokens = Math.round(Math.min(now, RUN_TOTAL) * 0.42);
  return (
    <Stage onReplay={() => { setStoppedAt(null); replay(); }} className="items-end pb-0 sm:pb-0" minHeight={460}>
      <div className="flex w-full max-w-3xl flex-col">
        {/* The running step shows its name, which can wrap the row: its height eases. */}
        <SmoothHeight className="-mb-px rounded-t-panel border border-line bg-surface" innerClassName="flex flex-wrap items-center justify-center gap-2 px-4 py-8">
          {RUN_PLAN.map((s, i) => {
            const st = steps.find((x) => x.id === s.id);
            const Icon = s.icon!;
            return (
              <span key={s.id} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-3 bg-line" />}
                <span className={`flex h-8 items-center gap-1.5 rounded-control-sm border bg-surface px-2 text-caption-strong transition-colors duration-(--ds-motion-duration-moderate) ${st?.status === "running" ? "border-accent-600 text-fg" : "border-line text-fg-secondary"}`}>
                  <Icon aria-hidden className="size-3.5" />
                  {st?.status === "running" && <span className="max-sm:hidden">{s.label}</span>}
                </span>
              </span>
            );
          })}
        </SmoothHeight>
        <RunDrawer
          attached
          title="Test run #2088"
          state={state}
          elapsed={Math.min(now, RUN_TOTAL)}
          tokens={tokens}
          cost={tokens * 0.000005}
          steps={steps}
          log={log}
          onStop={() => setStoppedAt(t)}
        />
      </div>
    </Stage>
  );
}

export function AskPaletteDemo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <Stage minHeight={440}>
      <div className="flex w-full max-w-lg flex-col gap-3">
        <CommandMenu aria-label="Commands" placeholder="Jump to, run, or ask the agent…" onAsk={(q) => setLast(`Sent to the agent: “${q}”`)} onAction={(k) => setLast(`Ran: ${String(k)}`)} className="max-h-96 shadow-overlay">
          <CommandGroup title="Go to">
            <CommandItem id="home" icon={HomeIcon} shortcut={["G", "H"]}>Home</CommandItem>
            <CommandItem id="calendar" icon={CalendarIcon} shortcut={["G", "C"]}>Calendar</CommandItem>
            <CommandItem id="team" icon={UsersIcon}>Team</CommandItem>
          </CommandGroup>
          <CommandGroup title="Actions">
            <CommandItem id="new" icon={PlusIcon} shortcut={["N"]}>New project</CommandItem>
            <CommandItem id="search" icon={SearchIcon} keywords={["find"]}>Search files</CommandItem>
            <CommandItem id="settings" icon={SettingsIcon}>Settings</CommandItem>
          </CommandGroup>
        </CommandMenu>
        <p aria-live="polite" className="min-h-5 text-center text-body-sm text-fg-secondary">{last ?? "Type anything: the last row hands it to the agent."}</p>
      </div>
    </Stage>
  );
}

export const DEMO_FILES: FileNode[] = [
  {
    id: "src", name: "src", children: [
      { id: "components", name: "components", children: [
        { id: "pricing-card", name: "pricing-card.tsx", change: "modified" },
        { id: "plan-toggle", name: "plan-toggle.tsx", change: "added" },
        { id: "button", name: "button.tsx" },
        { id: "legacy-badge", name: "legacy-badge.tsx", change: "deleted" },
      ] },
      { id: "pages", name: "pages", children: [
        { id: "pricing", name: "pricing.tsx", change: "modified" },
        { id: "index", name: "index.tsx" },
      ] },
      { id: "lib", name: "lib", children: [{ id: "format", name: "format.ts" }, { id: "prices", name: "prices.ts", change: "added" }] },
    ],
  },
  { id: "public", name: "public", children: [{ id: "logo", name: "logo.svg" }] },
  { id: "readme", name: "README.md" },
  { id: "pkg", name: "package.json", change: "modified" },
];

export function FileExplorerDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Stage minHeight={420}>
      <div className="flex w-full max-w-sm flex-col gap-2">
        <FileExplorer files={DEMO_FILES} onOpen={setOpened} />
        <p aria-live="polite" className="min-h-5 text-center text-body-sm text-fg-secondary">{opened ? `Opened ${opened}` : "Changed files carry M, A or D."}</p>
      </div>
    </Stage>
  );
}
