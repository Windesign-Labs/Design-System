import { useMemo, useState } from "react";
import { Pressable } from "react-aria-components";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ApiIcon, CopyIcon, EyeIcon, KeyIcon, MoreVerticalIcon, PlusIcon, SearchIcon, TrashIcon,
  Button, Card, CardPanel, ChartTooltip, Chip, Dialog, Drawer, EmptyState, IconButton, Input, Menu, MenuItem, MenuTrigger, Modal, SearchField, Select, SelectItem, SmoothHeight, StatusDot, Switch,
  cx, quietAxis, seriesColor, toast, useMarkFocus,
} from "@agenticuix/react";
import { Facts, Figure, Row, Section, sample } from "../workspace/kit";
import { CELL, Listing, TwoLine } from "../workspace/listing";
import type { ListColumn } from "../workspace/listing";
import { ACTIVE_DOT, CURSOR, DRAW, GRID, HOVER, Head, TICK, Tile, num, swapClass, useSwap } from "../workspace/parts";
import { AGREEMENTS, CATEGORIES, CREDENTIALS, KINDS, SCOPES, SERVICES, USER, seriesOf, spanOf, statOf } from "./data";
import type { Agreement, Credential, CredentialKind, Service, Span, Stat } from "./data";

const pct = (n: number) => `${n.toFixed(2)}%`;
const ms = (n: number) => `${num(n)} ms`;
const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const TRACK = { fill: "var(--ds-color-chart-track)", radius: 6 };
const DANGER = "var(--ds-color-status-danger-solid)";
const QUIET = "var(--ds-color-text-tertiary)";
const CHART = "min-h-48 flex-1 px-1 pt-3 pb-1";

/* ---------------------------------------------------------------- enabled */

function NoTraffic({ onLibrary }: { onLibrary: () => void }) {
  return (
    <div className="flex min-h-48 flex-1 items-center justify-center px-4 py-6">
      <EmptyState icon={ApiIcon} headingLevel={3} title="No data for this time" description="Switch on an API to see it here." actions={<Button variant="secondary" size="sm" onPress={onLibrary}>Open the library</Button>} />
    </div>
  );
}

function Charts({ services, span, onLibrary }: { services: Service[]; span: Span; onLibrary: () => void }) {
  // One bar at a time: the bar under the pointer stays lit and the rest fade back.
  const focus = useMarkFocus(["requests"]);
  const view = useMemo(() => ({ span, data: seriesOf(services, span) }), [services, span]);
  const [shown, leaving] = useSwap(view);
  const { data } = shown;
  const said = spanOf(shown.span).said;
  const empty = services.length === 0;
  const traffic = seriesColor(1);
  const latency = seriesColor(3);
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card variant="framed" className="h-full">
        <Head title="Traffic"><Figure value={data.requests} change={empty ? undefined : data.change.requests} note="requests" /></Head>
        <CardPanel className="flex flex-1 flex-col">
          {empty ? <NoTraffic onLibrary={onLibrary} /> : (
            <div className={cx("bui-chart-card", CHART, swapClass(leaving))} role="img" aria-label={`Traffic ${said}: ${num(data.requests)} requests.`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart accessibilityLayer={false} data={data.points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="24%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
                  <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={16} />
                  <YAxis {...quietAxis} width={44} tick={TICK} tickFormatter={compact} />
                  <Tooltip content={<ChartTooltip formatValue={(v) => `${num(v)} requests`} />} cursor={false} />
                  <Bar dataKey="requests" name="Requests" fill={traffic} radius={4} background={TRACK} animationDuration={DRAW} onMouseEnter={focus.enter("requests")} shape={focus.shape("requests")} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardPanel>
      </Card>
      <Card variant="framed" className="h-full">
        <Head title="Errors"><Figure value={data.errorRate} options={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} change={empty ? undefined : data.change.errors} invert note="% of requests" /></Head>
        <CardPanel className="flex flex-1 flex-col">
          {empty ? <NoTraffic onLibrary={onLibrary} /> : (
            <div className={cx("bui-chart-card", CHART, swapClass(leaving))} role="img" aria-label={`Errors ${said}: ${pct(data.errorRate)} of requests failed.`}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart accessibilityLayer={false} data={data.points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="juniper-errors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={DANGER} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={DANGER} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={16} />
                  <YAxis {...quietAxis} width={52} tick={TICK} tickFormatter={(v: number) => `${v}%`} />
                  <Tooltip content={<ChartTooltip formatValue={(v) => pct(v)} />} cursor={CURSOR} />
                  <Area dataKey="errors" name="Errors" type="monotone" stroke={DANGER} strokeWidth={2.25} fill="url(#juniper-errors)" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardPanel>
      </Card>
      <Card variant="framed" className="h-full">
        <Head title="Median latency"><Figure value={data.median} change={empty ? undefined : data.change.median} invert note={empty ? "ms" : `ms, 95% under ${num(data.tail)}`} /></Head>
        <CardPanel className="flex flex-1 flex-col">
          {empty ? <NoTraffic onLibrary={onLibrary} /> : (
            <div className={cx("bui-chart-card", CHART, swapClass(leaving))} role="img" aria-label={`Latency ${said}: half of requests answered within ${ms(data.median)}, and 95% within ${ms(data.tail)}.`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart accessibilityLayer={false} data={data.points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={16} />
                  <YAxis {...quietAxis} width={44} tick={TICK} tickFormatter={compact} />
                  <Tooltip content={<ChartTooltip formatValue={(v) => ms(v)} />} cursor={CURSOR} />
                  <Line dataKey="tail" name="95%" type="monotone" stroke={QUIET} strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
                  <Line dataKey="median" name="Median" type="monotone" stroke={latency} strokeWidth={2.25} dot={false} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardPanel>
      </Card>
    </div>
  );
}

/** How an error rate reads: fine, worth a look, or a problem. */
function Health({ rate }: { rate: number }) {
  const color = rate >= 1 ? "red" : rate >= 0.5 ? "yellow" : "green";
  return (
    <span className="flex items-center gap-2">
      <StatusDot color={color} aria-hidden />
      <span className={CELL}>{pct(rate)}</span>
      <span className="sr-only">{rate >= 1 ? "high" : rate >= 0.5 ? "raised" : "healthy"}</span>
    </span>
  );
}

export function Enabled({ enabled, span, onDisable, onLibrary }: { enabled: Set<string>; span: Span; onDisable: (service: Service) => void; onLibrary: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const services = useMemo(() => SERVICES.filter((x) => enabled.has(x.id)), [enabled]);
  const rows = useMemo(() => services.map((x) => statOf(x, span, SERVICES.indexOf(x))), [services, span]);
  const detail = rows.find((r) => r.id === open);
  const columns: ListColumn<Stat>[] = [
    { id: "name", label: "Name", rowHeader: true, sort: (a, b) => a.name.localeCompare(b.name), text: (r) => r.name, cell: (r) => <TwoLine title={r.name} note={r.category} lead={<Tile icon={r.icon} pop={r.pop} size="sm" />} /> },
    { id: "requests", label: "Requests", sort: (a, b) => a.requests - b.requests, text: (r) => String(r.requests), cell: (r) => <span className={cx(CELL, "text-fg")} title={`${r.requests.toLocaleString("en-US")} requests`}>{num(r.requests)}</span> },
    { id: "errors", label: "Errors", sort: (a, b) => a.errorRate - b.errorRate, text: (r) => pct(r.errorRate), cell: (r) => <Health rate={r.errorRate} /> },
    { id: "median", label: "Latency, median", sort: (a, b) => a.median - b.median, text: (r) => ms(r.median), cell: (r) => <span className={CELL}>{ms(r.median)}</span> },
    { id: "tail", label: "Latency, 95%", sort: (a, b) => a.tail - b.tail, text: (r) => ms(r.tail), cell: (r) => <span className={CELL}>{ms(r.tail)}</span> },
    {
      id: "actions", label: "Actions", width: "w-24", text: () => "Actions",
      cell: (r) => (
        <span className="flex items-center gap-0.5">
          <IconButton variant="ghost" size="sm" icon={EyeIcon} aria-label={`Details of ${r.name}`} tooltip="Details" onClick={() => setOpen(r.id)} />
          <MenuTrigger>
            <Pressable><IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`More for ${r.name}`} /></Pressable>
            <Menu placement="bottom end" onAction={(k) => (k === "off" ? onDisable(r) : toast.info(`Copied ${r.id}.juniper.example`))}>
              <MenuItem id="copy" icon={CopyIcon}>Copy service name</MenuItem>
              <MenuItem id="off" icon={TrashIcon}>Disable API</MenuItem>
            </Menu>
          </MenuTrigger>
        </span>
      ),
    },
  ];
  return (
    <div className="flex flex-col gap-4">
      <Charts services={services} span={span} onLibrary={onLibrary} />
      <Listing
        title="Enabled APIs"
        label="Enabled APIs and services"
        noun={["API", "APIs"]}
        rows={rows}
        columns={columns}
        filters={[{ id: "category", label: "Category", all: "All categories", options: CATEGORIES, pick: (r) => r.category }]}
        search={(r) => `${r.name} ${r.category}`}
        defaultSort={{ column: "requests", direction: "descending" }}
        size={8}
        tableClassName="min-w-184"
      />
      <Drawer placement="end" size="sm" isOpen={!!detail} onOpenChange={(o) => !o && setOpen(null)}>
        {detail && (
          <Dialog
            title={detail.name}
            description={detail.note}
            footer={({ close }) => <><Button variant="danger" onPress={() => { onDisable(detail); close(); }}>Disable API</Button><Button variant="secondary" onPress={close}>Done</Button></>}
          >
            <div className="flex flex-col gap-5">
              <Facts className="sm:grid-cols-2" items={[{ label: "Requests", value: num(detail.requests) }, { label: "Errors", value: pct(detail.errorRate) }, { label: "Latency, median", value: ms(detail.median) }, { label: "Latency, 95%", value: ms(detail.tail) }]} />
              <div className="flex flex-col">
                <Row label="Category"><Chip variant="compact" color="soft">{detail.category}</Chip></Row>
                <Row label="Service name" note={`${detail.id}.juniper.example`}><IconButton variant="ghost" size="sm" icon={CopyIcon} aria-label="Copy service name" tooltip="Copy" onClick={() => toast.info(`Copied ${detail.id}.juniper.example`)} /></Row>
                <Row label="Counted over" note={`Numbers are ${spanOf(span).said}.`} />
              </div>
            </div>
          </Dialog>
        )}
      </Drawer>
    </div>
  );
}

/* ---------------------------------------------------------------- library */

export function Library({ enabled, onToggle, query, onQuery: setQuery }: { enabled: Set<string>; onToggle: (service: Service, on: boolean) => void; query: string; onQuery: (query: string) => void }) {
  const [category, setCategory] = useState("all");
  const list = useMemo(() => SERVICES.filter((x) => (category === "all" || x.category === category) && `${x.name} ${x.note}`.toLowerCase().includes(query.trim().toLowerCase())), [category, query]);
  const [shown, leaving] = useSwap(list);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{enabled.size} of {SERVICES.length} switched on</span>
        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
          <Select aria-label="Category" size="sm" className="sm:w-44" selectedKey={category} onSelectionChange={(k) => k && setCategory(String(k))}>
            <SelectItem id="all">All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}
          </Select>
          <SearchField aria-label="Search the library" placeholder="Search APIs" size="sm" className="sm:w-60" value={query} onChange={setQuery} />
        </div>
      </div>
      <SmoothHeight>
        {shown.length === 0 ? (
          <Card variant="framed"><CardPanel className="py-12"><EmptyState icon={SearchIcon} title="No API matches" description="Try another word or a different category." headingLevel={2} actions={<Button variant="secondary" size="sm" onPress={() => { setQuery(""); setCategory("all"); }}>Show every API</Button>} /></CardPanel></Card>
        ) : (
          <ul className={cx("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", swapClass(leaving))}>
            {shown.map((x) => {
              const live = enabled.has(x.id);
              return (
                <li key={x.id}>
                  <Card variant="framed" className="h-full">
                    <CardPanel className={cx("flex flex-1 flex-col gap-3 p-4", HOVER)}>
                      <div className="flex items-start justify-between gap-3">
                        <Tile icon={x.icon} pop={x.pop} soft={!live} />
                        {live && <Chip variant="compact" color="lime">Enabled</Chip>}
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <h2 className="truncate text-body-md-strong text-fg" title={x.name}>{x.name}</h2>
                        <p className="text-body-sm text-pretty text-fg-secondary">{x.note}</p>
                      </div>
                    </CardPanel>
                    <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
                      <span className="truncate text-caption text-fg-tertiary">{x.category}</span>
                      {live
                        ? <Button variant="secondary" size="sm" aria-label={`Disable ${x.name}`} onPress={() => onToggle(x, false)}>Disable</Button>
                        : <Button variant="secondary" size="sm" leadingIcon={PlusIcon} aria-label={`Enable ${x.name}`} onPress={() => onToggle(x, true)}>Enable</Button>}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </SmoothHeight>
    </div>
  );
}

/* ------------------------------------------------------------ credentials */

const KIND_COLOR: Record<CredentialKind, "blue" | "purple" | "cyan"> = { "API key": "blue", "OAuth client": "purple", "Service account": "cyan" };
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const day = (iso: string) => dateFormat.format(new Date(`${iso}T12:00:00`));

export function Credentials({ made, onMade: setMade }: { made: Credential[]; onMade: (update: (made: Credential[]) => Credential[]) => void }) {
  const [draft, setDraft] = useState<CredentialKind | null>(null);
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const rows = useMemo(() => [...made, ...CREDENTIALS], [made]);
  const clean = name.trim();
  const close = () => { setDraft(null); setName(""); setTried(false); };
  const create = () => {
    setTried(true);
    if (!clean || !draft) return;
    setMade((m) => [{ id: `new-${m.length + 1}`, name: clean, kind: draft, created: "2026-12-11", used: "Never", scope: "No limits yet", live: true }, ...m]);
    sample(`${draft} created: ${clean}`);
    close();
  };
  const columns: ListColumn<Credential>[] = [
    { id: "name", label: "Name", rowHeader: true, sort: (a, b) => a.name.localeCompare(b.name), text: (r) => r.name, cell: (r) => <TwoLine title={r.name} note={r.scope} lead={<Tile icon={KeyIcon} pop={r.kind === "API key" ? "cyan" : r.kind === "OAuth client" ? "violet" : "lime"} size="sm" soft={!r.live} />} /> },
    { id: "kind", label: "Type", sort: (a, b) => a.kind.localeCompare(b.kind), text: (r) => r.kind, cell: (r) => <Chip variant="compact" color={KIND_COLOR[r.kind]}>{r.kind}</Chip> },
    { id: "created", label: "Created", sort: (a, b) => a.created.localeCompare(b.created), text: (r) => day(r.created), cell: (r) => <span className={CELL}>{day(r.created)}</span> },
    { id: "used", label: "Last used", text: (r) => r.used, cell: (r) => <span className={CELL}>{r.used}</span> },
    { id: "state", label: "Status", text: (r) => (r.live ? "Active" : "Off"), cell: (r, api) => <Switch aria-label={`${r.name} is active`} size="sm" isSelected={r.live} onChange={(live) => api.patch(r.id, { live })} /> },
    {
      id: "actions", label: "Actions", width: "w-24", text: () => "Actions",
      cell: (r, api) => (
        <span className="flex items-center gap-0.5">
          <IconButton variant="ghost" size="sm" icon={CopyIcon} aria-label={`Copy the ID of ${r.name}`} tooltip="Copy ID" onClick={() => toast.info(`Copied ${r.id}`)} />
          <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Delete ${r.name}`} tooltip="Delete" onClick={() => api.remove(r.id)} />
        </span>
      ),
    },
  ];
  return (
    <>
      <Listing
        title="Credentials"
        label="Credentials"
        noun={["credential", "credentials"]}
        rows={rows}
        columns={columns}
        filters={[{ id: "kind", label: "Type", all: "All types", options: KINDS, pick: (r) => r.kind }]}
        search={(r) => `${r.name} ${r.scope}`}
        defaultSort={{ column: "created", direction: "descending" }}
        size={8}
        tableClassName="min-w-200"
        tools={
          <MenuTrigger>
            <Button variant="primary" size="sm" leadingIcon={PlusIcon} className="col-span-2">Create credentials</Button>
            <Menu placement="bottom end" onAction={(k) => setDraft(String(k) as CredentialKind)}>
              <MenuItem id="API key" description="Identifies your project by a simple key.">API key</MenuItem>
              <MenuItem id="OAuth client" description="Asks a person for access to their data.">OAuth client</MenuItem>
              <MenuItem id="Service account" description="Lets one service call another.">Service account</MenuItem>
            </Menu>
          </MenuTrigger>
        }
      />
      <Modal size="sm" isOpen={!!draft} onOpenChange={(o) => !o && close()}>
        <Dialog
          title={`New ${draft ? draft.toLowerCase().replace("api", "API").replace("oauth", "OAuth") : "credential"}`}
          description="This is a sample, so no real key is made."
          footer={<><Button variant="secondary" onPress={close}>Cancel</Button><Button variant="primary" onPress={create}>Create</Button></>}
        >
          <Input label="Name" placeholder="What is it for?" value={name} onChange={setName} isInvalid={tried && !clean} hint={tried && !clean ? "Give it a name." : "Shown in this list and in the logs."} autoFocus />
        </Dialog>
      </Modal>
    </>
  );
}

/* ---------------------------------------------------------------- consent */

const RISK: Record<string, "lime" | "yellow" | "rose"> = { Low: "lime", Medium: "yellow", High: "rose" };

export function Consent() {
  const [app, setApp] = useState("Harbor");
  const [email, setEmail] = useState("support@harbor.example");
  const [audience, setAudience] = useState("external");
  const [on, setOn] = useState<Set<string>>(() => new Set(SCOPES.filter((x) => x.on).map((x) => x.id)));
  const [tried, setTried] = useState(false);
  const noName = !app.trim();
  const badEmail = !/^\S+@\S+\.\S+$/.test(email.trim());
  const save = () => {
    setTried(true);
    if (noName || badEmail) return;
    sample("Consent screen saved");
  };
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section title="App details" note="Shown at the top of the screen that asks for access." action={<Chip variant="compact" color="yellow">In testing</Chip>} panelClassName="px-4 py-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="App name" value={app} onChange={setApp} isInvalid={tried && noName} hint={tried && noName ? "Enter the name people will see." : undefined} />
          <Input label="Support email" type="email" value={email} onChange={setEmail} isInvalid={tried && badEmail} hint={tried && badEmail ? "Enter an email address." : "People write here when sign-in goes wrong."} />
          <Select label="Who can sign in" selectedKey={audience} onSelectionChange={(k) => k && setAudience(String(k))}>
            <SelectItem id="internal">Only people in your organisation</SelectItem>
            <SelectItem id="external">Anyone with an account</SelectItem>
          </Select>
        </div>
      </Section>
      <Section
        title="What the app may ask for"
        note="Ask for as little as the app needs. High-risk access is reviewed before it goes live."
        action={<span className="text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{on.size} of {SCOPES.length} turned on</span>}
        footer={<><span className="text-caption text-fg-tertiary">Changes reach new sign-ins only.</span><Button variant="primary" size="sm" onPress={save}>Save changes</Button></>}
      >
        {SCOPES.map((x) => (
          <Row key={x.id} label={<span className="flex flex-wrap items-center gap-2">{x.label}<Chip variant="compact" color={RISK[x.risk] ?? "soft"}>{x.risk} risk</Chip></span>} note={x.note}>
            <Switch aria-label={x.label} isSelected={on.has(x.id)} onChange={(yes) => setOn((set) => { const next = new Set(set); if (yes) next.add(x.id); else next.delete(x.id); return next; })} />
          </Row>
        ))}
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------- agreements */

export type Accepted = Record<string, { by: string; on: string }>;
export const startAccepted = (): Accepted => Object.fromEntries(AGREEMENTS.filter((a) => a.by && a.on).map((a) => [a.id, { by: a.by!, on: a.on! }]));

export function Agreements({ accepted, onAccepted: setAccepted }: { accepted: Accepted; onAccepted: (update: (accepted: Accepted) => Accepted) => void }) {
  const [open, setOpen] = useState<Agreement | null>(null);
  const waiting = AGREEMENTS.filter((a) => !accepted[a.id]).length;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section title="Agreements" note="Some APIs need their own terms before they can be switched on." action={<span className="text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{waiting === 0 ? "All accepted" : `${waiting} waiting for review`}</span>}>
        {AGREEMENTS.map((a) => {
          const done = accepted[a.id];
          return (
            <Row key={a.id} label={<span className="flex flex-wrap items-center gap-2">{a.name}<Chip variant="compact" color={done ? "lime" : "yellow"}>{done ? "Accepted" : "Needs review"}</Chip></span>} note={done ? `Version ${a.version}. Accepted by ${done.by} on ${done.on}.` : `Version ${a.version}. ${a.note}`}>
              <Button variant="secondary" size="sm" aria-label={`${done ? "Read" : "Review"} ${a.name}`} onPress={() => setOpen(a)}>{done ? "Read" : "Review"}</Button>
            </Row>
          );
        })}
      </Section>
      <Modal size="md" isOpen={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        {open && (
          <Dialog
            title={open.name}
            description={`Version ${open.version}`}
            footer={({ close }) => accepted[open.id]
              ? <Button variant="secondary" onPress={close}>Close</Button>
              : <><Button variant="secondary" onPress={close}>Not now</Button><Button variant="primary" onPress={() => { setAccepted((s) => ({ ...s, [open.id]: { by: USER.name, on: "Dec 11, 2026" } })); sample(`${open.name} accepted`); close(); }}>Accept</Button></>}
          >
            <p className="text-body-md text-pretty text-fg-secondary">{open.body}</p>
          </Dialog>
        )}
      </Modal>
    </div>
  );
}
