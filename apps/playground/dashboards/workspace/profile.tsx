import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  EditIcon, ShareIcon,
  Avatar, Badge, Button, Card, CardPanel, ChartTooltip, Dialog, Input, Modal, SmoothHeight, Textarea, cx, quietAxis, useMarkFocus,
} from "@agenticuix/react";
import { USER } from "./data";
import { Pager } from "./health";
import { Facts, Figure, Heat, Legend, Seg, mix, sample } from "./kit";
import { ACTIVE_DOT, CURSOR, DRAW, GRID, Head, SCALE, TICK, num, swapClass, useSwap, seriesColor } from "./parts";
import { Picture } from "./chat-widgets";

/* Profile: one member's page, with what they did and what their agents did for them. */

const SPANS = [{ id: "12", label: "Weekly" }, { id: "26", label: "Monthly" }, { id: "52", label: "Yearly" }] as const;
type Span = (typeof SPANS)[number]["id"];
const YEAR = Array.from({ length: 52 * 7 }, (_, i) => (i % 7 > 4 ? (mix(i, 101) % 4 === 0 ? 1 + (mix(i, 102) % 3) : 0) : mix(i, 103) % 6 === 0 ? 0 : 1 + (mix(i, 104) % 9)));
const LAST = new Date(2026, 11, 13);

function Contributions() {
  const [span, setSpan] = useState<Span>("26");
  const values = useMemo(() => YEAR.slice(-Number(span) * 7).map((v) => v * SCALE), [span]);
  const sum = values.reduce((n, v) => n + v, 0);
  const day = (i: number) => new Date(LAST.getFullYear(), LAST.getMonth(), LAST.getDate() - (values.length - 1 - i)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  let streak = 0;
  for (let i = values.length - 4; i >= 0 && (values[i]! > 0 || new Date(LAST.getFullYear(), LAST.getMonth(), LAST.getDate() - (values.length - 1 - i)).getDay() % 6 === 0); i--) if (values[i]! > 0) streak++;
  return (
    <Card variant="framed">
      <Head title={`Contributions, last ${span} weeks`} action={<Seg label="Contributions, time span" value={span} onChange={setSpan} items={SPANS} />}>
        <Figure value={sum} change={{ "12": 6.4, "26": 11.2, "52": 18.7 }[span]} />
      </Head>
      <CardPanel>
        <SmoothHeight innerClassName="flex flex-col gap-5 p-4">
        <Facts items={[{ label: "Projects", value: "12" }, { label: "Tickets closed", value: num(318 * SCALE) }, { label: "Reviews", value: num(146 * SCALE) }, { label: "Current streak", value: `${streak} days` }]} />
        <Heat values={values} series={4} label={`${num(sum)} contributions in the last ${span} weeks.`} describe={(i) => `${day(i)}: ${values[i] ? `${num(values[i]!)} contributions` : "nothing"}`} summary={`About ${num(Math.round(sum / Number(span)))} a week. Hover a day to see it.`} />
        </SmoothHeight>
      </CardPanel>
    </Card>
  );
}

const AGENTS = ["Writer", "Researcher", "Reviewer", "Planner", "Coder"];
const MONTHS = ["September", "October", "November", "December"];

function AgentRuns() {
  // One bar at a time: the bar under the pointer stays lit, the rest fade back, and the tooltip shows that bar alone (motion.md 18).
  const focus = useMarkFocus(["runs"]);
  const [at, setAt] = useState(3);
  const [shown, leaving] = useSwap(at);
  const data = useMemo(() => AGENTS.map((label, i) => ({ label, runs: (18 + (mix(i, 111 + shown) % 96)) * SCALE })), [shown]);
  const sum = data.reduce((n, d) => n + d.runs, 0);
  const top = [...data].sort((a, b) => b.runs - a.runs)[0]!;
  return (
    <Card variant="framed" className="h-full">
      <Head title="Agent runs" action={<Pager label={`${MONTHS[at]} 2026`} name="month" onBack={() => setAt((a) => a - 1)} onNext={() => setAt((a) => a + 1)} canBack={at > 0} canNext={at < 3} />}>
        <Figure value={sum} note={`most by the ${top.label}`} />
      </Head>
      <CardPanel className="flex flex-1 flex-col p-4">
        <div className={cx("bui-chart-card min-h-56 flex-1", swapClass(leaving))} role="img" aria-label={`Agent runs in ${MONTHS[shown]}: ${data.map((d) => `${d.label} ${num(d.runs)}`).join(", ")}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="32%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} interval={0} />
              <YAxis {...quietAxis} width={40} tick={TICK} tickFormatter={(v: number) => new Intl.NumberFormat("en-US", { notation: "compact" }).format(v)} />
              <Tooltip content={<ChartTooltip formatValue={(v) => num(v)} />} cursor={false} />
              <Bar dataKey="runs" name="Runs" fill={seriesColor(4)} radius={6} animationDuration={DRAW} onMouseEnter={focus.enter("runs")} shape={focus.shape("runs")} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardPanel>
    </Card>
  );
}

const WEEKS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(2026, 11, 7 - (11 - i) * 7);
  return { label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), read: (240 + (mix(i, 121) % 260) + i * 22) * SCALE, written: (90 + (mix(i, 122) % 120) + i * 9) * SCALE };
});

function Credits() {
  const read = WEEKS.reduce((n, w) => n + w.read, 0), written = WEEKS.reduce((n, w) => n + w.written, 0);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Credits used, last 12 weeks">
        <Figure value={read + written} change={14.2} />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-h-56 flex-1" role="img" aria-label={`Credits used each week for 12 weeks: ${num(read)} on reading and ${num(written)} on writing.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart accessibilityLayer={false} data={WEEKS} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} minTickGap={24} />
              <YAxis {...quietAxis} width={40} tick={TICK} tickFormatter={(v: number) => new Intl.NumberFormat("en-US", { notation: "compact" }).format(v)} />
              <Tooltip content={<ChartTooltip formatValue={(v) => num(v)} />} cursor={CURSOR} />
              <Area dataKey="read" name="Reading" stackId="all" type="monotone" stroke={seriesColor(1)} strokeWidth={2} fill={seriesColor(1)} fillOpacity={0.22} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
              <Area dataKey="written" name="Writing" stackId="all" type="monotone" stroke={seriesColor(2)} strokeWidth={2} fill={seriesColor(2)} fillOpacity={0.22} activeDot={ACTIVE_DOT} animationDuration={DRAW} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <Legend className="sm:grid-cols-2" items={[{ label: "Reading", value: num(read), series: 1 }, { label: "Writing", value: num(written), series: 2 }]} />
      </CardPanel>
    </Card>
  );
}

type Me = { name: string; bio: string };
function EditForm({ me, onClose, onSave }: { me: Me; onClose: () => void; onSave: (me: Me) => void }) {
  const [draft, setDraft] = useState(me);
  const [tried, setTried] = useState(false);
  const noName = draft.name.trim() === "";
  return (
    <Dialog title="Edit profile" footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (noName) return; onSave({ name: draft.name.trim(), bio: draft.bio.trim() }); onClose(); }}>Save profile</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} isInvalid={tried && noName} hint={tried && noName ? "Enter your name." : undefined} autoFocus />
        <Textarea label="About you" rows={3} value={draft.bio} onChange={(bio) => setDraft({ ...draft, bio })} isOptional hint="One or two lines other members see on your page." />
      </div>
    </Dialog>
  );
}

export function Profile() {
  const [me, setMe] = useState<Me>({ name: USER.name, bio: "Head of product at Cedar. Plans the week on Monday, ships on Thursday, walks by the lake in between." });
  const [editing, setEditing] = useState(false);
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <Card variant="framed">
        <CardPanel className="overflow-hidden">
          <Picture name="Cedar hills in the morning" className="h-32 w-full rounded-none sm:h-44" />
          <div className="flex flex-col gap-4 px-4 pb-4 sm:px-6 sm:pb-6">
            <div className="-mt-8 flex flex-wrap items-end justify-between gap-3">
              <span className="rounded-full bg-surface p-1"><Avatar size="xl" initials={USER.initials} /></span>
              <span className="flex gap-2">
                <Button variant="secondary" size="sm" leadingIcon={ShareIcon} onPress={() => sample("Link to the profile copied")}>Share</Button>
                <Button variant="secondary" size="sm" leadingIcon={EditIcon} onPress={() => setEditing(true)}>Edit profile</Button>
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2 className="min-w-0 truncate text-title-lg-strong tracking-tight text-fg" title={me.name}>{me.name}</h2>
                <Badge color="primary">Pro</Badge>
              </div>
              <span className="text-body-sm text-fg-tertiary">@tara, {USER.role.toLowerCase()}, joined November 2025</span>
              {me.bio && <p className="max-w-2xl pt-1 text-body-md text-pretty text-fg-secondary">{me.bio}</p>}
            </div>
          </div>
        </CardPanel>
      </Card>
      <Contributions />
      <div className="grid gap-5 lg:grid-cols-2">
        <AgentRuns />
        <Credits />
      </div>
      <Modal size="md" isOpen={editing} onOpenChange={setEditing}><EditForm me={me} onClose={() => setEditing(false)} onSave={(next) => { setMe(next); sample("Profile saved"); }} /></Modal>
    </div>
  );
}
