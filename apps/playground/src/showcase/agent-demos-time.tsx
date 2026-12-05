import { useEffect, useMemo, useState } from "react";
import { RiMoneyDollarCircleLine, RiShoppingBag3Line, RiTimerLine, RiUserAddLine, RiSparkling2Line } from "@remixicon/react";
import {
  Button, HealthScore, MeetingCard, PaceChart, PeriodStats, Schedule, Select, SelectItem, SegmentedControl, SegmentedControlItem, SmartDatePicker,
  type HealthFactor, type ScheduleEvent, type ScheduleSuggestion,
} from "@windesign-ds/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only. */

const wave = (i: number, seed: number) => Math.max(0, Math.round(60 + 140 * Math.sin(((i - 6) / 24) * Math.PI) ** 2 + 18 * Math.sin(i * 1.7 + seed)));

/* ── Line chart: today vs yesterday ── */

export function PaceChartDemo() {
  const { t, replay } = useReplayClock(6000, 200);
  const [range, setRange] = useState("day");
  const [project, setProject] = useState("store");
  const seed = project === "store" ? 1 : 3;
  const slots = range === "day" ? 24 : 7;
  const hoursSoFar = range === "day" ? 9 + Math.floor((t / 6000) * 6) : 4;
  const current = useMemo(() => Array.from({ length: hoursSoFar }, (_, i) => wave(i * (24 / slots), seed) * (range === "day" ? 1 : 22)), [hoursSoFar, seed, slots, range]);
  const previous = useMemo(() => Array.from({ length: slots }, (_, i) => Math.round(wave(i * (24 / slots), seed + 2) * 0.92) * (range === "day" ? 1 : 22)), [seed, slots, range]);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <Stage onReplay={replay} minHeight={420}>
      <PaceChart
        title="Orders"
        current={current}
        previous={previous}
        slots={slots}
        slotLabel={(i) => (range === "day" ? `${i}:00` : days[i]!)}
        currentLabel={range === "day" ? "Today" : "This week"}
        previousLabel={range === "day" ? "Yesterday" : "Last week"}
        action={
          <span className="flex flex-wrap items-center gap-2">
            <Select aria-label="Project" size="sm" selectedKey={project} onSelectionChange={(k) => setProject(String(k))} className="w-36">
              <SelectItem id="store">Web store</SelectItem>
              <SelectItem id="app">Mobile app</SelectItem>
            </Select>
            <SegmentedControl aria-label="Range" selectedKeys={[range]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setRange(String(v)); }}>
              <SegmentedControlItem id="day">Day</SegmentedControlItem>
              <SegmentedControlItem id="week">Week</SegmentedControlItem>
            </SegmentedControl>
          </span>
        }
        className="w-full max-w-3xl"
      />
    </Stage>
  );
}

/* ── Health score ── */

const FACTORS: HealthFactor[] = [
  { id: "use", label: "Weekly active seats", value: "82%", status: "good", detail: "41 of 50 seats used this week, up from 37." },
  { id: "tix", label: "Open support tickets", value: "6", status: "watch", detail: "Two are older than a week; both about exports." },
  { id: "pay", label: "Invoices paid on time", value: "100%", status: "good", detail: "Last 6 invoices paid within terms." },
  { id: "adopt", label: "New feature adoption", value: "18%", status: "risk", detail: "Only 9 people have tried shared dashboards." },
];

export function HealthScoreDemo() {
  const [score, setScore] = useState(64);
  const [factors, setFactors] = useState(FACTORS);
  const [applied, setApplied] = useState(false);
  return (
    <Stage onReplay={() => { setScore(64); setFactors(FACTORS); setApplied(false); }} minHeight={480}>
      <HealthScore
        score={score}
        change={applied ? 9 : -4}
        factors={factors}
        nextMove={applied ? undefined : {
          label: "Book a dashboards walkthrough",
          onApply: () => new Promise<void>((r) => setTimeout(() => {
            setFactors((fs) => fs.map((f) => (f.id === "adopt" ? { ...f, value: "46%", status: "watch", detail: "Walkthrough booked; 23 people have tried shared dashboards." } : f.id === "tix" ? { ...f, value: "3", status: "good" } : f)));
            setScore(78); setApplied(true); r();
          }, 1200)),
        }}
        className="w-full max-w-lg"
      />
    </Stage>
  );
}

/* ── Stat cards ── */

const spark = (n: number, base: number, seed: number) => Array.from({ length: n }, (_, i) => Math.round(base * (0.8 + 0.25 * Math.sin(i * 0.9 + seed) + i * 0.02)));

export function PeriodStatsDemo() {
  return (
    <Stage minHeight={360}>
      <PeriodStats
        title="This store"
        className="w-full max-w-5xl"
        periods={[{ id: "7", label: "7 days", comparison: "vs last 7 days" }, { id: "30", label: "30 days", comparison: "vs last 30 days" }, { id: "q", label: "Quarter", comparison: "vs last quarter" }]}
        stats={[
          { label: "Revenue", icon: RiMoneyDollarCircleLine, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 }, byPeriod: { "7": { value: 18_420, change: 0.082, data: spark(7, 2600, 1) }, "30": { value: 76_900, change: 0.124, data: spark(12, 6400, 2) }, q: { value: 231_400, change: 0.061, data: spark(13, 17_800, 3) } } },
          { label: "Orders", icon: RiShoppingBag3Line, byPeriod: { "7": { value: 412, change: 0.05, data: spark(7, 58, 2) }, "30": { value: 1_738, change: 0.091, data: spark(12, 145, 3) }, q: { value: 5_214, change: -0.018, data: spark(13, 400, 1) } } },
          { label: "New customers", icon: RiUserAddLine, byPeriod: { "7": { value: 96, change: 0.14, data: spark(7, 13, 4) }, "30": { value: 388, change: 0.07, data: spark(12, 32, 5) }, q: { value: 1_120, change: 0.11, data: spark(13, 86, 6) } } },
          { label: "Reply time", icon: RiTimerLine, invertTrend: true, format: { style: "unit", unit: "minute", maximumFractionDigits: 0 }, byPeriod: { "7": { value: 14, change: -0.12, data: spark(7, 15, 7) }, "30": { value: 17, change: -0.04, data: spark(12, 18, 8) }, q: { value: 19, change: 0.03, data: spark(13, 19, 9) } } },
        ]}
      />
    </Stage>
  );
}

/* ── Meeting card ── */

export function MeetingCardDemo() {
  // The demo morning runs fast: one second is about four minutes.
  const { t, replay } = useReplayClock(16_000, 250);
  const now = 9 * 60 + 41 + (t / 1000) * 4;
  return (
    <Stage onReplay={replay} minHeight={360}>
      <MeetingCard
        title="Pricing review"
        start={9 * 60 + 50}
        end={10 * 60 + 30}
        now={now}
        people={["Sam", "Priya", "Lee", "Ana", "Noor"]}
        track={[{ id: "a", title: "Stand-up", start: 9 * 60, end: 9 * 60 + 15 }, { id: "b", title: "1:1", start: 11 * 60, end: 11 * 60 + 30 }, { id: "c", title: "Design crit", start: 12 * 60, end: 12 * 60 + 45 }]}
        className="w-full max-w-md"
      />
    </Stage>
  );
}

/* ── Date picker ── */

export function SmartDatePickerDemo() {
  return (
    <Stage minHeight={520} className="items-start">
      <SmartDatePicker />
    </Stage>
  );
}

/* ── Event calendar ── */

const monday = () => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); d.setHours(0, 0, 0, 0); return d; };
const at = (dayOffset: number, h: number, m = 0) => { const d = monday(); d.setDate(d.getDate() + dayOffset); d.setHours(h, m, 0, 0); return d; };
const EVENTS: ScheduleEvent[] = [
  { id: "e1", title: "Stand-up", start: at(0, 9), end: at(0, 9, 30), tone: "blue" },
  { id: "e2", title: "Design review", start: at(1, 11), end: at(1, 12, 30), tone: "purple", location: "Room 2" },
  { id: "e3", title: "Customer call", start: at(2, 14), end: at(2, 15), tone: "lime" },
  { id: "e4", title: "Planning", start: at(3, 10), end: at(3, 11, 30), tone: "orange" },
  { id: "e5", title: "Focus time", start: at(4, 13), end: at(4, 16), tone: "cyan" },
];
const SLOTS: ScheduleSuggestion[][] = [
  [{ id: "s1", start: at(1, 14), end: at(1, 15), label: "Free for all 4" }, { id: "s2", start: at(3, 15), end: at(3, 16), label: "Free for all 4" }],
  [{ id: "s3", start: at(2, 10), end: at(2, 11), label: "Free for all 4" }, { id: "s4", start: at(4, 9), end: at(4, 10), label: "Free for 3 of 4" }],
];

export function EventCalendarDemo() {
  const [events, setEvents] = useState(EVENTS);
  const [round, setRound] = useState<number | null>(null);
  const [finding, setFinding] = useState(false);
  const find = () => { setFinding(true); setRound(null); setTimeout(() => { setFinding(false); setRound(0); }, 1100); };
  useEffect(() => { const id = setTimeout(find, 600); return () => clearTimeout(id); }, []);
  return (
    <Stage onReplay={() => { setEvents(EVENTS); find(); }} minHeight={560} className="items-start p-3 sm:p-6">
      <Schedule
        workWeek
        showViewSwitch={false}
        startHour={8}
        endHour={18}
        events={events}
        onEventMove={(e, start) => setEvents((list) => list.map((x) => (x.id === e.id ? { ...x, start, end: new Date(start.getTime() + (x.end.getTime() - x.start.getTime())) } : x)))}
        onSlotPress={(start) => setEvents((list) => [...list, { id: `n${Date.now()}`, title: "New event", start, end: new Date(start.getTime() + 30 * 60_000), tone: "yellow" }])}
        suggestions={round == null ? [] : SLOTS[round % SLOTS.length]}
        onSuggestion={(g, choice) => {
          if (choice === "other") return setRound((r) => (r ?? 0) + 1);
          setEvents((list) => [...list, { id: `b${g.id}`, title: "Offsite prep", start: g.start, end: g.end, tone: "rose" }]);
          setRound(null);
        }}
        headerActions={<Button size="sm" variant="secondary" leadingIcon={RiSparkling2Line} isDisabled={finding} onPress={find}>{finding ? "Finding a time" : "Find a time"}</Button>}
        className="w-full max-w-4xl"
      />
    </Stage>
  );
}
