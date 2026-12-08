import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BarChartIcon, BellIcon, BrainIcon, CodeIcon, CreditCardIcon, DownloadIcon, HeartIcon, KeyIcon, LaptopIcon, MonitorIcon, MoonIcon, PaletteIcon, PlugIcon, ShieldIcon,
  SlidersIcon, SmartphoneIcon, SparklesIcon, SunIcon, TimerIcon, UserIcon,
  AccentPicker, AutoSize, Avatar, Button, Chip, CopyButton, Dialog, IconButton, Input, Kbd, Meter, Modal, SegmentedControl, SegmentedControlItem, Select, SelectItem, SideNavigation,
  Textarea, ToggleButton, ToggleButtonGroup, toast, useTheme,
} from "@agenticuix/react";
import type { IconComponent, SideNavSection } from "@agenticuix/react";
import { APP, PLUGINS, USER } from "./data";
import { Group as Card2, Row, Rows, SwitchRow, Tile } from "./parts";

/** Inside the dialog the section name is the h3, so groups are h4. */
const Group = (props: Omit<Parameters<typeof Card2>[0], "level">) => <Card2 level={4} {...props} />;

/* ── Rows that hold their own value ──────────────────────────────────────── */

function Toggle({ label, description, on = false, icon }: { label: string; description?: string; on?: boolean; icon?: IconComponent }) {
  const [value, setValue] = useState(on);
  return <SwitchRow label={label} description={description} icon={icon} isSelected={value} onChange={setValue} />;
}

function Choice({ label, description, options, value }: { label: string; description?: string; options: string[]; value?: string }) {
  const [picked, setPicked] = useState(value ?? options[0]!);
  return (
    <Row label={label} description={description}>
      <Select aria-label={label} size="sm" selectedKey={picked} onSelectionChange={(key) => key !== null && setPicked(String(key))}>
        {options.map((option) => <SelectItem key={option} id={option}>{option}</SelectItem>)}
      </Select>
    </Row>
  );
}

function Segments({ label, description, options, value }: { label: string; description?: string; options: string[]; value?: string }) {
  const [picked, setPicked] = useState(value ?? options[0]!);
  return (
    <Row stack label={label} description={description}>
      <SegmentedControl fill aria-label={label} selectedKeys={[picked]} onSelectionChange={(keys) => { const next = [...keys][0]; if (next) setPicked(String(next)); }}>
        {options.map((option) => <SegmentedControlItem key={option} id={option}>{option}</SegmentedControlItem>)}
      </SegmentedControl>
    </Row>
  );
}

function Act({ label, description, action, icon, variant = "secondary", done }: { label: string; description?: string; action: string; icon?: IconComponent; variant?: "secondary" | "danger"; done?: string }) {
  return <Row label={label} description={description} icon={icon}><Button variant={variant} size="sm" aria-label={`${action}: ${label}`} onPress={() => toast.info(done ?? "That is not part of this demo")}>{action}</Button></Row>;
}

function Note({ label, rows = 3, value, hint }: { label: string; rows?: number; value: string; hint?: string }) {
  const [text, setText] = useState(value);
  return <div className="p-4"><Textarea label={label} rows={rows} value={text} onChange={setText} hint={hint} /></div>;
}

/* ── The twelve sections ─────────────────────────────────────────────────── */

const DEVICES = [
  { id: "phone", icon: SmartphoneIcon, name: "Phone, mobile app", where: "Lisbon, Portugal. 2 hours ago" },
  { id: "studio", icon: MonitorIcon, name: "Studio computer, browser", where: "Porto, Portugal. 3 days ago" },
];

function Account() {
  const [name, setName] = useState(USER.name);
  const [nick, setNick] = useState(USER.first);
  const [gone, setGone] = useState<string[]>([]);
  return (
    <>
      <Group title="Profile">
        <Rows>
          <Row label="Photo" description="Shown next to your messages">
            <Avatar size="md" color="blue" initials={USER.initials} alt="" />
            <Button variant="secondary" size="sm" aria-label="Change photo" onPress={() => toast.info("Photo upload is not part of this demo")}>Change</Button>
          </Row>
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <Input label="Full name" value={name} onChange={setName} />
            <Input label="Display name" value={nick} onChange={setNick} />
          </div>
          <Choice label="Role" description="Helps tailor examples to your work" options={["Design", "Engineering", "Product", "Marketing", "Something else"]} />
          <Row label="Organisation ID" description="Share this with support if you need help">
            <span className="font-mono text-body-sm text-fg-secondary">org_sample_7f3a2c</span>
            <CopyButton iconOnly label="Copy organisation ID" variant="ghost" value="org_sample_7f3a2c" />
          </Row>
        </Rows>
      </Group>
      <Group title="Sign-in and security">
        <Rows>
          <Toggle icon={ShieldIcon} label="Two-step verification" description="Ask for a code when you sign in on a new device" on />
          <Act icon={KeyIcon} label="Passkey" description="Sign in with your fingerprint, face or screen lock" action="Add" />
        </Rows>
      </Group>
      <Group title="Where you are signed in">
        <AutoSize axis="height">
          <Rows>
            <Row icon={LaptopIcon} label="Laptop, desktop app" description="Lisbon, Portugal. This device"><Chip variant="compact" color="lime">Active now</Chip></Row>
            {DEVICES.filter((d) => !gone.includes(d.id)).map((d) => (
              <Row key={d.id} icon={d.icon} label={d.name} description={d.where}>
                <Button variant="ghost" size="sm" aria-label={`Sign out on ${d.name}`} onPress={() => { setGone((list) => [...list, d.id]); toast.success("Signed out on that device"); }}>Sign out</Button>
              </Row>
            ))}
          </Rows>
        </AutoSize>
      </Group>
      <Group title="Delete account">
        <Rows><Act label="Your account" description="Removes your sessions, files and projects for good" action="Delete" variant="danger" /></Rows>
      </Group>
    </>
  );
}

function Billing() {
  return (
    <>
      <Group title="Plan" footer={<><span className="text-caption text-fg-secondary">Renews on 1 January</span><Button variant="secondary" size="sm" onPress={() => toast.info("Plans are not part of this demo")}>Change plan</Button></>}>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <Tile icon={SparklesIcon} tone="blue" size="lg" />
          <div className="flex min-w-0 flex-1 basis-48 flex-col">
            <span className="text-body-md-strong text-fg">{USER.plan} plan</span>
            <span className="text-body-sm text-pretty text-fg-secondary">Unlimited projects, longer sessions and priority at busy times</span>
          </div>
          <span className="shrink-0 text-title-sm-strong tabular-nums text-fg">$48<span className="text-body-sm text-fg-secondary"> a month</span></span>
        </div>
      </Group>
      <Group title="Payment">
        <Rows>
          <Act icon={CreditCardIcon} label="Card ending 7731" description="Expires 08/29" action="Update" />
          <Row label="Extra credits" description="Used when you go past your plan's limits"><span className="text-body-md-strong tabular-nums text-fg">$12.40</span><Button variant="secondary" size="sm" onPress={() => toast.info("Buying credits is not part of this demo")}>Add credits</Button></Row>
          <Act label="Tax ID" description="Printed on your invoices" action="Add" />
        </Rows>
      </Group>
      <Group title="Invoices">
        <Rows>
          {["1 December", "1 November", "1 October"].map((date) => (
            <Row key={date} label={date} description={`${USER.plan} plan, monthly`}>
              <span className="text-body-sm tabular-nums text-fg">$48.00</span>
              <Chip variant="compact" color="lime">Paid</Chip>
              <IconButton variant="ghost" size="sm" icon={DownloadIcon} aria-label={`Download the invoice for ${date}`} tooltip="Download" onClick={() => toast.info("Downloads are not part of this demo")} />
            </Row>
          ))}
        </Rows>
      </Group>
    </>
  );
}

function Usage() {
  return (
    <>
      <Group title="How much you have used" description="Against what your plan includes">
        <div className="flex flex-col gap-5 p-4">
          <Meter label="Today" showValue value={38} hint="Starts again at midnight" />
          <Meter label="This month, all models" showValue value={54} hint="Starts again on 1 January" />
          <Meter label="This month, large model" showValue value={21} hint="Starts again on 1 January" />
        </div>
      </Group>
      <Group title="Going over">
        <Rows>
          <Toggle label="Keep working past the limit" description="Uses your extra credits at standard rates" on />
          <Choice label="Monthly spending cap" options={["$25", "$50", "$100", "No cap"]} value="$50" />
        </Rows>
      </Group>
    </>
  );
}

function Appearance() {
  const { theme, setTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <Group title="Theme">
        <Rows>
          <Row stack label="Colour mode" description="System follows your computer">
            <div ref={ref} className="w-full">
              <SegmentedControl
                fill
                aria-label="Colour mode"
                selectedKeys={[theme]}
                onSelectionChange={(keys) => {
                  const next = [...keys][0] as "light" | "dark" | "system" | undefined;
                  const r = ref.current?.getBoundingClientRect();
                  if (next) setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
                }}
              >
                <SegmentedControlItem id="light" icon={SunIcon}>Light</SegmentedControlItem>
                <SegmentedControlItem id="dark" icon={MoonIcon}>Dark</SegmentedControlItem>
                <SegmentedControlItem id="system" icon={MonitorIcon}>System</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </Row>
          <Row stack label="Accent" description="The colour of buttons, links and highlights"><AccentPicker aria-label="Accent colour" /></Row>
        </Rows>
      </Group>
      <Group title="Text">
        <Rows>
          <Choice label="Interface font" options={["Default", "System", "Easier to read"]} />
          <Choice label="Reply font" options={["Default", "Serif", "Mono"]} />
          <Segments label="Transcript width" options={["Narrow", "Comfortable", "Wide"]} value="Comfortable" />
        </Rows>
      </Group>
      <Group title="Accessibility">
        <Rows>
          <Toggle label="Reduce motion" description="Fewer moving parts across the app" />
          <Toggle label="Increase contrast" description="Stronger text and edges" />
          <Toggle label="Open links in a small window" description="Keeps your place in the session" on />
          <Toggle label="Follow new replies" description="Scroll down as a reply is written" on />
        </Rows>
      </Group>
    </>
  );
}

function Yours() {
  return (
    <>
      <Group title="Your preferences" description={`${APP} keeps these in mind in every reply`}>
        <Note label="What should it know about you?" rows={4} value="I run a small design studio. Keep replies short and plain. Show me the result first, then the details." />
      </Group>
      <Group title="Style">
        <Rows>
          <Choice label="Reply style" options={["Default", "Short", "Explains more", "Formal"]} />
          <Choice label="Language" options={["English", "Hindi", "Portuguese", "Spanish"]} />
        </Rows>
      </Group>
      <Group title="Memory">
        <Rows>
          <Toggle icon={BrainIcon} label="Remember across sessions" description="Uses what you told it before" on />
          <Act label="What it remembers" description="12 notes, last changed today" action="Open" />
        </Rows>
      </Group>
    </>
  );
}

function Capabilities() {
  return (
    <Group title="What it can do">
      <Rows>
        <Toggle label="Artifacts" description="Make docs, slides and pages you can share" on />
        <Toggle label="Web search" description="Look things up when an answer could have changed" on />
        <Toggle label="Run code and make files" description="In a private sandbox, never on your computer" on />
        <Toggle label="Search past sessions" description="Find what you worked on before" on />
        <Toggle label="Use your location" description="For local results such as weather and places" />
        <Toggle label="Voice replies" description="Read replies out loud" />
      </Rows>
    </Group>
  );
}

function Notifications() {
  return (
    <>
      <Group title="On this device">
        <Rows>
          <Toggle label="A reply is ready" description="When a long task finishes while you are away" on />
          <Toggle label="A session needs you" description="A question or an approval is waiting" on />
          <Toggle label="A scheduled task ran" on />
          <Choice label="Sound" options={["Soft chime", "Click", "None"]} />
        </Rows>
      </Group>
      <Group title="By email">
        <Rows>
          <Toggle label="A summary of finished work" description="Once a day, if anything finished" />
          <Toggle label="News and tips" />
        </Rows>
      </Group>
    </>
  );
}

function Privacy() {
  return (
    <>
      <Group title="Privacy">
        <Rows>
          <Act icon={ShieldIcon} label="How your data is protected" description="What is stored, for how long, and who can see it" action="Read" />
          <Toggle label="Location details in files" description="Keep the place a photo was taken when you upload it" />
          <Toggle label="Share sessions for training" description="Lets your sessions be used to make future models better" />
        </Rows>
      </Group>
      <Group title="Your data">
        <Rows>
          <Act label="Export your data" description="A copy of your sessions and files, sent by email" action="Export" done="Export requested" />
          <Act label="Shared sessions" description="3 links are live" action="Manage" />
          <Act label="Shared artifacts" description="5 links are live" action="Manage" />
          <Act label="Uploaded files" description="48 files, 212 MB" action="Manage" />
        </Rows>
      </Group>
    </>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Wellbeing() {
  const [days, setDays] = useState<Set<string>>(new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]));
  return (
    <>
      <Group title="Breaks">
        <Rows>
          <Toggle icon={TimerIcon} label="Break reminders" description="A gentle nudge after a long stretch" on />
          <Choice label="Remind me after" options={["45 minutes", "1 hour", "90 minutes", "2 hours"]} value="1 hour" />
        </Rows>
      </Group>
      <Group title="Quiet hours" description="No notifications during these times">
        <Rows>
          <Toggle label="Use quiet hours" on />
          <Choice label="From" options={["8:00 PM", "9:00 PM", "10:00 PM", "11:00 PM"]} value="10:00 PM" />
          <Choice label="Until" options={["6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM"]} value="7:00 AM" />
          <Row stack label="On these days">
            <ToggleButtonGroup aria-label="Quiet hours days" selectionMode="multiple" selectedKeys={days} onSelectionChange={(keys) => setDays(new Set([...keys].map(String)))} className="flex-wrap">
              {DAYS.map((day) => <ToggleButton key={day} id={day} size="sm">{day}</ToggleButton>)}
            </ToggleButtonGroup>
          </Row>
        </Rows>
      </Group>
      <Group title="Reflect">
        <Rows><Act icon={HeartIcon} label="Your week" description="How long you worked, and on what" action="View report" /></Rows>
      </Group>
    </>
  );
}

function Plugins({ onBrowse }: { onBrowse: () => void }) {
  return (
    <>
      <Group title="Permissions">
        <Rows>
          <Choice label="When a plugin wants to act" description="Reading is always allowed" options={["Ask every time", "Ask once per session", "Never ask"]} />
          <Toggle label="Load plugins only when needed" description="Keeps more room for the session itself" on />
        </Rows>
      </Group>
      <Group title="Turned on" action={<Button variant="ghost" size="sm" onPress={onBrowse}>Browse all</Button>}>
        <Rows>{PLUGINS.filter((p) => p.installed).map((p) => <Toggle key={p.id} icon={p.icon} label={p.name} description={p.text} on={!p.expired} />)}</Rows>
      </Group>
    </>
  );
}

function Code() {
  const [prefix, setPrefix] = useState("mica/");
  return (
    <>
      <Group title="Instructions" description="Applied to every coding session">
        <Note label="Personal instructions" rows={3} value="Write small commits. Run the tests before you say it is done. Ask before adding a new dependency." />
      </Group>
      <Group title="Sessions">
        <Rows>
          <Toggle icon={BrainIcon} label="Learn each codebase" description="Keeps notes on how a project is built, for next time" on />
          <Choice label="How it talks" description="How much it explains while it works" options={["To the point", "Narrated", "Step by step"]} />
          <Row label="Branch prefix" description="Added to every branch it creates"><Input aria-label="Branch prefix" value={prefix} onChange={setPrefix} className="w-32" /></Row>
          <Toggle label="Label sessions by status" description="Working, waiting on you, or done" on />
          <Segments label="How much to show" description="Summary shows results only. Everything adds each step and command." options={["Summary", "Steps", "Everything"]} />
          <Choice label="Code theme" options={["Follow the app", "Light", "Dark", "High contrast"]} />
          <Act label="Settings file" description="~/.mica/settings.json" action="Open" />
        </Rows>
      </Group>
      <Group title="Sign-ins">
        <Rows>
          <Row icon={CodeIcon} label="Code host" description="Signed in as juncastell"><Button variant="ghost" size="sm" aria-label="Disconnect the code host" onPress={() => toast.info("Sign-ins are not part of this demo")}>Disconnect</Button></Row>
        </Rows>
      </Group>
    </>
  );
}

function Desktop() {
  return (
    <>
      <Group title="General">
        <Rows>
          <Toggle label="Open when you log in" on />
          <Toggle label="Show in the menu bar" on />
          <Toggle label="Keep the computer awake while it works" description="Only while a task is running" />
          <Row label="Quick prompt" description="Ask something from any app"><span className="flex items-center gap-1"><Kbd>⌃</Kbd><Kbd>⇧</Kbd><Kbd>Space</Kbd></span></Row>
        </Rows>
      </Group>
      <Group title="About">
        <Rows><Act icon={LaptopIcon} label="Version 1.8.2" description="You are up to date" action="Check for updates" done="You are up to date" /></Rows>
      </Group>
    </>
  );
}

/* ── The dialog ──────────────────────────────────────────────────────────── */

const SECTIONS: { id: string; label: string; icon: IconComponent; group: number }[] = [
  { id: "account", label: "Account", icon: UserIcon, group: 0 },
  { id: "billing", label: "Billing", icon: CreditCardIcon, group: 0 },
  { id: "usage", label: "Usage", icon: BarChartIcon, group: 0 },
  { id: "appearance", label: "Appearance", icon: PaletteIcon, group: 1 },
  { id: "yours", label: `Your ${APP}`, icon: SparklesIcon, group: 1 },
  { id: "capabilities", label: "Capabilities", icon: SlidersIcon, group: 1 },
  { id: "notifications", label: "Notifications", icon: BellIcon, group: 1 },
  { id: "privacy", label: "Privacy", icon: ShieldIcon, group: 1 },
  { id: "wellbeing", label: "Wellbeing", icon: HeartIcon, group: 1 },
  { id: "plugins", label: "Plugins", icon: PlugIcon, group: 2 },
  { id: "code", label: "Code", icon: CodeIcon, group: 2 },
  { id: "desktop", label: "Desktop app", icon: LaptopIcon, group: 3 },
];

const NAV: SideNavSection[] = [0, 1, 2, 3].map((group) => ({
  items: SECTIONS.filter((s) => s.group === group).map((s) => ({ id: s.id, label: s.label, icon: s.icon, href: `#${s.id}` })),
}));

export function SettingsDialog({ section, onSection, onClose, onBrowsePlugins }: { section: string | null; onSection: (id: string) => void; onClose: () => void; onBrowsePlugins: () => void }) {
  // Keep the last section on screen while the dialog fades out.
  const last = useRef(section ?? "account");
  if (section) last.current = section;
  const id = last.current;
  const pages: Record<string, ReactNode> = {
    account: <Account />, billing: <Billing />, usage: <Usage />, appearance: <Appearance />, yours: <Yours />, capabilities: <Capabilities />,
    notifications: <Notifications />, privacy: <Privacy />, wellbeing: <Wellbeing />, plugins: <Plugins onBrowse={onBrowsePlugins} />, code: <Code />, desktop: <Desktop />,
  };
  const current = SECTIONS.find((s) => s.id === id) ?? SECTIONS[0]!;
  return (
    <Modal size="xl" isOpen={section !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog title="Settings" className="h-dvh max-h-176" bodyClassName="flex flex-col overflow-hidden p-0 md:flex-row">
        <div className="hidden w-56 shrink-0 overflow-y-auto border-e border-line p-3 md:block">
          <SideNavigation aria-label="Settings" sections={NAV} currentId={current.id} onNavigate={(next, event) => { event.preventDefault(); onSection(next); }} />
        </div>
        <div className="border-b border-line p-3 md:hidden">
          <Select aria-label="Settings section" selectedKey={current.id} onSelectionChange={(key) => key !== null && onSection(String(key))} className="w-full">
            {SECTIONS.map((s) => <SelectItem key={s.id} id={s.id}>{s.label}</SelectItem>)}
          </Select>
        </div>
        <div key={current.id} className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-canvas">
          <div className="flex animate-reveal flex-col gap-4 p-4 sm:p-5">
            <h3 className="text-title-sm-strong text-fg">{current.label}</h3>
            {pages[current.id]}
          </div>
        </div>
      </Dialog>
    </Modal>
  );
}
