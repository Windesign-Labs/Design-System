import { useEffect, useState } from "react";
import {
  BarChartIcon, BellIcon, BoxIcon, CreditCardIcon, DownloadIcon, FileTextIcon, FilterIcon, HomeIcon, InfoCircleIcon, SearchIcon, SettingsIcon, TruckIcon, UsersIcon,
  Avatar, Blockquote, Breadcrumb, BreadcrumbItem, Button, Chip, Code, Dialog, Drawer, Heading, HoverCard, IconButton, Input, Kbd, Link, Menu, MenuIcon, MenuItem, MenuSection, MenuSeparator, MenuTrigger, Meter, NavigationMenu, NavigationMenuItem,
  NavigationMenuLink, NavigationMenuPanelLink, Pagination, PaginationDots, PillTab, PillTabList, Popover, PopoverTrigger, ProgressBar, ProgressCircle, Prose, SegmentedControl,
  SegmentedControlItem, Select, SelectItem, Spinner, Stepper, Switch, Tab, TabList, TabPanel, Tabs, Text, Tooltip, TooltipTrigger, cx, focusRingNative, toast,
} from "@agenticuix/react";
import type { DrawerPlacement } from "@agenticuix/react";
import { Pressable } from "react-aria-components";
import { Columns, Group, HOVER, Sample, swapClass, useSwap } from "./parts";
import { Logo } from "./shell";

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms));

/* ---------------------------------------------------------------- navbar */

export function NavbarPage() {
  const [tab, setTab] = useState("orders");
  return (
    <div className="flex flex-col gap-4">
      <Group title="Site navigation" description="Plain links, and entries that open a panel of links. The panel grows from its entry, and moving along the bar slides it. On a phone the links fold into one menu.">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4">
          <Logo />
          <div className="hidden md:block">
            <NavigationMenu aria-label="Site">
              <NavigationMenuLink href="?page=ui-navbar" isCurrent>Overview</NavigationMenuLink>
              <NavigationMenuItem label="Product" footer={<Link href="?page=cards" variant="standalone">See everything it does</Link>}>
                <NavigationMenuPanelLink href="?page=tables" icon={BoxIcon} title="Orders" description="Pack, ship and track." />
                <NavigationMenuPanelLink href="?page=dashboard" icon={BarChartIcon} title="Reports" description="Sales by day, week and month." />
                <NavigationMenuPanelLink href="?page=account" icon={UsersIcon} title="Customers" description="Who buys, and how often." />
                <NavigationMenuPanelLink href="?page=ui-progress" icon={TruckIcon} title="Deliveries" description="Routes and drop-offs." />
              </NavigationMenuItem>
              <NavigationMenuItem label="Help" columns={1}>
                <NavigationMenuPanelLink href="?page=ui-accordion" title="Questions" description="Short answers to common ones." />
                <NavigationMenuPanelLink href="?page=form-vertical" title="Contact" description="Write to the team." />
              </NavigationMenuItem>
              <NavigationMenuLink href="?page=ui-footer">Pricing</NavigationMenuLink>
            </NavigationMenu>
          </div>
          <span className="flex items-center gap-2">
            <Button variant="primary" size="sm" onPress={() => toast.info("Sign-up is on the Authentication pages")}>Start free</Button>
            <span className="md:hidden">
              <MenuTrigger>
                <Pressable><IconButton variant="secondary" size="sm" icon={MenuIcon} aria-label="Open the site menu" /></Pressable>
                <Menu placement="bottom end">
                  <MenuItem href="?page=ui-navbar">Overview</MenuItem>
                  <MenuSection title="Product">
                    <MenuItem href="?page=tables" icon={BoxIcon}>Orders</MenuItem>
                    <MenuItem href="?page=dashboard" icon={BarChartIcon}>Reports</MenuItem>
                    <MenuItem href="?page=account" icon={UsersIcon}>Customers</MenuItem>
                    <MenuItem href="?page=ui-progress" icon={TruckIcon}>Deliveries</MenuItem>
                  </MenuSection>
                  <MenuSection title="Help">
                    <MenuItem href="?page=ui-accordion">Questions</MenuItem>
                    <MenuItem href="?page=form-vertical">Contact</MenuItem>
                  </MenuSection>
                  <MenuSeparator />
                  <MenuItem href="?page=ui-footer">Pricing</MenuItem>
                </Menu>
              </MenuTrigger>
            </span>
          </span>
        </div>
      </Group>
      <Columns>
        <Group title="An app bar" description="The mark, a search, and the actions for the whole app.">
          <div className="p-4">
            <div className="flex items-center gap-2 rounded-item border border-line bg-surface px-3 py-2">
              <Logo />
              <Input aria-label="Search" placeholder="Search" size="sm" leadingIcon={SearchIcon} className="ms-2 hidden min-w-0 flex-1 sm:flex" />
              <span className="ms-auto flex items-center gap-1">
                <IconButton variant="ghost" size="sm" icon={BellIcon} aria-label="Notifications" tooltip="Notifications" />
                <IconButton variant="ghost" size="sm" icon={SettingsIcon} aria-label="Settings" tooltip="Settings" />
                <Avatar size="sm" color="blue" initials="MS" alt="Mira Solanki" />
              </span>
            </div>
          </div>
        </Group>
        <Group title="A bar of sections" description="For the parts of one screen. The mark under the current section slides.">
          <div className="p-4">
            <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
              <TabList aria-label="Sections">
                <Tab id="orders" icon={BoxIcon} count={128}>Orders</Tab>
                <Tab id="payments" icon={CreditCardIcon}>Payments</Tab>
                <Tab id="files" icon={FileTextIcon} count={6}>Files</Tab>
              </TabList>
              <TabPanel id="orders" className="animate-reveal pt-4 text-body-sm text-fg-secondary outline-none">128 orders are waiting to be packed.</TabPanel>
              <TabPanel id="payments" className="animate-reveal pt-4 text-body-sm text-fg-secondary outline-none">All payments for this week have cleared.</TabPanel>
              <TabPanel id="files" className="animate-reveal pt-4 text-body-sm text-fg-secondary outline-none">Six invoices are ready to download.</TabPanel>
            </Tabs>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* --------------------------------------------------------------- drawers */

export function DrawersPage() {
  const [side, setSide] = useState<DrawerPlacement | null>(null);
  const [last, setLast] = useState<DrawerPlacement>("end");
  const [filters, setFilters] = useState(false);
  const open = (p: DrawerPlacement) => { setLast(p); setSide(p); };
  return (
    <div className="flex flex-col gap-4">
      <Group title="From three edges" description="A drawer slides in from an edge and runs its full length. The page stays behind it.">
        <Sample label="Open one">
          <Button variant="secondary" onPress={() => open("start")}>From the start</Button>
          <Button variant="secondary" onPress={() => open("end")}>From the end</Button>
          <Button variant="secondary" onPress={() => open("bottom")}>From the bottom</Button>
        </Sample>
      </Group>
      <Group title="A panel of filters" description="A common use: settings for the page behind, applied when the drawer closes.">
        <Sample label="With a form and actions">
          <Button variant="primary" leadingIcon={FilterIcon} onPress={() => setFilters(true)}>Filter orders</Button>
        </Sample>
      </Group>
      <Drawer placement={last} size={last === "bottom" ? "sm" : "md"} isOpen={side !== null} onOpenChange={(o) => !o && setSide(null)}>
        <Dialog title={`Drawer from the ${last}`} description="Escape, the close button or a click outside closes it." footer={({ close }) => <Button variant="primary" onPress={close}>Done</Button>}>
          <p className="text-body-md text-pretty text-fg-secondary">Focus moves into the drawer and stays there until it closes, then goes back to the button that opened it.</p>
        </Dialog>
      </Drawer>
      <Drawer placement="end" isOpen={filters} onOpenChange={setFilters}>
        <Dialog
          title="Filter orders"
          footer={({ close }) => (
            <>
              <Button variant="secondary" onPress={close}>Cancel</Button>
              <Button variant="primary" onPress={() => { close(); toast.success("Filters applied"); }}>Apply</Button>
            </>
          )}
        >
          <div className="flex flex-col gap-5">
            <Select label="Status" defaultSelectedKey="all">
              <SelectItem id="all">All statuses</SelectItem>
              <SelectItem id="paid">Paid</SelectItem>
              <SelectItem id="shipped">Shipped</SelectItem>
            </Select>
            <Input label="Customer" placeholder="Any customer" />
            <Switch defaultSelected>Only orders from this month</Switch>
          </div>
        </Dialog>
      </Drawer>
    </div>
  );
}

/* ------------------------------------------- pagination and breadcrumbs */

export function PaginationPage() {
  const [page, setPage] = useState(3);
  const [dot, setDot] = useState(1);
  const [shown, leaving] = useSwap(page);
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Pages" description="Previous and next, the pages near you, and the first and last.">
          <div className="flex flex-col gap-4 p-4">
            <p className={cx("text-body-sm text-fg-secondary", swapClass(leaving))}>Showing orders {(shown - 1) * 8 + 1} to {shown * 8} of 128.</p>
            <Pagination aria-label="Pages of orders" page={page} totalPages={16} onChange={setPage} />
          </div>
        </Group>
        <Group title="Dots" description="For a few steps in a row, such as a tour or a gallery.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Dots"><PaginationDots aria-label="Step" total={5} page={dot} onPageChange={setDot} /></Sample>
            <Sample label="Lines"><PaginationDots aria-label="Step, as lines" variant="line" total={5} page={dot} onPageChange={setDot} /></Sample>
          </div>
        </Group>
      </Columns>
      <Group title="Breadcrumbs" description="The way back up, one level at a time. A long trail folds its middle away.">
        <div className="flex flex-col divide-y divide-line">
          <Sample label="A short trail">
            <Breadcrumb aria-label="Short trail">
              <BreadcrumbItem href="?page=dashboard">Dashboard</BreadcrumbItem>
              <BreadcrumbItem href="?page=tables">Orders</BreadcrumbItem>
              <BreadcrumbItem current>Order 4821</BreadcrumbItem>
            </Breadcrumb>
          </Sample>
          <Sample label="With an icon for home">
            <Breadcrumb aria-label="Trail with an icon">
              <BreadcrumbItem href="?page=dashboard" icon={HomeIcon}>Home</BreadcrumbItem>
              <BreadcrumbItem href="?page=account">Account settings</BreadcrumbItem>
              <BreadcrumbItem current>Notifications</BreadcrumbItem>
            </Breadcrumb>
          </Sample>
          <Sample label="A long trail, folded">
            <Breadcrumb aria-label="Long trail" maxItems={4}>
              <BreadcrumbItem href="?page=dashboard">Dashboard</BreadcrumbItem>
              <BreadcrumbItem href="?page=tables">Orders</BreadcrumbItem>
              <BreadcrumbItem href="?page=tables">December</BreadcrumbItem>
              <BreadcrumbItem href="?page=tables">Order 4821</BreadcrumbItem>
              <BreadcrumbItem href="?page=tables">Deliveries</BreadcrumbItem>
              <BreadcrumbItem current>Drop-off 2</BreadcrumbItem>
            </Breadcrumb>
          </Sample>
        </div>
      </Group>
    </div>
  );
}

/* -------------------------------------------------------------- progress */

const CHECKOUT = [
  { id: "cart", label: "Cart", description: "3 items" },
  { id: "shipping", label: "Shipping", description: "Address and speed" },
  { id: "payment", label: "Payment", description: "Card or invoice" },
  { id: "review", label: "Review", description: "Check and place" },
];

export function ProgressPage() {
  const [value, setValue] = useState(35);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState("shipping");

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setValue((v) => Math.min(100, v + 5)), 240);
    return () => window.clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (value >= 100 && running) { setRunning(false); toast.success("Export finished"); }
  }, [value, running]);

  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group
          title="Bars"
          description="How far along a task is. The fill glides to each new value."
          action={<Button variant="secondary" size="xs" isDisabled={running} onPress={() => { setValue(0); setRunning(true); }}>Run an export</Button>}
        >
          <div className="flex flex-col gap-5 p-4">
            <ProgressBar label="Exporting orders" value={value} maxValue={100} showValue hint={value >= 100 ? "Done" : running ? "Working" : "Paused"} />
            <ProgressBar label="Small" size="sm" value={60} maxValue={100} showValue />
            <ProgressBar label="Large" size="lg" value={82} maxValue={100} showValue />
            <ProgressBar label="When the length is not known" isIndeterminate />
          </div>
        </Group>
        <Group title="Rings and meters" description="A ring fits a tight spot. A meter shows an amount in a known range, and warns as it fills.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Rings">
              <ProgressCircle aria-label="Upload, small" size="sm" value={value} />
              <ProgressCircle aria-label="Upload" size="md" value={value} showValue />
              <ProgressCircle aria-label="Upload, large" size="lg" tone="accent" value={value} showValue />
              <ProgressCircle aria-label="Working" size="md" isIndeterminate />
            </Sample>
            <div className="flex flex-col gap-5 p-4">
              <Meter label="Storage" value={42} valueLabel="4.2 of 10 GB" />
              <Meter label="Seats" value={88} valueLabel="22 of 25" />
              <Meter label="Monthly emails" value={97} valueLabel="9,700 of 10,000" segments={10} />
            </div>
          </div>
        </Group>
      </Columns>
      <Group title="Steps" description="Where someone is in a sequence. The line draws forward as each step is finished.">
        <div className="flex flex-col gap-5 p-4">
          <div className="overflow-x-auto pb-1"><Stepper aria-label="Checkout" steps={CHECKOUT} currentStep={step} /></div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" isDisabled={step === "cart"} onPress={() => setStep(CHECKOUT[Math.max(0, CHECKOUT.findIndex((s) => s.id === step) - 1)]!.id)}>Back</Button>
            <Button variant="primary" size="sm" isDisabled={step === "review"} onPress={() => setStep(CHECKOUT[Math.min(CHECKOUT.length - 1, CHECKOUT.findIndex((s) => s.id === step) + 1)]!.id)}>Continue</Button>
          </div>
        </div>
      </Group>
    </div>
  );
}

/* -------------------------------------------------------------- spinners */

export function SpinnersPage() {
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Five sizes" description="An arc turning on a faint track. Use it only where the wait is short and the shape of the result is not known.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="With a track" className="gap-6">
              {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Spinner key={s} size={s} aria-label={`Loading, ${s}`} />)}
            </Sample>
            <Sample label="Without a track" className="gap-6">
              {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Spinner key={s} size={s} track={false} aria-label={`Loading, ${s}, no track`} />)}
            </Sample>
          </div>
        </Group>
        <Group title="In place" description="Inside the thing that is working, so the reader knows what is busy.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="In a button">
              <Button variant="primary" isPending={busy} onPress={async () => { setBusy(true); await pause(1600); setBusy(false); toast.success("Sent"); }}>Send invoice</Button>
              <Button variant="secondary" leadingIcon={DownloadIcon} isPending={busy} onPress={async () => { setBusy(true); await pause(1600); setBusy(false); }}>Download</Button>
            </Sample>
            <Sample label="Beside a line of text">
              <Button variant="secondary" size="sm" isDisabled={loading} onPress={async () => { setLoading(true); await pause(2000); setLoading(false); }}>Check stock</Button>
              <span key={String(loading)} className="flex animate-reveal items-center gap-2 text-body-sm text-fg-secondary">
                {loading ? <><Spinner size="xs" aria-hidden />Checking the warehouse</> : "Stock is up to date."}
              </span>
            </Sample>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* --------------------------------------------------------- tabs and pills */

export function TabsPage() {
  const [pill, setPill] = useState("all");
  const [view, setView] = useState("list");
  const [shown, leaving] = useSwap(pill);
  const [seen, leavingView] = useSwap(view);
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Tabs" description="Switch between views of one thing. The mark slides to the tab you pick.">
          <div className="p-4">
            <Tabs defaultSelectedKey="details">
              <TabList aria-label="Order">
                <Tab id="details">Details</Tab>
                <Tab id="items" count={3}>Items</Tab>
                <Tab id="history">History</Tab>
              </TabList>
              <TabPanel id="details" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">Order 4821 was placed on 10 December and paid by card.</TabPanel>
              <TabPanel id="items" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">Linen throw, desk lamp and a canvas tote.</TabPanel>
              <TabPanel id="history" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">Packed at 11:40, collected by the courier at 14:05.</TabPanel>
            </Tabs>
          </div>
        </Group>
        <Group title="With icons and counts" description="An icon names the view; a count says how much is in it.">
          <div className="p-4">
            <Tabs defaultSelectedKey="orders">
              <TabList aria-label="Shop">
                <Tab id="orders" icon={BoxIcon} count={128}>Orders</Tab>
                <Tab id="people" icon={UsersIcon} count={312}>Customers</Tab>
                <Tab id="reports" icon={BarChartIcon}>Reports</Tab>
              </TabList>
              <TabPanel id="orders" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">128 orders are waiting to be packed.</TabPanel>
              <TabPanel id="people" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">312 new customers this week.</TabPanel>
              <TabPanel id="reports" className="animate-reveal pt-4 text-body-sm text-pretty text-fg-secondary outline-none">The November report is ready to open.</TabPanel>
            </Tabs>
          </div>
        </Group>
      </Columns>
      <Columns>
        <Group title="Pills" description="A filter over one list. The list fades to its new contents.">
          <div className="flex flex-col gap-4 p-4">
            <PillTabList aria-label="Filter orders">
              {[["all", "All"], ["open", "Open"], ["shipped", "Shipped"], ["returned", "Returned"]].map(([id, label]) => (
                <PillTab key={id} isSelected={pill === id} onSelect={() => setPill(id!)}>{label}</PillTab>
              ))}
            </PillTabList>
            <p className={cx("text-body-sm text-fg-secondary", swapClass(leaving))}>
              {{ all: "128 orders in all.", open: "47 orders are open.", shipped: "77 orders have shipped.", returned: "4 orders came back." }[shown]}
            </p>
          </div>
        </Group>
        <Group title="A segmented control" description="Two or three ways to see the same thing. The filled tile slides.">
          <div className="flex flex-col items-start gap-4 p-4">
            <SegmentedControl aria-label="View" selectedKeys={[view]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setView(String(v)); }}>
              <SegmentedControlItem id="list">List</SegmentedControlItem>
              <SegmentedControlItem id="board">Board</SegmentedControlItem>
              <SegmentedControlItem id="calendar">Calendar</SegmentedControlItem>
            </SegmentedControl>
            <p className={cx("text-body-sm text-fg-secondary", swapClass(leavingView))}>
              {{ list: "Orders as rows, newest first.", board: "Orders as cards, in a column for each status.", calendar: "Orders on the day they are due." }[seen]}
            </p>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------------- toasts */

export function ToastsPage() {
  return (
    <div className="flex flex-col gap-4">
      <Group title="Brief messages" description="A toast slides in, says one thing, and leaves on its own. Several stack, and the stack opens on hover.">
        <div className="flex flex-col divide-y divide-line">
          <Sample label="Five kinds">
            <Button variant="secondary" onPress={() => toast.show("Order 4821 was opened")}>Neutral</Button>
            <Button variant="secondary" onPress={() => toast.info("A new report is ready")}>Info</Button>
            <Button variant="secondary" onPress={() => toast.success("Payout sent")}>Success</Button>
            <Button variant="secondary" onPress={() => toast.warning("The card on file expires this month")}>Warning</Button>
            <Button variant="secondary" onPress={() => toast.error("The export failed. Try again.")}>Error</Button>
          </Sample>
          <Sample label="With more to say">
            <Button variant="secondary" onPress={() => toast.success("Order archived", { description: "It is out of the list, and kept for 30 days." })}>With a second line</Button>
            <Button variant="secondary" onPress={() => toast.show("Order deleted", { action: { label: "Undo", onAction: () => toast.success("Order restored") } })}>With an undo</Button>
          </Sample>
          <Sample label="For work that takes a moment">
            <Button
              variant="primary"
              onPress={() => void toast.promise(pause(1800), { loading: "Exporting 128 orders", success: "Export ready. This is a sample, so no file was made.", error: "The export failed" })}
            >
              Export orders
            </Button>
            <Button variant="tertiary" onPress={() => toast.clear()}>Clear all</Button>
          </Sample>
        </div>
      </Group>
    </div>
  );
}

/* ------------------------------------------------- tooltips and popovers */

export function TooltipsPage() {
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Tooltips" description="A short label on hover or keyboard focus. It names the control; it never holds anything to press.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="Four sides">
              {(["top", "right", "bottom", "left"] as const).map((side) => (
                <TooltipTrigger key={side}>
                  <Button variant="secondary">{side[0]!.toUpperCase() + side.slice(1)}</Button>
                  <Tooltip placement={side}>Opens on the {side}</Tooltip>
                </TooltipTrigger>
              ))}
            </Sample>
            <Sample label="On an icon, with a shortcut">
              <TooltipTrigger>
                <Button variant="ghost" iconOnly leadingIcon={SearchIcon} aria-label="Search" />
                <Tooltip>Search <Kbd className="ms-1">⌘K</Kbd></Tooltip>
              </TooltipTrigger>
              <TooltipTrigger>
                <Button variant="ghost" iconOnly leadingIcon={InfoCircleIcon} aria-label="About payouts" />
                <Tooltip size="md">Payouts reach your bank in one working day.</Tooltip>
              </TooltipTrigger>
            </Sample>
          </div>
        </Group>
        <Group title="Popovers" description="A small panel anchored to its button, for a few settings or a short form.">
          <div className="flex flex-col divide-y divide-line">
            <Sample label="With controls">
              <PopoverTrigger>
                <Button variant="secondary" leadingIcon={SettingsIcon}>Table settings</Button>
                <Popover title="Table settings" placement="bottom start">
                  <div className="flex w-60 flex-col gap-3">
                    <Switch defaultSelected>Show totals</Switch>
                    <Switch>Compact rows</Switch>
                    <Switch defaultSelected>Sticky header</Switch>
                  </div>
                </Popover>
              </PopoverTrigger>
              <PopoverTrigger>
                <Button variant="secondary">Rename</Button>
                <Popover title="Rename the view" placement="bottom">
                  {({ close }) => (
                    <div className="flex w-64 flex-col gap-3">
                      <Input aria-label="Name" defaultValue="Open orders" />
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onPress={close}>Cancel</Button>
                        <Button variant="primary" size="sm" onPress={() => { close(); toast.success("View renamed"); }}>Save</Button>
                      </div>
                    </div>
                  )}
                </Popover>
              </PopoverTrigger>
            </Sample>
            <Sample label="A preview while the pointer rests">
              <p className="text-body-md text-fg-secondary">
                Packed by{" "}
                <HoverCard trigger={<a href="?page=account" className={cx("rounded-xs text-fg underline decoration-accent-600 underline-offset-4 hover:text-fg-accent", HOVER, focusRingNative)}>Aarav Mehta</a>}>
                  <div className="flex w-60 items-center gap-3">
                    <Avatar size="md" initials="AM" alt="" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-body-sm-strong text-fg">Aarav Mehta</span>
                      <span className="truncate text-caption text-fg-secondary">Warehouse lead, online now</span>
                    </div>
                  </div>
                </HoverCard>{" "}
                at 11:40.
              </p>
            </Sample>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ------------------------------------------------------------ typography */

const HEADINGS = [["display-lg", "Display large"], ["display-md", "Display medium"], ["display-sm", "Display small"], ["title-lg", "Title large"], ["title-md", "Title medium"], ["title-sm", "Title small"]] as const;

export function TypographyPage() {
  return (
    <div className="flex flex-col gap-4">
      <Group title="Headings" description="Six sizes on one scale. The size names say the role, not the pixel count.">
        <ul className="flex flex-col divide-y divide-line">
          {HEADINGS.map(([size, label]) => (
            <li key={size} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3">
              <Heading level={3} size={size} className="min-w-0 truncate">{label}</Heading>
              <Code>{size}</Code>
            </li>
          ))}
        </ul>
      </Group>
      <Columns>
        <Group title="Body text" description="Three sizes, three levels of emphasis, and tones for status.">
          <div className="flex flex-col gap-3 p-4">
            <Text>Medium, the default for reading: orders placed before 2 pm ship the same day.</Text>
            <Text size="sm">Small, for secondary lines and dense tables.</Text>
            <Text size="caption" tone="secondary">Caption, for labels, hints and timestamps.</Text>
            <Text strong>Strong text marks the one thing to notice.</Text>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <Text size="sm" tone="success">Paid in full</Text>
              <Text size="sm" tone="warning">Due in 3 days</Text>
              <Text size="sm" tone="danger">Payment failed</Text>
            </div>
            <Text size="sm" mono>FG-1040 · 4821 · 10 Dec 2026</Text>
            <Text size="sm">Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search, or run <Code className="whitespace-nowrap">fennel export --month dec</Code> from a terminal.</Text>
          </div>
        </Group>
        <Group title="Quotes and labels" description="A pull quote with its source, and the small marks that sit beside text.">
          <div className="flex flex-col gap-5 p-4">
            <Blockquote cite="Noor Haddad, customer">The lamp arrived a day early, and the packing was careful.</Blockquote>
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant="compact" color="lime">Paid</Chip>
              <Chip variant="compact" color="yellow">Pending</Chip>
              <Chip variant="compact" color="rose">Refunded</Chip>
              <Link href="?page=ui-badges" variant="standalone">More badges</Link>
            </div>
          </div>
        </Group>
      </Columns>
      <Group title="Long-form text" description="An article keeps a comfortable line length, with spacing set for reading.">
        <div className="p-4 sm:p-6">
          <Prose>
            <h3>Packing an order well</h3>
            <p>A parcel is the first thing a customer touches. <strong>Pack it as if you were there when it is opened</strong>: nothing loose, nothing crushed, and the invoice where it can be found.</p>
            <ul>
              <li>Wrap anything breakable twice, and fill the gaps.</li>
              <li>Put the heaviest item at the bottom.</li>
              <li>Seal every seam, then shake the box once. If it rattles, open it again.</li>
            </ul>
            <p>Most damage happens in the last mile. A <a href="?page=ui-progress">tracked delivery</a> tells you where, and a photo at the door settles most disputes before they start.</p>
          </Prose>
        </div>
      </Group>
    </div>
  );
}
