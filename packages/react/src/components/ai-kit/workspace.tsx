"use client";
// Workspace blocks around a canvas: the tool rail, the zoom bar, the run
// drawer under a workflow, and the file tree with the agent's changes marked.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { ArrowUpRightIcon } from "../../icons/generated/arrow-up-right";
import { ChatIcon } from "../../icons/generated/chat";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { CursorIcon } from "../../icons/generated/cursor";
import { EditIcon } from "../../icons/generated/edit";
import { EraserIcon } from "../../icons/generated/eraser";
import { FileTextIcon } from "../../icons/generated/file-text";
import { FolderIcon } from "../../icons/generated/folder";
import { HandIcon } from "../../icons/generated/hand";
import { MaximizeIcon } from "../../icons/generated/maximize";
import { MinusIcon } from "../../icons/generated/minus";
import { NoteIcon } from "../../icons/generated/note";
import { PlusIcon } from "../../icons/generated/plus";
import { RedoIcon } from "../../icons/generated/redo";
import { ShapesIcon } from "../../icons/generated/shapes";
import { StopSolidIcon } from "../../icons/generated/stop";
import { TextIcon } from "../../icons/generated/text";
import { UndoIcon } from "../../icons/generated/undo";
import { ToggleButton, ToggleButtonGroup } from "../toggle-button/toggle-button";
import { Toolbar, ToolbarSeparator } from "../toolbar/toolbar";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import { Kbd } from "../kbd/kbd";
import { IconButton } from "../buttons/icon-button";
import { Button } from "../button/button";
import { Chip } from "../badges/chip";
import { Spinner } from "../spinner/spinner";
import { StatusDot } from "../status-dot/status-dot";
import { Tab, TabList, TabPanel, Tabs } from "../tabs/tabs";
import { SearchField } from "../search-field/search-field";
import { Switch } from "../switch/switch";
import { TreeView, TreeViewItem } from "../tree-view/tree-view";
import type { IconComponent } from "../button/button";
import { cx } from "../../utils/cx";
import { EASE_COLOR, Frame, WASH, fmtMs, fmtTokens, fmtUsd } from "./shared";
import { SlideHighlight, useSlideBox } from "./slide";

type Icon = IconComponent;

/* ----------------------------------------------------------------- ToolRail */

export type ToolRailTool = "select" | "pan" | "sticky" | "pen" | "eraser" | "shape" | "connector" | "text" | "comment";

export interface ToolRailItem {
  id: string;
  label: string;
  /** The letter that picks it while the rail has focus. */
  shortcut?: string;
  icon: Icon;
}

/** The board's tools in three groups: moving round, making things, talking about them. */
export const TOOL_RAIL_GROUPS: ToolRailItem[][] = [
  [
    { id: "select", label: "Select", shortcut: "V", icon: CursorIcon },
    { id: "pan", label: "Pan", shortcut: "H", icon: HandIcon },
  ],
  [
    { id: "sticky", label: "Sticky note", shortcut: "S", icon: NoteIcon },
    { id: "pen", label: "Pen", shortcut: "P", icon: EditIcon },
    { id: "eraser", label: "Eraser", shortcut: "E", icon: EraserIcon },
    { id: "shape", label: "Shape", shortcut: "R", icon: ShapesIcon },
    { id: "connector", label: "Connector", shortcut: "L", icon: ArrowUpRightIcon },
    { id: "text", label: "Text", shortcut: "T", icon: TextIcon },
  ],
  [{ id: "comment", label: "Comment", shortcut: "C", icon: ChatIcon }],
];

export interface ToolRailProps {
  /** The picked tool, when you keep it in your state. */
  value?: string;
  /** The tool picked at first, when the rail keeps it. Defaults to the first tool. */
  defaultValue?: string;
  /** Called with the tool a click, an arrow key or a tool's letter picks. */
  onChange?: (tool: string) => void;
  /** Tools in groups; a short line splits the groups. */
  groups?: ToolRailItem[][];
  className?: string;
}

/**
 * ToolRail: a board's tools in one vertical rail. One tool is on at a time,
 * on a tile that slides to it; each tool's name and letter show on hover, and
 * while the rail has focus the arrow keys and the letters pick a tool.
 */
export function ToolRail({ value, defaultValue, onChange, groups = TOOL_RAIL_GROUPS, className }: ToolRailProps) {
  const first = groups[0]?.[0]?.id ?? "";
  const [inner, setInner] = useState(defaultValue ?? first);
  const picked = value ?? inner;
  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };
  const { ref, box, ready } = useSlideBox<HTMLDivElement>("[data-selected]", [picked]);
  const byKey = useMemo(() => new Map(groups.flat().filter((t) => t.shortcut).map((t) => [t.shortcut!.toLowerCase(), t.id])), [groups]);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const id = byKey.get(event.key.toLowerCase());
    if (id) {
      event.preventDefault();
      pick(id);
    }
  };
  return (
    // The wrapper hears the letters (the toolbar takes no key handler) and
    // is the box the sliding tile is measured in.
    <div onKeyDown={onKeyDown} className={cx("w-fit", className)}>
    <Toolbar aria-label="Tools" orientation="vertical" className="gap-0 p-1">
      <ToggleButtonGroup
        aria-label="Tools"
        selectionMode="single"
        disallowEmptySelection
        orientation="vertical"
        selectedKeys={[picked]}
        onSelectionChange={(keys) => {
          const id = [...keys][0];
          if (id != null) pick(String(id));
        }}
        className="bui-toggle-slide border-0 bg-transparent p-0"
      >
        <div ref={ref} className="relative flex flex-col items-center gap-0.5">
        <SlideHighlight box={box} ready={ready} className="rounded-control-md bg-surface shadow-raised ring ring-inset ring-line-field" />
        {groups.map((group, g) => (
          <div key={g} className="contents">
            {g > 0 && <ToolbarSeparator orientation="horizontal" className="my-1 w-5 self-center" />}
            {group.map((tool) => (
              <TooltipTrigger key={tool.id} delay={300}>
                <ToggleButton
                  id={tool.id}
                  icon={tool.icon}
                  aria-label={tool.label}
                  aria-keyshortcuts={tool.shortcut}
                  className={cx(
                    "relative bg-transparent",
                    "data-[selected]:bg-transparent data-[selected]:text-fg data-[selected]:ring-0",
                    "transition-colors duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
                  )}
                />
                <Tooltip placement="right" className="flex items-center gap-2">
                  {tool.label}
                  {tool.shortcut && <Kbd className="border-canvas/20 bg-canvas/10 text-canvas">{tool.shortcut}</Kbd>}
                </Tooltip>
              </TooltipTrigger>
            ))}
          </div>
        ))}
        </div>
      </ToggleButtonGroup>
    </Toolbar>
    </div>
  );
}

/* ------------------------------------------------------------------ ZoomBar */

export interface ZoomBarProps {
  /** Zoom level as a fraction, 1 = 100%. Controlled when set. */
  zoom?: number;
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** The steps minus and plus walk through. */
  steps?: number[];
  onUndo?: () => void;
  onRedo?: () => void;
  onFit?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  className?: string;
}

const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

/**
 * ZoomBar: undo and redo, zoom out, the level and zoom in, then fit, in one
 * floating bar for a canvas. Minus and plus step the level, pressing the
 * level sets it back to 100%, and undo, redo and fit call you so the canvas
 * does the work.
 */
export function ZoomBar({ zoom, defaultZoom = 1, onZoomChange, steps = ZOOM_STEPS, onUndo, onRedo, onFit, canUndo = true, canRedo = true, className }: ZoomBarProps) {
  const [inner, setInner] = useState(defaultZoom);
  const level = zoom ?? inner;
  const set = (z: number) => {
    if (zoom === undefined) setInner(z);
    onZoomChange?.(z);
  };
  const lower = [...steps].reverse().find((s) => s < level - 1e-6);
  const higher = steps.find((s) => s > level + 1e-6);
  const pct = `${Math.round(level * 100)}%`;
  return (
    <Toolbar aria-label="View" className={cx("w-fit flex-nowrap gap-0.5 p-1", className)}>
      <IconButton variant="ghost" size="sm" icon={UndoIcon} aria-label="Undo" aria-keyshortcuts="Meta+Z" disabled={!canUndo} onClick={onUndo} />
      <IconButton variant="ghost" size="sm" icon={RedoIcon} aria-label="Redo" aria-keyshortcuts="Meta+Shift+Z" disabled={!canRedo} onClick={onRedo} />
      <ToolbarSeparator />
      <IconButton variant="ghost" size="sm" icon={MinusIcon} aria-label="Zoom out" disabled={lower === undefined} onClick={() => lower !== undefined && set(lower)} />
      <TooltipTrigger delay={300}>
        <Button variant="tertiary" size="sm" onPress={() => set(1)} aria-label={`Zoom ${pct}, reset to 100%`} className="min-w-14 px-1.5 tabular-nums">
          <span key={pct} className="inline-block animate-number-fade">{pct}</span>
        </Button>
        <Tooltip>Reset to 100%</Tooltip>
      </TooltipTrigger>
      <IconButton variant="ghost" size="sm" icon={PlusIcon} aria-label="Zoom in" disabled={higher === undefined} onClick={() => higher !== undefined && set(higher)} />
      <ToolbarSeparator />
      <IconButton variant="ghost" size="sm" icon={MaximizeIcon} aria-label="Fit to screen" onClick={onFit} />
    </Toolbar>
  );
}

/* ---------------------------------------------------------------- RunDrawer */

export type RunState = "running" | "done" | "failed" | "stopped";

export interface RunDrawerCall {
  id: string;
  label: string;
  /** ms from the run's start. */
  start: number;
  duration?: number;
}

export interface RunDrawerStep {
  id: string;
  label: string;
  icon?: Icon;
  /** ms from the run's start. */
  start: number;
  /** Missing while the step runs. */
  duration?: number;
  status: "ok" | "running" | "error" | "queued";
  /** Model and tool calls inside the step, nested under it. */
  calls?: RunDrawerCall[];
  /** What the step took in and handed on, shown on the Data tab. */
  input?: Record<string, ReactNode>;
  output?: Record<string, ReactNode>;
}

export interface RunLogLine {
  /** ms from the run's start. */
  at: number;
  level: "info" | "debug" | "warn" | "error";
  text: string;
}

export interface RunDrawerProps {
  title: string;
  state: RunState;
  /** Time so far, ms. */
  elapsed: number;
  tokens?: number;
  cost?: number;
  steps: RunDrawerStep[];
  log?: RunLogLine[];
  /** Open (unfolded). Controlled when set. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onStop?: () => void;
  /** Body height in px; drag the top edge to change it. */
  defaultHeight?: number;
  /**
   * Docked under another surface (a canvas, an editor) that it joins: the top
   * corners go square to meet that surface's square bottom, the shadow goes, and
   * the shared edge reads as one divider line. The resize grip shows on hover.
   */
  attached?: boolean;
  className?: string;
}

const RUN_STATE: Record<RunState, { label: string; chip: "blue" | "lime" | "rose" | "neutral" }> = {
  running: { label: "Running", chip: "blue" },
  done: { label: "Succeeded", chip: "lime" },
  failed: { label: "Failed", chip: "rose" },
  stopped: { label: "Stopped", chip: "neutral" },
};

const LOG_LEVEL: Record<RunLogLine["level"], string> = {
  info: "text-status-info-fg",
  debug: "text-fg-tertiary",
  warn: "text-status-warning-fg",
  error: "text-status-danger-fg",
};

function StepGlyph({ status }: { status: RunDrawerStep["status"] }) {
  if (status === "running") return <Spinner size="sm" aria-hidden className="size-3.5" />;
  if (status === "ok") return <CheckIcon aria-hidden className="size-4 text-status-success-fg" />;
  if (status === "error") return <AlertCircleSolidIcon aria-hidden className="size-4 text-status-danger-fg" />;
  return <StatusDot color="gray" />;
}

/**
 * RunDrawer: a workflow's run in a drawer under its canvas. The head says
 * how the run is going, with its time, tokens and cost; underline tabs switch
 * between Steps (a timeline with each step's calls nested under it), Log (the
 * run's lines, levels in colour) and Data (what each step took in and handed
 * on). It folds down to its head, drags taller, follows the run as it grows
 * and can stop it.
 */
export function RunDrawer({
  title,
  state,
  elapsed,
  tokens,
  cost,
  steps,
  log = [],
  open,
  defaultOpen = true,
  onOpenChange,
  onStop,
  defaultHeight = 260,
  attached = false,
  className,
}: RunDrawerProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = open ?? innerOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const [height, setHeight] = useState(defaultHeight);
  const [tab, setTab] = useState<string>("steps");
  const logRef = useRef<HTMLOListElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  // Follow the run: keep the newest step and log line in view while it runs.
  useEffect(() => {
    if (state !== "running") return;
    const el = tab === "log" ? logRef.current : stepsRef.current;
    el?.scrollTo?.({ top: el.scrollHeight, behavior: "smooth" });
  }, [steps.length, log.length, state, tab]);

  const span = Math.max(elapsed, ...steps.map((s) => s.start + (s.duration ?? 0)), 1000);
  const tickStep = span > 20_000 ? 5000 : span > 8000 ? 2000 : 1000;
  const ticks = Array.from({ length: Math.floor(span / tickStep) + 1 }, (_, i) => i * tickStep);
  const pos = (ms: number) => `${(ms / span) * 100}%`;
  const meta = [fmtMs(elapsed), tokens != null ? `${fmtTokens(tokens)} tokens` : null, cost != null ? fmtUsd(cost) : null].filter(Boolean).join(", ");

  const drag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const startY = event.clientY;
    const startH = height;
    const move = (e: PointerEvent) => setHeight(Math.min(560, Math.max(140, startH + (startY - e.clientY))));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const status = RUN_STATE[state];
  return (
    <section aria-label={`${title}, ${status.label}`} className={cx("@container relative flex min-w-0 flex-col border border-b-0 border-line bg-surface", attached ? "rounded-none" : "rounded-t-panel shadow-raised", className)}>
      {isOpen && (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Drag to resize the run drawer"
          aria-valuenow={height}
          aria-valuemin={140}
          aria-valuemax={560}
          tabIndex={0}
          onPointerDown={drag}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") setHeight((h) => Math.min(560, h + 24));
            if (e.key === "ArrowDown") setHeight((h) => Math.max(140, h - 24));
          }}
          className="group absolute inset-x-0 -top-1.5 z-10 flex h-3 cursor-row-resize justify-center outline-none"
        >
          <span
            className={cx(
              "mt-1 h-1 w-10 rounded-full bg-line transition-[background-color,opacity] duration-(--ds-motion-duration-base) ease-in-out group-hover:bg-line-field group-focus-visible:bg-accent-600 motion-reduce:transition-none",
              attached && "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
            )}
          />
        </div>
      )}
      <header className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 px-3 pt-3 pb-1">
        <IconButton
          variant="ghost"
          size="sm"
          icon={ChevronDownIcon}
          aria-label={isOpen ? "Fold the run drawer" : "Open the run drawer"}
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
          className={cx("transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", !isOpen && "-rotate-90")}
        />
        <h3 className="truncate text-body-md-strong text-fg">{title}</h3>
        <Chip variant="compact" color={status.chip} className="gap-1">
          {state === "running" && <Spinner size="sm" aria-hidden className="size-3" />}
          {status.label}
        </Chip>
        <span className="order-last min-w-0 basis-full truncate text-body-sm tabular-nums text-fg-secondary @lg:order-none @lg:basis-auto">{meta}</span>
        <span className="flex-1" />
        {state === "running" && onStop && (
          <Button size="sm" variant="tertiary" leadingIcon={StopSolidIcon} onPress={onStop}>
            Stop
          </Button>
        )}
      </header>
      <div className={cx("grid transition-[grid-template-rows] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="min-h-0 overflow-hidden">
          <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="gap-0 px-3">
            <TabList aria-label="Run views">
              <Tab id="steps">Steps</Tab>
              <Tab id="log" count={log.length || undefined}>Log</Tab>
              <Tab id="data">Data</Tab>
            </TabList>
            <TabPanel id="steps" className="outline-none">
              <div ref={stepsRef} className="overflow-auto pe-2.5" style={{ height }}>
                <div className="sticky top-0 z-[1] grid grid-cols-[minmax(6rem,1fr)_minmax(0,1.5fr)_3rem] @lg:grid-cols-[minmax(9rem,14rem)_1fr_3.5rem] items-end gap-3 border-b border-line bg-surface py-2 text-caption text-fg-tertiary">
                  <span />
                  <span className="relative h-4">
                    {ticks.map((t) => (
                      <span key={t} className="absolute -translate-x-1/2 tabular-nums" style={{ left: pos(t) }}>{t / 1000}s</span>
                    ))}
                  </span>
                  <span className="text-end">Time</span>
                </div>
                <ol className="flex flex-col py-1">
                  {steps.map((s) => (
                    <li key={s.id} className="animate-reveal">
                      <StepRow label={s.label} icon={s.icon} status={s.status} start={s.start} duration={s.duration} elapsed={elapsed} pos={pos} ticks={ticks} strong />
                      {s.calls?.map((c) => (
                        <StepRow key={c.id} label={c.label} start={c.start} duration={c.duration} elapsed={elapsed} pos={pos} ticks={ticks} nested />
                      ))}
                    </li>
                  ))}
                </ol>
              </div>
            </TabPanel>
            <TabPanel id="log" className="outline-none">
              <ol ref={logRef} className="overflow-auto py-2 pe-2.5 font-mono text-caption leading-5" style={{ height }}>
                {log.map((l, i) => (
                  <li key={i} className="flex animate-reveal gap-3 px-1">
                    <span className="w-12 shrink-0 text-end tabular-nums text-fg-tertiary select-none">{(l.at / 1000).toFixed(1)}s</span>
                    <span className={cx("w-11 shrink-0 uppercase", LOG_LEVEL[l.level])}>{l.level}</span>
                    <span className="min-w-0 flex-1 break-words text-fg-secondary">{l.text}</span>
                  </li>
                ))}
              </ol>
            </TabPanel>
            <TabPanel id="data" className="outline-none">
              <div className="flex flex-col gap-2 overflow-auto py-3 pe-2.5" style={{ height }}>
                {steps.filter((s) => s.input || s.output).length === 0 && <p className="py-8 text-center text-body-sm text-fg-tertiary">No data yet.</p>}
                {steps.filter((s) => s.input || s.output).map((s) => (
                  <div key={s.id} className="grid gap-2 rounded-tile border border-line p-3 sm:grid-cols-2">
                    <p className="text-body-sm-strong text-fg sm:col-span-2">{s.label}</p>
                    {(["input", "output"] as const).map((k) => (
                      <dl key={k} className="flex min-w-0 flex-col gap-1 rounded-item bg-sunken p-2.5">
                        <dt className="text-caption-strong text-fg-tertiary">{k === "input" ? "In" : "Out"}</dt>
                        {Object.entries(s[k] ?? {}).map(([key, v]) => (
                          <dd key={key} className="flex min-w-0 gap-2 font-mono text-caption">
                            <span className="shrink-0 text-fg-tertiary">{key}</span>
                            <span className="min-w-0 truncate text-fg">{v}</span>
                          </dd>
                        ))}
                        {!s[k] && <dd className="text-caption text-fg-tertiary">Nothing yet</dd>}
                      </dl>
                    ))}
                  </div>
                ))}
              </div>
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </section>
  );
}

function StepRow({ label, icon: StepIcon, status, start, duration, elapsed, pos, ticks, strong, nested }: {
  label: string; icon?: Icon; status?: RunDrawerStep["status"]; start: number; duration?: number; elapsed: number;
  pos: (ms: number) => string; ticks: number[]; strong?: boolean; nested?: boolean;
}) {
  const live = duration == null;
  const width = Math.max(0, (live ? elapsed - start : duration) ?? 0);
  return (
    <div className={cx("grid grid-cols-[minmax(6rem,1fr)_minmax(0,1.5fr)_3rem] @lg:grid-cols-[minmax(9rem,14rem)_1fr_3.5rem] items-center gap-3 rounded-item py-1.5", EASE_COLOR, WASH)}>
      <span className={cx("flex min-w-0 items-center gap-2", nested && "ps-6")}>
        <span className="grid size-5 shrink-0 place-items-center rounded-chip border border-line bg-surface text-icon-secondary">
          {status ? <StepGlyph status={status} /> : StepIcon ? <StepIcon aria-hidden className="size-3.5" /> : <FileTextIcon aria-hidden className="size-3.5" />}
        </span>
        <span className={cx("truncate text-body-sm", strong ? "text-fg" : "text-fg-secondary")} title={label}>{label}</span>
      </span>
      <span className="relative h-5">
        {ticks.map((t) => <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-line" style={{ left: pos(t) }} />)}
        <span
          className={cx(
            "absolute top-1/2 h-2 -translate-y-1/2 rounded-full transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
            status === "error" ? "bg-status-danger-solid" : nested ? "bg-fg-tertiary" : live ? "animate-pulse bg-accent-600" : "bg-accent-600",
          )}
          style={{ left: pos(start), width: width > 0 ? pos(width) : "0.5rem" }}
        />
      </span>
      <span className="text-end text-caption tabular-nums text-fg-secondary">{duration != null ? fmtMs(duration) : live && status === "running" ? "…" : ""}</span>
    </div>
  );
}

/* ------------------------------------------------------------- FileExplorer */

export type FileChange = "modified" | "added" | "deleted";

export interface FileNode {
  id: string;
  name: string;
  /** Folders have children. */
  children?: FileNode[];
  change?: FileChange;
}

export interface FileExplorerProps {
  files: FileNode[];
  title?: string;
  onOpen?: (id: string) => void;
  className?: string;
}

const CHANGE: Record<FileChange, { letter: string; color: "orange" | "lime" | "rose"; label: string }> = {
  modified: { letter: "M", color: "orange", label: "Modified" },
  added: { letter: "A", color: "lime", label: "Added" },
  deleted: { letter: "D", color: "rose", label: "Deleted" },
};

const hasChange = (n: FileNode): boolean => !!n.change || !!n.children?.some(hasChange);

function filterTree(nodes: FileNode[], query: string, onlyChanged: boolean): FileNode[] {
  const q = query.trim().toLowerCase();
  return nodes.flatMap((n) => {
    if (n.children) {
      const kids = filterTree(n.children, query, onlyChanged);
      return kids.length || (!onlyChanged && q && n.name.toLowerCase().includes(q)) ? [{ ...n, children: kids }] : [];
    }
    if (onlyChanged && !n.change) return [];
    if (q && !n.name.toLowerCase().includes(q)) return [];
    return [n];
  });
}

const folderIds = (nodes: FileNode[]): string[] => nodes.flatMap((n) => (n.children ? [n.id, ...folderIds(n.children)] : []));

/**
 * FileExplorer: a project's file tree with every file the agent changed
 * marked M, A or D, and a dot on each folder that holds a change, so its
 * work is easy to find. A filter box and an "only changed" switch narrow it.
 */
export function FileExplorer({ files, title = "Files", onOpen, className }: FileExplorerProps) {
  const [query, setQuery] = useState("");
  const [onlyChanged, setOnlyChanged] = useState(false);
  const shown = useMemo(() => filterTree(files, query, onlyChanged), [files, query, onlyChanged]);
  const [expanded, setExpanded] = useState<Set<string | number>>(() => new Set(folderIds(files).filter((id) => hasChange(findNode(files, id)!))));
  // Filtering opens every folder that still has something in it.
  const expandedKeys = query || onlyChanged ? new Set(folderIds(shown)) : expanded;
  const count = useMemo(() => {
    const walk = (ns: FileNode[]): number => ns.reduce((a, n) => a + (n.change ? 1 : 0) + (n.children ? walk(n.children) : 0), 0);
    return walk(files);
  }, [files]);

  const renderNode = (n: FileNode): ReactNode => (
    <TreeViewItem
      key={n.id}
      id={n.id}
      label={n.name}
      icon={n.children ? FolderIcon : FileTextIcon}
      iconClassName={n.change === "deleted" ? "text-fg-tertiary" : undefined}
      trailingContent={
        n.change ? (
          <Chip variant="compact" color={CHANGE[n.change].color} aria-label={CHANGE[n.change].label} title={CHANGE[n.change].label} className="min-w-5 font-mono">
            {CHANGE[n.change].letter}
          </Chip>
        ) : n.children && hasChange(n) ? (
          <StatusDot color="yellow" aria-label="Holds changes" />
        ) : undefined
      }
    >
      {n.children?.map(renderNode)}
    </TreeViewItem>
  );

  return (
    <Frame title={title} meta={`${count} changed by the agent`} className={className} panelClassName="flex flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-2">
        <SearchField aria-label="Filter files" placeholder="Filter files" size="sm" value={query} onChange={setQuery} className="min-w-40 flex-1" />
        <Switch size="sm" isSelected={onlyChanged} onChange={setOnlyChanged}>Only changed</Switch>
      </div>
      <div className="max-h-80 min-h-32 overflow-auto p-1.5">
        {shown.length === 0 ? (
          <p className="py-8 text-center text-body-sm text-fg-tertiary">No files match.</p>
        ) : (
          <TreeView
            aria-label={title}
            size="sm"
            expandedKeys={expandedKeys}
            onExpandedChange={(keys) => !query && !onlyChanged && setExpanded(new Set(keys))}
            onAction={(key) => onOpen?.(String(key))}
          >
            {shown.map(renderNode)}
          </TreeView>
        )}
      </div>
    </Frame>
  );
}

function findNode(nodes: FileNode[], id: string): FileNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const hit = n.children && findNode(n.children, id);
    if (hit) return hit;
  }
  return undefined;
}
