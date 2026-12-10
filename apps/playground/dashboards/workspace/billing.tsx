import { useState } from "react";
import {
  CheckIcon, CreditCardIcon, DownloadIcon, PlusIcon,
  Alert, Button, Chip, Dialog, IconButton, Input, Meter, Modal, ProgressBar, Radio, RadioGroup, Switch, cx,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { TEAM } from "./data";
import { Facts, PageActions, Row, Section, Seg, sample } from "./kit";
import { CELL, Listing } from "./listing";
import type { ListColumn, ListFilter } from "./listing";
import { SCALE, money, num, swapClass, useSwap } from "./parts";

/* Billing: the plan, what the next invoice will be, what was used, and every invoice so far. */

const PLANS = [
  { id: "starter", name: "Starter", price: 0, note: "3 projects, 2 seats" },
  { id: "team", name: "Team", price: 24, note: "Unlimited projects, automations, 20 seats" },
  { id: "scale", name: "Scale", price: 60, note: "Everything in Team, single sign-on, a named contact" },
] as const;
type PlanId = (typeof PLANS)[number]["id"];
const INCLUDED = ["Unlimited projects and boards", "10,000 agent credits each cycle", "Automations and scheduled reports", "Help by chat on working days"];
const SEATS = 18;
const cents = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(n);

function PlanForm({ plan, onClose, onPick }: { plan: PlanId; onClose: () => void; onPick: (id: PlanId) => void }) {
  const [next, setNext] = useState<PlanId>(plan);
  return (
    <Dialog
      title="Change plan"
      description="The new price starts with the next cycle. Nothing is charged today."
      footer={<><Button variant="secondary" onPress={onClose}>Keep current plan</Button><Button isDisabled={next === plan} onPress={() => { onPick(next); onClose(); }}>Change plan</Button></>}
    >
      <RadioGroup aria-label="Plan" value={next} onChange={(v) => setNext(v as PlanId)} className="flex flex-col gap-3">
        {PLANS.map((p) => (
          <Radio key={p.id} value={p.id}>
            <span className="flex flex-col">
              <span className="text-body-md-strong text-fg">{p.name}, {p.price === 0 ? "free" : `${money(p.price * SCALE)} a seat each month`}</span>
              <span className="text-body-sm text-fg-secondary">{p.note}</span>
            </span>
          </Radio>
        ))}
      </RadioGroup>
    </Dialog>
  );
}

function DetailsForm({ details, onClose, onSave }: { details: Details; onClose: () => void; onSave: (d: Details) => void }) {
  const [draft, setDraft] = useState(details);
  const [tried, setTried] = useState(false);
  const bad = !/^\S+@\S+\.\S+$/.test(draft.email.trim());
  return (
    <Dialog
      title="Billing details"
      description="These appear on every invoice from now on."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (bad) return; onSave(draft); onClose(); }}>Save details</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Input label="Billing email" type="email" value={draft.email} onChange={(email) => setDraft({ ...draft, email })} isInvalid={tried && bad} hint={tried && bad ? "Enter an email address, like billing@cedar.example." : "Invoices and receipts are sent here."} autoFocus />
        <Input label="Address" value={draft.address} onChange={(address) => setDraft({ ...draft, address })} />
        <Input label="Tax ID" value={draft.tax} onChange={(tax) => setDraft({ ...draft, tax })} isOptional />
      </div>
    </Dialog>
  );
}
type Details = { email: string; address: string; tax: string };

const USAGE = {
  model: [["Balanced", 4180], ["Deep reasoning", 2360], ["Fast", 880]],
  member: [["Tara Iyer", 1920], ["Jonas Weber", 1610], ["Amara Nwosu", 1480], ["Leila Haddad", 1290], ["Everyone else", 1120]],
} as const;
type UsageBy = keyof typeof USAGE;

function Usage() {
  const [by, setBy] = useState<UsageBy>("model");
  const [shown, leaving] = useSwap(by);
  const [extra, setExtra] = useState(0);
  const used = 7420 * SCALE, limit = (10000 + extra) * SCALE;
  return (
    <Section
      title="Usage this cycle"
      note="Agent credits used since December 1. They reset on January 1."
      action={<Button variant="secondary" size="sm" leadingIcon={PlusIcon} onPress={() => { setExtra((e) => e + 5000); sample("5,000 credits added to this cycle"); }}>Buy credits</Button>}
      panelClassName="gap-5 p-4"
    >
      <Meter label="Credits used" value={(used / limit) * 100} valueLabel={`${num(used)} of ${num(limit)}`} thresholds={{ warning: 80, danger: 95 }} hint={`${num(limit - used)} credits left, about ${Math.round(((limit - used) / used) * 10)} days at this pace.`} />
      <div className="flex flex-col gap-3">
        <div><Seg label="Split usage by" value={by} onChange={setBy} items={[{ id: "model", label: "By model" }, { id: "member", label: "By member" }] as const} /></div>
        <ul className={cx("flex flex-col gap-3", swapClass(leaving))}>
          {USAGE[shown].map(([name, value]) => (
            <li key={name}><ProgressBar label={name} value={(value / 7420) * 100} valueLabel={`${num(value * SCALE)} credits`} showValue size="sm" /></li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

const STATES = ["Paid", "Due", "Failed"] as const;
type State = (typeof STATES)[number];
const STATE_COLOR: Record<State, ChipColor> = { Paid: "lime", Due: "yellow", Failed: "rose" };
type Invoice = { id: string; ref: string; date: string; day: number; seats: number; amount: number; state: State };
const INVOICES: Invoice[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(2026, 11 - i, 1);
  const seats = Math.max(9, SEATS - Math.floor(i / 2));
  return { id: `inv${i}`, ref: `INV-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, date: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), day: date.getTime(), seats, amount: (seats * 24 + [86, 0, 42, 0, 118, 0, 0, 64, 0, 0, 30, 0, 0, 0][i]!) * 1.08 * SCALE, state: i === 0 ? "Failed" : "Paid" };
});
const FILTERS: ListFilter<Invoice>[] = [{ id: "state", label: "Status", all: "All statuses", options: STATES, pick: (r) => r.state, width: "sm:w-40" }];
const COLUMNS: ListColumn<Invoice>[] = [
  { id: "ref", label: "Invoice", rowHeader: true, sort: (a, b) => a.day - b.day, text: (r) => r.ref, cell: (r) => <span className="text-body-sm-strong tabular-nums text-fg">{r.ref}</span> },
  { id: "date", label: "Date", width: "w-36", text: (r) => r.date, cell: (r) => <span className={CELL}>{r.date}</span> },
  { id: "seats", label: "Seats", width: "w-24", sort: (a, b) => a.seats - b.seats, text: (r) => String(r.seats), cell: (r) => <span className={CELL}>{r.seats}</span> },
  { id: "amount", label: "Amount", width: "w-32", sort: (a, b) => a.amount - b.amount, text: (r) => cents(r.amount), cell: (r) => <span className="text-body-sm tabular-nums text-fg">{cents(r.amount)}</span> },
  { id: "state", label: "Status", width: "w-28", text: (r) => r.state, cell: (r) => <Chip variant="compact" color={STATE_COLOR[r.state]}>{r.state}</Chip> },
  {
    id: "actions", label: "Actions", width: "w-36",
    cell: (r, api) => (
      <span className="flex items-center justify-end gap-1">
        {r.state !== "Paid" && <Button variant="secondary" size="xs" aria-label={`${r.state === "Failed" ? "Retry" : "Pay"} ${r.ref}`} onPress={() => { api.patch(r.id, { state: "Paid" }); sample(`${r.ref} marked as paid`); }}>{r.state === "Failed" ? "Retry" : "Pay now"}</Button>}
        <IconButton variant="ghost" size="sm" icon={DownloadIcon} aria-label={`Download ${r.ref}`} tooltip="Download" onClick={() => sample(`${r.ref}.pdf would download here`)} />
      </span>
    ),
  },
];

export function Billing() {
  const [alert, setAlert] = useState(true);
  const [plan, setPlan] = useState<PlanId>("team");
  const [changing, setChanging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState<Details>({ email: "billing@cedar.example", address: "14 Tanner's Row, Alderwick", tax: "AW-4471 2290" });
  const [topUp, setTopUp] = useState(true);
  const [receipts, setReceipts] = useState(true);
  const now = PLANS.find((p) => p.id === plan)!;
  const seats = SEATS * now.price * SCALE, extra = 86 * SCALE, tax = (seats + extra) * 0.08;
  return (
    <div className="flex flex-col gap-5">
      <PageActions>
        <Button variant="secondary" leadingIcon={DownloadIcon} onPress={() => sample("A zip of 14 invoices would download here")}>Download all invoices</Button>
      </PageActions>
      {alert && (
        <Alert tone="danger" title="The December payment did not go through" onDismiss={() => setAlert(false)} actions={<><Button size="sm" onPress={() => { setAlert(false); sample("Payment retried and accepted"); }}>Retry payment</Button><Button variant="secondary" size="sm" onPress={() => sample("The card form would open here")}>Update card</Button></>}>
          The card ending 4242 was declined on December 1. The workspace stays on the {now.name} plan until December 15.
        </Alert>
      )}
      <div className="grid gap-5 lg:grid-cols-3">
        <Section
          className="lg:col-span-2"
          title="Current plan"
          note={`${TEAM.name} is on the ${now.name} plan.`}
          footer={<><Button variant="ghost" size="sm" onPress={() => sample("We would ask why before cancelling")}>Cancel plan</Button><Button variant="secondary" size="sm" onPress={() => setChanging(true)}>Change plan</Button></>}
          panelClassName="gap-5 p-4"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span key={now.id} className="animate-reveal text-display-sm tabular-nums text-fg">{now.price === 0 ? "Free" : money(now.price * SCALE)}</span>
            {now.price > 0 && <span className="text-body-sm text-fg-secondary">a seat each month</span>}
            <Chip variant="compact" color="blue">{now.name}</Chip>
          </div>
          <Facts items={[{ label: "Billing cycle", value: "Monthly" }, { label: "Seats in use", value: `${SEATS} of 20` }, { label: "Next renewal", value: "Jan 1, 2027" }, { label: "Member since", value: "Nov 2025" }]} />
          <ul className="grid gap-x-6 gap-y-2 border-t border-line pt-4 sm:grid-cols-2">
            {INCLUDED.map((line) => <li key={line} className="flex items-start gap-2 text-body-sm text-fg"><CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-status-success-text" />{line}</li>)}
          </ul>
        </Section>
        <Section title="Next invoice" note="Due on January 1, 2027.">
          <Row label={`${SEATS} seats`} note={`${money(now.price * SCALE)} each`}><span className="text-body-md tabular-nums text-fg">{cents(seats)}</span></Row>
          <Row label="Extra credits" note="5,000 bought on December 4"><span className="text-body-md tabular-nums text-fg">{cents(extra)}</span></Row>
          <Row label="Tax" note="8% sales tax"><span className="text-body-md tabular-nums text-fg">{cents(tax)}</span></Row>
          <Row label="Total"><span key={now.id} className="animate-reveal text-title-sm-strong tabular-nums text-fg">{cents(seats + extra + tax)}</span></Row>
        </Section>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Usage />
        <div className="flex flex-col gap-5">
          <Section title="Payment">
            <Row label={<span className="flex items-center gap-2"><CreditCardIcon aria-hidden className="size-4 text-icon-secondary" />Card ending 4242</span>} note="Expires 08/28. A made-up card for this demo."><Button variant="secondary" size="sm" onPress={() => sample("The card form would open here")}>Update</Button></Row>
            <Row label="Top up on its own" note="Buy 5,000 credits when fewer than 500 are left."><Switch aria-label="Top up on its own" isSelected={topUp} onChange={setTopUp} /></Row>
            <Row label="Email receipts" note={`Send a receipt to ${details.email} after each payment.`}><Switch aria-label="Email receipts" isSelected={receipts} onChange={setReceipts} /></Row>
          </Section>
          <Section title="Billing details" action={<Button variant="secondary" size="sm" onPress={() => setEditing(true)}>Edit</Button>}>
            <Row label="Billing email"><span className="truncate text-body-md text-fg-secondary" title={details.email}>{details.email}</span></Row>
            <Row label="Address"><span className="truncate text-body-md text-fg-secondary" title={details.address}>{details.address}</span></Row>
            <Row label="Tax ID"><span className="truncate text-body-md tabular-nums text-fg-secondary">{details.tax || "Not set"}</span></Row>
          </Section>
        </div>
      </div>
      <Listing title="Invoices" label="Invoices" noun={["invoice", "invoices"]} rows={INVOICES} columns={COLUMNS} filters={FILTERS} defaultSort={{ column: "ref", direction: "descending" }} tableClassName="min-w-176" tools={<Button variant="secondary" size="sm" leadingIcon={DownloadIcon} onPress={() => sample("invoices.csv would download here")}>Export</Button>} />
      <Modal size="md" isOpen={changing} onOpenChange={setChanging}><PlanForm plan={plan} onClose={() => setChanging(false)} onPick={(id) => { setPlan(id); sample(`Plan changed to ${PLANS.find((p) => p.id === id)!.name}`); }} /></Modal>
      <Modal size="md" isOpen={editing} onOpenChange={setEditing}><DetailsForm details={details} onClose={() => setEditing(false)} onSave={(d) => { setDetails(d); sample("Billing details saved"); }} /></Modal>
    </div>
  );
}
