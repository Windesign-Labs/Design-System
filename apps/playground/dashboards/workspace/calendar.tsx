import { useState } from "react";
import { parseDate } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { PlusIcon, Button, Card, CardPanel, DatePickerField, Dialog, Input, Modal, MonthCalendar, Select, SelectItem, toast } from "@agenticuix/react";
import type { CalendarEvent, EventCategory } from "@agenticuix/react";
import { PageActions } from "./kit";

/* The team's month: events as pills in each day, and the chosen day's agenda under the grid. */

const TODAY = "2026-12-10";
const day = (d: number) => `2026-12-${String(d).padStart(2, "0")}`;
const START: CalendarEvent[] = [
  { id: "e1", title: "Coffee with new hires", date: day(1), time: "09:30", category: "team" },
  { id: "e2", title: "Payday", date: day(1), category: "personal" },
  { id: "e3", title: "Stand-up", date: day(3), time: "11:30", category: "work" },
  { id: "e4", title: "One to one", date: day(3), time: "16:30", category: "work" },
  { id: "e5", title: "Gym", date: day(4), time: "07:00", category: "personal" },
  { id: "e6", title: "Game night", date: day(5), time: "19:00", category: "team" },
  { id: "e7", title: "Launch copy due", date: day(8), category: "deadline" },
  { id: "e8", title: "Stand-up", date: TODAY, time: "11:30", category: "work" },
  { id: "e9", title: "Team lunch", date: TODAY, time: "13:00", category: "team" },
  { id: "e10", title: "Portfolio review", date: TODAY, time: "14:30", category: "work" },
  { id: "e11", title: "One to one", date: TODAY, time: "16:30", category: "work" },
  { id: "e12", title: "Retro", date: day(11), time: "15:00", category: "team" },
  { id: "e13", title: "Planning", date: day(14), time: "10:00", category: "work" },
  { id: "e14", title: "Haircut", date: day(14), time: "16:00", category: "personal" },
  { id: "e15", title: "Invoices due", date: day(15), category: "deadline" },
  { id: "e16", title: "Offsite, day one", date: day(17), time: "09:00", category: "team" },
  { id: "e17", title: "Offsite, day two", date: day(18), time: "09:00", category: "team" },
  { id: "e18", title: "Dinner with friends", date: day(19), time: "19:15", category: "personal" },
  { id: "e19", title: "Yoga", date: day(22), time: "07:30", category: "personal" },
  { id: "e20", title: "Year-end report due", date: day(23), category: "deadline" },
  { id: "e21", title: "Brunch", date: day(26), time: "11:00", category: "personal" },
  { id: "e22", title: "Kickoff for January", date: day(29), time: "09:00", category: "work" },
];
const KINDS: { id: EventCategory; label: string }[] = [
  { id: "work", label: "Work" },
  { id: "team", label: "Team" },
  { id: "deadline", label: "Deadline" },
  { id: "personal", label: "Personal" },
];

function EventForm({ date, onClose, onAdd }: { date: string; onClose: () => void; onAdd: (event: Omit<CalendarEvent, "id">) => void }) {
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState<CalendarDate | null>(parseDate(date));
  const [time, setTime] = useState("10:00");
  const [kind, setKind] = useState<EventCategory>("work");
  const [tried, setTried] = useState(false);
  const clean = title.trim();
  const submit = () => {
    setTried(true);
    if (!clean || !when) return;
    onAdd({ title: clean, date: when.toString(), time: time === "all" ? undefined : time, category: kind });
    onClose();
  };
  return (
    <Dialog
      title="New event"
      description="This is a sample, so no one is invited."
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={submit}>Add event</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input label="Title" placeholder="What is happening?" value={title} onChange={setTitle} isInvalid={tried && !clean} hint={tried && !clean ? "Enter a title." : undefined} autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <DatePickerField label="Day" value={when} onChange={setWhen} />
          <Select label="Starts" selectedKey={time} onSelectionChange={(k) => k && setTime(String(k))}>
            <SelectItem id="all">All day</SelectItem>
            {["08:00", "09:00", "10:00", "11:30", "13:00", "14:30", "16:00", "18:00"].map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
          </Select>
        </div>
        <Select label="Kind" selectedKey={kind} onSelectionChange={(k) => k && setKind(String(k) as EventCategory)}>
          {KINDS.map((k) => <SelectItem key={k.id} id={k.id}>{k.label}</SelectItem>)}
        </Select>
      </div>
    </Dialog>
  );
}

export function CalendarPage() {
  const [events, setEvents] = useState(START);
  const [picked, setPicked] = useState(TODAY);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageActions>
        <Button variant="primary" leadingIcon={PlusIcon} onPress={() => setAdding(true)}>New event</Button>
      </PageActions>
      <Card variant="framed">
        <CardPanel className="p-3 sm:p-4">
          <MonthCalendar events={events} defaultDate={TODAY} onSelectDate={(d) => setPicked(String(d))} />
        </CardPanel>
      </Card>
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <EventForm
          key={picked}
          date={picked}
          onClose={() => setAdding(false)}
          onAdd={(event) => {
            setEvents((list) => [...list, { id: `n${list.length}`, ...event }]);
            toast.success(`Event added: ${event.title}`);
          }}
        />
      </Modal>
    </>
  );
}
