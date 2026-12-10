import { useMemo, useState } from "react";
import {
  CheckCircleIcon, MailIcon, ShieldCheckIcon, TicketIcon, TrashIcon, UserPlusIcon, UsersIcon,
  Avatar, Button, Chip, Dialog, IconButton, Modal, Select, SelectItem, SmoothHeight, Tab, TabList, Tabs, Textarea,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { KpiRow, PageActions, mix, sample } from "./kit";
import { CELL, Listing, TwoLine } from "./listing";
import type { ListColumn, ListFilter } from "./listing";
import { LONG } from "./parts";

/* People: who is in the workspace, what they may do, and who has yet to accept. */

const ROLES = ["Owner", "Admin", "Member", "Guest"] as const;
type Role = (typeof ROLES)[number];
const GROUPS = ["Engineering", "Design", "Research", "Operations"] as const;
const GROUP_COLOR: Record<(typeof GROUPS)[number], ChipColor> = { Engineering: "blue", Design: "purple", Research: "cyan", Operations: "orange" };
type State = "active" | "invited" | "off";
type Person = { id: string; name: string; email: string; role: Role; groups: (typeof GROUPS)[number][]; seen: string; order: number; safe: boolean; state: State };
const NAMES = ["Tara Iyer", "Jonas Weber", "Amara Nwosu", "Leila Haddad", "Mateo Rojas", "Ingrid Solberg", "Kenji Morita", "Zanele Dube", "Oskar Lindqvist", "Priya Raman", "Tomás Ferreira", "Hana Kobayashi", "Idris Bello", "Marta Kowalska", "Rafael Mendes", "Noor Rahimi", "Elena Petrova", "Callum Fraser", "Sofia Marchetti", "Kwame Asante", "Yuki Tanabe", "Aroha Ngata", "Dmitri Volkov", "Lucía Navarro"];
const SEEN = ["Now", "12 minutes ago", "1 hour ago", "3 hours ago", "Yesterday", "2 days ago", "5 days ago", "Last week"];
const address = (name: string) => `${name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(" ", ".")}@cedar.example`;
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);
const PEOPLE: Person[] = NAMES.map((name, i) => {
  const state: State = i < 18 ? "active" : i < 21 ? "invited" : "off";
  const first = GROUPS[mix(i, 61) % 4]!, second = GROUPS[mix(i, 62) % 4]!;
  return {
    id: `p${i}`,
    name: i === 1 && LONG ? "Jonas Maximilian Weber-Hohenstaufen" : name,
    email: address(name),
    role: i === 0 ? "Owner" : i < 4 ? "Admin" : mix(i, 63) % 6 === 0 ? "Guest" : "Member",
    groups: first === second || i % 3 ? [first] : [first, second],
    seen: state === "active" ? SEEN[i === 0 ? 0 : mix(i, 64) % SEEN.length]! : state === "invited" ? `Invited ${1 + (mix(i, 65) % 6)} days ago` : "Deactivated in October",
    order: i === 0 ? 0 : mix(i, 64) % SEEN.length,
    safe: state === "active" && (i === 0 || mix(i, 66) % 5 !== 0),
    state,
  };
});
const FILTERS: ListFilter<Person>[] = [{ id: "role", label: "Role", all: "All roles", options: ROLES, pick: (p) => p.role, width: "sm:w-36" }];
const TABS = [{ id: "active", label: "Members" }, { id: "invited", label: "Invited" }, { id: "off", label: "Deactivated" }] as const;

function InviteForm({ onClose, onInvite }: { onClose: () => void; onInvite: (emails: string[], role: Role) => void }) {
  const [text, setText] = useState("");
  const [role, setRole] = useState<Role>("Member");
  const [tried, setTried] = useState(false);
  const emails = text.split(/[\s,;]+/).filter(Boolean);
  const bad = emails.filter((e) => !/^\S+@\S+\.\S+$/.test(e));
  const invalid = tried && (emails.length === 0 || bad.length > 0);
  return (
    <Dialog
      title="Invite members"
      description="Each person gets an email with a link that works for seven days."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (emails.length === 0 || bad.length) return; onInvite(emails, role); onClose(); }}>Send {emails.length > 1 ? `${emails.length} invites` : "invite"}</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Textarea label="Email addresses" rows={3} value={text} onChange={setText} isInvalid={invalid} hint={invalid ? (emails.length === 0 ? "Add at least one email address." : `Check ${bad[0]}: it is not an email address.`) : "Separate several with commas or new lines."} placeholder="ada@cedar.example, sam@cedar.example" autoFocus />
        <Select label="Role" selectedKey={role} onSelectionChange={(k) => k && setRole(String(k) as Role)}>
          {ROLES.filter((r) => r !== "Owner").map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
        </Select>
      </div>
    </Dialog>
  );
}

export function People() {
  const [tab, setTab] = useState<State>("active");
  const [people, setPeople] = useState(PEOPLE);
  const [inviting, setInviting] = useState(false);
  const count = (s: State) => people.filter((p) => p.state === s).length;
  const rows = useMemo(() => people.filter((p) => p.state === tab), [people, tab]);
  const move = (id: string, state: State, seen: string) => setPeople((list) => list.map((p) => (p.id === id ? { ...p, state, seen } : p)));
  const columns: ListColumn<Person>[] = [
    { id: "name", label: "Member", rowHeader: true, sort: (a, b) => a.name.localeCompare(b.name), text: (p) => p.name, cell: (p) => <TwoLine title={p.name} note={p.email} lead={<Avatar size="sm" initials={initials(p.name)} color={(["neutral", "blue", "lime", "pink"] as const)[mix(p.name.length, 67) % 4]} />} /> },
    {
      id: "role", label: "Role", width: "w-36", text: (p) => p.role,
      cell: (p, api) => p.role === "Owner" || p.state === "off"
        ? <span className={CELL}>{p.role}</span>
        : <Select aria-label={`Role of ${p.name}`} size="sm" className="w-28" selectedKey={p.role} onSelectionChange={(k) => k && api.patch(p.id, { role: String(k) as Role })}>{ROLES.filter((r) => r !== "Owner").map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}</Select>,
    },
    { id: "groups", label: "Teams", width: "w-52", text: (p) => p.groups.join(", "), cell: (p) => <span className="flex flex-wrap gap-1">{p.groups.map((g) => <Chip key={g} variant="compact" color={GROUP_COLOR[g]}>{g}</Chip>)}</span> },
    { id: "seen", label: tab === "active" ? "Last active" : "Since", width: "w-44", sort: tab === "active" ? (a, b) => a.order - b.order : undefined, text: (p) => p.seen, cell: (p) => <span className={CELL}>{p.seen}</span> },
    { id: "safe", label: "Two-step sign-in", width: "w-36", text: (p) => (p.safe ? "On" : "Off"), cell: (p) => (p.safe ? <span className="flex items-center gap-1.5 text-body-sm text-fg"><CheckCircleIcon aria-hidden className="size-4 text-status-success-text" />On</span> : <span className={CELL}>Off</span>) },
    {
      id: "actions", label: "Actions", width: "w-36",
      cell: (p) => (
        <span className="flex items-center justify-end gap-1">
          {p.state === "invited" && <Button variant="secondary" size="xs" aria-label={`Send the invite to ${p.name} again`} onPress={() => sample(`Invite sent to ${p.email} again`)}>Resend</Button>}
          {p.state === "off" && <Button variant="secondary" size="xs" aria-label={`Bring ${p.name} back`} onPress={() => { move(p.id, "active", "Now"); sample(`${p.name} can sign in again`); }}>Reactivate</Button>}
          {p.state === "active" && !p.safe && p.role !== "Owner" && <IconButton variant="ghost" size="sm" icon={MailIcon} aria-label={`Remind ${p.name} to turn on two-step sign-in`} tooltip="Send a reminder" onClick={() => sample(`Reminder sent to ${p.name}`)} />}
          {p.role !== "Owner" && p.state !== "off" && <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={p.state === "invited" ? `Take back the invite to ${p.name}` : `Deactivate ${p.name}`} tooltip={p.state === "invited" ? "Take back invite" : "Deactivate"} onClick={() => { if (p.state === "invited") { setPeople((list) => list.filter((x) => x.id !== p.id)); sample(`Invite to ${p.email} taken back`); } else { move(p.id, "off", "Deactivated today"); sample(`${p.name} deactivated`); } }} />}
        </span>
      ),
    },
  ];
  return (
    <div className="flex flex-col gap-5">
      <PageActions>
        <Button leadingIcon={UserPlusIcon} onPress={() => setInviting(true)}>Invite members</Button>
      </PageActions>
      <KpiRow items={[
        { label: "Members", value: count("active"), note: "of 20 seats", icon: UsersIcon, series: 4 },
        { label: "Seats left", value: Math.max(0, 20 - count("active")), note: "on the Team plan", icon: TicketIcon, series: 1 },
        { label: "Pending invites", value: count("invited"), note: "waiting to accept", icon: MailIcon, series: 2 },
        { label: "Admins", value: people.filter((p) => p.state === "active" && (p.role === "Admin" || p.role === "Owner")).length, note: "with the owner", icon: ShieldCheckIcon, series: 3 },
      ]} />
      <div className="flex flex-col gap-3">
        <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k) as State)}>
          <TabList aria-label="People by state">
            {TABS.map((t) => <Tab key={t.id} id={t.id} count={count(t.id)}>{t.label}</Tab>)}
          </TabList>
        </Tabs>
        {/* Each tab is its own list; the box around it eases from one list's height to the next. */}
        <SmoothHeight>
          <Listing key={tab} title={TABS.find((t) => t.id === tab)!.label} label={`${TABS.find((t) => t.id === tab)!.label} of the workspace`} noun={["person", "people"]} rows={rows} columns={columns} filters={FILTERS} search={(p) => `${p.name} ${p.email}`} />
        </SmoothHeight>
      </div>
      <Modal size="md" isOpen={inviting} onOpenChange={setInviting}>
        <InviteForm onClose={() => setInviting(false)} onInvite={(emails, role) => {
          setPeople((list) => [...emails.map((email, i): Person => ({ id: `new${list.length + i}`, name: email.split("@")[0]!, email, role, groups: [], seen: "Invited just now", order: 0, safe: false, state: "invited" })), ...list]);
          setTab("invited");
          sample(emails.length > 1 ? `${emails.length} invites sent` : `Invite sent to ${emails[0]}`);
        }} />
      </Modal>
    </div>
  );
}
