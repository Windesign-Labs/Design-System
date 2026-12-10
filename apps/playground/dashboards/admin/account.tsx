import { useEffect, useState } from "react";
import { FileTrigger } from "react-aria-components";
import {
  AtIcon, BellIcon, CalendarCheckIcon, CameraIcon, FeatherIcon, GitBranchIcon, KanbanIcon, LinkIcon, MegaphoneIcon, MessageIcon, PlayCircleIcon, TrashIcon, UserIcon,
  Alert, AlertDialog, Avatar, Button, Card, CardPanel, Checkbox, Form, IconButton, Input, PhoneField, Select, SelectItem, SmoothHeight, Switch, Tab, TabList, TabPanel, Table, TableBody,
  TableCell, TableHead, TableHeader, TableRow, Tabs, cx, toast,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { USER } from "./data";
import type { PageId } from "./data";
import { Group, HOVER, Tile, swapClass, useGo } from "./parts";
import type { ScreenProps } from "./pages";

const TABS: { id: PageId; label: string; icon: IconComponent }[] = [
  { id: "account", label: "Account", icon: UserIcon },
  { id: "account-notifications", label: "Notifications", icon: BellIcon },
  { id: "account-connections", label: "Connections", icon: LinkIcon },
];

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms));
const SAMPLE = "This is a sample, so nothing was stored.";

/* --------------------------------------------------------------- profile */

const COUNTRIES = ["India", "Canada", "Germany", "Japan", "Brazil", "Kenya"];
const LANGUAGES = ["English", "Hindi", "German", "Portuguese"];
const ZONES = ["(GMT+05:30) Kolkata", "(GMT+00:00) London", "(GMT-05:00) Toronto", "(GMT+09:00) Tokyo"];
const CURRENCIES = ["Rupee (INR)", "Dollar (USD)", "Euro (EUR)", "Pound (GBP)"];

function Profile() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|gif)$/.test(file.type)) return void toast.error("Choose a JPG, GIF or PNG file");
    if (file.size > 800 * 1024) return void toast.error("That photo is larger than 800 KB");
    setPhoto(URL.createObjectURL(file));
    toast.success("Photo updated");
  };

  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center gap-4 px-3 pt-2 pb-3">
        <span key={photo ?? "none"} className="flex animate-reveal"><Avatar size="2xl" color="blue" initials={USER.initials} src={photo ?? undefined} alt={`${USER.name}'s photo`} /></span>
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-body-md-strong text-fg">Profile details</h2>
          <div className="flex flex-wrap items-center gap-2">
            <FileTrigger acceptedFileTypes={["image/png", "image/jpeg", "image/gif"]} onSelect={pick}>
              <Button variant="secondary" size="sm" leadingIcon={CameraIcon}>Upload new photo</Button>
            </FileTrigger>
            <Button variant="tertiary" size="sm" isDisabled={!photo} onPress={() => { setPhoto(null); toast.info("Photo removed"); }}>Reset</Button>
          </div>
          <p className="text-caption text-fg-tertiary">JPG, GIF or PNG, up to 800 KB.</p>
        </div>
      </div>
      <Form
        key={version}
        className="contents"
        onSubmit={async (event) => {
          event.preventDefault();
          setSaving(true);
          await pause(900);
          setSaving(false);
          toast.success(`Profile saved. ${SAMPLE}`);
        }}
      >
        <CardPanel className="grid gap-x-4 gap-y-5 p-4 sm:grid-cols-2">
          <Input name="first" label="First name" defaultValue="Mira" autoComplete="given-name" isRequired />
          <Input name="last" label="Last name" defaultValue="Solanki" autoComplete="family-name" isRequired />
          <Input name="email" type="email" label="Email" defaultValue={USER.email} autoComplete="email" isRequired />
          <Input name="organisation" label="Organisation" defaultValue="Fennel Goods" />
          <PhoneField name="phone" label="Phone number" defaultCountry="IN" defaultValue="98200 12345" />
          <Input name="address" label="Address" defaultValue="14 Banyan Lane" autoComplete="street-address" />
          <Input name="state" label="State" defaultValue="Maharashtra" />
          <Input name="zip" label="Postal code" defaultValue="400050" inputMode="numeric" maxLength={10} />
          <Select name="country" label="Country" defaultSelectedKey="India">{COUNTRIES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
          <Select name="language" label="Language" defaultSelectedKey="English">{LANGUAGES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
          <Select name="zone" label="Time zone" defaultSelectedKey={ZONES[0]}>{ZONES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
          <Select name="currency" label="Currency" defaultSelectedKey={CURRENCIES[0]}>{CURRENCIES.map((c) => <SelectItem key={c} id={c}>{c}</SelectItem>)}</Select>
        </CardPanel>
        <div className="flex flex-wrap items-center gap-2 px-3 py-2">
          <Button type="submit" variant="primary" isPending={saving}>Save changes</Button>
          <Button type="button" variant="secondary" onPress={() => { setVersion((v) => v + 1); toast.info("Changes cleared"); }}>Cancel</Button>
        </div>
      </Form>
    </Card>
  );
}

function DeleteAccount() {
  const go = useGo();
  const [sure, setSure] = useState(false);
  const [asking, setAsking] = useState(false);
  return (
    <Group title="Delete account" description="Removes your profile, your orders and your settings.">
      <div className="flex flex-col items-start gap-4 p-4">
        <Alert tone="warning" title="This cannot be undone">Once the account is deleted there is no way back. Download anything you want to keep first.</Alert>
        <Checkbox isSelected={sure} onChange={setSure}>I understand, and I want to delete my account</Checkbox>
        <Button variant="danger" isDisabled={!sure} onPress={() => setAsking(true)}>Delete account</Button>
      </div>
      <AlertDialog
        isOpen={asking}
        onOpenChange={setAsking}
        variant="danger"
        title="Delete this account?"
        primaryActionLabel="Delete account"
        pendingLabel="Deleting"
        onPrimaryAction={async () => {
          await pause(900);
          setSure(false);
          toast.success(`Account deleted. ${SAMPLE}`);
          go("auth-login");
        }}
      >
        Mira Solanki's profile, orders and settings will be removed for good.
      </AlertDialog>
    </Group>
  );
}

/* --------------------------------------------------------- notifications */

const CHANNELS = ["Email", "Browser", "App"] as const;
const TOPICS = [
  { id: "new", label: "New for you", on: [true, true, true] },
  { id: "activity", label: "Account activity", on: [true, true, true] },
  { id: "browser", label: "A new browser signs in", on: [true, true, false] },
  { id: "device", label: "A new device is linked", on: [true, false, false] },
];

function Notify() {
  const start = () => Object.fromEntries(TOPICS.map((t) => [t.id, [...t.on]]));
  const [state, setState] = useState<Record<string, boolean[]>>(start);
  const [when, setWhen] = useState("online");
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(state) !== JSON.stringify(start()) || when !== "online";
  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2">
        <div className="flex min-w-0 flex-1 basis-64 flex-col">
          <h2 className="text-body-md-strong text-fg">Notifications</h2>
          <p className="text-body-sm text-pretty text-fg-secondary">Browser notifications need your permission before they can show.</p>
        </div>
        <Button variant="secondary" size="sm" onPress={() => toast.info("A real app would ask the browser here")}>Ask for permission</Button>
      </div>
      <CardPanel className="flex flex-col">
        <Table aria-label="What to be told about, and where" containerClassName="rounded-none border-0">
          <TableHeader>
            <TableHead id="topic" label="Type" isRowHeader />
            {CHANNELS.map((c) => <TableHead key={c} id={c} label={c} className="w-24 text-center" />)}
          </TableHeader>
          <TableBody>
            {TOPICS.map((t) => (
              <TableRow key={t.id} id={t.id}>
                <TableCell textValue={t.label}><span className="text-body-sm text-fg">{t.label}</span></TableCell>
                {CHANNELS.map((c, i) => (
                  <TableCell key={c} className="w-24">
                    <span className="flex justify-center">
                      <Checkbox
                        aria-label={`${t.label} by ${c.toLowerCase()}`}
                        isSelected={state[t.id]![i]}
                        onChange={(v) => setState((s) => ({ ...s, [t.id]: s[t.id]!.map((x, j) => (j === i ? v : x)) }))}
                      />
                    </span>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="border-t border-line p-4">
          <Select label="When should we send them?" selectedKey={when} onSelectionChange={(k) => k && setWhen(String(k))} className="max-w-sm">
            <SelectItem id="online">Only when I am online</SelectItem>
            <SelectItem id="always">At any time</SelectItem>
            <SelectItem id="digest">Once a day, as one summary</SelectItem>
          </Select>
        </div>
      </CardPanel>
      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
        <Button
          variant="primary"
          isPending={saving}
          isDisabled={!dirty}
          onPress={async () => { setSaving(true); await pause(800); setSaving(false); toast.success(`Notification choices saved. ${SAMPLE}`); }}
        >
          Save changes
        </Button>
        <Button variant="secondary" isDisabled={!dirty} onPress={() => { setState(start()); setWhen("online"); }}>Discard</Button>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------- connections */

const APPS = [
  { id: "calendar", name: "Calendar sync", note: "Puts orders and deliveries on your calendar", icon: CalendarCheckIcon, series: 4, on: true },
  { id: "chat", name: "Team chat", note: "Posts new orders to a channel", icon: MessageIcon, series: 3, on: false },
  { id: "code", name: "Code hosting", note: "Links releases to the changelog", icon: GitBranchIcon, series: 6, on: true },
  { id: "news", name: "Newsletter", note: "Adds new customers to your mailing list", icon: MegaphoneIcon, series: 2, on: true },
  { id: "board", name: "Task board", note: "Turns support requests into tasks", icon: KanbanIcon, series: 5, on: false },
];

const SOCIALS = [
  { id: "posts", name: "Short posts", icon: AtIcon, series: 4, handle: "@fennelgoods" },
  { id: "photos", name: "Photo feed", icon: CameraIcon, series: 5, handle: "@fennel.goods" },
  { id: "video", name: "Video channel", icon: PlayCircleIcon, series: 2, handle: null },
  { id: "folio", name: "Portfolio", icon: FeatherIcon, series: 3, handle: null },
];

function Row({ icon, series, title, note, children }: { icon: IconComponent; series: number; title: string; note: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className={cx("flex items-center gap-3 rounded-item px-3 py-2.5 hover:bg-fg/5", HOVER)}>
      <Tile icon={icon} series={series} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-sm-strong text-fg" title={title}>{title}</span>
        <span className="truncate text-caption text-fg-tertiary">{note}</span>
      </span>
      <span className="flex shrink-0 items-center">{children}</span>
    </li>
  );
}

function Connections() {
  const [apps, setApps] = useState<Record<string, boolean>>(() => Object.fromEntries(APPS.map((a) => [a.id, a.on])));
  const [socials, setSocials] = useState<Record<string, string | null>>(() => Object.fromEntries(SOCIALS.map((s) => [s.id, s.handle])));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Group title="Connected apps" description="Tools that work with your Fennel account." panelClassName="p-1">
        <ul className="flex flex-col">
          {APPS.map((a) => (
            <Row key={a.id} icon={a.icon} series={a.series} title={a.name} note={a.note}>
              <Switch
                aria-label={`${a.name} connected`}
                isSelected={apps[a.id]}
                onChange={(v) => { setApps((s) => ({ ...s, [a.id]: v })); toast.info(`${a.name} ${v ? "connected" : "disconnected"}`); }}
              />
            </Row>
          ))}
        </ul>
      </Group>
      <Group title="Social accounts" description="Shown on your public profile." panelClassName="p-1">
        <ul className="flex flex-col">
          {SOCIALS.map((s) => {
            const handle = socials[s.id];
            return (
              <Row key={s.id} icon={s.icon} series={s.series} title={s.name} note={<span key={handle ?? "none"} className="animate-reveal">{handle ?? "Not connected"}</span>}>
                {handle ? (
                  <IconButton variant="ghost" icon={TrashIcon} aria-label={`Remove ${s.name}`} tooltip="Remove" onClick={() => { setSocials((x) => ({ ...x, [s.id]: null })); toast.info(`${s.name} removed`); }} />
                ) : (
                  <IconButton variant="secondary" icon={LinkIcon} aria-label={`Connect ${s.name}`} tooltip="Connect" onClick={() => { setSocials((x) => ({ ...x, [s.id]: "@fennelgoods" })); toast.success(`${s.name} connected`); }} />
                )}
              </Row>
            );
          })}
        </ul>
      </Group>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export function AccountPage({ page, target }: ScreenProps) {
  const go = useGo();
  const inFamily = TABS.some((t) => t.id === target);
  return (
    <Tabs selectedKey={inFamily ? target : page} onSelectionChange={(k) => k !== target && go(k as PageId)} className="flex flex-col gap-4">
      <TabList aria-label="Account settings">
        {TABS.map((t) => <Tab key={t.id} id={t.id} icon={t.icon}>{t.label}</Tab>)}
      </TabList>
      {/* Each tab's page is a different length: the box under the tabs eases between them. */}
      <SmoothHeight>
      {TABS.map((t) => (
        <TabPanel key={t.id} id={t.id} shouldForceMount={t.id === page} className={cx("flex flex-col gap-4 outline-none", t.id === page ? swapClass(inFamily && target !== page) : "hidden")}>
          {t.id === page && (
            <div key={page} className="flex animate-reveal flex-col gap-4">
              {page === "account" && <><Profile /><DeleteAccount /></>}
              {page === "account-notifications" && <Notify />}
              {page === "account-connections" && <Connections />}
            </div>
          )}
        </TabPanel>
      ))}
      </SmoothHeight>
    </Tabs>
  );
}
