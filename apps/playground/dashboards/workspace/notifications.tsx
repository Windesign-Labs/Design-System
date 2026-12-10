import { useState } from "react";
import { Button, Checkbox, Select, SelectItem, Switch, cx } from "@agenticuix/react";
import { Row, Section, sample } from "./kit";

/* Notifications: what the workspace tells you about, and where it says it. */

const WAYS = ["Email", "Push", "Team chat"] as const;
type Way = (typeof WAYS)[number];
const GROUPS: { name: string; events: { id: string; label: string; note: string; on: Way[] }[] }[] = [
  { name: "Workspace", events: [
    { id: "joined", label: "Someone joins", note: "A new member accepts an invite.", on: ["Email"] },
    { id: "mention", label: "You are mentioned", note: "In a ticket, a chat or a comment.", on: ["Email", "Push", "Team chat"] },
    { id: "digest", label: "Weekly summary", note: "What moved, every Monday morning.", on: ["Email"] },
  ] },
  { name: "Billing", events: [
    { id: "invoice", label: "A new invoice", note: "On the first of each month.", on: ["Email"] },
    { id: "failed", label: "A payment fails", note: "So someone can fix the card in time.", on: ["Email", "Push"] },
    { id: "credits", label: "Credits run low", note: "Fewer than 500 left in the cycle.", on: ["Email", "Team chat"] },
  ] },
  { name: "Projects", events: [
    { id: "assigned", label: "A ticket is given to you", note: "Or handed back for changes.", on: ["Push", "Team chat"] },
    { id: "due", label: "A deadline is close", note: "One working day before it is due.", on: ["Email", "Push"] },
    { id: "done", label: "An automation finishes", note: "With a link to what it made.", on: ["Team chat"] },
  ] },
  { name: "Security", events: [
    { id: "signin", label: "A new device signs in", note: "With where and when.", on: ["Email", "Push"] },
    { id: "role", label: "A role changes", note: "Someone becomes an admin or stops being one.", on: ["Email"] },
  ] },
];
const DEFAULTS = new Set(GROUPS.flatMap((g) => g.events.flatMap((e) => e.on.map((w) => `${e.id}:${w}`))));
const TOTAL = GROUPS.reduce((n, g) => n + g.events.length, 0) * WAYS.length;
const HOURS = ["18:00", "19:00", "20:00", "21:00", "22:00"];
const MORNINGS = ["06:00", "07:00", "08:00", "09:00"];
const CHANNELS = ["#cedar-updates", "#launch-week", "#ops"];

export function Notifications() {
  const [on, setOn] = useState<Set<string>>(new Set(DEFAULTS));
  const [quiet, setQuiet] = useState(true);
  const [from, setFrom] = useState("20:00");
  const [until, setUntil] = useState("08:00");
  const [channel, setChannel] = useState(CHANNELS[0]!);
  const changed = on.size !== DEFAULTS.size || [...on].some((k) => !DEFAULTS.has(k));
  const flip = (key: string, yes: boolean) => setOn((s) => { const n = new Set(s); if (yes) n.add(key); else n.delete(key); return n; });
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section
        title="What to tell you"
        note="Pick where each kind of news should reach you."
        action={<><span className="text-body-sm tabular-nums text-fg-secondary" aria-live="polite">{on.size} of {TOTAL} turned on</span><Button variant="secondary" size="sm" isDisabled={!changed} onPress={() => { setOn(new Set(DEFAULTS)); sample("Notifications set back to the defaults"); }}>Reset to defaults</Button></>}
        panelClassName="px-4 pb-1"
      >
        <div className="flex flex-col">
          {GROUPS.map((group, gi) => (
            <div key={group.name} role="group" aria-label={group.name} className="flex flex-col">
              <div className={cx("flex items-center gap-2 py-3", gi > 0 && "border-t border-line")}>
                <h3 className="min-w-0 flex-1 text-caption-strong tracking-wide text-fg-tertiary uppercase">{group.name}</h3>
                {gi === 0 && WAYS.map((w) => <span key={w} aria-hidden className="w-14 shrink-0 text-center text-caption text-fg-secondary sm:w-20">{w === "Team chat" ? "Chat" : w}</span>)}
              </div>
              {group.events.map((e) => (
                <div key={e.id} className="flex items-center gap-2 border-t border-line py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-body-md-strong text-fg">{e.label}</span>
                    <span className="text-body-sm text-pretty text-fg-secondary">{e.note}</span>
                  </div>
                  {WAYS.map((w) => <span key={w} className="flex w-14 shrink-0 justify-center sm:w-20"><Checkbox aria-label={`${e.label}, by ${w.toLowerCase()}`} isSelected={on.has(`${e.id}:${w}`)} onChange={(yes) => flip(`${e.id}:${w}`, yes)} /></span>)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Where it goes" note="The places each way of telling you leads to.">
        <Row label="Email" note="tara.iyer@cedar.example"><Button variant="secondary" size="sm" onPress={() => sample("A test email is on its way")}>Send a test</Button></Row>
        <Row label="Push" note="2 devices: a laptop and a phone."><Button variant="secondary" size="sm" onPress={() => sample("A test notification is on its way")}>Send a test</Button></Row>
        <Row label="Team chat" note="The channel workspace news is posted in.">
          <Select aria-label="Team chat channel" size="sm" className="w-48" selectedKey={channel} onSelectionChange={(k) => k && setChannel(String(k))}>{CHANNELS.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
        </Row>
      </Section>
      <Section title="Quiet hours" note="Push and chat wait until morning. Email is never held back.">
        <Row label="Hold notifications overnight" note={quiet ? `Nothing between ${from} and ${until}, your time.` : "Notifications arrive at any hour."}><Switch aria-label="Hold notifications overnight" isSelected={quiet} onChange={setQuiet} /></Row>
        <Row label="From and until" note="Applies every day, weekends too.">
          <Select aria-label="Quiet from" size="sm" className="w-28" isDisabled={!quiet} selectedKey={from} onSelectionChange={(k) => k && setFrom(String(k))}>{HOURS.map((h) => <SelectItem key={h} id={h}>{h}</SelectItem>)}</Select>
          <Select aria-label="Quiet until" size="sm" className="w-28" isDisabled={!quiet} selectedKey={until} onSelectionChange={(k) => k && setUntil(String(k))}>{MORNINGS.map((h) => <SelectItem key={h} id={h}>{h}</SelectItem>)}</Select>
        </Row>
      </Section>
    </div>
  );
}
