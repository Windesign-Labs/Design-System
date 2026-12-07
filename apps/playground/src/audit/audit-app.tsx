import {
  Component,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  Button,
  Card,
  CardPanel,
  Chip,
  IconButton,
  ProgressBar,
  Radio,
  RadioGroup,
  SearchField,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectItem,
  SideNavigation,
  Textarea,
  Toaster,
  cx,
  toast,
  useTheme,
  type SideNavSection,
} from "@windesign-ds/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MoonIcon,
  SunIcon,
} from "@windesign-ds/react";
import { CATALOG, type CatalogEntry, type Group } from "../showcase/catalog";
import { DEMOS, type FixDemo } from "./demos";
import { AUDIT } from "./findings";
import { SYSTEM } from "./system";
import { RULES, type Finding, type Severity } from "./types";

/* The audit page: every component checked against the design principles
   (packages/react/rules/principles.md). For each one it shows the live demo,
   the problem statements and the proposed options. Nothing here changes a
   component. The reviewer's picks are kept in the artifact's database
   (collection "audit", one document per component, "system" for the overview). */

const ORDER: Group[] = [
  "Actions",
  "Forms",
  "Selection",
  "Navigation",
  "Feedback",
  "Overlays",
  "Data display",
  "Layout",
  "Dates",
  "Pro",
  "Agent UI",
  "Blocks",
  "Charts",
  "Templates",
  "Foundations",
];
const ENTRIES: CatalogEntry[] = ORDER.flatMap((g) =>
  CATALOG.filter((e) => e.group === g),
);
const BY_SLUG = new Map(ENTRIES.map((e) => [e.slug, e]));
const DONE = ENTRIES.filter((e) => AUDIT[e.slug]);
const SYSTEM_BY_ID = new Map(SYSTEM.map((s) => [s.id, s]));

const BATCH_SIZE = 10;
interface Batch {
  n: number;
  entries: CatalogEntry[];
  ready: CatalogEntry[];
}
const BATCHES: Batch[] = Array.from(
  { length: Math.ceil(ENTRIES.length / BATCH_SIZE) },
  (_, i) => {
    const entries = ENTRIES.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE);
    return { n: i + 1, entries, ready: entries.filter((e) => AUDIT[e.slug]) };
  },
);
const batchOf = (slug: string) =>
  BATCHES.find((b) => b.entries.some((e) => e.slug === slug))!;
const groupsOf = (b: Batch) =>
  [...new Set(b.entries.map((e) => e.group))].join(", ");

const own = (slug: string) =>
  (AUDIT[slug]?.findings ?? []).filter((f) => !f.system);
const shared = (slug: string) =>
  (AUDIT[slug]?.findings ?? []).filter((f) => f.system);
const seenIn = (systemId: string) =>
  DONE.filter((e) =>
    AUDIT[e.slug]!.findings.some((f) => f.system === systemId),
  );

// ─── The artifact database (absent outside claude.ai) ──────────────────────

interface Snap {
  id: string;
  data(): Record<string, unknown> | undefined;
}
interface Doc {
  get(): Promise<Snap>;
  set(data: Record<string, unknown>): Promise<void>;
}
interface Coll {
  doc(id: string): Doc;
  onSnapshot(
    next: (s: { docs: Snap[] }) => void,
    error?: (e: { message: string }) => void,
  ): () => void;
}
interface Db {
  collection(path: string): Coll;
}
declare global {
  interface Window {
    claude?: { use(name: string): Promise<unknown> };
  }
}

interface Decision {
  /** Finding id to the index of the picked option. */
  picks?: Record<string, number>;
  note?: string;
  updatedAt?: string;
}
type DbState =
  { status: "loading" } | { status: "ready"; db: Db } | { status: "off" };

function useDecisions() {
  const [state, setState] = useState<DbState>({ status: "loading" });
  const [map, setMap] = useState<Record<string, Decision>>({});
  useEffect(() => {
    let stop: (() => void) | undefined;
    let done = false;
    const off = () => {
      done = true;
      clearTimeout(timer);
      setState({ status: "off" });
    };
    const timer = setTimeout(() => {
      if (!done) setState({ status: "off" });
    }, 10_000);
    (async () => {
      const db = (await window.claude?.use("db").catch(() => null)) as
        Db | null | undefined;
      if (!db) return off();
      stop = db.collection("audit").onSnapshot((snap) => {
        done = true;
        clearTimeout(timer);
        const next: Record<string, Decision> = {};
        for (const d of snap.docs) next[d.id] = (d.data() ?? {}) as Decision;
        setMap(next);
        setState({ status: "ready", db });
      }, off);
    })();
    return () => {
      clearTimeout(timer);
      stop?.();
    };
  }, []);
  return { state, map };
}

// ─── Routing: #overview, or #c-<slug> for a component ──────────────────────

const subscribeHash = (l: () => void) => {
  window.addEventListener("hashchange", l);
  return () => window.removeEventListener("hashchange", l);
};
function usePage(): string {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const slug = hash.replace(/^#c-/, "");
  if (hash === "#previews") return "previews";
  return hash.startsWith("#c-") && AUDIT[slug] && BY_SLUG.has(slug)
    ? slug
    : "overview";
}
const href = (page: string) =>
  page === "overview" || page === "previews" ? `#${page}` : `#c-${page}`;
const go = (page: string) => {
  window.location.hash = href(page);
  window.scrollTo({ top: 0 });
};

class Boundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    if (this.state.error)
      return (
        <p className="max-w-md text-center text-body-md text-status-danger-text">
          This demo crashed: {this.state.error}
        </p>
      );
    return this.props.children;
  }
}

// ─── Small pieces ───────────────────────────────────────────────────────────

const SEVERITY: Record<
  Severity,
  { label: string; color: "rose" | "yellow" | "neutral" }
> = {
  high: { label: "High", color: "rose" },
  medium: { label: "Medium", color: "yellow" },
  low: { label: "Low", color: "neutral" },
};

const decided = (slug: string, d?: Decision) => {
  const mine = own(slug);
  return mine.length > 0 && mine.every((f) => d?.picks?.[f.id] !== undefined);
};

function Mark({ slug, decision }: { slug: string; decision?: Decision }) {
  const findings = AUDIT[slug]?.findings ?? [];
  if (findings.length === 0)
    return (
      <Chip variant="compact" color="lime">
        OK
      </Chip>
    );
  if (decided(slug, decision))
    return (
      <Chip variant="compact" color="blue">
        Decided
      </Chip>
    );
  const mine = own(slug);
  if (mine.length === 0)
    return (
      <Chip variant="compact" color="soft">
        {findings.length}
      </Chip>
    );
  const worst: Severity = mine.some((f) => f.severity === "high")
    ? "high"
    : mine.some((f) => f.severity === "medium")
      ? "medium"
      : "low";
  return (
    <Chip variant="compact" color={SEVERITY[worst].color}>
      {findings.length}
    </Chip>
  );
}

function ThemeButton() {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <IconButton
      variant="ghost"
      size="sm"
      icon={dark ? SunIcon : MoonIcon}
      aria-label={dark ? "Switch to light" : "Switch to dark"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    />
  );
}

function Rules({ ids }: { ids: string[] }) {
  if (ids.length === 0) return null;
  return (
    <ul className="flex flex-col gap-0.5">
      {ids.map((id) => (
        <li key={id} className="text-body-sm text-fg-secondary">
          <span className="font-mono text-fg">{id}</span> {RULES[id] ?? ""}
        </li>
      ))}
    </ul>
  );
}

/** A finding with its options. `pick` is the chosen option's index, or undefined. */
const THEME_LABEL = { light: "Light", dark: "Dark" } as const;

/* One stage of a preview. A forced theme re-declares the theme tokens on this
   element, so the stage shows that theme whatever the page theme is. */
function Stage({
  theme,
  style,
  children,
}: {
  theme?: "light" | "dark";
  style?: FixDemo["afterStyle"];
  children: ReactNode;
}) {
  return (
    <div
      data-theme={theme}
      style={style}
      className="relative flex min-h-28 min-w-0 flex-col items-center justify-center overflow-x-auto rounded-control-md border border-line bg-surface p-5 text-fg"
    >
      {theme && (
        <span className="absolute top-2 left-3 text-caption text-fg-secondary">
          {THEME_LABEL[theme]}
        </span>
      )}
      <Boundary>{children}</Boundary>
    </div>
  );
}

function FixPreview({ demo, option }: { demo: FixDemo; option?: string }) {
  const page = useTheme().resolvedTheme === "dark" ? "dark" : "light";
  const themes: ("light" | "dark")[] =
    demo.themes === "both" ? ["light", "dark"] : [demo.themes ?? page];
  const forced = demo.themes !== undefined;
  const cols: [string, FixDemo["now"], FixDemo["afterStyle"]][] = [
    ["Now", demo.now, undefined],
    ["After the fix", demo.after, demo.afterStyle],
  ];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-caption-strong text-fg-secondary">
        Preview of the recommended fix{option ? ` (option ${option})` : ""}
      </span>
      <div className={cx("grid gap-3", !demo.wide && "md:grid-cols-2")}>
        {cols.map(([label, render, style]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1.5">
            <span className="text-caption text-fg-secondary">{label}</span>
            {themes.map((t) => (
              <Stage
                key={t}
                theme={forced || style ? t : undefined}
                style={style}
              >
                {render(t)}
              </Stage>
            ))}
          </div>
        ))}
      </div>
      <p className="max-w-3xl text-caption text-fg-secondary">
        {demo.kind === "live"
          ? "The real component, with the fix applied on this page only."
          : "A sketch drawn for this page, to show the idea."}
        {demo.note ? ` ${demo.note}` : ""}
      </p>
    </div>
  );
}

function Gallery() {
  const rows: { key: string; title: string; href: string; finding: Finding }[] =
    [];
  for (const s of SYSTEM)
    if (DEMOS[`sys:${s.id}`])
      rows.push({
        key: `sys:${s.id}`,
        title: `System-wide: ${s.title}`,
        href: "#overview",
        finding: s,
      });
  for (const e of ENTRIES)
    for (const f of AUDIT[e.slug]?.findings ?? [])
      if (DEMOS[`${e.slug}:${f.id}`])
        rows.push({
          key: `${e.slug}:${f.id}`,
          title: e.name,
          href: href(e.slug),
          finding: f,
        });
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <a
          href="#overview"
          className="text-body-sm-strong text-fg -mx-1 self-start rounded-control-xs px-1 underline decoration-line-control underline-offset-4 transition-colors hover:bg-muted"
        >
          Back to the overview
        </a>
        <h1 className="text-title-lg-strong text-fg">All fix previews</h1>
        <p className="max-w-3xl text-body-md text-fg-secondary">
          Every recommended fix, shown as now and after. Open the component to
          pick an option.
        </p>
      </div>
      {rows.map((r) => (
        <div key={r.key} data-preview-card={r.key}>
          <Card variant="framed">
            <div className="flex flex-wrap items-center gap-2 px-4 pt-3 pb-2">
              <a
                href={r.href}
                className="text-body-md-strong text-fg -mx-1 rounded-control-xs px-1 underline decoration-line-control underline-offset-4 transition-colors hover:bg-surface"
              >
                {r.title}
              </a>
            </div>
            <CardPanel className="flex flex-col gap-3 p-4">
              <p className="max-w-3xl text-body-sm text-fg-secondary">
                {r.finding.options?.[r.finding.recommended ?? 0]?.label}:{" "}
                {r.finding.options?.[r.finding.recommended ?? 0]?.detail}
              </p>
              <FixPreview demo={DEMOS[r.key]!} />
            </CardPanel>
          </Card>
        </div>
      ))}
    </div>
  );
}

function FindingCard({
  title,
  finding,
  pick,
  onPick,
  demoKey,
  children,
}: {
  title?: string;
  finding: Finding;
  pick?: number;
  onPick: (i: number) => void;
  demoKey?: string;
  children?: ReactNode;
}) {
  const sev = SEVERITY[finding.severity];
  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center gap-2 px-4 pt-3 pb-2">
        <Chip variant="compact" color={sev.color}>
          {sev.label}
        </Chip>
        {title && (
          <h3 className="min-w-0 flex-1 text-body-md-strong text-fg">
            {title}
          </h3>
        )}
        {pick !== undefined && (
          <Chip variant="compact" color="blue">
            Picked
          </Chip>
        )}
      </div>
      <CardPanel className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-caption-strong text-fg-secondary">Problem</span>
          <p className="max-w-3xl text-body-md text-fg">{finding.problem}</p>
          {finding.evidence && (
            <p className="max-w-3xl text-body-sm text-fg-secondary">
              {finding.evidence}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-caption-strong text-fg-secondary">Rule</span>
          <Rules ids={finding.rules} />
        </div>
        {finding.options && (
          <RadioGroup
            aria-label="Proposed options"
            value={pick === undefined ? null : String(pick)}
            onChange={(v) => onPick(Number(v))}
            className="gap-2"
          >
            <span className="text-caption-strong text-fg-secondary">
              Proposed options
            </span>
            {finding.options.map((o, i) => (
              <Radio
                key={i}
                value={String(i)}
                className="w-full items-start rounded-control-md bg-surface px-3 py-2.5"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-body-md-strong text-fg">
                    {String.fromCharCode(65 + i)}. {o.label}
                    {i === finding.recommended && (
                      <Chip variant="compact" color="blue">
                        Recommended
                      </Chip>
                    )}
                  </span>
                  <span className="max-w-3xl text-body-sm text-fg-secondary">
                    {o.detail}
                  </span>
                </span>
              </Radio>
            ))}
          </RadioGroup>
        )}
        {demoKey && DEMOS[demoKey] && (
          <FixPreview
            demo={DEMOS[demoKey]}
            option={String.fromCharCode(65 + (finding.recommended ?? 0))}
          />
        )}
        {children}
      </CardPanel>
    </Card>
  );
}

function SaveBar({
  state,
  changed,
  saving,
  saved,
  onSave,
  next,
}: {
  state: DbState;
  changed: boolean;
  saving: boolean;
  saved?: string;
  onSave: (andNext: boolean) => void;
  next?: boolean;
}) {
  const ready = state.status === "ready";
  return (
    <div className="flex flex-col gap-2">
      {state.status === "off" && (
        <p className="text-body-sm text-status-warning-text">
          Picks can be saved only when this page is open on claude.ai and you
          are signed in.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {next && (
          <Button
            isDisabled={!ready || saving || !changed}
            onPress={() => onSave(true)}
          >
            Save and next
          </Button>
        )}
        <Button
          variant={next ? "secondary" : "primary"}
          isDisabled={!ready || saving || !changed}
          onPress={() => onSave(false)}
        >
          Save
        </Button>
        <span className="text-caption text-fg-secondary">
          {saved
            ? `Saved ${new Date(saved).toLocaleString()}`
            : "Nothing saved yet"}
        </span>
      </div>
    </div>
  );
}

function useDraft(decision: Decision | undefined) {
  const [picks, setPicks] = useState<Record<string, number>>(
    decision?.picks ?? {},
  );
  const [note, setNote] = useState(decision?.note ?? "");
  const changed =
    note !== (decision?.note ?? "") ||
    JSON.stringify(picks) !== JSON.stringify(decision?.picks ?? {});
  return { picks, setPicks, note, setNote, changed };
}

async function saveDecision(
  db: Db,
  id: string,
  extra: Record<string, unknown>,
  picks: Record<string, number>,
  note: string,
) {
  await db
    .collection("audit")
    .doc(id)
    .set({
      ...extra,
      picks,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    });
}

// ─── The app ────────────────────────────────────────────────────────────────

type Filter = "all" | "issues" | "ok" | "open";

export function AuditApp() {
  const page = usePage();
  const { state, map } = useDecisions();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const withFindings = DONE.filter(
    (e) => AUDIT[e.slug]!.findings.length > 0,
  ).length;

  const sections: SideNavSection[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const keep = (e: CatalogEntry) => {
      if (
        q &&
        !`${e.name} ${e.aliases?.join(" ") ?? ""}`.toLowerCase().includes(q)
      )
        return false;
      const n = AUDIT[e.slug]!.findings.length;
      if (filter === "issues") return n > 0;
      if (filter === "ok") return n === 0;
      if (filter === "open")
        return own(e.slug).length > 0 && !decided(e.slug, map[e.slug]);
      return true;
    };
    const batches = BATCHES.filter((b) => b.ready.length > 0)
      .map((b) => ({
        title: `Batch ${b.n} · ${groupsOf(b)}${b.ready.length < b.entries.length ? " · in progress" : ""}`,
        items: b.ready
          .filter(keep)
          .map((e) => ({
            id: e.slug,
            label: e.name,
            href: href(e.slug),
            badge: <Mark slug={e.slug} decision={map[e.slug]} />,
          })),
      }))
      .filter((s) => s.items.length > 0);
    return [
      {
        items: [
          {
            id: "overview",
            label: "Overview and system-wide issues",
            href: href("overview"),
          },
        ],
      },
      ...batches,
    ];
  }, [query, filter, map]);

  return (
    <div className="flex min-h-dvh bg-canvas text-fg">
      <Toaster />
      <aside className="sticky top-0 hidden h-dvh w-80 shrink-0 flex-col gap-3 overflow-y-auto border-e border-line bg-surface p-3 lg:flex">
        <div className="flex items-start gap-2 px-1 pt-1">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-body-md-strong">Component audit</span>
            <span className="text-caption text-fg-secondary">
              {DONE.length} of {ENTRIES.length} checked · {withFindings} with
              findings
            </span>
          </div>
          <ThemeButton />
        </div>
        <ProgressBar
          aria-label="Components checked"
          value={DONE.length}
          maxValue={ENTRIES.length}
          size="sm"
          className="px-1"
        />
        <SearchField
          aria-label="Find a component"
          placeholder="Find a component"
          value={query}
          onChange={setQuery}
        />
        <SegmentedControl
          aria-label="Show"
          selectedKeys={[filter]}
          onSelectionChange={(k) => setFilter(([...k][0] as Filter) ?? "all")}
          fill
        >
          <SegmentedControlItem id="all">All</SegmentedControlItem>
          <SegmentedControlItem id="issues">Findings</SegmentedControlItem>
          <SegmentedControlItem id="open">To decide</SegmentedControlItem>
          <SegmentedControlItem id="ok">OK</SegmentedControlItem>
        </SegmentedControl>
        <SideNavigation
          aria-label="Audit pages"
          sections={sections}
          currentId={page}
          onNavigate={() => window.scrollTo({ top: 0 })}
        />
        {DONE.length < ENTRIES.length && (
          <p className="px-2 pb-2 text-caption text-fg-secondary">
            The remaining {ENTRIES.length - DONE.length} components are being
            checked and will appear here batch by batch.
          </p>
        )}
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-6 sm:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <Select
            aria-label="Page"
            selectedKey={page}
            onSelectionChange={(k) => k && go(String(k))}
            className="min-w-0 flex-1"
          >
            {[
              <SelectItem
                key="overview"
                id="overview"
                textValue="Overview and system-wide issues"
              >
                Overview and system-wide issues
              </SelectItem>,
              ...DONE.map((e) => (
                <SelectItem
                  key={e.slug}
                  id={e.slug}
                  textValue={`Batch ${batchOf(e.slug).n}: ${e.name}`}
                >
                  Batch {batchOf(e.slug).n}: {e.name}
                </SelectItem>
              )),
            ]}
          </Select>
          <ThemeButton />
        </div>
        {page === "previews" ? (
          <Gallery />
        ) : page === "overview" ? (
          <Overview
            key={`overview-${map.system?.updatedAt ?? ""}`}
            state={state}
            decision={map.system}
            decisions={map}
          />
        ) : (
          <ComponentPage
            key={`${page}-${map[page]?.updatedAt ?? ""}`}
            entry={BY_SLUG.get(page)!}
            state={state}
            decision={map[page]}
            system={map.system}
          />
        )}
      </main>
    </div>
  );
}

// ─── Overview ───────────────────────────────────────────────────────────────

function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <CardPanel className="flex min-w-0 flex-1 basis-40 flex-col gap-1 p-4">
      <span className="text-body-sm text-fg-secondary">{label}</span>
      <span className="text-title-lg-strong tabular-nums text-fg">{value}</span>
      {detail && (
        <span className="text-caption text-fg-secondary">{detail}</span>
      )}
    </CardPanel>
  );
}

function Overview({
  state,
  decision,
  decisions,
}: {
  state: DbState;
  decision?: Decision;
  decisions: Record<string, Decision>;
}) {
  const { picks, setPicks, note, setNote, changed } = useDraft(decision);
  const [saving, setSaving] = useState(false);
  const all = DONE.flatMap((e) => own(e.slug));
  const count = (s: Severity) => all.filter((f) => f.severity === s).length;
  const clean = DONE.filter((e) => AUDIT[e.slug]!.findings.length === 0).length;
  const firstOpen = DONE[0];

  const save = async () => {
    if (state.status !== "ready") return;
    setSaving(true);
    try {
      await saveDecision(
        state.db,
        "system",
        { name: "System-wide issues" },
        picks,
        note,
      );
      toast.success("Saved your picks for the system-wide issues");
    } catch (e) {
      toast.error(
        `Couldn't save: ${e instanceof Error ? e.message : "try again"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-1">
        <span className="text-body-sm text-fg-secondary">
          Design system · checked against the design principles
        </span>
        <h1 className="text-title-lg-strong text-balance">Component audit</h1>
        <p className="max-w-3xl text-body-md text-fg-secondary">
          Every component is checked, one by one, against the rules that came
          out of the design books. For each one this page gives the problem and
          the options to fix it. Nothing has been changed in the components.
          Pick an option where you agree, write a note where you do not, and the
          fixes follow in a separate PR after your OK.
        </p>
      </div>

      <Card variant="framed">
        <div className="flex flex-wrap gap-1">
          <Stat
            label="Components checked"
            value={`${DONE.length} of ${ENTRIES.length}`}
            detail="The rest arrive batch by batch"
          />
          <Stat label="No problem found" value={clean} />
          <Stat
            label="Findings on single components"
            value={all.length}
            detail={`${count("high")} high · ${count("medium")} medium · ${count("low")} low`}
          />
          <Stat
            label="System-wide issues"
            value={SYSTEM.length}
            detail="Decided once, fixed everywhere"
          />
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {firstOpen && (
          <Button
            trailingIcon={ArrowRightIcon}
            onPress={() => go(firstOpen.slug)}
          >
            Start with batch 1
          </Button>
        )}
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-title-sm-strong">System-wide issues</h2>
          <p className="max-w-3xl text-body-md text-fg-secondary">
            These show up in many components. Decide each one here once; every
            component that has it links back to this list.
          </p>
        </div>
        {SYSTEM.map((s) => {
          const where = seenIn(s.id);
          return (
            <div key={s.id} id={`sys-${s.id}`}>
              <FindingCard
                title={s.title}
                finding={s}
                demoKey={`sys:${s.id}`}
                pick={picks[s.id]}
                onPick={(i) => setPicks({ ...picks, [s.id]: i })}
              >
                {where.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-caption-strong text-fg-secondary">
                      Seen in {where.length} checked components so far
                    </span>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {where.map((e) => (
                        <a
                          key={e.slug}
                          href={href(e.slug)}
                          className="text-body-sm text-fg -mx-1 rounded-control-sm px-1 underline decoration-line-strong underline-offset-2 transition-colors duration-(--ds-motion-duration-fast) hover:bg-muted hover:decoration-fg"
                        >
                          {e.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </FindingCard>
            </div>
          );
        })}
        <Card variant="framed">
          <CardPanel className="flex flex-col gap-4 p-4">
            <Textarea
              label="Anything to add on the system-wide issues?"
              placeholder="For example: keep the cool tint, but make dark surfaces less navy."
              value={note}
              onChange={setNote}
              rows={3}
              autoResize
              maxRows={12}
            />
            <SaveBar
              state={state}
              changed={changed}
              saving={saving}
              saved={decision?.updatedAt}
              onSave={save}
            />
          </CardPanel>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-title-sm-strong">Batches</h2>
        <Card variant="framed">
          <CardPanel className="flex flex-col p-0">
            {BATCHES.filter((b) => b.ready.length > 0).map((b) => {
              const n = b.ready.reduce((sum, e) => sum + own(e.slug).length, 0);
              const open = b.ready.filter(
                (e) =>
                  own(e.slug).length > 0 && !decided(e.slug, decisions[e.slug]),
              ).length;
              return (
                <a
                  key={b.n}
                  href={href(b.ready[0]!.slug)}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-3 transition-colors duration-(--ds-motion-duration-fast) last:border-b-0 hover:bg-surface-hover"
                >
                  <span className="w-20 text-body-md-strong text-fg">
                    Batch {b.n}
                  </span>
                  <span className="min-w-0 flex-1 basis-48 truncate text-body-sm text-fg-secondary">
                    {b.ready.map((e) => e.name).join(", ")}
                  </span>
                  <span className="text-body-sm tabular-nums text-fg-secondary">
                    {n} findings · {open} to decide
                  </span>
                  {b.ready.length < b.entries.length && (
                    <Chip variant="compact" color="soft">
                      In progress
                    </Chip>
                  )}
                </a>
              );
            })}
          </CardPanel>
        </Card>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-title-sm-strong">Fix previews</h2>
        <p className="max-w-3xl text-body-md text-fg-secondary">
          Every finding with a visual change shows the recommended fix as now
          and after, inside its card. Live previews use the real component with
          an override that exists only on this page. Sketches are drawn by hand
          where the fix needs an open menu or a code change.{" "}
          <a
            href="#previews"
            className="text-body-md-strong text-fg -mx-1 rounded-control-xs px-1 underline decoration-line-control underline-offset-4 transition-colors hover:bg-muted"
          >
            See all previews on one page
          </a>
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-title-sm-strong">How this was checked</h2>
        <ul className="flex max-w-3xl list-disc flex-col gap-1 ps-5 text-body-md text-fg-secondary">
          <li>
            Each component was opened in light and dark at 1280px wide and
            looked at by eye. Menus, dialogs, drawers and pickers were opened
            too.
          </li>
          <li>
            A script measured text contrast, target sizes, text sizes, accent
            use and corner radii to back up what was seen.
          </li>
          <li>
            The demos come from the main branch as it is today, with one
            exception: chart colours. Charts are shown with the bright colours
            from the chart colours PR (PR 15), which is not merged yet. The
            analytics redesign PR is not in these demos.
          </li>
          <li>
            Motion was measured for every component: how much of the picture
            changes while the page is at rest, with normal settings and with
            reduced motion on.
          </li>
          <li>
            Not judged yet: hover and pressed states, effects that need the
            pointer or scrolling, and phone width. Each such component says so
            on its page.
          </li>
        </ul>
      </section>
    </>
  );
}

// ─── One component ──────────────────────────────────────────────────────────

function ComponentPage({
  entry,
  state,
  decision,
  system,
}: {
  entry: CatalogEntry;
  state: DbState;
  decision?: Decision;
  system?: Decision;
}) {
  const audit = AUDIT[entry.slug]!;
  const mine = own(entry.slug);
  const fromSystem = shared(entry.slug);
  const { picks, setPicks, note, setNote, changed } = useDraft(decision);
  const [saving, setSaving] = useState(false);
  const index = DONE.indexOf(entry);
  const prev = DONE[index - 1];
  const next = DONE[index + 1];
  const batch = batchOf(entry.slug);
  const Render = entry.demo ?? entry.preview;

  const save = async (andNext: boolean) => {
    if (state.status !== "ready") return;
    setSaving(true);
    try {
      await saveDecision(
        state.db,
        entry.slug,
        { name: entry.name, group: entry.group, batch: batch.n },
        picks,
        note,
      );
      toast.success(`Saved for ${entry.name}`);
      if (andNext && next) go(next.slug);
    } catch (e) {
      toast.error(
        `Couldn't save: ${e instanceof Error ? e.message : "try again"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-body-sm text-fg-secondary">
            Batch {batch.n} · {entry.group} · {index + 1} of {DONE.length}{" "}
            checked
          </span>
          <h1 className="text-title-lg-strong text-balance">{entry.name}</h1>
          <p className="max-w-3xl text-body-md text-fg-secondary">
            {entry.summary}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={ArrowLeftIcon}
            isDisabled={!prev}
            onPress={() => prev && go(prev.slug)}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            trailingIcon={ArrowRightIcon}
            isDisabled={!next}
            onPress={() => next && go(next.slug)}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-surface border border-line">
        <div className="border-b border-line bg-sunken px-4 py-2.5 text-body-sm text-fg-secondary">
          Live demo from the main branch, unchanged. Chart colours are shown
          as in PR 15, which is not merged yet. Use the moon button to see it
          in dark.
        </div>
        <div
          className={cx(
            "flex min-h-96 items-center justify-center overflow-x-auto bg-surface",
            entry.group === "Templates" ? "p-0" : "p-6 sm:p-10",
          )}
        >
          <Boundary key={entry.slug}>
            <Render />
          </Boundary>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-title-sm-strong">
            {audit.findings.length === 0
              ? "No problem found"
              : `${audit.findings.length} ${audit.findings.length === 1 ? "finding" : "findings"}`}
          </h2>
          {audit.findings.length === 0 && (
            <Chip variant="compact" color="lime">
              OK
            </Chip>
          )}
        </div>
        {audit.good && (
          <p className="max-w-3xl text-body-md text-fg-secondary">
            <span className="text-fg">What works: </span>
            {audit.good}
          </p>
        )}
        {audit.unchecked && (
          <p className="max-w-3xl text-body-md text-status-warning-text">
            {audit.unchecked}
          </p>
        )}

        {mine.map((f) => (
          <FindingCard
            key={f.id}
            finding={f}
            demoKey={`${entry.slug}:${f.id}`}
            pick={picks[f.id]}
            onPick={(i) => setPicks({ ...picks, [f.id]: i })}
          />
        ))}

        {fromSystem.length > 0 && (
          <Card variant="framed">
            <div className="px-4 pt-3 pb-2">
              <h3 className="text-body-md-strong">
                Part of a system-wide issue
              </h3>
            </div>
            <CardPanel className="flex flex-col p-0">
              {fromSystem.map((f) => {
                const sys = SYSTEM_BY_ID.get(f.system!)!;
                const picked = system?.picks?.[sys.id];
                return (
                  <div
                    key={f.id}
                    className="flex flex-col gap-1 border-b border-line px-4 py-3 last:border-b-0"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip
                        variant="compact"
                        color={SEVERITY[sys.severity].color}
                      >
                        {SEVERITY[sys.severity].label}
                      </Chip>
                      <a
                        href="#overview"
                        onClick={() =>
                          setTimeout(
                            () =>
                              document
                                .getElementById(`sys-${sys.id}`)
                                ?.scrollIntoView({ block: "start" }),
                            50,
                          )
                        }
                        className="text-body-md-strong text-fg -mx-1 rounded-control-sm px-1 underline decoration-line-strong underline-offset-2 transition-colors duration-(--ds-motion-duration-fast) hover:bg-muted hover:decoration-fg"
                      >
                        {sys.title}
                      </a>
                    </div>
                    <p className="max-w-3xl text-body-md text-fg">
                      Here: {f.problem}
                    </p>
                    <p className="text-body-sm text-fg-secondary">
                      {picked !== undefined
                        ? `Your pick on the overview: ${String.fromCharCode(65 + picked)}. ${sys.options?.[picked]?.label ?? ""}`
                        : "Decided once on the overview page."}
                    </p>
                  </div>
                );
              })}
            </CardPanel>
          </Card>
        )}

        <Card variant="framed">
          <CardPanel className="flex flex-col gap-4 p-4">
            <Textarea
              label={
                audit.findings.length === 0
                  ? `See a problem in ${entry.name} that was missed?`
                  : `Your note on ${entry.name}`
              }
              placeholder="For example: option A, but keep the icon. Or: you missed that the label jumps on hover."
              value={note}
              onChange={setNote}
              rows={3}
              autoResize
              maxRows={12}
            />
            <SaveBar
              state={state}
              changed={changed}
              saving={saving}
              saved={decision?.updatedAt}
              onSave={save}
              next={!!next}
            />
          </CardPanel>
        </Card>
      </section>
    </>
  );
}
