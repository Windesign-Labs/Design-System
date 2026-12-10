import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ActivityIcon, AlertTriangleIcon, ChevronLeftIcon, ChevronRightIcon, DropletIcon, EyeIcon, PlusIcon,
  Avatar, Button, Card, CardPanel, ChartTooltip, Chip, DatePickerField, Dialog, IconButton, Meter, Modal, NumberField, Select, SelectItem, StatusDot, cx, quietAxis, useMarkFocus,
} from "@agenticuix/react";
import type { ChipColor, IconComponent, StatusDotColor } from "@agenticuix/react";
import { parseDate } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { USER } from "./data";
import { Facts, Figure, Legend, PageActions, Rings, mix, sample } from "./kit";
import { CELL, Listing, TwoLine } from "./listing";
import type { ListColumn, ListFilter } from "./listing";
import { DRAW, GRID, Head, TICK, Tile, num, swapClass, useSwap, seriesColor } from "./parts";

/* Health report: a made-up yearly check for one member. Nothing here is medical advice. */

/** Back and forward arrows around a label, for charts that page through weeks or months. */
export function Pager({ label, name, onBack, onNext, canBack, canNext }: { label: string; name: string; onBack: () => void; onNext: () => void; canBack: boolean; canNext: boolean }) {
  return (
    <span className="flex items-center gap-1">
      <IconButton variant="ghost" size="sm" icon={ChevronLeftIcon} aria-label={`Earlier ${name}`} disabled={!canBack} onClick={onBack} />
      <span className="min-w-28 text-center text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{label}</span>
      <IconButton variant="ghost" size="sm" icon={ChevronRightIcon} aria-label={`Later ${name}`} disabled={!canNext} onClick={onNext} />
    </span>
  );
}

/* ------------------------------------------------------------------ steps */

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const GOAL = 8000;
const week = (back: number) => DAY_NAMES.map((label, i) => ({ label, steps: back === 0 && i > 3 ? 0 : 3800 + (mix(i, 81 + back) % 8400) }));
const weekLabel = (back: number) => {
  const start = new Date(2026, 11, 7 - back * 7), end = new Date(2026, 11, 13 - back * 7);
  const f = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${f(start)} to ${f(end)}`;
};

function Steps() {
  // One bar at a time: the bar under the pointer stays lit, the rest fade back, and the tooltip shows that bar alone (motion.md 18).
  const focus = useMarkFocus(["steps"]);
  const [back, setBack] = useState(0);
  const [shown, leaving] = useSwap(back);
  const data = useMemo(() => week(shown), [shown]);
  const walked = data.filter((d) => d.steps > 0);
  const best = [...walked].sort((a, b) => b.steps - a.steps)[0]!;
  const mean = Math.round(walked.reduce((n, d) => n + d.steps, 0) / walked.length);
  return (
    <Card variant="framed" className="h-full">
      <Head title="Steps each day" action={<Pager label={weekLabel(back)} name="week" onBack={() => setBack((b) => b + 1)} onNext={() => setBack((b) => b - 1)} canBack={back < 8} canNext={back > 0} />}>
        <Figure value={mean} note="a day on average" />
      </Head>
      <CardPanel className="flex flex-1 flex-col gap-3 p-4">
        <div className={cx("bui-chart-card min-h-56 flex-1", swapClass(leaving))} role="img" aria-label={`Steps for the week of ${weekLabel(shown)}: ${walked.map((d) => `${d.label} ${num(d.steps)}`).join(", ")}. The goal is ${num(GOAL)} a day.`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="30%" onMouseMove={focus.track} onMouseLeave={focus.leave}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...quietAxis} tick={TICK} />
              <YAxis {...quietAxis} width={44} tick={TICK} tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))} domain={[0, 14000]} />
              <Tooltip content={<ChartTooltip formatValue={(v) => num(v)} />} cursor={false} />
              <ReferenceLine y={GOAL} stroke="var(--ds-color-text-tertiary)" strokeDasharray="4 4" />
              <Bar dataKey="steps" name="Steps" fill={seriesColor(1)} radius={6} animationDuration={DRAW} onMouseEnter={focus.enter("steps")} shape={focus.shape("steps")} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Legend className="sm:grid-cols-2" items={[{ label: "Days at the goal", value: `${walked.filter((d) => d.steps >= GOAL).length} of ${walked.length}`, series: 1 }, { label: "Best day", value: `${best.label}, ${num(best.steps)}`, series: 1 }]} />
        <p className="text-caption text-fg-tertiary">The dashed line is the goal of {num(GOAL)} steps a day.</p>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------------ sleep */

function Sleep() {
  return (
    <Card variant="framed" className="h-full">
      <Head title="Sleep score, last night"><Figure value={82} change={3.8} /></Head>
      <CardPanel className="flex flex-1 flex-col gap-5 p-4">
        <Rings className="mx-auto w-full max-w-40" rings={[{ value: 0.82, series: 3 }]} stroke={10} label="Sleep score 82 out of 100">
          <span className="flex flex-col items-center">
            <span className="text-title-lg-strong tabular-nums text-fg">82</span>
            <span className="text-caption text-fg-tertiary">Good</span>
          </span>
        </Rings>
        <div className="mt-auto flex flex-col gap-4">
          <Meter label="Time asleep" value={(7.4 / 8) * 100} valueLabel="7 h 24 min of 8 h" thresholds={null} />
          <Meter label="Deep sleep" value={(98 / 120) * 100} valueLabel="1 h 38 min of 2 h" thresholds={null} />
          <Meter label="Time awake" value={30} valueLabel="18 min" thresholds={null} />
        </div>
      </CardPanel>
    </Card>
  );
}

/* ------------------------------------------------------------ active days */

const MONTH_NAMES = ["October", "November", "December"];
const MONTH_DAYS = [31, 30, 31];
/** Which weekday the month starts on, Monday first. */
const OFFSET = [3, 6, 1];

function ActiveDays() {
  const [at, setAt] = useState(2);
  const [shown, leaving] = useSwap(at);
  const days = useMemo(() => Array.from({ length: MONTH_DAYS[shown]! }, (_, i) => (shown === 2 && i > 9 ? null : Math.min(1, 0.18 + (mix(i, 91 + shown) % 100) / 100))), [shown]);
  const full = days.filter((d) => d !== null && d >= 0.8).length;
  return (
    <Card variant="framed" className="h-full">
      <Head title="Most active days" action={<Pager label={`${MONTH_NAMES[at]} 2026`} name="month" onBack={() => setAt((a) => a - 1)} onNext={() => setAt((a) => a + 1)} canBack={at > 0} canNext={at < 2} />}>
        <Figure value={full} note="days at 80% or more" />
      </Head>
      <CardPanel className="flex flex-1 flex-col justify-center p-4">
        <div className={swapClass(leaving)} role="img" aria-label={`${MONTH_NAMES[shown]} 2026: ${full} days reached 80% of the activity goal or more.`}>
          <div aria-hidden className="grid grid-cols-7 gap-x-1 gap-y-2">
            {DAY_NAMES.map((d) => <span key={d} className="text-center text-caption text-fg-tertiary">{d.slice(0, 2)}</span>)}
            {Array.from({ length: OFFSET[shown]! }, (_, i) => <span key={`pad${i}`} />)}
            {days.map((value, i) => (
              <Rings key={i} className="mx-auto w-full max-w-10" stroke={14} rings={[{ value: value ?? 0, series: 2 }]} label="">
                <span className={cx("text-caption tabular-nums", value === null ? "text-fg-tertiary" : "text-fg")}>{i + 1}</span>
              </Rings>
            ))}
          </div>
        </div>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------- activity rings */

const GOALS = [{ name: "Move", done: 420, goal: 560, unit: "kcal", series: 2 }, { name: "Exercise", done: 34, goal: 45, unit: "min", series: 1 }, { name: "Running", done: 3.2, goal: 5, unit: "km", series: 4 }];

function ActivityRings() {
  return (
    <Card variant="framed" className="h-full">
      <Head title="Activity today"><Figure value={Math.round((GOALS.reduce((n, g) => n + g.done / g.goal, 0) / 3) * 100) / 100} options={{ style: "percent" }} note="of three goals" /></Head>
      <CardPanel className="flex flex-1 flex-col gap-4 p-4">
        <Rings className="mx-auto w-full max-w-48" stroke={11} rings={GOALS.map((g) => ({ value: g.done / g.goal, series: g.series }))} label={GOALS.map((g) => `${g.name}: ${g.done} of ${g.goal} ${g.unit}`).join(", ")}>
          <ActivityIcon aria-hidden className="size-5 text-icon-secondary" />
        </Rings>
        <Legend className="mt-auto grid-cols-3 sm:grid-cols-3" items={GOALS.map((g) => ({ label: g.name, value: `${g.done} ${g.unit}`, series: g.series }))} />
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------------- alerts */

type Notice = { id: string; title: string; note: string; icon: IconComponent; series: number; action: string };
const NOTICES: Notice[] = [
  { id: "n1", title: "Eye test is overdue", note: "The last one was 26 months ago. Every two years is usual.", icon: EyeIcon, series: 2, action: "Book" },
  { id: "n2", title: "Vitamin D was low in October", note: "A second blood test was suggested for January.", icon: DropletIcon, series: 3, action: "Book" },
  { id: "n3", title: "Flu vaccine is due", note: "Free at the office on December 16.", icon: AlertTriangleIcon, series: 4, action: "Sign up" },
];

function Alerts() {
  const [notices, setNotices] = useState(NOTICES);
  const done = (n: Notice, how: string) => { setNotices((list) => list.filter((x) => x.id !== n.id)); sample(how); };
  return (
    <Card variant="framed" className="h-full">
      <Head title="Worth your attention"><Figure value={notices.length} note={notices.length === 1 ? "thing to do" : "things to do"} /></Head>
      <CardPanel className="flex flex-1 flex-col px-4">
        {notices.length === 0 && <p className="m-auto py-8 text-center text-body-sm text-fg-secondary">Nothing needs you right now.</p>}
        {notices.map((n) => (
          <div key={n.id} className="flex animate-reveal flex-wrap items-center gap-3 border-line py-3.5 not-first:border-t">
            <Tile icon={n.icon} series={n.series} size="sm" />
            <div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
              <span className="text-body-md-strong text-fg">{n.title}</span>
              <span className="text-body-sm text-pretty text-fg-secondary">{n.note}</span>
            </div>
            <span className="flex shrink-0 gap-2">
              <Button variant="ghost" size="sm" aria-label={`Dismiss: ${n.title}`} onPress={() => done(n, "Dismissed")}>Dismiss</Button>
              <Button variant="secondary" size="sm" aria-label={`${n.action}: ${n.title}`} onPress={() => done(n, `${n.action === "Book" ? "A booking request was" : "You were"} added for: ${n.title}`)}>{n.action}</Button>
            </span>
          </div>
        ))}
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------- appointments */

const STATES = ["Booked", "Done", "Missed", "Cancelled"] as const;
type State = (typeof STATES)[number];
const STATE_DOT: Record<State, StatusDotColor> = { Booked: "indigo", Done: "green", Missed: "red", Cancelled: "gray" };
const KINDS = ["Check-up", "Dental", "Eyes", "Physio", "Blood test", "Vaccine"] as const;
type Kind = (typeof KINDS)[number];
const KIND_COLOR: Record<Kind, ChipColor> = { "Check-up": "blue", Dental: "cyan", Eyes: "purple", Physio: "orange", "Blood test": "rose", Vaccine: "lime" };
const WITH = ["Dr. Imani Okafor", "Dr. Henrik Aalto", "Dr. Meera Pillai", "Dr. Tomasz Zielinski", "Nurse Carys Bevan", "Dr. Ana Lucía Prado"];
const PLACES = ["Quayside Clinic", "Old Town Surgery", "Northbank Health Centre", "At the office"];
type Visit = { id: string; who: string; place: string; kind: Kind; state: State; date: string; day: number };
const VISITS: Visit[] = Array.from({ length: 34 }, (_, i) => {
  const date = new Date(2027, 1, 20 - i * 19 - (mix(i, 95) % 9));
  const future = date.getTime() > new Date(2026, 11, 10).getTime();
  return { id: `v${i}`, who: WITH[mix(i, 96) % WITH.length]!, place: PLACES[mix(i, 97) % PLACES.length]!, kind: KINDS[mix(i, 98) % KINDS.length]!, state: future ? "Booked" : mix(i, 99) % 9 === 0 ? "Missed" : mix(i, 99) % 11 === 0 ? "Cancelled" : "Done", date: date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }), day: date.getTime() };
});
const FILTERS: ListFilter<Visit>[] = [
  { id: "kind", label: "Kind", all: "All kinds", options: KINDS, pick: (v) => v.kind },
  { id: "state", label: "Status", all: "All statuses", options: STATES, pick: (v) => v.state, width: "sm:w-40" },
];
const COLUMNS: ListColumn<Visit>[] = [
  { id: "who", label: "Appointment", rowHeader: true, sort: (a, b) => a.who.localeCompare(b.who), text: (v) => v.who, cell: (v) => <TwoLine title={v.who} note={v.place} /> },
  { id: "kind", label: "Kind", width: "w-32", text: (v) => v.kind, cell: (v) => <Chip variant="compact" color={KIND_COLOR[v.kind]}>{v.kind}</Chip> },
  {
    id: "state", label: "Status", width: "w-40", text: (v) => v.state,
    cell: (v, api) => (
      <Select aria-label={`Status of the ${v.kind.toLowerCase()} on ${v.date}`} size="sm" className="w-32" selectedKey={v.state} onSelectionChange={(k) => k && api.patch(v.id, { state: String(k) as State })}>
        {STATES.map((s) => <SelectItem key={s} id={s} textValue={s}><span className="flex items-center gap-2"><StatusDot color={STATE_DOT[s]} aria-hidden />{s}</span></SelectItem>)}
      </Select>
    ),
  },
  { id: "day", label: "Date", width: "w-36", sort: (a, b) => a.day - b.day, text: (v) => v.date, cell: (v) => <span className={CELL}>{v.date}</span> },
];

const READINGS = ["Weight, kg", "Resting pulse, beats a minute", "Blood pressure, upper", "Sleep, hours"];
function ReadingForm({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState(READINGS[0]!);
  const [value, setValue] = useState(NaN);
  const [when, setWhen] = useState<CalendarDate | null>(parseDate("2026-12-10"));
  const [tried, setTried] = useState(false);
  const bad = !(value > 0);
  return (
    <Dialog
      title="Log a reading"
      description="Add a number you measured yourself. It joins the report next to the ones from your devices."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (bad || !when) return; onClose(); sample(`${kind.split(",")[0]} of ${value} logged`); }}>Log reading</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Select label="What you measured" selectedKey={kind} onSelectionChange={(k) => k && setKind(String(k))}>{READINGS.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}</Select>
        <NumberField label="Reading" value={value} onChange={setValue} minValue={0} isInvalid={tried && bad} errorMessage="Enter a number above zero." />
        <DatePickerField label="Day" value={when} onChange={setWhen} />
      </div>
    </Dialog>
  );
}

export function Health() {
  const [logging, setLogging] = useState(false);
  return (
    <div className="flex flex-col gap-5">
      <PageActions>
        <Button leadingIcon={PlusIcon} onPress={() => setLogging(true)}>Log a reading</Button>
      </PageActions>
      <Card variant="framed">
        <div className="flex flex-wrap items-center gap-4 px-3 pt-3 pb-3.5">
          <Avatar size="lg" initials={USER.initials} />
          <div className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
            <h2 className="truncate text-title-sm-strong text-fg" title={USER.name}>{USER.name}</h2>
            <p className="text-body-sm text-pretty text-fg-secondary">Yearly health report, December 2026. A sample for this demo, not medical advice.</p>
          </div>
          <Chip variant="compact" color="lime">Up to date</Chip>
        </div>
        <CardPanel className="p-4">
          <Facts className="sm:grid-cols-3 lg:grid-cols-6" items={[{ label: "Age", value: "34" }, { label: "Height", value: "168 cm" }, { label: "Weight", value: "61 kg" }, { label: "Blood type", value: "O positive" }, { label: "Resting pulse", value: "58 a minute" }, { label: "Blood pressure", value: "116 over 74" }]} />
        </CardPanel>
      </Card>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2"><Steps /></div>
        <Sleep />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ActiveDays />
        <ActivityRings />
        <div className="md:col-span-2 xl:col-span-1"><Alerts /></div>
      </div>
      <Listing title="Appointments" label="Appointments" noun={["appointment", "appointments"]} rows={VISITS} columns={COLUMNS} filters={FILTERS} search={(v) => `${v.who} ${v.place}`} defaultSort={{ column: "day", direction: "descending" }} size={8} tableClassName="min-w-160" />
      <Modal size="md" isOpen={logging} onOpenChange={setLogging}><ReadingForm onClose={() => setLogging(false)} /></Modal>
    </div>
  );
}
