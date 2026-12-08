import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  DownloadIcon, FolderIcon, GridIcon, LayersIcon, ListIcon, PlayIcon, PlugIcon, PlusIcon, ShareIcon, TimerIcon,
  AnimatedTick, Button, Card, CardPanel, CardTitle, Chip, CopyButton, Dialog, EmptyState, IconButton, Modal, SearchField, SegmentedControl, SegmentedControlItem, Select, SelectItem,
  Tab, TabList, Tabs, cx, toast,
} from "@agenticuix/react";
import { ARTIFACTS, ARTIFACT_KINDS, PLUGINS, PROJECTS, SCHEDULED } from "./data";
import type { Artifact, Plugin, Project } from "./data";
import { Group, PageBody, Row, Rows, Screen, SwitchRow, Tile, WASH } from "./parts";

/** A light wash that fades in when a clickable card is hovered. */
const Wash = () => <span aria-hidden className={cx("pointer-events-none absolute inset-0 group-hover/card:opacity-100", WASH)} />;

const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
const ids = (list: { id: string }[]) => list.map((item) => item.id).join();

/** Nothing matched: said out loud to screen readers too. */
function Empty({ icon, title, description }: { icon: typeof FolderIcon; title: string; description: string }) {
  return <div role="status" className="animate-reveal"><EmptyState headingLevel={2} icon={icon} title={title} description={description} /></div>;
}

/* ── Projects ────────────────────────────────────────────────────────────── */

export function ProjectsView() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const list = projects.filter((p) => has(p.name, query));
  const sorted = sort === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : list;
  const add = () => {
    const n = projects.length - PROJECTS.length + 1;
    setProjects((all) => [{ id: `new-${n}`, name: n === 1 ? "Untitled project" : `Untitled project ${n}`, icon: FolderIcon, tone: "blue", updated: "just now", sessions: [] }, ...all]);
    setQuery("");
    toast.success("Project created");
  };
  return (
    <Screen title="Projects" heading={false} meta={<Chip variant="compact" color="blue">Beta</Chip>}>
      <PageBody title="Projects" description="A project keeps its sessions, files and instructions in one place." actions={<Button leadingIcon={PlusIcon} onPress={add}>New project</Button>}>
        <div className="flex flex-wrap items-center gap-2">
          <SearchField aria-label="Search projects" placeholder="Search projects" value={query} onChange={setQuery} className="min-w-0 flex-1 basis-56" />
          <Select aria-label="Sort by" selectedKey={sort} onSelectionChange={(key) => key !== null && setSort(String(key))}>
            <SelectItem id="recent">Recent activity</SelectItem>
            <SelectItem id="name">Name</SelectItem>
          </Select>
        </div>
        {sorted.length === 0 ? (
          <Empty icon={FolderIcon} title="No projects match" description="Try a shorter search, or start a new project." />
        ) : (
          <section key={ids(sorted)} aria-labelledby="pinned" className="flex animate-reveal flex-col gap-3">
            <h2 id="pinned" className="text-body-sm-strong text-fg-secondary">Pinned</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {sorted.map((p) => (
                <Card key={p.id} as="li" className="flex-row items-center gap-3 p-3">
                  <Wash />
                  <Tile icon={p.icon} tone={p.tone} size="lg" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <CardTitle href={p.id.startsWith("new-") ? "?view=new" : `?view=p:${p.id}`} level={3} className="text-body-md-strong"><span className="block truncate" title={p.name}>{p.name}</span></CardTitle>
                    <span className="truncate text-body-sm text-fg-secondary" title={`${p.sessions.length} sessions, updated ${p.updated}`}>{p.sessions.length} {p.sessions.length === 1 ? "session" : "sessions"}, updated {p.updated}</span>
                  </div>
                </Card>
              ))}
            </ul>
          </section>
        )}
      </PageBody>
    </Screen>
  );
}

/* ── Artifacts ───────────────────────────────────────────────────────────── */

const BAR = "rounded-full bg-fg/15";

/** A small drawing that stands in for the artifact's first page. Neutral on purpose: the accent is for controls. */
function Thumb({ kind }: { kind: Artifact["preview"] }) {
  let body: ReactNode;
  if (kind === "doc") body = <span className="flex w-3/5 flex-col gap-1.5"><span className={cx(BAR, "h-2 w-2/3 bg-fg/30")} /><span className={cx(BAR, "h-1")} /><span className={cx(BAR, "h-1")} /><span className={cx(BAR, "h-1 w-4/5")} /><span className={cx(BAR, "mt-1 h-1")} /><span className={cx(BAR, "h-1 w-1/2")} /></span>;
  else if (kind === "dashboard") body = <span className="flex h-3/5 w-3/5 items-end gap-1.5">{["h-2/5", "h-3/5", "h-1/2", "h-full", "h-4/5", "h-3/5"].map((h, i) => <span key={i} className={cx("flex-1 rounded-xs", h, i === 3 ? "bg-fg/40" : "bg-fg/15")} />)}</span>;
  else if (kind === "video") body = <span className="flex size-10 items-center justify-center rounded-full bg-fg/15 text-fg"><PlayIcon className="size-4" /></span>;
  else if (kind === "grid") body = <span className="grid w-3/5 grid-cols-3 gap-1.5">{Array.from({ length: 6 }, (_, i) => <span key={i} className={cx("aspect-square rounded-xs", i === 1 ? "bg-fg/30" : "bg-fg/12")} />)}</span>;
  else if (kind === "slides") body = <span className="flex w-3/5 flex-col gap-1.5"><span className="h-10 rounded-xs bg-fg/15" /><span className={cx(BAR, "h-1.5 w-2/3 bg-fg/30")} /><span className={cx(BAR, "h-1 w-1/2")} /></span>;
  else body = <span className="flex w-3/5 flex-col gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="flex gap-1.5"><span className={cx(BAR, "h-1.5 w-1/4", i === 0 && "bg-fg/30")} /><span className={cx(BAR, "h-1.5 flex-1", i === 0 && "bg-fg/30")} /><span className={cx(BAR, "h-1.5 w-1/5", i === 0 && "bg-fg/30")} /></span>)}</span>;
  return <span aria-hidden className="flex aspect-video w-full items-center justify-center">{body}</span>;
}

const PREVIEW: Record<string, Artifact["preview"]> = { docs: "doc", slides: "slides", sheets: "table", design: "grid", data: "dashboard", whiteboard: "grid" };
const shared = (a: Artifact) => (a.shared ? <Chip variant="compact" color="blue">{a.mine ? "Shared by you" : "Shared with you"}</Chip> : null);

export function ArtifactsView({ openId, onOpen }: { openId: string | null; onOpen: (id: string | null) => void }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState("grid");
  const [artifacts, setArtifacts] = useState<Artifact[]>(ARTIFACTS);
  const list = artifacts.filter((a) => (tab === "all" || (tab === "yours" ? a.mine : !a.mine)) && has(a.name, query));
  // Keep the last one on screen while the dialog fades out.
  const last = useRef<Artifact | undefined>(undefined);
  const found = artifacts.find((a) => a.id === openId);
  if (found) last.current = found;
  const open = last.current;
  const make = (kind: (typeof ARTIFACT_KINDS)[number]) => {
    const single = kind.label.endsWith("s") ? kind.label.slice(0, -1) : kind.label;
    setArtifacts((all) => [{ id: `new-${all.length}`, name: `Untitled ${single.toLowerCase()}`, kind: kind.label, when: "just now", mine: true, preview: PREVIEW[kind.id] ?? "doc" }, ...all]);
    setTab("all");
    setQuery("");
    toast.success(`Untitled ${single.toLowerCase()} created`);
  };
  return (
    <Screen title="Artifacts" heading={false}>
      <PageBody wide title="Artifacts" description="Docs, slides, designs and pages you made here, ready to share.">
        <section aria-labelledby="make" className="flex flex-col gap-3">
          <h2 id="make" className="text-body-sm-strong text-fg-secondary">Make something new</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ARTIFACT_KINDS.map((k) => (
              <li key={k.id} className="flex">
                <Button variant="secondary" className="h-auto w-full py-4" onPress={() => make(k)}>
                  <span className="flex flex-col items-center gap-2">
                    <Tile icon={k.icon} tone={k.tone} />
                    <span className="flex items-center gap-1.5">{k.label}{k.beta && <Chip variant="compact" color="gray">Beta</Chip>}</span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(String(key))} className="w-auto min-w-0 flex-1 basis-64">
              <TabList aria-label="Which artifacts">
                <Tab id="all" count={artifacts.length}>All</Tab>
                <Tab id="yours">Yours</Tab>
                <Tab id="shared">Shared with you</Tab>
              </TabList>
            </Tabs>
            <SearchField aria-label="Search artifacts" placeholder="Search artifacts" size="sm" value={query} onChange={setQuery} className="min-w-0 flex-1 basis-40 sm:w-56 sm:flex-none" />
            <SegmentedControl aria-label="Layout" selectedKeys={[layout]} onSelectionChange={(keys) => { const next = [...keys][0]; if (next) setLayout(String(next)); }}>
              <SegmentedControlItem id="grid" icon={GridIcon} aria-label="Grid" tooltip="Grid" />
              <SegmentedControlItem id="list" icon={ListIcon} aria-label="List" tooltip="List" />
            </SegmentedControl>
          </div>
          {list.length === 0 ? (
            <Empty icon={LayersIcon} title="No artifacts match" description="Try another tab or a shorter search." />
          ) : layout === "grid" ? (
            <ul key={`grid-${ids(list)}`} className="grid animate-reveal gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((a) => (
                <Card key={a.id} as="li" variant="framed">
                  <Wash />
                  <CardPanel><Thumb kind={a.preview} /></CardPanel>
                  <div className="flex items-center gap-2 px-3 py-2">
                    <div className="flex min-w-0 flex-1 flex-col">
                      <CardTitle href={`?artifact=${a.id}`} level={3} className="text-body-sm-strong"><span className="block truncate" title={a.name}>{a.name}</span></CardTitle>
                      <span className="truncate text-caption text-fg-secondary" title={`${a.kind}, ${a.when}`}>{a.kind}, {a.when}</span>
                    </div>
                    {shared(a)}
                  </div>
                </Card>
              ))}
            </ul>
          ) : (
            <Group key={`list-${ids(list)}`} className="animate-reveal">
              <Rows>
                {list.map((a) => (
                  <Row key={a.id} icon={LayersIcon} label={a.name} description={`${a.kind}, ${a.when}`}>
                    {shared(a)}
                    <Button variant="ghost" size="sm" aria-label={`Open ${a.name}`} onPress={() => onOpen(a.id)}>Open</Button>
                  </Row>
                ))}
              </Rows>
            </Group>
          )}
        </div>
      </PageBody>
      <Modal size="md" isOpen={Boolean(found)} onOpenChange={(o) => !o && onOpen(null)}>
        <Dialog
          title={open?.name}
          description={open ? `${open.kind}, edited ${open.when}. ${open.mine ? "Made by you." : "Shared with you."}` : undefined}
          footer={
            <>
              <Button variant="secondary" leadingIcon={DownloadIcon} onPress={() => toast.info("Downloads are not part of this demo")}>Download</Button>
              <CopyButton icon={ShareIcon} label="Copy link" copiedLabel="Link copied" variant="primary" size="md" value={() => location.href} />
            </>
          }
        >
          <div className="overflow-hidden rounded-surface bg-muted ring ring-inset ring-line">{open && <Thumb kind={open.preview} />}</div>
        </Dialog>
      </Modal>
    </Screen>
  );
}

/* ── Plugins ─────────────────────────────────────────────────────────────── */

const WORKFLOWS = [
  { id: "ship", name: "Ship a landing page", text: "Design it, build it and put it live", uses: "Design canvas, Hosting panel" },
  { id: "report", name: "Write the weekly report", text: "Pull the numbers and write the summary", uses: "Database, Team notes" },
  { id: "triage", name: "Sort new issues", text: "Label, group and assign what came in", uses: "Issue tracker, Team chat" },
];

function PluginRow({ plugin, added, onAdd, fixed, onFix }: { plugin: Plugin; added: boolean; onAdd: () => void; fixed: boolean; onFix: () => void }) {
  const expired = Boolean(plugin.installed && plugin.expired && !fixed);
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Tile icon={plugin.icon} tone={plugin.tone} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-body-md-strong text-fg" title={plugin.name}>{plugin.name}</span>
          {plugin.tag && <Chip variant="compact" color="gray">{plugin.tag}</Chip>}
        </span>
        <span key={String(expired)} className={cx("line-clamp-2 text-body-sm text-pretty", plugin.installed && plugin.expired && "animate-reveal", expired ? "text-status-warning-fg" : "text-fg-secondary")}>
          {expired ? "Sign-in expired" : `${plugin.type}. ${plugin.text}`}
        </span>
      </div>
      <div className="flex min-w-24 shrink-0 justify-end">
        {plugin.installed ? (
          expired ? <Button variant="secondary" size="sm" aria-label={`Reconnect ${plugin.name}`} onPress={onFix}>Reconnect</Button>
          : <span key="on" className={cx("flex items-center gap-1 text-body-sm text-fg-secondary", plugin.expired && "animate-reveal")}><AnimatedTick still={!plugin.expired} className="size-4 text-status-success-fg" />On</span>
        ) : added ? (
          <span key="added" className="flex animate-reveal items-center gap-1 text-body-sm text-fg-secondary"><AnimatedTick className="size-4 text-status-success-fg" />Added</span>
        ) : (
          <IconButton variant="secondary" size="sm" icon={PlusIcon} aria-label={`Add ${plugin.name}`} tooltip="Add" onClick={onAdd} />
        )}
      </div>
    </div>
  );
}

export function PluginsView({ onStart }: { onStart: (text: string) => void }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [added, setAdded] = useState<string[]>([]);
  const [fixed, setFixed] = useState(false);
  const match = (p: Plugin) => has(`${p.name} ${p.text}`, query) && (type === "all" || (type === "skills" ? p.type === "Skill" : p.type !== "Skill"));
  const mine = PLUGINS.filter((p) => p.installed && match(p));
  const more = PLUGINS.filter((p) => !p.installed && match(p));
  const waiting = mine.filter((p) => p.expired && !fixed).length;
  const row = (p: Plugin) => (
    <PluginRow key={p.id} plugin={p} added={added.includes(p.id)} fixed={fixed} onAdd={() => { setAdded((list) => [...list, p.id]); toast.success(`${p.name} added`); }} onFix={() => { setFixed(true); toast.success(`${p.name} signed in again`); }} />
  );
  return (
    <Screen title="Plugins" heading={false}>
      <PageBody title="Plugins" description="Connectors reach your other tools. Skills teach a way of working." actions={<Button leadingIcon={PlusIcon} onPress={() => toast.info("Adding your own plugin is not part of this demo")}>Add your own</Button>}>
        <div className="flex flex-wrap items-center gap-2">
          <SearchField aria-label="Search plugins" placeholder="Search plugins" value={query} onChange={setQuery} className="min-w-0 flex-1 basis-56" />
          <SegmentedControl aria-label="Kind of plugin" selectedKeys={[type]} onSelectionChange={(keys) => { const next = [...keys][0]; if (next) setType(String(next)); }}>
            <SegmentedControlItem id="all">All</SegmentedControlItem>
            <SegmentedControlItem id="connectors">Connectors</SegmentedControlItem>
            <SegmentedControlItem id="skills">Skills</SegmentedControlItem>
          </SegmentedControl>
        </div>
        {mine.length + more.length === 0 ? (
          <Empty icon={PlugIcon} title="No plugins match" description="Try another kind or a shorter search." />
        ) : (
          <div key={`${type}:${ids(mine)}:${ids(more)}`} className="flex animate-reveal flex-col gap-6">
            {mine.length > 0 && (
              <Group title="Your plugins" action={<span key={waiting} className="animate-reveal text-caption text-fg-secondary tabular-nums">{mine.length - waiting} on{waiting > 0 && `, ${waiting} to reconnect`}</span>}>
                <Rows>{mine.map(row)}</Rows>
              </Group>
            )}
            {more.length > 0 && (
              <Group title="Most used">
                <div className="-mb-px grid lg:grid-cols-2">
                  {more.map((p) => <div key={p.id} className="min-w-0 border-b border-line lg:odd:border-e">{row(p)}</div>)}
                </div>
              </Group>
            )}
            {!query && type === "all" && (
              <section aria-labelledby="flows" className="flex flex-col gap-3">
                <h2 id="flows" className="text-body-sm-strong text-fg-secondary">Popular workflows</h2>
                <ul className="grid gap-3 sm:grid-cols-3">
                  {WORKFLOWS.map((w) => (
                    <Card key={w.id} as="li" className="gap-3 p-4">
                      <div className="flex flex-col gap-1">
                        <CardTitle level={3} className="text-body-md-strong">{w.name}</CardTitle>
                        <p className="text-body-sm text-pretty text-fg-secondary">{w.text}</p>
                      </div>
                      <p className="text-caption text-fg-secondary">Uses {w.uses}</p>
                      <Button variant="secondary" size="sm" className="mt-auto self-start" aria-label={`Start a session: ${w.name}`} onPress={() => onStart(w.name)}>Start a session</Button>
                    </Card>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </PageBody>
    </Screen>
  );
}

/* ── Scheduled ───────────────────────────────────────────────────────────── */

export function ScheduledView() {
  const [tasks, setTasks] = useState(SCHEDULED);
  const count = tasks.filter((t) => t.on).length;
  const add = () => {
    setTasks((all) => [...all, { id: `t${all.length + 1}`, name: all.length === SCHEDULED.length ? "Untitled task" : `Untitled task ${all.length - SCHEDULED.length + 1}`, when: "Every day, 9:00 AM", next: "Tomorrow, 9:00 AM", on: true, icon: TimerIcon }]);
    toast.success("Task added");
  };
  return (
    <Screen title="Scheduled" heading={false}>
      <PageBody title="Scheduled" description="Work that runs on its own, at times you set." actions={<Button leadingIcon={PlusIcon} onPress={add}>New task</Button>}>
        <Group title="Tasks" action={<span key={`${count}/${tasks.length}`} className="animate-reveal text-caption text-fg-secondary tabular-nums">{count} of {tasks.length} on</span>}>
          <Rows>
            {tasks.map((t, i) => (
              <div key={t.id} className={i >= SCHEDULED.length ? "animate-reveal" : undefined}>
                <SwitchRow
                  leading={<Tile icon={t.icon} tone="blue" />}
                  label={t.name}
                  description={<>{t.when}<span key={String(t.on)} className="block animate-reveal">{t.on ? `Next: ${t.next}` : "Paused"}</span></>}
                  isSelected={t.on}
                  onChange={(value) => setTasks((all) => all.map((task) => (task.id === t.id ? { ...task, on: value } : task)))}
                />
              </div>
            ))}
          </Rows>
        </Group>
      </PageBody>
    </Screen>
  );
}
