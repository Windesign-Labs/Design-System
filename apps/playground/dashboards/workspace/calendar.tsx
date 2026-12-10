import { useMemo, useState } from "react";
import { CalendarDate, parseDate, startOfWeek } from "@internationalized/date";
import {
  BanIcon, CalendarIcon, ClockIcon, MapPinIcon, PlusIcon,
  Avatar, Button, Card, CardPanel, Chip, DatePickerField, DescriptionItem, DescriptionList, Dialog, Drawer, EmptyState, Input, Menu, MenuItem, Modal, MonthCalendar, Schedule, Select, SelectItem, SmoothHeight, toast,
} from "@agenticuix/react";
import type { CalendarEvent, ChipColor, EventCategory, ScheduleEvent, ScheduleResource, ScheduleTone } from "@agenticuix/react";
import { PageActions, Seg } from "./kit";
import { Head } from "./parts";

/* The calendar, three ways: the team's day with a column for each person, your
   week as a time grid, and your month as a ruled grid. Events are neutral cards
   with their kind as a dot, their time, place and people; held time is hatched.
   Press a card for its details, an empty slot for a small menu (add an event or
   block the time), a day of the month for that day's list, or drag a card to
   move it. */

const NOW = new Date(2026, 11, 10, 10, 20);
const TODAY = "2026-12-10";
const ME = "tara";

const TEAM: { id: string; name: string; role: string }[] = [
  { id: "tara", name: "Tara Iyer", role: "Product" },
  { id: "elio", name: "Elio Okoye", role: "Data" },
  { id: "ines", name: "Ines Sato", role: "Design" },
  { id: "tobias", name: "Tobias Haddad", role: "Brand" },
  { id: "sana", name: "Sana Weber", role: "Motion" },
];
const nameOf = (id: string) => TEAM.find((t) => t.id === id)?.name ?? id;
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);
const RESOURCES: ScheduleResource[] = TEAM.map((t) => ({ id: t.id, name: t.name, note: t.role, icon: <Avatar size="sm" initials={initials(t.name)} alt={t.name} aria-hidden /> }));

const KINDS: { id: EventCategory; label: string; tone: ScheduleTone; chip: ChipColor }[] = [
  { id: "work", label: "Work", tone: "blue", chip: "blue" },
  { id: "team", label: "Team", tone: "purple", chip: "purple" },
  { id: "deadline", label: "Deadline", tone: "rose", chip: "rose" },
  { id: "personal", label: "Personal", tone: "lime", chip: "lime" },
];
const kindOf = (id: EventCategory) => KINDS.find((k) => k.id === id)!;

type Item = { id: string; title: string; kind: EventCategory; day: number; from: string; to: string; who: string; with?: string[]; place?: string; note?: string; blocked?: boolean };

const EVERYONE = TEAM.map((t) => t.id);
/** One event on several people's calendars: a copy each, sharing the id's stem. */
const shared = (id: string, who: string[], rest: Omit<Item, "id" | "who" | "with">): Item[] =>
  who.map((w) => ({ ...rest, id: `${id}-${w}`, who: w, with: who.filter((x) => x !== w) }));

const START: Item[] = [
  // The week before
  ...shared("coffee", [ME, "elio", "ines"], { title: "Coffee with new hires", kind: "team", day: 1, from: "09:30", to: "10:15", place: "Kitchen" }),
  { id: "standup3", title: "Stand-up", kind: "work", day: 3, from: "11:30", to: "11:45", who: ME },
  { id: "one3", title: "One to one", kind: "work", day: 3, from: "16:30", to: "17:00", who: ME, with: ["elio"] },
  { id: "gym4", title: "Gym", kind: "personal", day: 4, from: "08:00", to: "09:00", who: ME },
  { id: "game5", title: "Game night", kind: "team", day: 5, from: "17:30", to: "19:00", who: ME, place: "Tanner's Yard" },
  // This week
  ...shared("planning", [ME, "elio", "ines", "tobias"], { title: "Sprint planning", kind: "work", day: 7, from: "09:30", to: "11:00", place: "Room Alder", note: "Launch week" }),
  { id: "lunch7", title: "Lunch", kind: "personal", day: 7, from: "12:30", to: "13:15", who: ME, blocked: true },
  ...shared("crit", [ME, "ines", "sana"], { title: "Design critique", kind: "team", day: 7, from: "14:00", to: "15:30", place: "Studio", note: "Pricing page" }),
  { id: "call8", title: "Customer call", kind: "work", day: 8, from: "10:00", to: "11:00", who: ME, with: ["elio"], place: "Video call", note: "Lakehouse Hall" },
  { id: "focus8", title: "Focus time", kind: "work", day: 8, from: "13:00", to: "15:00", who: ME, blocked: true },
  { id: "copy8", title: "Launch copy due", kind: "deadline", day: 8, from: "16:30", to: "17:15", who: ME, note: "Hand over to Ines" },
  ...shared("roadmap", EVERYONE, { title: "Roadmap review", kind: "work", day: 9, from: "09:00", to: "11:00", place: "Room Birch", note: "Next quarter" }),
  { id: "budget9", title: "Budget check", kind: "work", day: 9, from: "14:30", to: "15:30", who: ME, with: ["elio"], place: "Video call" },
  { id: "yoga9", title: "Yoga", kind: "personal", day: 9, from: "17:30", to: "18:30", who: ME },
  // Today, for everyone
  ...shared("interview", [ME, "ines"], { title: "Interview, product designer", kind: "work", day: 10, from: "09:00", to: "10:15", place: "Video call", note: "Second round" }),
  { id: "pipeline", title: "Pipeline check", kind: "work", day: 10, from: "08:30", to: "10:00", who: "elio", note: "Warehouse refresh" },
  { id: "photos", title: "Brand photos", kind: "work", day: 10, from: "09:30", to: "11:15", who: "tobias", place: "Studio", note: "Launch set" },
  { id: "away", title: "Away", kind: "personal", day: 10, from: "08:00", to: "11:30", who: "sana", blocked: true },
  { id: "icons", title: "Icon set", kind: "work", day: 10, from: "10:30", to: "11:30", who: "ines", note: "Twelve left" },
  ...shared("standup", EVERYONE, { title: "Stand-up", kind: "work", day: 10, from: "11:30", to: "11:45" }),
  { id: "lunch-elio", title: "Lunch", kind: "personal", day: 10, from: "12:00", to: "12:45", who: "elio", blocked: true },
  ...shared("teamlunch", [ME, "ines", "tobias", "sana"], { title: "Team lunch", kind: "team", day: 10, from: "13:00", to: "14:00", place: "The Alder Table" }),
  { id: "dash", title: "Dashboard review", kind: "work", day: 10, from: "13:15", to: "14:15", who: "elio", note: "Finance page" },
  ...shared("portfolio", [ME, "ines", "tobias"], { title: "Portfolio review", kind: "work", day: 10, from: "14:30", to: "16:00", place: "Room Birch", note: "Three candidates" }),
  { id: "film", title: "Launch film edit", kind: "work", day: 10, from: "14:15", to: "16:45", who: "sana", place: "Edit suite", note: "Cut two" },
  ...shared("one", [ME, "elio"], { title: "One to one", kind: "work", day: 10, from: "16:30", to: "17:15" }),
  { id: "proofs", title: "Print proofs due", kind: "deadline", day: 10, from: "16:15", to: "17:00", who: "tobias", note: "To the printer" },
  { id: "travel", title: "Travel", kind: "personal", day: 10, from: "16:30", to: "17:30", who: "ines", blocked: true },
  // The rest of the week
  { id: "notes11", title: "Release notes", kind: "work", day: 11, from: "10:00", to: "11:30", who: ME, note: "Version 4.2" },
  ...shared("retro", EVERYONE, { title: "Retro", kind: "team", day: 11, from: "15:00", to: "16:00", place: "Room Alder" }),
  { id: "brunch12", title: "Brunch", kind: "personal", day: 12, from: "11:00", to: "12:30", who: ME },
  // Later this month
  { id: "plan14", title: "Planning", kind: "work", day: 14, from: "10:00", to: "11:30", who: ME, place: "Room Alder" },
  { id: "hair14", title: "Haircut", kind: "personal", day: 14, from: "16:00", to: "17:00", who: ME },
  { id: "inv15", title: "Invoices due", kind: "deadline", day: 15, from: "16:00", to: "16:45", who: ME },
  ...shared("offsite1", EVERYONE, { title: "Offsite, day one", kind: "team", day: 17, from: "09:00", to: "17:00", place: "Lakehouse Hall" }),
  ...shared("offsite2", EVERYONE, { title: "Offsite, day two", kind: "team", day: 18, from: "09:00", to: "15:00", place: "Lakehouse Hall" }),
  { id: "dinner19", title: "Dinner with friends", kind: "personal", day: 19, from: "17:45", to: "19:00", who: ME },
  { id: "yoga22", title: "Yoga", kind: "personal", day: 22, from: "08:00", to: "09:00", who: ME },
  { id: "report23", title: "Year-end report due", kind: "deadline", day: 23, from: "15:00", to: "16:00", who: ME },
  { id: "brunch26", title: "Brunch", kind: "personal", day: 26, from: "11:00", to: "12:30", who: ME },
  ...shared("kickoff", EVERYONE, { title: "Kickoff for January", kind: "work", day: 29, from: "09:00", to: "10:30", place: "Room Birch" }),
];

const at = (day: number, time: string) => { const [h, m] = time.split(":").map(Number); return new Date(2026, 11, day, h, m); };
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const iso = (day: number) => `2026-12-${String(day).padStart(2, "0")}`;
const clock = (time: string) => { const [h, m] = time.split(":").map(Number); return new Date(2026, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
const dayName = (day: number) => new Date(2026, 11, day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

const toBlock = (e: Item): ScheduleEvent => ({
  id: e.id, title: e.title, start: at(e.day, e.from), end: at(e.day, e.to), location: e.place, note: e.note,
  tone: kindOf(e.kind).tone, people: e.with?.map(nameOf), resource: e.who, blocked: e.blocked,
});

type View = "day" | "week" | "month";
const VIEWS: { id: View; label: string }[] = [{ id: "day", label: "Day" }, { id: "week", label: "Week" }, { id: "month", label: "Month" }];
const TITLES: Record<View, string> = { day: "The team's day", week: "Your week", month: "Your month" };
const STARTS = Array.from({ length: 22 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const LENGTHS = [{ id: "15", label: "15 minutes" }, { id: "30", label: "30 minutes" }, { id: "45", label: "45 minutes" }, { id: "60", label: "1 hour" }, { id: "90", label: "1 hour 30" }, { id: "120", label: "2 hours" }];

type Draft = { date: string; time: string; who: string; block: boolean };

function EventForm({ draft, onClose, onAdd }: { draft: Draft; onClose: () => void; onAdd: (event: Omit<Item, "id">) => void }) {
  const [block, setBlock] = useState(draft.block);
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState<CalendarDate | null>(parseDate(draft.date));
  const [time, setTime] = useState(draft.time);
  const [length, setLength] = useState("60");
  const [who, setWho] = useState(draft.who);
  const [kind, setKind] = useState<EventCategory>("work");
  const [place, setPlace] = useState("");
  const [tried, setTried] = useState(false);
  const clean = title.trim() || (block ? "Blocked" : "");
  const outside = !when || when.year !== 2026 || when.month !== 12;
  const submit = () => {
    setTried(true);
    if (!clean || outside) return;
    const end = new Date(at(when.day, time).getTime() + Number(length) * 60000);
    onAdd({ title: clean, kind: block ? "personal" : kind, day: when.day, from: time, to: hhmm(end), who, place: place.trim() || undefined, blocked: block || undefined });
    onClose();
  };
  return (
    <Dialog
      title={block ? "Block time" : "New event"}
      description={block ? "Held time shows as hatched and can't be booked." : "This is a sample, so no one is invited."}
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={submit}>{block ? "Block time" : "Add event"}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Seg label="What to add" fill value={block ? "block" : "event"} onChange={(v) => setBlock(v === "block")} items={[{ id: "event", label: "Event" }, { id: "block", label: "Block time" }]} />
        <Input label="Title" placeholder={block ? "Lunch, travel, focus time" : "What is happening?"} value={title} onChange={setTitle} isInvalid={tried && !clean} hint={tried && !clean ? "Enter a title." : undefined} autoFocus />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DatePickerField label="Day" value={when} onChange={setWhen} isInvalid={tried && outside} errorMessage="Pick a day in December 2026. The sample covers that month." />
          <Select label="For" selectedKey={who} onSelectionChange={(k) => k && setWho(String(k))}>
            {TEAM.map((t) => <SelectItem key={t.id} id={t.id}>{t.name}</SelectItem>)}
          </Select>
          <Select label="Starts" selectedKey={time} onSelectionChange={(k) => k && setTime(String(k))}>
            {STARTS.map((t) => <SelectItem key={t} id={t}>{clock(t)}</SelectItem>)}
          </Select>
          <Select label="Length" selectedKey={length} onSelectionChange={(k) => k && setLength(String(k))}>
            {LENGTHS.map((l) => <SelectItem key={l.id} id={l.id}>{l.label}</SelectItem>)}
          </Select>
        </div>
        {!block && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Kind" selectedKey={kind} onSelectionChange={(k) => k && setKind(String(k) as EventCategory)}>
              {KINDS.map((k) => <SelectItem key={k.id} id={k.id}>{k.label}</SelectItem>)}
            </Select>
            <Input label="Place" placeholder="Optional" value={place} onChange={setPlace} />
          </div>
        )}
      </div>
    </Dialog>
  );
}

export function CalendarPage() {
  const [items, setItems] = useState(START);
  // `?cal=day` or `?cal=month` opens on that view, for a link straight to it.
  const [view, setView] = useState<View>(() => { const v = new URLSearchParams(location.search).get("cal"); return v === "day" || v === "month" ? v : "week"; });
  const [date, setDate] = useState(() => new Date(2026, 11, 10));
  const [kind, setKind] = useState<"all" | EventCategory>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // The day of the month whose list is open, as an ISO date.
  const [day, setDay] = useState<string | null>(null);

  // The day shows everyone; the week and the month are your own.
  const mine = useMemo(() => items.filter((e) => e.who === ME), [items]);
  const shown = useMemo(() => (view === "day" ? items : mine).filter((e) => kind === "all" || e.kind === kind || e.blocked), [items, mine, view, kind]);
  const blocks = useMemo(() => shown.map(toBlock), [shown]);
  const month = useMemo<CalendarEvent[]>(() => shown.filter((e) => !e.blocked).map((e) => ({ id: e.id, title: e.title, date: iso(e.day), time: e.from, category: e.kind })), [shown]);
  // Count what is on screen: the day, the week around it, or the month.
  const count = useMemo(() => {
    if (date.getFullYear() !== 2026 || date.getMonth() !== 11) return 0;
    const first = view === "week" ? startOfWeek(new CalendarDate(2026, 12, date.getDate()), navigator.language) : null;
    const inWeek = (day: number) => { const d = new CalendarDate(2026, 12, day).compare(first!); return d >= 0 && d < 7; };
    return shown.filter((e) => !e.blocked && (view === "month" || (view === "day" ? e.day === date.getDate() : inWeek(e.day)))).length;
  }, [shown, view, date]);
  const picked = items.find((e) => e.id === open);
  const dayDate = day ? new Date(`${day}T00:00:00`) : null;
  const inSample = !!dayDate && dayDate.getFullYear() === 2026 && dayDate.getMonth() === 11;
  const dayItems = useMemo(
    () => (dayDate && inSample ? shown.filter((e) => e.day === dayDate.getDate()).sort((a, b) => a.from.localeCompare(b.from)) : []),
    [shown, day], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const start = (block: boolean, at?: { date: string; time: string; who?: string }) =>
    setDraft({ date: at?.date ?? iso(date.getMonth() === 11 && date.getFullYear() === 2026 ? date.getDate() : 10), time: at?.time ?? "10:00", who: at?.who ?? ME, block });

  return (
    <>
      <PageActions>
        <Button variant="secondary" leadingIcon={BanIcon} onPress={() => start(true)}>Block time</Button>
        <Button variant="primary" leadingIcon={PlusIcon} onPress={() => start(false)}>New event</Button>
      </PageActions>
      <Card variant="framed">
        <Head
          title={TITLES[view]}
          action={
            <>
              <Select aria-label="Kind of event" size="sm" className="w-36" selectedKey={kind} onSelectionChange={(k) => k && setKind(String(k) as "all" | EventCategory)}>
                <SelectItem id="all">All kinds</SelectItem>
                {KINDS.map((k) => <SelectItem key={k.id} id={k.id}>{k.label}</SelectItem>)}
              </Select>
              <Seg label="Calendar view" value={view} onChange={setView} items={VIEWS} />
            </>
          }
        >
          <span className="text-title-sm-strong tabular-nums text-fg">{count} {count === 1 ? "event" : "events"}</span>
        </Head>
        <CardPanel className="overflow-hidden p-0">
          {/* The month is shorter than the time grid: the panel eases between them. */}
          <SmoothHeight>
          {view === "month" ? (
            <MonthCalendar
              key={kind}
              variant="grid"
              showAgenda={false}
              events={month}
              defaultDate={TODAY}
              onSelectDate={(d) => { setDate(new Date(`${d}T00:00:00`)); setDay(d); }}
              className="rounded-none border-0 bg-transparent"
            />
          ) : (
            <Schedule
              aria-label={TITLES[view]}
              className="rounded-none border-0 bg-transparent"
              gridClassName="max-h-[calc(100dvh-16rem)] min-h-96"
              events={blocks}
              view={view}
              showViewSwitch={false}
              date={date}
              onDateChange={setDate}
              now={NOW}
              showNowLabel
              density="comfortable"
              appearance="card"
              selectedId={open ?? undefined}
              hourHeight={view === "day" ? 96 : 80}
              resources={RESOURCES}
              onEventPress={(e) => setOpen(e.id)}
              slotMenu={(slot) => (
                <Menu aria-label="Add to this time" onAction={(id) => start(id === "block", { date: iso(slot.start.getDate()), time: hhmm(slot.start), who: slot.resource })}>
                  <MenuItem id="event" icon={PlusIcon}>Add an event</MenuItem>
                  <MenuItem id="block" icon={BanIcon}>Block time</MenuItem>
                </Menu>
              )}
              onEventMove={(e, to) => {
                if (to.getMonth() !== 11 || to.getFullYear() !== 2026) return;
                const length = e.end.getTime() - e.start.getTime();
                setItems((list) => list.map((x) => (x.id === e.id ? { ...x, day: to.getDate(), from: hhmm(to), to: hhmm(new Date(to.getTime() + length)) } : x)));
                toast.success(`${e.title} moved to ${to.toLocaleDateString("en-US", { weekday: "short" })} at ${clock(hhmm(to))}`);
              }}
            />
          )}
          </SmoothHeight>
        </CardPanel>
      </Card>
      <Drawer placement="end" size="sm" isOpen={!!picked} onOpenChange={(o) => !o && setOpen(null)}>
        {picked && (
          <Dialog
            title={picked.title}
            description={picked.note}
            footer={({ close }) => (
              <>
                <Button variant="secondary" onPress={close}>Close</Button>
                <Button
                  variant="danger"
                  onPress={() => {
                    setItems((list) => list.filter((x) => x.id !== picked.id));
                    toast.success(`Event removed: ${picked.title}`);
                    close();
                  }}
                >
                  Remove event
                </Button>
              </>
            )}
          >
            <DescriptionList layout="stacked">
              <DescriptionItem term="Kind"><Chip variant="compact" color={kindOf(picked.kind).chip}>{kindOf(picked.kind).label}</Chip></DescriptionItem>
              <DescriptionItem term="When">{dayName(picked.day)}, {clock(picked.from)} to {clock(picked.to)}</DescriptionItem>
              <DescriptionItem term="Where">{picked.place ?? "No place set"}</DescriptionItem>
              <DescriptionItem term="Calendar">{nameOf(picked.who)}</DescriptionItem>
              <DescriptionItem term="With">
                {picked.with?.length ? (
                  <ul className="flex flex-col gap-2">
                    {picked.with.map((id) => (
                      <li key={id} className="flex items-center gap-2 text-body-sm text-fg">
                        <Avatar size="sm" initials={initials(nameOf(id))} alt={nameOf(id)} aria-hidden />
                        {nameOf(id)}
                      </li>
                    ))}
                  </ul>
                ) : "No one else"}
              </DescriptionItem>
            </DescriptionList>
          </Dialog>
        )}
      </Drawer>
      <Drawer placement="end" size="sm" isOpen={!!day} onOpenChange={(o) => !o && setDay(null)}>
        {dayDate && (
          <Dialog
            title={dayDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            description={dayItems.length ? `${dayItems.length} on your calendar${kind === "all" ? "" : `, ${kindOf(kind).label.toLowerCase()} only`}` : undefined}
            footer={({ close }) => (
              <>
                <Button variant="secondary" onPress={() => { setView("day"); close(); }}>See the day</Button>
                <Button variant="primary" leadingIcon={PlusIcon} isDisabled={!inSample} onPress={() => { close(); start(false, { date: day!, time: "10:00" }); }}>Add event</Button>
              </>
            )}
          >
            {dayItems.length === 0 ? (
              <EmptyState size="sm" icon={CalendarIcon} title="Nothing planned" description={inSample ? "This day is free. Add an event or block some time." : "The sample covers December 2026."} />
            ) : (
              <ul className="flex flex-col gap-3">
                {dayItems.map((e) => (
                  <li key={e.id} className="flex flex-col gap-2 rounded-lg border border-line p-3">
                    <div className="flex items-start gap-2">
                      <span className="min-w-0 flex-1 text-body-md-strong break-words text-fg">{e.title}</span>
                      <Chip variant="compact" color={e.blocked ? "gray" : kindOf(e.kind).chip}>{e.blocked ? "Blocked" : kindOf(e.kind).label}</Chip>
                    </div>
                    {e.note && <p className="text-body-sm text-fg-secondary">{e.note}</p>}
                    <p className="flex items-center gap-2 text-body-sm text-fg-secondary">
                      <ClockIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />
                      <span className="tabular-nums">{clock(e.from)} to {clock(e.to)}</span>
                    </p>
                    {e.place && (
                      <p className="flex min-w-0 items-center gap-2 text-body-sm text-fg-secondary">
                        <MapPinIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />
                        <span className="truncate" title={e.place}>{e.place}</span>
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      {e.with?.length ? (
                        <>
                          <span aria-hidden className="flex shrink-0 items-center *:not-first:-ms-1">
                            {e.with.slice(0, 4).map((id) => <Avatar key={id} size="xs" initials={initials(nameOf(id))} alt={nameOf(id)} />)}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-body-sm text-fg-secondary" title={e.with.map(nameOf).join(", ")}>With {e.with.map(nameOf).join(", ")}</span>
                        </>
                      ) : (
                        <span className="min-w-0 flex-1 text-body-sm text-fg-secondary">{e.blocked ? "Held time" : "Just you"}</span>
                      )}
                      {!e.blocked && <Button size="xs" variant="secondary" aria-label={`Details: ${e.title}`} onPress={() => { setDay(null); setOpen(e.id); }}>Details</Button>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Dialog>
        )}
      </Drawer>
      <Modal size="md" isOpen={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        {draft && (
          <EventForm
            draft={draft}
            onClose={() => setDraft(null)}
            onAdd={(event) => {
              setItems((list) => [...list, { id: `n${list.length}`, ...event }]);
              toast.success(event.blocked ? `Time blocked: ${event.title}` : `Event added: ${event.title}`);
            }}
          />
        )}
      </Modal>
    </>
  );
}
