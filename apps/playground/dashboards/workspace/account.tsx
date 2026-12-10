import { useState } from "react";
import {
  FingerprintIcon, LaptopIcon, MonitorIcon, SmartphoneIcon, TrashIcon, UploadIcon,
  Avatar, Button, Chip, CopyButton, Dialog, IconButton, Input, Modal, PasswordField, Select, SelectItem, Switch,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { USER } from "./data";
import { Row, Section, sample } from "./kit";

/* Account: Tara's own profile, how she signs in, and where she is signed in. */

const LANGUAGES = ["English", "Hindi", "Spanish", "German", "Japanese"];
const ZONES = ["Alderwick (UTC+0)", "Port Sable (UTC-5)", "Kestrel Bay (UTC+5:30)", "Hollow Reach (UTC+9)"];
const START = { name: "Tara Iyer", title: "Head of product", language: "English", zone: ZONES[0]! };
const CODES = ["4F7K-92QD", "T8MN-3XLA", "B2RC-7WHE", "Q9ZP-5JUV", "H6DS-1YGT", "N3VB-8KCM", "L5XW-2PFR", "E7AJ-6TQN"];
type Device = { id: string; name: string; note: string; icon: IconComponent; here?: boolean };
const SESSIONS: Device[] = [
  { id: "s1", name: "Laptop, Alderwick", note: "This device. Signed in today at 09:12.", icon: LaptopIcon, here: true },
  { id: "s2", name: "Phone, Alderwick", note: "Last used 2 hours ago.", icon: SmartphoneIcon },
  { id: "s3", name: "Desktop, Port Sable", note: "Last used on December 2.", icon: MonitorIcon },
];
const KEYS = [{ id: "k1", name: "Laptop fingerprint", note: "Added on March 4. Last used today." }, { id: "k2", name: "Phone face unlock", note: "Added on June 19. Last used yesterday." }];

function PasswordForm({ onClose }: { onClose: () => void }) {
  const [now, setNow] = useState("");
  const [next, setNext] = useState("");
  const [tried, setTried] = useState(false);
  const short = next.length < 12;
  return (
    <Dialog
      title="Change password"
      description="You stay signed in here. Every other device is signed out."
      footer={<><Button variant="secondary" onPress={onClose}>Cancel</Button><Button onPress={() => { setTried(true); if (!now || short) return; onClose(); sample("Password changed"); }}>Change password</Button></>}
    >
      <div className="flex flex-col gap-4">
        <PasswordField label="Current password" value={now} onChange={setNow} isInvalid={tried && !now} errorMessage="Enter your current password." autoFocus />
        <PasswordField label="New password" value={next} onChange={setNext} showStrength isInvalid={tried && short} errorMessage="Use at least 12 characters." description="At least 12 characters. A sentence works well." />
      </div>
    </Dialog>
  );
}

export function Account() {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [tried, setTried] = useState(false);
  const [twoStep, setTwoStep] = useState(true);
  const [sessions, setSessions] = useState(SESSIONS);
  const [keys, setKeys] = useState(KEYS);
  const [codes, setCodes] = useState(8);
  const [password, setPassword] = useState(false);
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const noName = draft.name.trim() === "";
  const footer = <><span className="text-caption text-fg-tertiary" aria-live="polite">{dirty ? "You have changes that are not saved." : "Everything is saved."}</span><span className="flex gap-2"><Button variant="secondary" size="sm" isDisabled={!dirty} onPress={() => { setDraft(saved); setTried(false); }}>Discard</Button><Button size="sm" isDisabled={!dirty} onPress={() => { setTried(true); if (noName) return; setSaved(draft); setTried(false); sample("Profile saved"); }}>Save changes</Button></span></>;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section title="Profile" note="What other members see beside your work." footer={footer} panelClassName="gap-5 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="lg" initials={USER.initials} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-body-md-strong text-fg">Photo</span>
            <span className="text-body-sm text-fg-secondary">A square picture works best.</span>
          </div>
          <Button variant="secondary" size="sm" leadingIcon={UploadIcon} className="ms-auto" onPress={() => sample("The file picker would open here")}>Upload a photo</Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Full name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} isInvalid={tried && noName} hint={tried && noName ? "Enter your name." : undefined} />
          <Input label="Job title" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} isOptional />
          <Select label="Language" selectedKey={draft.language} onSelectionChange={(k) => k && setDraft({ ...draft, language: String(k) })}>{LANGUAGES.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}</Select>
          <Select label="Time zone" selectedKey={draft.zone} onSelectionChange={(k) => k && setDraft({ ...draft, zone: String(k) })}>{ZONES.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}</Select>
        </div>
      </Section>
      <Section title="Sign-in" note="How you prove it is you.">
        <Row label={<span className="flex flex-wrap items-center gap-2">Email<Chip variant="compact" color="lime">Verified</Chip></span>} note="tara.iyer@cedar.example"><Button variant="secondary" size="sm" onPress={() => sample("We would email a link to confirm the new address")}>Change email</Button></Row>
        <Row label="Password" note="Last changed on August 14."><Button variant="secondary" size="sm" onPress={() => setPassword(true)}>Change password</Button></Row>
        <Row label="Two-step sign-in" note={twoStep ? "A code from your authenticator app is asked for on new devices." : "Off. Anyone with your password can sign in."}><Switch aria-label="Two-step sign-in" isSelected={twoStep} onChange={(yes) => { setTwoStep(yes); sample(yes ? "Two-step sign-in turned on" : "Two-step sign-in turned off"); }} /></Row>
        <Row label="Recovery codes" note={`${codes} of 10 left. Each one works once if you lose your phone.`}>
          <CopyButton value={CODES.slice(0, codes).join("\n")} aria-label="Copy the recovery codes" />
          <Button variant="secondary" size="sm" isDisabled={!twoStep} onPress={() => { setCodes(10); sample("10 new recovery codes made. The old ones no longer work."); }}>Make new codes</Button>
        </Row>
      </Section>
      <Section title="Passkeys" note="Sign in with a fingerprint or face, without a password." action={<Button variant="secondary" size="sm" leadingIcon={FingerprintIcon} onPress={() => { setKeys((k) => [...k, { id: `k${Date.now()}`, name: "New passkey", note: "Added just now." }]); sample("Passkey added"); }}>Add a passkey</Button>}>
        {keys.length === 0 && <p className="py-6 text-center text-body-sm text-fg-secondary">No passkeys yet. Add one to sign in without a password.</p>}
        {keys.map((k) => <Row key={k.id} label={k.name} note={k.note}><IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove ${k.name}`} tooltip="Remove" onClick={() => { setKeys((list) => list.filter((x) => x.id !== k.id)); sample(`${k.name} removed`); }} /></Row>)}
      </Section>
      <Section title="Where you are signed in" action={<Button variant="secondary" size="sm" isDisabled={sessions.length < 2} onPress={() => { setSessions((s) => s.filter((d) => d.here)); sample("Signed out of every other device"); }}>Sign out everywhere else</Button>}>
        {sessions.map((d) => (
          <Row key={d.id} label={<span className="flex flex-wrap items-center gap-2"><d.icon aria-hidden className="size-4 text-icon-secondary" />{d.name}{d.here && <Chip variant="compact" color="blue">This device</Chip>}</span>} note={d.note}>
            {!d.here && <Button variant="secondary" size="sm" aria-label={`Sign out of ${d.name}`} onPress={() => { setSessions((s) => s.filter((x) => x.id !== d.id)); sample(`Signed out of ${d.name}`); }}>Sign out</Button>}
          </Row>
        ))}
      </Section>
      <Section title="Danger zone">
        <Row label="Delete your account" note="Your tickets and chats stay with the team. As the owner, hand the workspace over first."><Button variant="danger" size="sm" onPress={() => sample("We would ask you to transfer the workspace first")}>Delete account</Button></Row>
      </Section>
      <Modal size="md" isOpen={password} onOpenChange={setPassword}><PasswordForm onClose={() => setPassword(false)} /></Modal>
    </div>
  );
}
