import { useState } from "react";
import {
  BoltIcon, CalendarCheckIcon, FileTextIcon, InboxIcon, PlayIcon, PlusIcon, ReceiptIcon, RepeatIcon, TrashIcon,
  Button, Chip, Dialog, IconButton, Input, Modal, Select, SelectItem, Switch, Textarea, Timeline, TimelineItem,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { PageActions, Section, sample } from "./kit";
import { Tile } from "./parts";

/* Automations: jobs the agent does on a schedule or when something happens. */

const TRIGGERS = ["Every weekday at 09:00", "Every Monday at 08:00", "On the first of the month", "When a ticket is created", "When a payment fails", "When someone joins"] as const;
const ICONS: Record<string, IconComponent> = { "Every weekday at 09:00": RepeatIcon, "Every Monday at 08:00": CalendarCheckIcon, "On the first of the month": ReceiptIcon, "When a ticket is created": InboxIcon, "When a payment fails": BoltIcon, "When someone joins": FileTextIcon };
type Job = { id: string; name: string; trigger: string; does: string; last: string; on: boolean };
const JOBS: Job[] = [
  { id: "a1", name: "Morning summary", trigger: "Every weekday at 09:00", does: "Read yesterday's tickets and numbers and post five lines to the team channel.", last: "Ran today at 09:00", on: true },
  { id: "a2", name: "Weekly report", trigger: "Every Monday at 08:00", does: "Write the weekly report from the Home charts and email it to the admins.", last: "Ran on Monday at 08:00", on: true },
  { id: "a3", name: "Sort new tickets", trigger: "When a ticket is created", does: "Read the ticket, set a priority and a project, and suggest who should take it.", last: "Ran 12 minutes ago", on: true },
  { id: "a4", name: "Chase a failed payment", trigger: "When a payment fails", does: "Tell the billing contact, try the card again after two days, and log both.", last: "Ran on December 1", on: true },
  { id: "a5", name: "Welcome a new member", trigger: "When someone joins", does: "Send a welcome note with the three projects they were added to.", last: "Ran on November 28", on: false },
  { id: "a6", name: "Close the month", trigger: "On the first of the month", does: "Check invoices against transactions and list anything that does not match.", last: "Ran on December 1", on: false },
];
const RUNS = [
  { title: "Sort new tickets", time: "12 minutes ago", note: "CDR-482 set to high priority and given to Onboarding.", ok: true },
  { title: "Morning summary", time: "Today, 09:00", note: "Posted five lines to #cedar-updates.", ok: true },
  { title: "Sort new tickets", time: "Yesterday, 16:41", note: "CDR-481 set to low priority, no owner suggested.", ok: true },
  { title: "Weekly report", time: "Monday, 08:00", note: "Sent to 4 admins.", ok: true },
  { title: "Chase a failed payment", time: "December 3", note: "The card was declined again. The billing contact was told.", ok: false },
];

function JobForm({ onClose, onAdd }: { onClose: () => void; onAdd: (j: Pick<Job, "name" | "trigger" | "does">) => void }) {
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState<string>(TRIGGERS[0]);
  const [does, setDoes] = useState("");
  const [tried, setTried] = useState(false);
  const clean = name.trim(), job = does.trim();
  return (
    <Dialog
      title="New automation"
      description="Say when it should run and what the agent should do, in your own words."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (!clean || !job) return; onAdd({ name: clean, trigger, does: job }); onClose(); }}>Create automation</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Input label="Name" value={name} onChange={setName} isInvalid={tried && !clean} hint={tried && !clean ? "Give the automation a name." : undefined} autoFocus />
        <Select label="When" selectedKey={trigger} onSelectionChange={(k) => k && setTrigger(String(k))}>{TRIGGERS.map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}</Select>
        <Textarea label="What the agent should do" rows={4} value={does} onChange={setDoes} isInvalid={tried && !job} hint={tried && !job ? "Describe the job in a sentence or two." : "For example: read new tickets and post the urgent ones to the team channel."} />
      </div>
    </Dialog>
  );
}

export function Automations() {
  const [jobs, setJobs] = useState(JOBS);
  const [adding, setAdding] = useState(false);
  const live = jobs.filter((j) => j.on).length;
  const patch = (id: string, change: Partial<Job>) => setJobs((list) => list.map((j) => (j.id === id ? { ...j, ...change } : j)));
  return (
    <div className="mx-auto grid w-full max-w-384 gap-5 lg:grid-cols-3">
      <PageActions>
        <Button leadingIcon={PlusIcon} onPress={() => setAdding(true)}>New automation</Button>
      </PageActions>
      <Section className="lg:col-span-2" title="Automations" note={`${live} of ${jobs.length} are turned on.`}>
        {jobs.length === 0 && <p className="py-10 text-center text-body-sm text-fg-secondary">No automations yet. Create one to hand a repeating job to the agent.</p>}
        {jobs.map((j) => (
          <div key={j.id} className="flex animate-reveal flex-wrap items-center gap-x-4 gap-y-3 border-line py-4 not-first:border-t">
            <Tile icon={ICONS[j.trigger] ?? BoltIcon} series={4} soft={!j.on} />
            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h3 className="truncate text-body-md-strong text-fg">{j.name}</h3>
                <Chip variant="compact" color={j.on ? "lime" : "gray"}>{j.on ? "On" : "Off"}</Chip>
              </div>
              <p className="text-body-sm text-pretty text-fg-secondary">{j.does}</p>
              <p className="text-caption text-fg-tertiary">{j.trigger}. {j.last}.</p>
            </div>
            <span className="flex shrink-0 items-center gap-1">
              <Switch aria-label={`${j.name}, turned ${j.on ? "on" : "off"}`} isSelected={j.on} onChange={(on) => patch(j.id, { on })} />
              <IconButton variant="ghost" size="sm" icon={PlayIcon} aria-label={`Run ${j.name} now`} tooltip="Run now" onClick={() => { patch(j.id, { last: "Ran just now" }); sample(`${j.name} ran once`); }} />
              <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Delete ${j.name}`} tooltip="Delete" onClick={() => { setJobs((list) => list.filter((x) => x.id !== j.id)); sample(`${j.name} deleted`); }} />
            </span>
          </div>
        ))}
      </Section>
      <Section title="Recent runs" note="The last five, newest first." panelClassName="p-4">
        <Timeline>
          {RUNS.map((r) => <TimelineItem key={`${r.title}${r.time}`} title={r.title} time={r.time} tone={r.ok ? "success" : "danger"}>{r.note}</TimelineItem>)}
        </Timeline>
      </Section>
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <JobForm onClose={() => setAdding(false)} onAdd={(j) => { setJobs((list) => [{ ...j, id: `new${list.length}`, last: "Has not run yet", on: true }, ...list]); sample(`${j.name} created and turned on`); }} />
      </Modal>
    </div>
  );
}
