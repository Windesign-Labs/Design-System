import { useState } from "react";
import type { Selection } from "react-aria-components";
import {
  ArchiveIcon, ArrowRightIcon, BellIcon, BoxIcon, ChevronDownIcon, CopyIcon, DownloadIcon, EditIcon, HeartIcon, MailIcon, PlusIcon, SettingsIcon, ShareIcon, StarIcon, TrashIcon, TruckIcon, UserIcon,
  Accordion, AccordionItem, Alert, AlertDialog, Avatar, Badge, BadgeGroup, Button, ButtonGroup, ButtonGroupItem, Card, CardHeader, CardMedia, Carousel, CarouselItem, Chip, CloseButton,
  ContextMenu, ContextMenuArea, Dialog, DialogTrigger, Disclosure, Dropdown, DropdownDivider, DropdownGroup, DropdownItem, DropdownPopover, DropdownTrigger, Expand, IconButton, Input, Link,
  LinkButton, List, ListItem, Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, Modal, StableLabel, StatusDot, Textarea, ToggleButton, ToggleButtonGroup, cx, toast,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { APP } from "./data";
import { Art, Columns, Group, HOVER, Sample } from "./parts";
import { Logo } from "./shell";

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms));

/* ------------------------------------------------------------- accordion */

const FAQ: [string, string][] = [
  ["When do orders ship?", "Orders placed before 2 pm leave the warehouse the same day. Later orders leave the next working day."],
  ["Can I change an order after paying?", "Yes, until it is packed. Open the order and choose Edit; after packing, ask support to hold it."],
  ["How do refunds work?", "A refund goes back to the card or account that paid. It shows within three to five working days."],
  ["Do you deliver abroad?", "We deliver to 42 countries. Duties, where they apply, are shown at checkout before you pay."],
];

export function AccordionPage() {
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="One open at a time" description="Opening a section closes the one before it. The panel grows and the mark turns.">
          <div className="px-4 py-1">
            <Accordion defaultExpandedKeys={["0"]}>
              {FAQ.map(([q, a], i) => <AccordionItem key={q} id={String(i)} title={q}>{a}</AccordionItem>)}
            </Accordion>
          </div>
        </Group>
        <Group title="Several open, numbered" description="Each section opens on its own, and the numbers keep a long list in order.">
          <div className="px-4 py-1">
            <Accordion numbered allowsMultipleExpanded defaultExpandedKeys={["0", "2"]}>
              {FAQ.map(([q, a], i) => <AccordionItem key={q} id={String(i)} title={q}>{a}</AccordionItem>)}
            </Accordion>
          </div>
        </Group>
      </Columns>
      <Group title="A single disclosure" description="For one detail that most readers can skip.">
        <div className="px-4 py-1">
          <Disclosure title="Show the delivery terms" className="border-b-0">Free delivery applies to orders over $60 within the country. Oversized items carry a flat fee of $12.</Disclosure>
        </div>
      </Group>
    </div>
  );
}

/* ---------------------------------------------------------------- alerts */

const TONES = [
  { tone: "neutral", title: "Stock count on Friday", text: "The warehouse closes at 3 pm for the count." },
  { tone: "info", title: "A new report is ready", text: "November sales by region can be opened now." },
  { tone: "success", title: "Payout sent", text: "$4,210.00 is on its way to your bank." },
  { tone: "warning", title: "Card expires soon", text: "The card ending 4821 expires this month." },
  { tone: "danger", title: "Payment failed", text: "We could not charge the card on file." },
] as const;

export function AlertsPage() {
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-4">
      <Group title="Five tones" description="Each tone has its own icon and a word, so colour is never the only signal.">
        <div className="flex flex-col gap-3 p-4">
          {TONES.map((t) => <Alert key={t.tone} tone={t.tone} title={t.title}>{t.text}</Alert>)}
        </div>
      </Group>
      <Columns>
        <Group
          title="Can be dismissed"
          description="The alert folds away, and the rest moves up."
          action={<Button variant="tertiary" size="xs" isDisabled={hidden.length === 0} onPress={() => setHidden([])}>Bring back</Button>}
        >
          <div className="flex min-h-44 flex-col p-4">
            {TONES.slice(1, 3).map((t) => (
              <Expand key={t.tone} open={!hidden.includes(t.tone)} stagger={false}>
                <div className="pb-3"><Alert tone={t.tone} title={t.title} onDismiss={() => setHidden((h) => [...h, t.tone])}>{t.text}</Alert></div>
              </Expand>
            ))}
            {hidden.length === 2 && <p className="animate-reveal text-body-sm text-fg-tertiary">Both alerts are dismissed.</p>}
          </div>
        </Group>
        <Group title="With actions" description="When the reader can fix it, the fix is in the alert.">
          <div className="flex flex-col gap-3 p-4">
            <Alert
              tone="danger"
              title="Payment failed"
              actions={<><Button variant="secondary" size="sm" onPress={() => toast.info("Card update is not part of this demo")}>Update card</Button><Button variant="tertiary" size="sm" onPress={() => toast.success("We will try again tomorrow")}>Try again</Button></>}
            >
              We could not charge the card on file for December.
            </Alert>
            <Alert tone="info">A short alert can go without a title.</Alert>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------------- badges */

const CHIP_COLORS: ChipColor[] = ["neutral", "gray", "blue", "cyan", "lime", "yellow", "orange", "rose", "purple", "soft"];

export function BadgesPage() {
  return (
    <div className="flex flex-col gap-4">
      <Group title="Status chips" description="A soft tint and a word. The same ten colours in four weights.">
        <div className="flex flex-col divide-y divide-line">
          {(["subtle", "bold", "caption", "compact"] as const).map((v) => (
            <Sample key={v} label={v[0]!.toUpperCase() + v.slice(1)}>
              {CHIP_COLORS.map((c) => <Chip key={c} variant={v} color={c}>{c[0]!.toUpperCase() + c.slice(1)}</Chip>)}
            </Sample>
          ))}
        </div>
      </Group>
      <Columns>
        <Group title="Counts" description="A small number on a pill, for what is waiting.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="On their own"><Badge>4</Badge><Badge color="primary">12</Badge><Badge>99+</Badge></Sample>
            <Sample label="Beside a label">
              <Button variant="secondary"><span className="flex items-center gap-2">Inbox <Badge color="primary">4</Badge></span></Button>
              <Button variant="tertiary"><span className="flex items-center gap-2">Returns <Badge>12</Badge></span></Button>
              <span className="relative flex">
                <IconButton variant="secondary" icon={BellIcon} aria-label="Notifications, 2 new" />
                <StatusDot color="red" aria-hidden className="pointer-events-none absolute end-1.5 top-1.5" />
              </span>
            </Sample>
          </div>
        </Group>
        <Group title="Status dots and announcements" description="A dot for live state, and a badge with a message for news.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Dots">
              {([["green", "Online"], ["yellow", "Away"], ["red", "Busy"], ["indigo", "New"], ["gray", "Offline"]] as const).map(([c, l]) => (
                <span key={c} className="flex items-center gap-2 text-body-sm text-fg"><StatusDot color={c} aria-hidden />{l}</span>
              ))}
              <span className="flex items-center gap-2 text-body-sm text-fg"><StatusDot color="green" pulse aria-hidden />Live</span>
            </Sample>
            <Sample label="Announcements">
              <BadgeGroup badge="New" href="?page=tables" className={HOVER}>Orders can now be exported</BadgeGroup>
              <BadgeGroup badge="Fixed" color="success" align="trailing" href="?page=ui-alerts" className={HOVER}>Payout delays are resolved</BadgeGroup>
            </Sample>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* --------------------------------------------------------------- buttons */

export function ButtonsPage() {
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [range, setRange] = useState("week");
  return (
    <div className="flex flex-col gap-4">
      <Group title="Kinds" description="One primary action per view. The rest step down in weight.">
        <div className="flex flex-col divide-y divide-line">
          <Sample label="Five kinds">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="tertiary">Tertiary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </Sample>
          <Sample label="Disabled">
            <Button variant="primary" isDisabled>Primary</Button>
            <Button variant="secondary" isDisabled>Secondary</Button>
            <Button variant="tertiary" isDisabled>Tertiary</Button>
            <Button variant="danger" isDisabled>Danger</Button>
          </Sample>
          <Sample label="Three sizes">
            <Button variant="secondary" size="md">Medium</Button>
            <Button variant="secondary" size="sm">Small</Button>
            <Button variant="secondary" size="xs">Extra small</Button>
          </Sample>
        </div>
      </Group>
      <Columns>
        <Group title="With icons" description="An icon before the label names the action; an arrow after it steps forward on hover.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Icon and label">
              <Button variant="primary" leadingIcon={PlusIcon}>New order</Button>
              <Button variant="secondary" leadingIcon={DownloadIcon}>Export</Button>
              <Button variant="tertiary" trailingIcon={ArrowRightIcon}>Next step</Button>
            </Sample>
            <Sample label="Icon only, with a tooltip">
              <IconButton variant="secondary" icon={EditIcon} aria-label="Edit" tooltip="Edit" />
              <IconButton variant="secondary" icon={CopyIcon} aria-label="Duplicate" tooltip="Duplicate" />
              <IconButton variant="ghost" icon={ShareIcon} aria-label="Share" tooltip="Share" />
              <IconButton variant="ghost" icon={TrashIcon} aria-label="Delete" tooltip="Delete" />
              <IconButton variant="ghost" size="sm" icon={SettingsIcon} aria-label="Settings" tooltip="Settings" />
              <CloseButton aria-label="Close" />
            </Sample>
            <Sample label="Links that look like links">
              <LinkButton href="?page=tables">See all orders</LinkButton>
              <Link href="?page=account" variant="standalone">Account settings</Link>
            </Sample>
          </div>
        </Group>
        <Group title="States that change" description="A working button keeps its width, so nothing beside it moves.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Working">
              <Button variant="primary" isPending={busy} onPress={async () => { setBusy(true); await pause(1400); setBusy(false); toast.success("Saved"); }}>Save changes</Button>
              <Button variant="secondary" leadingIcon={HeartIcon} onPress={() => setSaved((s) => !s)}>
                <StableLabel text={saved ? "Saved" : "Save for later"} options={["Save for later", "Saved"]} />
              </Button>
            </Sample>
            <Sample label="Stays pressed">
              <ToggleButtonGroup aria-label="Text style" selectionMode="multiple" defaultSelectedKeys={["star"]}>
                <ToggleButton id="star" icon={StarIcon} aria-label="Starred" />
                <ToggleButton id="archive" icon={ArchiveIcon} aria-label="Archived" />
                <ToggleButton id="mail" icon={MailIcon}>Subscribed</ToggleButton>
              </ToggleButtonGroup>
            </Sample>
            <Sample label="Joined into one control">
              <ButtonGroup aria-label="Period">
                {["day", "week", "month"].map((id) => <ButtonGroupItem key={id} selected={range === id} onClick={() => setRange(id)}>{id[0]!.toUpperCase() + id.slice(1)}</ButtonGroupItem>)}
              </ButtonGroup>
            </Sample>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* -------------------------------------------------------------- carousel */

const SLIDES = [
  { series: 1, title: "Linen throw, sand", note: "From $48" },
  { series: 2, title: "Oak serving board", note: "From $36" },
  { series: 3, title: "Ceramic pour-over set", note: "From $64" },
  { series: 4, title: "Desk lamp, brass", note: "From $92" },
  { series: 5, title: "Canvas tote", note: "From $22" },
];

function Slide({ series, title, note }: (typeof SLIDES)[number]) {
  return (
    <Card>
      <CardMedia className="aspect-video"><Art series={series} /></CardMedia>
      <CardHeader title={title} description={note} />
    </Card>
  );
}

export function CarouselPage() {
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="One at a time" description="Arrows, dots, a swipe or the arrow keys move it. The slide glides; it never jumps.">
          <div className="p-4">
            <Carousel aria-label="Featured products" className="mx-auto w-full max-w-sm">
              {SLIDES.map((s) => <CarouselItem key={s.title}><Slide {...s} /></CarouselItem>)}
            </Carousel>
          </div>
        </Group>
        <Group title="With a peek of the next" description="Narrower slides show that there is more to the side.">
          <div className="p-4">
            <Carousel aria-label="More products" gap={12}>
              {SLIDES.map((s) => <CarouselItem key={s.title} className="w-3/5"><Slide {...s} /></CarouselItem>)}
            </Carousel>
          </div>
        </Group>
      </Columns>
      <Group title="Several across" description="On a wide screen three fit side by side; on a phone, one and a peek.">
        <div className="p-4">
          <Carousel aria-label="All products" gap={16}>
            {SLIDES.map((s) => <CarouselItem key={s.title} className="w-4/5 sm:w-2/5 lg:w-[calc(33.333%-11px)]"><Slide {...s} /></CarouselItem>)}
          </Carousel>
        </div>
      </Group>
    </div>
  );
}

/* -------------------------------------------------------------- collapse */

export function CollapsePage() {
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState(true);
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Show and hide" description="The content grows from its own height, and what is below moves with it.">
          <div className="flex flex-col items-start gap-3 p-4">
            <Button variant="secondary" aria-expanded={open} aria-controls="collapse-details" trailingIcon={ChevronDownIcon} onPress={() => setOpen((o) => !o)}>
              <StableLabel text={open ? "Hide details" : "Show details"} options={["Show details", "Hide details"]} />
            </Button>
            <Expand open={open} id="collapse-details" className="w-full">
              <p className="rounded-item border border-line bg-fg/3 p-3 text-body-sm text-pretty text-fg-secondary">
                Order 4821 has three items from two warehouses. The lamp ships on Friday; the rest ships today.
              </p>
            </Expand>
            <p className="text-caption text-fg-tertiary">This line moves down as the details open.</p>
          </div>
        </Group>
        <Group
          title="A panel of filters"
          description="A row of the page that folds away when it is not needed."
          action={<Button variant="tertiary" size="xs" aria-expanded={filters} onPress={() => setFilters((f) => !f)}><StableLabel text={filters ? "Hide filters" : "Show filters"} options={["Hide filters", "Show filters"]} /></Button>}
        >
          <div className="flex flex-col p-4">
            <Expand open={filters}>
              <div className="grid gap-3 pb-4 sm:grid-cols-2">
                <Input label="Customer" placeholder="Any customer" size="sm" />
                <Input label="Item" placeholder="Any item" size="sm" />
              </div>
            </Expand>
            <ul className="flex flex-col divide-y divide-line rounded-item border border-line">
              {["#4821, Aarav Mehta", "#4820, Clara Jensen", "#4819, Maya Lindqvist"].map((row) => <li key={row} className="px-3 py-2 text-body-sm text-fg">{row}</li>)}
            </ul>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ------------------------------------------------------------- dropdowns */

export function DropdownsPage() {
  const [sort, setSort] = useState("Newest first");
  const [density, setDensity] = useState<Selection>(new Set(["comfortable"]));
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Menus" description="A list of actions that opens from a button and grows from it.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Actions, with icons and shortcuts">
              <MenuTrigger>
                <Button variant="secondary" trailingIcon={ChevronDownIcon}>Order actions</Button>
                <Menu onAction={(k) => toast.info(`${String(k)} is not part of this demo`)}>
                  <MenuSection aria-label="Order">
                    <MenuItem id="Edit" icon={EditIcon} shortcut="E">Edit</MenuItem>
                    <MenuItem id="Duplicate" icon={CopyIcon} shortcut="D">Duplicate</MenuItem>
                    <MenuItem id="Archive" icon={ArchiveIcon}>Archive</MenuItem>
                  </MenuSection>
                  <MenuSeparator />
                  <MenuItem id="Delete" icon={TrashIcon} variant="danger">Delete</MenuItem>
                </Menu>
              </MenuTrigger>
              <MenuTrigger>
                <Button variant="primary" trailingIcon={ChevronDownIcon}>New</Button>
                <Menu onAction={(k) => toast.info(`New ${String(k).toLowerCase()} is not part of this demo`)}>
                  <MenuItem id="Order" icon={BoxIcon} description="For a customer">Order</MenuItem>
                  <MenuItem id="Customer" icon={UserIcon} description="A person or a company">Customer</MenuItem>
                  <MenuItem id="Delivery" icon={TruckIcon} description="A pick-up or a drop-off">Delivery</MenuItem>
                </Menu>
              </MenuTrigger>
            </Sample>
            <Sample label="A choice that stays ticked">
              <MenuTrigger>
                <Button variant="secondary" trailingIcon={ChevronDownIcon}>Row height</Button>
                <Menu selectionMode="single" disallowEmptySelection selectedKeys={density} onSelectionChange={setDensity}>
                  <MenuItem id="compact">Compact</MenuItem>
                  <MenuItem id="comfortable">Comfortable</MenuItem>
                  <MenuItem id="roomy">Roomy</MenuItem>
                </Menu>
              </MenuTrigger>
              <span className="text-body-sm text-fg-secondary">Now: <span key={[...density][0]} className="inline-block animate-reveal text-body-sm-strong text-fg">{String([...density][0])}</span></span>
            </Sample>
          </div>
        </Group>
        <Group title="Dropdown and right-click" description="A plain dropdown for one pick, and a menu that opens where you right-click.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Pick one">
              <Dropdown>
                <DropdownTrigger>{sort}</DropdownTrigger>
                <DropdownPopover aria-label="Sort orders">
                  <DropdownGroup label="By date">
                    {["Newest first", "Oldest first"].map((s) => <DropdownItem key={s} selected={sort === s} onSelect={() => setSort(s)}>{s}</DropdownItem>)}
                  </DropdownGroup>
                  <DropdownDivider />
                  <DropdownGroup label="By amount">
                    {["Largest first", "Smallest first"].map((s) => <DropdownItem key={s} selected={sort === s} onSelect={() => setSort(s)}>{s}</DropdownItem>)}
                  </DropdownGroup>
                </DropdownPopover>
              </Dropdown>
            </Sample>
            <Sample label="Right-click, long-press, or Shift and F10">
              <ContextMenu>
                <ContextMenuArea aria-label="Order 4821. Right-click, long-press or press Shift and F10 for actions." className={cx("w-full rounded-item border border-dashed border-line-hover p-4 hover:bg-fg/3", HOVER)}>
                  <p className="text-body-sm-strong text-fg">Order #4821</p>
                  <p className="text-caption text-fg-tertiary">Right-click anywhere in this box.</p>
                </ContextMenuArea>
                <Menu onAction={(k) => toast.info(`${String(k)} is not part of this demo`)}>
                  <MenuItem id="Open" shortcut="↵">Open</MenuItem>
                  <MenuItem id="Copy link" icon={CopyIcon}>Copy link</MenuItem>
                  <MenuItem id="Delete" icon={TrashIcon} variant="danger">Delete</MenuItem>
                </Menu>
              </ContextMenu>
            </Sample>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------------- footer */

const FOOT_LINKS: [string, string][] = [["Orders", "?page=tables"], ["Account", "?page=account"], ["Components", "?page=ui-buttons"], ["Help", "?page=ui-accordion"]];

export function FooterPage() {
  return (
    <div className="flex flex-col gap-4">
      <Group title="One line" description="The name and year on one side, a few links on the other.">
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4 text-body-sm text-fg-secondary">
          <p>© 2026 {APP} Goods</p>
          <nav aria-label="Footer, one line" className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {FOOT_LINKS.map(([l, h]) => <Link key={l} href={h} variant="quiet">{l}</Link>)}
          </nav>
        </footer>
      </Group>
      <Group title="With columns" description="For a site with many places to go: the mark, a line about the company, then links in groups.">
        <footer className="flex flex-col">
          <div className="grid gap-8 p-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-3">
              <Logo />
              <p className="max-w-xs text-body-sm text-pretty text-fg-secondary">Tools for small shops: orders, stock and customers in one place.</p>
            </div>
            {[
              { title: "Product", links: ["Orders", "Stock", "Customers", "Reports"] },
              { title: "Company", links: ["About", "Careers", "Press"] },
              { title: "Help", links: ["Guides", "Contact", "Status"] },
            ].map((g) => (
              <nav key={g.title} aria-label={g.title} className="flex flex-col gap-2">
                <h3 className="text-body-sm-strong text-fg">{g.title}</h3>
                <ul className="flex flex-col gap-1.5">
                  {g.links.map((l) => <li key={l}><Link href="?page=ui-footer" variant="quiet" className="text-body-sm">{l}</Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-6 py-3 text-caption text-fg-tertiary">
            <p>© 2026 {APP} Goods. A made-up company for a design demo.</p>
            <p>Made with care, and with system components only.</p>
          </div>
        </footer>
      </Group>
      <Group title="With a sign-up" description="A footer can carry one small action, such as the newsletter.">
        <footer className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 p-6">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h3 className="text-body-md-strong text-fg">Shop notes, once a month</h3>
            <p className="text-body-sm text-pretty text-fg-secondary">What sold, what we learned, and one idea to try.</p>
          </div>
          <div className="flex min-w-0 flex-1 basis-72 flex-wrap items-end gap-2">
            <Input type="email" aria-label="Email" placeholder="you@company.example" leadingIcon={MailIcon} className="min-w-0 flex-1 basis-48" />
            <Button variant="secondary" onPress={() => toast.success("Subscribed. This is a sample, so no email is sent.")}>Subscribe</Button>
          </div>
        </footer>
      </Group>
    </div>
  );
}

/* ----------------------------------------------------------- list groups */

const PEOPLE = [
  { id: "aarav", name: "Aarav Mehta", role: "Warehouse lead", initials: "AM", state: "green" as const },
  { id: "clara", name: "Clara Jensen", role: "Customer support", initials: "CJ", state: "green" as const },
  { id: "kofi", name: "Kofi Mensah", role: "Buyer", initials: "KM", state: "yellow" as const },
  { id: "yuki", name: "Yuki Tanaka", role: "Finance", initials: "YT", state: "gray" as const },
];

export function ListGroupsPage() {
  const [picked, setPicked] = useState<Selection>(new Set(["aarav"]));
  const count = picked === "all" ? PEOPLE.length : picked.size;
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="People, with something before and after" description="An avatar leads, a status closes. Rows answer hover and the arrow keys.">
          <div className="p-4">
            <List aria-label="Team" items={PEOPLE} onAction={(key) => toast.info(`Open ${PEOPLE.find((p) => p.id === key)?.name}`)}>
              {(p) => (
                <ListItem
                  id={p.id}
                  title={p.name}
                  description={p.role}
                  leading={<Avatar size="sm" initials={p.initials} alt="" />}
                  trailing={<StatusDot color={p.state} aria-label={p.state === "green" ? "Online" : p.state === "yellow" ? "Away" : "Offline"} />}
                />
              )}
            </List>
          </div>
        </Group>
        <Group title="Pick several" description="Each row carries a checkbox. The count updates as you choose." footer={<span key={count} className="animate-reveal text-caption tabular-nums text-fg-secondary">{count} of {PEOPLE.length} selected</span>}>
          <div className="p-4">
            <List aria-label="Team, selectable" items={PEOPLE} selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}>
              {(p) => <ListItem id={p.id} title={p.name} description={p.role} trailing={<Chip variant="compact" color="soft">{p.role.split(" ")[0]}</Chip>} />}
            </List>
          </div>
        </Group>
      </Columns>
      <Columns>
        <Group title="Plain, without a frame" description="For a list inside something that already has an edge.">
          <div className="p-2">
            <List aria-label="Shortcuts" framed={false}>
              <ListItem id="orders" title="Orders" description="128 to pack" trailing={<Badge color="primary">128</Badge>} />
              <ListItem id="returns" title="Returns" description="4 waiting" trailing={<Badge>4</Badge>} />
              <ListItem id="stock" title="Low stock" description="6 items" trailing={<Badge>6</Badge>} />
            </List>
          </div>
        </Group>
        <Group title="When it is empty" description="An empty list says so, in words.">
          <div className="p-4">
            <List aria-label="Archived orders" items={[] as { id: string }[]} renderEmptyState={() => <p className="px-4 py-8 text-center text-body-sm text-fg-secondary">Nothing is archived yet.</p>}>
              {(item) => <ListItem id={item.id} title={item.id} />}
            </List>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------------- modals */

export function ModalsPage() {
  const [asking, setAsking] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Group title="Dialogs" description="A dialog grows from the centre and dims the page. Escape, the close button or a click outside sends focus back to the button that opened it.">
        <div className="flex flex-col divide-y divide-line">
          <Sample label="A short form">
            <DialogTrigger>
              <Button variant="primary">Edit customer</Button>
              <Modal size="md">
                <Dialog
                  title="Edit customer"
                  description="These details appear on invoices."
                  footer={({ close }) => (
                    <>
                      <Button variant="secondary" onPress={close}>Cancel</Button>
                      <Button variant="primary" onPress={() => { close(); toast.success("Customer saved. This is a sample, so nothing was stored."); }}>Save</Button>
                    </>
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <Input label="Name" defaultValue="Aarav Mehta" />
                    <Input label="Email" type="email" defaultValue="aarav@halcyon.example" />
                    <Textarea label="Note" placeholder="Anything the team should know" rows={3} />
                  </div>
                </Dialog>
              </Modal>
            </DialogTrigger>
          </Sample>
          <Sample label="Four widths">
            {(["sm", "md", "lg", "xl"] as const).map((size) => (
              <DialogTrigger key={size}>
                <Button variant="secondary">{{ sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" }[size]}</Button>
                <Modal size={size}>
                  <Dialog title={`${{ sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" }[size]} dialog`} footer={({ close }) => <Button variant="primary" onPress={close}>Done</Button>}>
                    <p className="text-body-md text-pretty text-fg-secondary">The width suits the content: small for a question, large for a table or a long form.</p>
                  </Dialog>
                </Modal>
              </DialogTrigger>
            ))}
          </Sample>
          <Sample label="Long content scrolls inside">
            <DialogTrigger>
              <Button variant="secondary">Read the delivery terms</Button>
              <Modal size="lg">
                <Dialog title="Delivery terms" bodyClassName="max-h-80" footer={({ close }) => <Button variant="primary" onPress={close}>I understand</Button>}>
                  <div className="flex flex-col gap-3 text-body-md text-fg-secondary">
                    {Array.from({ length: 8 }, (_, i) => <p key={i}>{i + 1}. The body scrolls on its own while the title and the action stay in place, so the way out is always in reach.</p>)}
                  </div>
                </Dialog>
              </Modal>
            </DialogTrigger>
          </Sample>
          <Sample label="A question that needs an answer">
            <Button variant="danger" onPress={() => setAsking(true)}>Delete order</Button>
            <AlertDialog
              isOpen={asking}
              onOpenChange={setAsking}
              variant="danger"
              title="Delete order 4821?"
              primaryActionLabel="Delete order"
              pendingLabel="Deleting"
              onPrimaryAction={async () => { await pause(900); toast.success("Order deleted. This is a sample, so nothing was removed."); }}
            >
              The order and its history will be removed for good.
            </AlertDialog>
          </Sample>
        </div>
      </Group>
    </div>
  );
}
