import { useMemo, useState } from "react";
import {
  BoxIcon, CalendarIcon, ChatIcon, CloudIcon, CodeIcon, DatabaseIcon, FlagIcon, KeyIcon, MailIcon, PenToolIcon, PencilRulerIcon, SearchIcon, ShieldLockIcon, VideoIcon,
  Button, Card, CardPanel, Chip, Dialog, Drawer, EmptyState, SearchField, SmoothHeight, Switch, Tab, TabList, Tabs, cx,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { Row, sample } from "./kit";
import { HOVER, Tile, swapClass, useSwap } from "./parts";

/* Integrations: the other tools this workspace can talk to. The names are kinds of tool, not products. */

const KINDS = ["Communication", "Engineering", "Design", "Storage", "Security"] as const;
type Kind = (typeof KINDS)[number];
type App = { id: string; name: string; kind: Kind; note: string; icon: IconComponent; series: number; on: boolean; options: string[] };
const APPS: App[] = [
  { id: "chat", name: "Team chat", kind: "Communication", note: "Post updates to a channel and answer from there.", icon: ChatIcon, series: 4, on: true, options: ["Post ticket updates", "Post the weekly summary", "Let people reply from chat"] },
  { id: "mail", name: "Shared inbox", kind: "Communication", note: "Turn emails to the team address into tickets.", icon: MailIcon, series: 2, on: true, options: ["Make a ticket from each email", "Send replies from the team address"] },
  { id: "video", name: "Video calls", kind: "Communication", note: "Add a call link to every calendar event.", icon: VideoIcon, series: 3, on: false, options: ["Add a link to new events", "Save recordings to the project"] },
  { id: "calendar", name: "Calendars", kind: "Communication", note: "Show time off and meetings beside deadlines.", icon: CalendarIcon, series: 1, on: true, options: ["Show time off", "Show meetings", "Write deadlines back"] },
  { id: "code", name: "Code hosting", kind: "Engineering", note: "Link branches and reviews to tickets.", icon: CodeIcon, series: 4, on: true, options: ["Link branches to tickets", "Close tickets when a review merges", "Show review status on cards"] },
  { id: "errors", name: "Error reports", kind: "Engineering", note: "Open a ticket when a new error appears.", icon: FlagIcon, series: 2, on: false, options: ["Open a ticket for each new error", "Group repeats into one ticket"] },
  { id: "deploys", name: "Deploys", kind: "Engineering", note: "Mark tickets as shipped when a release goes out.", icon: BoxIcon, series: 1, on: false, options: ["Mark tickets as shipped", "Post release notes to chat"] },
  { id: "data", name: "Data warehouse", kind: "Engineering", note: "Feed the Home charts from your own tables.", icon: DatabaseIcon, series: 3, on: false, options: ["Refresh every hour", "Refresh every night"] },
  { id: "design", name: "Design files", kind: "Design", note: "Preview frames inside tickets and chats.", icon: PenToolIcon, series: 3, on: true, options: ["Preview frames in tickets", "Tell the designer when a ticket moves"] },
  { id: "board", name: "Whiteboards", kind: "Design", note: "Attach a board to a project and keep it in step.", icon: PencilRulerIcon, series: 2, on: false, options: ["Attach boards to projects"] },
  { id: "files", name: "File storage", kind: "Storage", note: "Attach files from shared folders without uploading.", icon: CloudIcon, series: 1, on: false, options: ["Attach from shared folders", "Keep a copy in the workspace"] },
  { id: "sso", name: "Single sign-on", kind: "Security", note: "Let members sign in with the company account.", icon: KeyIcon, series: 4, on: false, options: ["Require it for every member", "Add new people on first sign-in"] },
];

export function Integrations() {
  const [kind, setKind] = useState<"all" | Kind>("all");
  const [query, setQuery] = useState("");
  const [on, setOn] = useState<Set<string>>(() => new Set(APPS.filter((a) => a.on).map((a) => a.id)));
  const [off, setOff] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => APPS.filter((a) => (kind === "all" || a.kind === kind) && a.name.toLowerCase().includes(query.trim().toLowerCase())), [kind, query]);
  const [shown, leaving] = useSwap(list);
  const app = APPS.find((a) => a.id === open);
  const flip = (a: App, next: boolean) => {
    setOn((s) => { const n = new Set(s); if (next) n.add(a.id); else n.delete(a.id); return n; });
    sample(next ? `${a.name} connected` : `${a.name} disconnected`);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs selectedKey={kind} onSelectionChange={(k) => setKind(String(k) as typeof kind)} className="min-w-0">
          <TabList aria-label="Kind of integration">
            <Tab id="all" count={APPS.length}>All</Tab>
            {KINDS.map((k) => <Tab key={k} id={k}>{k}</Tab>)}
          </TabList>
        </Tabs>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <span className="shrink-0 text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{on.size} of {APPS.length} connected</span>
          <SearchField aria-label="Search integrations" placeholder="Search integrations" value={query} onChange={setQuery} className="min-w-0 flex-1 sm:w-60" />
        </div>
      </div>
      <SmoothHeight>
      {shown.length === 0 ? (
        <Card variant="framed"><CardPanel className="py-12"><EmptyState icon={SearchIcon} title="No integration matches" description="Try another word or look in a different kind." headingLevel={2} actions={<Button variant="secondary" size="sm" onPress={() => { setQuery(""); setKind("all"); }}>Show all integrations</Button>} /></CardPanel></Card>
      ) : (
        <ul className={cx("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", swapClass(leaving))}>
          {shown.map((a) => {
            const live = on.has(a.id);
            return (
              <li key={a.id}>
                <Card variant="framed" className="h-full">
                  <CardPanel className={cx("flex flex-1 flex-col gap-3 p-4", HOVER)}>
                    <div className="flex items-start justify-between gap-3">
                      <Tile icon={a.icon} series={a.series} />
                      {live && <Chip variant="compact" color="lime">Connected</Chip>}
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <h2 className="truncate text-body-md-strong text-fg">{a.name}</h2>
                      <p className="text-body-sm text-pretty text-fg-secondary">{a.note}</p>
                    </div>
                  </CardPanel>
                  <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
                    <span className="truncate text-caption text-fg-tertiary">{a.kind}</span>
                    {live
                      ? <Button variant="secondary" size="sm" aria-label={`Configure ${a.name}`} onPress={() => setOpen(a.id)}>Configure</Button>
                      : <Button size="sm" variant="secondary" aria-label={`Connect ${a.name}`} onPress={() => flip(a, true)}>Connect</Button>}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      </SmoothHeight>
      <Drawer placement="end" size="sm" isOpen={!!app} onOpenChange={(o) => !o && setOpen(null)}>
        {app && (
          <Dialog
            title={app.name}
            description={app.note}
            footer={({ close }) => <><Button variant="danger" onPress={() => { flip(app, false); close(); }}>Disconnect</Button><Button variant="secondary" onPress={close}>Done</Button></>}
          >
            <div className="flex flex-col">
              <Row label="Connected by" note="Tara Iyer, on November 12"><ShieldLockIcon aria-hidden className="size-4 text-icon-secondary" /></Row>
              {app.options.map((o) => {
                const key = `${app.id}:${o}`;
                return <Row key={o} label={o}><Switch aria-label={o} isSelected={!off.has(key)} onChange={(yes) => setOff((s) => { const n = new Set(s); if (yes) n.delete(key); else n.add(key); return n; })} /></Row>;
              })}
            </div>
          </Dialog>
        )}
      </Drawer>
    </div>
  );
}
