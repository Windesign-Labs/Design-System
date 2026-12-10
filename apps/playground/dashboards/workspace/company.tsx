import { useState } from "react";
import { UploadIcon, Avatar, Button, Dialog, Input, Modal, Select, SelectItem } from "@agenticuix/react";
import { TEAM } from "./data";
import { Row, Section, Seg, sample } from "./kit";

/* Company: what the workspace is called, where it is, and how it reads dates. */

const INDUSTRIES = ["Software", "Design studio", "Retail", "Education", "Health", "Non-profit"];
const SIZES = ["1 to 10", "11 to 50", "51 to 200", "201 to 1,000", "More than 1,000"];
const COUNTRIES = ["Alderland", "Northmark", "Sable Islands", "Westerly"];
const LANGUAGES = ["English", "Hindi", "Spanish", "German", "Japanese"];
const ZONES = ["Alderwick (UTC+0)", "Port Sable (UTC-5)", "Kestrel Bay (UTC+5:30)", "Hollow Reach (UTC+9)"];
const START = { name: TEAM.name, address: "cedar", industry: "Software", size: "11 to 50", street: "14 Tanner's Row", city: "Alderwick", code: "AW1 4TR", country: "Alderland", tax: "AW-4471 2290", language: "English", zone: ZONES[0]!, week: "monday" as "monday" | "sunday" };
const pick = (label: string, value: string, options: string[], onChange: (v: string) => void) => (
  <Select label={label} selectedKey={value} onSelectionChange={(k) => k && onChange(String(k))}>
    {options.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}
  </Select>
);

function DeleteForm({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  return (
    <Dialog
      title="Delete this workspace?"
      description="Every project, chat and invoice goes with it, for all 18 members. This cannot be undone."
      footer={<><Button variant="secondary" onPress={onClose}>Keep the workspace</Button><Button variant="danger" isDisabled={text.trim() !== TEAM.name} onPress={() => { onClose(); sample("The workspace would be deleted now"); }}>Delete workspace</Button></>}
    >
      <Input label={`Type "${TEAM.name}" to confirm`} value={text} onChange={setText} autoFocus />
    </Dialog>
  );
}

export function Company() {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [tried, setTried] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const set = <K extends keyof typeof START>(key: K) => (value: (typeof START)[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const noName = draft.name.trim() === "";
  const badAddress = !/^[a-z0-9-]{3,}$/.test(draft.address);
  const save = () => {
    setTried(true);
    if (noName || badAddress) return;
    setSaved(draft);
    setTried(false);
    sample("Company details saved");
  };
  const footer = <><span className="text-caption text-fg-tertiary" aria-live="polite">{dirty ? "You have changes that are not saved." : "Everything is saved."}</span><span className="flex gap-2"><Button variant="secondary" size="sm" isDisabled={!dirty} onPress={() => { setDraft(saved); setTried(false); }}>Discard</Button><Button size="sm" isDisabled={!dirty} onPress={save}>Save changes</Button></span></>;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Section title="Profile" note="How the workspace appears to its members and on invoices." footer={footer} panelClassName="gap-5 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="lg" initials={TEAM.initials} color="blue" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-body-md-strong text-fg">Logo</span>
            <span className="text-body-sm text-fg-secondary">A square picture, at least 256 pixels wide.</span>
          </div>
          <Button variant="secondary" size="sm" leadingIcon={UploadIcon} className="ms-auto" onPress={() => sample("The file picker would open here")}>Upload a logo</Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Company name" value={draft.name} onChange={set("name")} isInvalid={tried && noName} hint={tried && noName ? "Give the workspace a name." : undefined} />
          <Input label="Workspace address" value={draft.address} onChange={(v) => set("address")(v.toLowerCase())} leadingAddon="cedar.example/" isInvalid={tried && badAddress} hint={tried && badAddress ? "Use at least three letters, numbers or dashes." : "Members sign in at this address."} />
          {pick("Industry", draft.industry, INDUSTRIES, set("industry"))}
          {pick("Company size", draft.size, SIZES, set("size"))}
        </div>
      </Section>
      <Section title="Business address" note="Printed on invoices and receipts." panelClassName="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Street" value={draft.street} onChange={set("street")} className="sm:col-span-2" />
          <Input label="City" value={draft.city} onChange={set("city")} />
          <Input label="Postcode" value={draft.code} onChange={set("code")} />
          {pick("Country", draft.country, COUNTRIES, set("country"))}
          <Input label="Tax ID" value={draft.tax} onChange={set("tax")} isOptional />
        </div>
      </Section>
      <Section title="Preferences" note="Defaults for new members. Each person can change their own.">
        <Row label="Language" note="Used in emails and new accounts.">{<Select aria-label="Language" size="sm" className="w-52" selectedKey={draft.language} onSelectionChange={(k) => k && set("language")(String(k))}>{LANGUAGES.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}</Select>}</Row>
        <Row label="Time zone" note="Reports and reminders follow this clock."><Select aria-label="Time zone" size="sm" className="w-52" selectedKey={draft.zone} onSelectionChange={(k) => k && set("zone")(String(k))}>{ZONES.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}</Select></Row>
        <Row label="Week starts on" note="Changes calendars and weekly charts."><Seg label="Week starts on" value={draft.week} onChange={set("week")} items={[{ id: "monday", label: "Monday" }, { id: "sunday", label: "Sunday" }] as const} /></Row>
      </Section>
      <Section title="Danger zone" note="These change who owns the workspace or remove it for everyone.">
        <Row label="Transfer ownership" note="Hand the workspace to another admin. You stay on as an admin."><Button variant="secondary" size="sm" onPress={() => sample("We would ask you to pick an admin")}>Transfer</Button></Row>
        <Row label="Delete workspace" note="Removes every project, chat and invoice for all members."><Button variant="danger" size="sm" onPress={() => setDeleting(true)}>Delete workspace</Button></Row>
      </Section>
      <Modal size="md" isOpen={deleting} onOpenChange={setDeleting}><DeleteForm onClose={() => setDeleting(false)} /></Modal>
    </div>
  );
}
