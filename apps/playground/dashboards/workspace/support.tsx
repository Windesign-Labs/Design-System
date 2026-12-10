import { useMemo, useState } from "react";
import {
  ChatIcon, CheckCircleIcon, ClockIcon, HeadphonesIcon, InboxIcon, MailIcon, PhoneIcon, PlusIcon, ThumbUpIcon,
  Accordion, AccordionItem, Button, Chip, DescriptionItem, DescriptionList, Dialog, Drawer, Input, Modal, Select, SelectItem, StatusDot, Textarea, Timeline, TimelineItem,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { KpiRow, PageActions, Row, Section, sample } from "./kit";
import { CELL, Listing, TwoLine } from "./listing";
import type { ListColumn, ListFilter } from "./listing";

/* Support: the questions this team has asked, and the ways to ask another. */

const STATES = ["Open", "Waiting on you", "Solved"] as const;
type State = (typeof STATES)[number];
const STATE_COLOR: Record<State, ChipColor> = { Open: "blue", "Waiting on you": "yellow", Solved: "lime" };
const TOPICS = ["Billing", "Sign-in", "Automations", "Integrations", "Something else"] as const;
type Request = { id: string; ref: string; subject: string; topic: string; state: State; updated: string; order: number; by: string };
const SUBJECTS: [string, (typeof TOPICS)[number], State][] = [
  ["December payment was declined", "Billing", "Waiting on you"],
  ["Weekly summary arrives twice", "Automations", "Open"],
  ["Calendar events are an hour late", "Integrations", "Open"],
  ["Guest cannot open a shared board", "Sign-in", "Open"],
  ["Move the workspace to yearly billing", "Billing", "Solved"],
  ["Recovery codes did not download", "Sign-in", "Solved"],
  ["Automation stops after 50 tickets", "Automations", "Solved"],
  ["Add a second billing contact", "Billing", "Solved"],
  ["Chat replies are not posted back", "Integrations", "Solved"],
  ["Export every invoice from 2025", "Billing", "Solved"],
  ["Rename a project without losing links", "Something else", "Solved"],
  ["Two-step sign-in for the whole team", "Sign-in", "Solved"],
  ["Design previews show an old frame", "Integrations", "Solved"],
  ["Limit who can make automations", "Automations", "Solved"],
  ["Change the workspace address", "Something else", "Solved"],
];
const WHEN = ["12 minutes ago", "2 hours ago", "Yesterday", "2 days ago", "Dec 3", "Dec 1", "Nov 27", "Nov 24", "Nov 19", "Nov 15", "Nov 11", "Nov 6", "Nov 2", "Oct 28", "Oct 21"];
const BY = ["Tara Iyer", "Jonas Weber", "Amara Nwosu", "Leila Haddad"];
const REQUESTS: Request[] = SUBJECTS.map(([subject, topic, state], i) => ({ id: `r${i}`, ref: `SUP-${2418 - i * 7}`, subject, topic, state, updated: WHEN[i]!, order: i, by: BY[i % BY.length]! }));
const FILTERS: ListFilter<Request>[] = [
  { id: "state", label: "Status", all: "All statuses", options: STATES, pick: (r) => r.state },
  { id: "topic", label: "Topic", all: "All topics", options: TOPICS, pick: (r) => r.topic },
];
const FAQ = [
  ["How do I add more seats?", "Open Billing and choose Change plan, or invite people from People. Seats are added as invites are accepted and the next invoice shows the difference."],
  ["Can a guest see billing?", "No. Guests see only the projects they are invited to. Admins and the owner see billing."],
  ["What happens when credits run out?", "Agents pause until the next cycle. Turn on automatic top-up in Billing to buy 5,000 more when fewer than 500 are left."],
  ["How do I export my data?", "Ask for an export from Company. You get an email with a link to a zip of every project, chat and invoice."],
];

function RequestForm({ onClose, onAdd }: { onClose: () => void; onAdd: (subject: string, topic: string) => void }) {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [text, setText] = useState("");
  const [tried, setTried] = useState(false);
  const clean = subject.trim();
  return (
    <Dialog
      title="New request"
      description="Someone from support answers by email, usually within four working hours."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (!clean || !text.trim()) return; onAdd(clean, topic); onClose(); }}>Send request</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Input label="Subject" value={subject} onChange={setSubject} isInvalid={tried && !clean} hint={tried && !clean ? "Say what the request is about in a few words." : undefined} autoFocus />
        <Select label="Topic" selectedKey={topic} onSelectionChange={(k) => k && setTopic(String(k))}>{TOPICS.map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}</Select>
        <Textarea label="What happened" rows={4} value={text} onChange={setText} isInvalid={tried && !text.trim()} hint={tried && !text.trim() ? "Tell us what you did and what you saw." : "What you did, what you expected and what you saw."} />
      </div>
    </Dialog>
  );
}

export function Support() {
  const [requests, setRequests] = useState(REQUESTS);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const current = requests.find((r) => r.id === open);
  const count = (s: State) => requests.filter((r) => r.state === s).length;
  const solve = (id: string) => { setRequests((list) => list.map((r) => (r.id === id ? { ...r, state: "Solved", updated: "Just now", order: -1 } : r))); sample("Request marked as solved"); };
  const columns: ListColumn<Request>[] = useMemo(() => [
    { id: "subject", label: "Request", rowHeader: true, sort: (a, b) => a.subject.localeCompare(b.subject), text: (r) => r.subject, cell: (r) => <TwoLine title={r.subject} note={`${r.ref}, asked by ${r.by}`} /> },
    { id: "topic", label: "Topic", width: "w-36", text: (r) => r.topic, cell: (r) => <span className={CELL}>{r.topic}</span> },
    { id: "state", label: "Status", width: "w-40", text: (r) => r.state, cell: (r) => <Chip variant="compact" color={STATE_COLOR[r.state]}>{r.state}</Chip> },
    { id: "updated", label: "Last reply", width: "w-36", sort: (a, b) => b.order - a.order, text: (r) => r.updated, cell: (r) => <span className={CELL}>{r.updated}</span> },
    { id: "actions", label: "Actions", width: "w-24", cell: (r) => <Button variant="secondary" size="xs" aria-label={`Open ${r.ref}: ${r.subject}`} onPress={() => setOpen(r.id)}>Open</Button> },
  ], []);
  return (
    <div className="flex flex-col gap-5">
      <PageActions>
        <Button leadingIcon={PlusIcon} onPress={() => setAdding(true)}>New request</Button>
      </PageActions>
      <KpiRow items={[
        { label: "Open requests", value: count("Open"), note: "being worked on", icon: InboxIcon, series: 4 },
        { label: "Waiting on you", value: count("Waiting on you"), note: "need a reply", icon: ClockIcon, series: 2 },
        { label: "Solved this month", value: count("Solved"), change: 9.1, icon: CheckCircleIcon, series: 1 },
        { label: "Satisfaction", value: 0.96, options: { style: "percent" }, change: 2.0, icon: ThumbUpIcon, series: 3 },
      ]} />
      <Listing title="Requests" label="Support requests" noun={["request", "requests"]} rows={requests} columns={columns} filters={FILTERS} search={(r) => `${r.subject} ${r.ref}`} size={8} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Contact support" note="Working days, 09:00 to 18:00 Alderwick time.">
          <Row label={<span className="flex items-center gap-2"><ChatIcon aria-hidden className="size-4 text-icon-secondary" />Live chat</span>} note={<span className="flex items-center gap-1.5"><StatusDot color="green" aria-hidden />Online now, about 2 minutes to a reply</span>}><Button size="sm" onPress={() => sample("A chat with support would open here")}>Start a chat</Button></Row>
          <Row label={<span className="flex items-center gap-2"><MailIcon aria-hidden className="size-4 text-icon-secondary" />Email</span>} note="help@cedar.example, answered within four working hours."><Button variant="secondary" size="sm" onPress={() => setAdding(true)}>Write to us</Button></Row>
          <Row label={<span className="flex items-center gap-2"><PhoneIcon aria-hidden className="size-4 text-icon-secondary" />A call back</span>} note="For billing and sign-in problems on the Team plan and up."><Button variant="secondary" size="sm" onPress={() => sample("We would ask for a number and a time")}>Ask for a call</Button></Row>
          <Row label={<span className="flex items-center gap-2"><HeadphonesIcon aria-hidden className="size-4 text-icon-secondary" />Your contact</span>} note="Scale plans get a named person. You are on Team."><Chip variant="compact" color="gray">Not on this plan</Chip></Row>
        </Section>
        <Section title="Asked often" panelClassName="px-4 py-1">
          <Accordion>
            {FAQ.map(([q, a], i) => <AccordionItem key={q} id={`faq${i}`} title={q}><p className="text-body-sm text-pretty text-fg-secondary">{a}</p></AccordionItem>)}
          </Accordion>
        </Section>
      </div>
      <Drawer placement="end" size="sm" isOpen={!!current} onOpenChange={(o) => !o && setOpen(null)}>
        {current && (
          <Dialog
            title={current.subject}
            description={`${current.ref}, ${current.topic}`}
            footer={({ close }) => <>{current.state !== "Solved" && <Button variant="secondary" onPress={() => { solve(current.id); close(); }}>Mark as solved</Button>}<Button onPress={close}>Done</Button></>}
          >
            <div className="flex flex-col gap-5">
              <DescriptionList layout="inline">
                <DescriptionItem term="Status"><Chip variant="compact" color={STATE_COLOR[current.state]}>{current.state}</Chip></DescriptionItem>
                <DescriptionItem term="Asked by">{current.by}</DescriptionItem>
                <DescriptionItem term="Last reply">{current.updated}</DescriptionItem>
              </DescriptionList>
              <Timeline>
                <TimelineItem title={`${current.by} opened the request`} time="Day 1, 10:04">The team described what happened and attached a screenshot.</TimelineItem>
                <TimelineItem title="Support replied" time="Day 1, 11:32">Imani from support asked which browser and which project it happens in.</TimelineItem>
                <TimelineItem title={current.state === "Solved" ? "Marked as solved" : current.state === "Waiting on you" ? "Waiting on your reply" : "Being looked into"} time={current.updated} tone={current.state === "Solved" ? "success" : undefined}>{current.state === "Solved" ? "The fix was confirmed by the team." : current.state === "Waiting on you" ? "Support needs one more detail before they can go on." : "An engineer is reproducing the problem."}</TimelineItem>
              </Timeline>
            </div>
          </Dialog>
        )}
      </Drawer>
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <RequestForm onClose={() => setAdding(false)} onAdd={(subject, topic) => { setRequests((list) => [{ id: `r${list.length}`, ref: `SUP-${2425 + list.length}`, subject, topic, state: "Open", updated: "Just now", order: -1, by: "Tara Iyer" }, ...list]); sample("Request sent to support"); }} />
      </Modal>
    </div>
  );
}
