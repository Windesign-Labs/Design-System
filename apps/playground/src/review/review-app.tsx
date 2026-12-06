import { Component, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Button,
  Card,
  CardPanel,
  Chip,
  IconButton,
  ProgressBar,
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
import { RiArrowLeftLine, RiArrowRightLine, RiMoonLine, RiSunLine } from "@remixicon/react";
import { CATALOG, GROUPS, type CatalogEntry, type Group } from "../showcase/catalog";

/* The review page: every component, basic to advanced, with its live demo and a
   feedback box. Feedback is kept in the artifact's database (collection
   "feedback", one document per component), where Claude reads it, fixes the
   component and writes a reply back. */

type Status = "todo" | "ok" | "issue";
interface Feedback {
  status?: Status;
  note?: string;
  updatedAt?: string;
  reply?: string;
  replyAt?: string;
  /** Earlier rounds: your note and Claude's fix, oldest first. */
  history?: Round[];
}
interface Round {
  note?: string;
  noteAt?: string;
  reply?: string;
  replyAt?: string;
}

// Basic to advanced: base components first, then the bigger pieces, foundations last.
const ORDER: Group[] = ["Actions", "Forms", "Selection", "Navigation", "Feedback", "Overlays", "Data display", "Layout", "Dates", "Pro", "Agent UI", "Blocks", "Charts", "Templates", "Foundations"];
const ENTRIES: CatalogEntry[] = ORDER.flatMap((g) => CATALOG.filter((e) => e.group === g));
const BY_SLUG = new Map(ENTRIES.map((e) => [e.slug, e]));
const BLURB = new Map(GROUPS.map((g) => [g.name, g.blurb]));

// ─── The artifact database (absent outside claude.ai) ──────────────────────

interface Snap { id: string; data(): Record<string, unknown> | undefined }
interface Doc { get(): Promise<Snap>; set(data: Record<string, unknown>): Promise<void> }
interface Coll { doc(id: string): Doc; onSnapshot(next: (s: { docs: Snap[] }) => void, error?: (e: { message: string }) => void): () => void }
interface Db { collection(path: string): Coll }
declare global {
  interface Window { claude?: { use(name: string): Promise<unknown> } }
}

type DbState = { status: "loading" } | { status: "ready"; db: Db } | { status: "off" };

function useFeedback() {
  const [state, setState] = useState<DbState>({ status: "loading" });
  const [map, setMap] = useState<Record<string, Feedback>>({});
  useEffect(() => {
    let stop: (() => void) | undefined;
    let done = false;
    const timer = setTimeout(() => {
      if (!done) setState({ status: "off" });
    }, 10_000);
    (async () => {
      const db = (await window.claude?.use("db").catch(() => null)) as Db | null | undefined;
      if (!db) {
        done = true;
        clearTimeout(timer);
        setState({ status: "off" });
        return;
      }
      stop = db.collection("feedback").onSnapshot(
        (snap) => {
          done = true;
          clearTimeout(timer);
          const next: Record<string, Feedback> = {};
          for (const d of snap.docs) next[d.id] = (d.data() ?? {}) as Feedback;
          setMap(next);
          setState({ status: "ready", db });
        },
        () => {
          done = true;
          clearTimeout(timer);
          setState({ status: "off" });
        },
      );
    })();
    return () => {
      clearTimeout(timer);
      stop?.();
    };
  }, []);
  return { state, map };
}

// ─── Routing on #slug ───────────────────────────────────────────────────────

const subscribeHash = (l: () => void) => {
  window.addEventListener("hashchange", l);
  return () => window.removeEventListener("hashchange", l);
};
function useSlug() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const slug = hash.replace(/^#\/?/, "");
  return BY_SLUG.has(slug) ? slug : ENTRIES[0]!.slug;
}
const go = (slug: string) => {
  window.location.hash = slug;
};

// ─── A demo that throws doesn't take the page down ──────────────────────────

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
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

const STATUS_LABEL: Record<Status, string> = { todo: "To review", ok: "Looks good", issue: "Needs work" };

function Mark({ fb }: { fb?: Feedback }) {
  if (fb?.status === "issue")
    return fb.reply ? (
      <Chip variant="compact" color="blue">Fixed</Chip>
    ) : (
      <Chip variant="compact" color="rose">Fix</Chip>
    );
  if (fb?.status === "ok") return <Chip variant="compact" color="lime">OK</Chip>;
  return null;
}

function ThemeButton() {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <IconButton
      variant="ghost"
      icon={dark ? RiSunLine : RiMoonLine}
      aria-label={dark ? "Switch to light" : "Switch to dark"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    />
  );
}

type Filter = "all" | "todo" | "fixed" | "issue";

export function ReviewApp() {
  const slug = useSlug();
  const entry = BY_SLUG.get(slug)!;
  const { state, map } = useFeedback();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const reviewed = ENTRIES.filter((e) => map[e.slug]?.status === "ok" || map[e.slug]?.status === "issue").length;
  const open = ENTRIES.filter((e) => map[e.slug]?.status === "issue" && !map[e.slug]?.reply).length;
  const toCheck = ENTRIES.filter((e) => map[e.slug]?.status === "issue" && !!map[e.slug]?.reply).length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENTRIES.filter((e) => {
      if (q && !`${e.name} ${e.aliases?.join(" ") ?? ""}`.toLowerCase().includes(q)) return false;
      const s = map[e.slug]?.status;
      if (filter === "todo") return s !== "ok" && s !== "issue";
      if (filter === "fixed") return s === "issue" && !!map[e.slug]?.reply;
      if (filter === "issue") return s === "issue" && !map[e.slug]?.reply;
      return true;
    });
  }, [query, filter, map]);

  const sections: SideNavSection[] = ORDER.map((g) => ({
    title: g,
    items: shown.filter((e) => e.group === g).map((e) => ({ id: e.slug, label: e.name, href: `#${e.slug}`, badge: <Mark fb={map[e.slug]} /> })),
  })).filter((s) => s.items.length > 0);

  const index = ENTRIES.indexOf(entry);
  const prev = ENTRIES[index - 1];
  const next = ENTRIES[index + 1];

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <Toaster />
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur sm:px-6">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body-md-strong">Component review</span>
          <span className="truncate text-caption text-fg-secondary">
            {ENTRIES.length} components, basic to advanced · {reviewed} reviewed · {toCheck} fixed, waiting for your check · {open} need work
          </span>
        </div>
        <ProgressBar aria-label="Reviewed" value={reviewed} maxValue={ENTRIES.length} size="sm" className="ms-auto hidden w-40 sm:flex" />
        <ThemeButton />
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="sticky top-[57px] hidden h-[calc(100dvh-57px)] w-72 shrink-0 flex-col gap-3 overflow-y-auto border-e border-line bg-surface p-3 lg:flex">
          <SearchField aria-label="Find a component" placeholder="Find a component" value={query} onChange={setQuery} />
          <SegmentedControl aria-label="Show" selectedKeys={[filter]} onSelectionChange={(k) => setFilter(([...k][0] as Filter) ?? "all")} className="grid w-full grid-cols-4">
            <SegmentedControlItem id="all" className="px-1">All</SegmentedControlItem>
            <SegmentedControlItem id="todo" className="px-1">To review</SegmentedControlItem>
            <SegmentedControlItem id="fixed" className="px-1">Fixed</SegmentedControlItem>
            <SegmentedControlItem id="issue" className="px-1">Issues</SegmentedControlItem>
          </SegmentedControl>
          {sections.length ? (
            <SideNavigation aria-label="Components" sections={sections} currentId={slug} />
          ) : (
            <p className="px-2 py-6 text-center text-body-sm text-fg-secondary">Nothing matches.</p>
          )}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-6 sm:px-8">
          <div className="lg:hidden">
            <Select aria-label="Component" selectedKey={slug} onSelectionChange={(k) => k && go(String(k))} className="w-full">
              {ENTRIES.map((e) => (
                <SelectItem key={e.slug} id={e.slug} textValue={`${e.group}: ${e.name}`}>
                  {e.group}: {e.name}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-body-sm text-fg-secondary" title={BLURB.get(entry.group)}>
                {entry.group} · {index + 1} of {ENTRIES.length}
              </span>
              <h1 className="text-title-lg-strong text-balance">{entry.name}</h1>
              <p className="max-w-3xl text-body-md text-fg-secondary">{entry.summary}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" leadingIcon={RiArrowLeftLine} isDisabled={!prev} onPress={() => prev && go(prev.slug)}>
                Previous
              </Button>
              <Button variant="secondary" size="sm" trailingIcon={RiArrowRightLine} isDisabled={!next} onPress={() => next && go(next.slug)}>
                Next
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-surface border border-line">
            <div className="border-b border-line bg-sunken px-4 py-2.5 text-body-sm text-fg-secondary">Live and interactive. Hover, press, type and tab through it.</div>
            <div className={cx("flex min-h-96 items-center justify-center overflow-x-auto bg-surface", entry.group === "Templates" ? "p-0" : "p-6 sm:p-10")}>
              <Boundary key={slug}>
                <Demo entry={entry} />
              </Boundary>
            </div>
          </div>

          <FeedbackBox key={`${slug}-${map[slug]?.reply ? "fixed" : "open"}`} entry={entry} fb={map[slug]} state={state} onDone={() => next && go(next.slug)} />
        </main>
      </div>
    </div>
  );
}

function Demo({ entry }: { entry: CatalogEntry }) {
  const Render = entry.demo ?? entry.preview;
  return <Render />;
}

function FeedbackBox({ entry, fb, state, onDone }: { entry: CatalogEntry; fb?: Feedback; state: DbState; onDone: () => void }) {
  const fixed = fb?.status === "issue" && !!fb.reply;
  const [status, setStatus] = useState<Status>(fb?.status ?? "todo");
  const [note, setNote] = useState(fixed ? "" : (fb?.note ?? ""));
  const [followUp, setFollowUp] = useState(false);
  const [saving, setSaving] = useState(false);
  const changed = status !== (fb?.status ?? "todo") || note !== (fb?.note ?? "");
  const ready = state.status === "ready";

  const write = async (build: (current: Record<string, unknown>) => Record<string, unknown>, message: string, andNext: boolean) => {
    if (state.status !== "ready") return;
    setSaving(true);
    try {
      const ref = state.db.collection("feedback").doc(entry.slug);
      const current = ((await ref.get()).data() ?? {}) as Record<string, unknown>;
      await ref.set({ ...build(current), name: entry.name, group: entry.group, updatedAt: new Date().toISOString() });
      toast.success(message);
      if (andNext) onDone();
    } catch (e) {
      toast.error(`Couldn't save: ${e instanceof Error ? e.message : "try again"}`);
    } finally {
      setSaving(false);
    }
  };

  const save = (andNext: boolean) => write((current) => ({ ...current, status, note: note.trim() }), `Saved for ${entry.name}`, andNext);

  // After a fix: approve it, or send it back with a new note. Sending it back
  // keeps the earlier note and Claude's reply as a round in the history.
  const approve = () => write((current) => ({ ...current, status: "ok" }), `${entry.name} marked as looking good`, true);
  const sendBack = () =>
    write(
      (current) => {
        const { reply, replyAt, ...rest } = current as Feedback & Record<string, unknown>;
        const history = [...((current.history as Round[] | undefined) ?? []), { note: current.note as string, noteAt: current.updatedAt as string, reply, replyAt }];
        return { ...rest, status: "issue", note: note.trim(), history };
      },
      `Sent back to Claude: ${entry.name}`,
      true,
    );

  const rounds: Round[] = [...(fb?.history ?? []), ...(fb?.reply ? [{ note: fb.note, noteAt: fb.updatedAt, reply: fb.reply, replyAt: fb.replyAt }] : [])];

  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center gap-3 px-4 pt-3 pb-2">
        <h2 className="text-body-md-strong">Your feedback on {entry.name}</h2>
        {fixed ? (
          <Chip variant="compact" color="blue">Fixed, waiting for your check</Chip>
        ) : (
          <span className="text-caption text-fg-secondary">{fb?.updatedAt ? `Saved ${new Date(fb.updatedAt).toLocaleString()}` : "Not reviewed yet"}</span>
        )}
      </div>
      <CardPanel className="flex flex-col gap-4 p-4">
        {state.status === "off" && (
          <p className="text-body-sm text-status-warning-text">Feedback can be saved only when this page is open on claude.ai and you are signed in.</p>
        )}

        {rounds.length > 0 && (
          <ol className="flex flex-col gap-3">
            {rounds.map((r, i) => (
              <li key={i} className="flex flex-col gap-2">
                {r.note && (
                  <div className="flex flex-col gap-1 rounded-control-md bg-muted px-3 py-2.5">
                    <span className="text-caption-strong text-fg-secondary">
                      You{rounds.length > 1 ? ` · round ${i + 1}` : ""}
                      {r.noteAt ? ` · ${new Date(r.noteAt).toLocaleString()}` : ""}
                    </span>
                    <p className="text-body-sm whitespace-pre-wrap text-fg">{r.note}</p>
                  </div>
                )}
                {r.reply && (
                  <div className="flex flex-col gap-1 rounded-control-md bg-accent-600/8 px-3 py-2.5">
                    <span className="text-caption-strong text-accent-700 dark:text-accent-400">
                      Claude's fix{r.replyAt ? ` · ${new Date(r.replyAt).toLocaleString()}` : ""}
                    </span>
                    <p className="text-body-sm whitespace-pre-wrap text-fg">{r.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}

        {fixed ? (
          <>
            <p className="text-body-sm text-fg-secondary">Try the demo above. Is it right now?</p>
            {!followUp ? (
              <div className="flex flex-wrap gap-2">
                <Button isDisabled={!ready || saving} onPress={approve}>
                  Looks good now
                </Button>
                <Button variant="secondary" isDisabled={!ready || saving} onPress={() => setFollowUp(true)}>
                  Still needs work
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 animate-reveal">
                <Textarea
                  label="What still needs to change?"
                  placeholder="For example: the tick is good, but the label still jumps when the width changes."
                  value={note}
                  onChange={setNote}
                  rows={3}
                  autoResize
                  maxRows={12}
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  <Button isDisabled={!ready || saving || note.trim() === ""} onPress={sendBack}>
                    Send back to Claude
                  </Button>
                  <Button variant="tertiary" isDisabled={saving} onPress={() => setFollowUp(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <SegmentedControl aria-label="Status" selectedKeys={[status]} onSelectionChange={(k) => setStatus(([...k][0] as Status) ?? "todo")} className="grid w-full max-w-md grid-cols-3">
              {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                <SegmentedControlItem key={s} id={s}>
                  {STATUS_LABEL[s]}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <Textarea
              label={rounds.length > 0 ? "Anything else to change?" : "What's wrong, or what should change?"}
              placeholder="For example: the hover is darker than Button's, the focus ring sits too close, the small size is 2px taller than Select."
              value={note}
              onChange={setNote}
              rows={4}
              autoResize
              maxRows={12}
            />
            <div className="flex flex-wrap gap-2">
              <Button isDisabled={!ready || saving || !changed} onPress={() => save(true)}>
                Save and next
              </Button>
              <Button variant="secondary" isDisabled={!ready || saving || !changed} onPress={() => save(false)}>
                Save
              </Button>
            </div>
          </>
        )}
      </CardPanel>
    </Card>
  );
}
