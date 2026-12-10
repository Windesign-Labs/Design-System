import { useState } from "react";
import { PlusIcon, TrashIcon, Button, IconButton, Input, Select, SelectItem, Switch, Textarea } from "@agenticuix/react";
import { Row, Section, Seg, sample } from "./kit";

/* Customize: how the agent answers this team, and what it may do without asking. */

const MODELS = ["Balanced", "Fast", "Deep reasoning"];
const LENGTHS = [{ id: "brief", label: "Brief" }, { id: "balanced", label: "Balanced" }, { id: "detailed", label: "Detailed" }] as const;
const MAY = [
  { id: "read", label: "Read projects and numbers", note: "Tickets, charts, invoices and the calendar.", on: true },
  { id: "tickets", label: "Create and move tickets", note: "Without asking each time.", on: true },
  { id: "send", label: "Send messages for you", note: "Email and team chat. Off means it shows you a draft first.", on: false },
  { id: "spend", label: "Spend more than 500 credits on one job", note: "Off means it stops and asks.", on: false },
];
const START = { about: "Cedar is a team of 18 that builds planning software for small studios. We write in plain English, keep updates short, and work Monday to Thursday in the office.", length: "balanced" as (typeof LENGTHS)[number]["id"], model: "Balanced", may: Object.fromEntries(MAY.map((m) => [m.id, m.on])) as Record<string, boolean>, starters: ["Summarise this week's numbers for the team update", "Draft a reply to the open support requests", "Turn the launch checklist into tickets"] };
const LIMIT = 600;

export function Customize() {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [next, setNext] = useState("");
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const over = draft.about.length > LIMIT;
  const add = () => { const text = next.trim(); if (!text || draft.starters.includes(text)) return; setDraft((d) => ({ ...d, starters: [...d.starters, text] })); setNext(""); };
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section title="About your team" note="The agent reads this before every job, so it does not have to be told twice." panelClassName="p-4">
        <Textarea aria-label="About your team" rows={4} value={draft.about} onChange={(about) => setDraft({ ...draft, about })} isInvalid={over} hint={over ? `Shorten this by ${draft.about.length - LIMIT} characters.` : `${draft.about.length} of ${LIMIT} characters.`} />
      </Section>
      <Section title="How it answers">
        <Row label="Length of answers" note="Brief is a few lines. Detailed explains each step."><Seg label="Length of answers" value={draft.length} onChange={(length) => setDraft({ ...draft, length })} items={LENGTHS} /></Row>
        <Row label="Model for new chats" note="Each chat can still pick its own."><Select aria-label="Model for new chats" size="sm" className="w-44" selectedKey={draft.model} onSelectionChange={(k) => k && setDraft({ ...draft, model: String(k) })}>{MODELS.map((m) => <SelectItem key={m} id={m}>{m}</SelectItem>)}</Select></Row>
      </Section>
      <Section title="What it may do" note="Anything turned off here, the agent asks about first.">
        {MAY.map((m) => <Row key={m.id} label={m.label} note={m.note}><Switch aria-label={m.label} isSelected={draft.may[m.id]} onChange={(on) => setDraft({ ...draft, may: { ...draft.may, [m.id]: on } })} /></Row>)}
      </Section>
      <Section title="Starters" note="Shown under the box on a new chat." footer={<><span className="text-caption text-fg-tertiary" aria-live="polite">{dirty ? "You have changes that are not saved." : "Everything is saved."}</span><span className="flex gap-2"><Button variant="secondary" size="sm" isDisabled={!dirty} onPress={() => setDraft(saved)}>Discard</Button><Button size="sm" isDisabled={!dirty || over} onPress={() => { setSaved(draft); sample("Agent settings saved"); }}>Save changes</Button></span></>}>
        {draft.starters.map((s) => <Row key={s} label={<span className="font-normal">{s}</span>}><IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove the starter: ${s}`} tooltip="Remove" onClick={() => setDraft({ ...draft, starters: draft.starters.filter((x) => x !== s) })} /></Row>)}
        <form className="flex items-end gap-2 border-line py-3.5 not-first:border-t" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <Input aria-label="A new starter" placeholder="Add a starter, like: Plan next week's standups" value={next} onChange={setNext} className="min-w-0 flex-1" />
          <Button type="submit" variant="secondary" leadingIcon={PlusIcon} isDisabled={!next.trim()}>Add</Button>
        </form>
      </Section>
    </div>
  );
}
