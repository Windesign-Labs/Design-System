import type { CSSProperties, ReactNode } from "react";
import { CalendarDate } from "@internationalized/date";
import { Calendar, RadioCard, Tag as DsTag, TagGroup } from "@windesign-ds/react";
import {
  Avatar,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Checkbox,
  CheckIcon,
  ChevronDownIcon,
  CloseButton,
  EditIcon,
  GripIcon,
  Input,
  InputOtp,
  Link,
  Radio,
  RadioGroup,
  Switch,
  Tab,
  TabList,
  Tabs,
  UserIcon,
  cx,
} from "@windesign-ds/react";
import { CATALOG } from "../showcase/catalog";
import "./fixes.css";

/* A preview of the recommended fix for one finding. Nothing here changes a
   live component: "live" previews wrap the real component in a .fx-* scope
   whose CSS exists only on this page, and "sketch" previews are drawn by hand. */
export interface FixDemo {
  now: (theme: "light" | "dark") => ReactNode;
  after: (theme: "light" | "dark") => ReactNode;
  /** live: the real component with a page-only override. sketch: drawn for this page. */
  kind: "live" | "sketch";
  /** Force the theme of the stage. "both" shows light and dark one under the other. */
  themes?: "both" | "light" | "dark";
  /** Token overrides for the After stage (used for the one-accent previews). */
  afterStyle?: CSSProperties;
  note?: string;
}

const bySlug = new Map(CATALOG.map((e) => [e.slug, e]));
const P = (slug: string) => bySlug.get(slug)?.preview() ?? null;

/* The single accent used in the "one accent" previews: the lighter step, which
   dark already uses. White text on it is 4.86:1 and it is 3.7:1 against the dark surface. */
const ONE_ACCENT = {
  "--ds-color-accent-700": "var(--ds-color-cobalt-600)",
  "--ds-color-accent-800": "var(--ds-color-cobalt-700)",
} as CSSProperties;

const Row = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("flex flex-wrap items-center justify-center gap-4", className)}>{children}</div>
);
const Col = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("flex flex-col gap-3", className)}>{children}</div>
);
const Tag = ({ children }: { children: ReactNode }) => <span className="font-mono text-caption text-fg-secondary">{children}</span>;

/* Dashed outline that shows the size of a click target. */
function Hit({ size, good, children }: { size: number; good?: boolean; children: ReactNode }) {
  return (
    <span className="flex flex-col items-center gap-2">
      <span className="relative inline-flex items-center justify-center" style={{ width: 28, height: 28 }}>
        {children}
        <span
          className={cx("pointer-events-none absolute outline-1 outline-dashed", good ? "outline-status-success-text" : "outline-fg-danger")}
          style={{ width: size, height: size }}
        />
      </span>
      <Tag>
        {size}×{size}
      </Tag>
    </span>
  );
}

/* ---------- sketches ---------- */

function StatusSketch({ warning, danger }: { warning: string; danger: string }) {
  const item = (label: string, color: string, pct: string) => (
    <div className="flex w-56 flex-col gap-1.5">
      <span className="flex items-center gap-2 text-body-sm-strong text-fg">
        <span className="size-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full" style={{ background: color, width: pct }} />
      </span>
    </div>
  );
  return (
    <Col>
      {item("Storage almost full", warning, "82%")}
      {item("Payment failed", danger, "100%")}
    </Col>
  );
}

function SelectSketch({ listClass }: { listClass: string }) {
  return (
    <div className="flex w-64 flex-col gap-1.5">
      <span className="text-body-md-strong text-fg">Country</span>
      <span className="flex h-10 w-64 items-center justify-between rounded-control-md bg-surface px-3 text-body-md text-fg ring ring-line-field ring-inset">
        India <ChevronDownIcon className="size-4 text-icon-secondary" />
      </span>
      <span className={cx("flex flex-col rounded-control-md border border-line bg-surface p-1 shadow-md", listClass)}>
        {["India", "Indonesia", "Ireland"].map((c, i) => (
          <span key={c} className={cx("flex h-8 items-center justify-between rounded-item px-2 text-body-md text-fg", i === 0 && "bg-surface-hover")}>
            {c}
            {i === 0 && <CheckIcon className="size-4 text-icon-secondary" />}
          </span>
        ))}
      </span>
    </div>
  );
}

function MenuSketch({ disabledClass }: { disabledClass: string }) {
  const rows: [string, string, boolean][] = [
    ["Undo", "Ctrl Z", false],
    ["Redo", "Ctrl Y", true],
    ["Cut", "Ctrl X", false],
    ["Copy", "Ctrl C", false],
  ];
  return (
    <span className="flex w-48 flex-col rounded-control-md border border-line bg-surface p-1 shadow-md">
      {rows.map(([label, key, off]) => (
        <span key={label} className={cx("flex h-8 items-center justify-between rounded-item px-2 text-body-md", off ? disabledClass : "text-fg")}>
          {label}
          <span className={cx("text-caption", off ? disabledClass : "text-fg-secondary")}>{key}</span>
        </span>
      ))}
    </span>
  );
}

function ResizableSketch({ active }: { active?: boolean }) {
  const pane = "flex h-24 flex-1 items-center justify-center rounded-control-md bg-muted text-caption text-fg-secondary";
  return (
    <div className="flex w-72 items-stretch gap-0">
      <span className={pane}>List</span>
      <span className="relative flex w-4 items-center justify-center">
        <span className={cx("h-full rounded-full", active ? "w-0.5 bg-accent-600" : "w-px bg-line")} />
        <span
          className={cx(
            "absolute flex h-6 w-3 items-center justify-center rounded-control-xs border",
            active ? "border-accent-600 bg-surface text-accent-600" : "border-line bg-surface text-icon-quaternary",
          )}
        >
          <GripIcon className="size-3" />
        </span>
      </span>
      <span className={pane}>Detail</span>
    </div>
  );
}

function PickerPanel() {
  return (
    <>
      <span className="grid grid-cols-7 gap-1.5 p-3">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} className={cx("size-4 rounded-full", i === 9 ? "bg-accent-600" : "bg-muted")} />
        ))}
      </span>
    </>
  );
}

function DateTimeSketch({ fixed }: { fixed?: boolean }) {
  const footer = (
    <span className="flex items-center justify-between gap-2 border-t border-line bg-surface px-3 py-2">
      <span className="text-caption text-fg-secondary">Time 10:30</span>
      <span className="rounded-control-xs bg-accent-600 px-2 py-0.5 text-caption-strong text-on-action">Done</span>
    </span>
  );
  return (
    <div className="flex flex-col items-center gap-1.5">
      <Tag>window</Tag>
      <div className="relative h-48 w-64 overflow-hidden rounded-control-md border border-line-field bg-canvas">
        <span className="absolute inset-x-6 top-3 flex h-8 items-center rounded-control-sm bg-surface px-2 text-caption text-fg ring ring-line-field ring-inset">
          12 Dec 2026, 10:30
        </span>
        {fixed ? (
          <span className="absolute inset-x-6 top-12 bottom-2 flex flex-col overflow-hidden rounded-control-md border border-line bg-surface shadow-md">
            <span className="min-h-0 flex-1 overflow-hidden">
              <PickerPanel />
            </span>
            {footer}
          </span>
        ) : (
          <span className="absolute inset-x-6 top-12 flex h-52 flex-col overflow-hidden rounded-control-md border border-line bg-surface shadow-md">
            <PickerPanel />
            <span className="mt-auto">{footer}</span>
          </span>
        )}
      </div>
    </div>
  );
}

function ScheduleSketch({ tall }: { tall?: boolean }) {
  return (
    <div className="flex w-64 flex-col">
      {["9:00", "9:30", "10:00"].map((t, i) => (
        <div key={t} className="relative flex h-10 items-start gap-2 border-t border-line">
          <span className="w-10 pt-1 text-caption text-fg-secondary">{t}</span>
          {i === 1 &&
            (tall ? (
              <span className="mt-0.5 flex h-5 w-28 items-center rounded-control-xs bg-accent-600/15 px-1.5 text-caption-strong text-fg">Standup</span>
            ) : (
              <span className="mt-0.5 flex w-28 items-center overflow-hidden rounded-control-xs bg-accent-600/15 px-1.5 text-fg" style={{ height: 10, fontSize: 9, lineHeight: "10px" }}>
                Stan…
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}

const SWATCHES = ["#2745F5", "#0E9F6E", "#D97706", "#EC2830", "#7C3AED", "#0B0E14"];
function SwatchSketch({ fixed }: { fixed?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        {SWATCHES.map((c, i) => (
          <span key={c} className="relative inline-flex items-center justify-center" style={{ width: 26, height: 26 }}>
            <span className="rounded-full" style={{ width: 22, height: 22, background: c }} />
            {i < 2 && (
              <span
                className={cx("pointer-events-none absolute outline-1 outline-dashed", fixed ? "outline-status-success-text" : "outline-fg-danger")}
                style={{ width: fixed ? 26 : 22, height: fixed ? 26 : 22 }}
              />
            )}
          </span>
        ))}
      </div>
      <Tag>{fixed ? 'Screen reader: "Cobalt blue, #2745F5". Target 24×24 or more.' : 'Screen reader: "button". Target 22×22.'}</Tag>
    </div>
  );
}

function RadiiSketch({ radii }: { radii: [number, number, number, number, number] }) {
  const [panel, area, field, swatch, thumb] = radii;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex w-52 flex-col gap-2 border border-line bg-surface p-3 shadow-md" style={{ borderRadius: panel }}>
        <span className="relative h-20 bg-linear-to-br from-accent-300 to-accent-700" style={{ borderRadius: area }}>
          <span className="absolute top-3 right-6 size-4 border-2 border-white" style={{ borderRadius: thumb }} />
        </span>
        <span className="flex h-7 items-center bg-muted px-2 text-caption text-fg" style={{ borderRadius: field }}>
          #2745F5
        </span>
        <span className="flex gap-1.5">
          {SWATCHES.slice(0, 5).map((c) => (
            <span key={c} className="size-5" style={{ background: c, borderRadius: swatch }} />
          ))}
        </span>
      </div>
      <Tag>radii: {[...new Set(radii)].join(", ")}px</Tag>
    </div>
  );
}

/* ---------- the previews ---------- */

export const DEMOS: Record<string, FixDemo> = {
  /* system-wide */
  "sys:accent-theme": {
    kind: "live",
    themes: "both",
    afterStyle: ONE_ACCENT,
    now: () => <Button>Save changes</Button>,
    after: () => <Button>Save changes</Button>,
    note: "The preview uses the lighter step, rgb(56, 97, 255), in both themes. White text on it measures 4.86:1, and it is 3.7:1 against the dark surface. The darker step is only 2.8:1 against the dark surface.",
  },
  "sys:two-accents": {
    kind: "live",
    themes: "light",
    afterStyle: ONE_ACCENT,
    now: () => <AccentSet />,
    after: () => <AccentSet />,
    note: "Preview of one blue for everything. It uses the lighter step, the same value as the accent preview above, so only the Button moves.",
  },
  "sys:accent-text-dark": {
    kind: "live",
    themes: "dark",
    now: () => <AccentTextSet />,
    after: () => (
      <div className="fx-text-accent">
        <AccentTextSet />
      </div>
    ),
    note: "After: link, tertiary button and selected tab all use one lighter accent step for text in dark (about 6.6:1).",
  },
  "sys:status-theme": {
    kind: "sketch",
    themes: "both",
    now: (t) => (t === "dark" ? <StatusSketch warning="rgb(255,185,0)" danger="rgb(251,44,54)" /> : <StatusSketch warning="rgb(187,77,0)" danger="rgb(231,0,11)" />),
    after: () => <StatusSketch warning="rgb(217,119,6)" danger="rgb(236,40,48)" />,
    note: "After uses one value per status in both themes: warning rgb(217, 119, 6) and danger rgb(236, 40, 48). Both pass 3:1 on the light and the dark surface.",
  },
  "sys:selected-states": {
    kind: "live",
    now: () => (
      <Col className="items-center">
        {P("segmented-control")}
        {P("pill-tabs")}
        {P("pagination")}
      </Col>
    ),
    after: () => (
      <Col className="fx-pill fx-pagination items-center">
        {P("segmented-control")}
        {P("pill-tabs")}
        {P("pagination")}
      </Col>
    ),
    note: "Segmented Control is the reference and does not change. Pill Tabs and Pagination take the same bordered tile.",
  },
  "sys:small-targets": {
    kind: "sketch",
    now: () => (
      <Hit size={20}>
        <CloseButton size="xs" aria-label="Close" />
      </Hit>
    ),
    after: () => (
      <Hit size={24} good>
        <CloseButton size="xs" aria-label="Close" />
      </Hit>
    ),
    note: "The dashed box is the area that reacts to a click. The button looks the same.",
  },
  "sys:tiny-text": {
    kind: "live",
    now: () => (
      <Row>
        <Avatar size="xs" initials="RC" color="blue" />
        <Avatar size="sm" initials="SP" color="lime" />
      </Row>
    ),
    after: () => (
      <Row className="fx-tiny">
        <span className="relative inline-flex">
          <Avatar size="xs" color="blue" />
          <UserIcon className="absolute inset-0 m-auto size-3 text-avatar-blue-fg" />
        </span>
        <Avatar size="sm" initials="SP" color="lime" />
      </Row>
    ),
    note: "The smallest avatar shows an icon, and the next size sets its initials at 11px.",
  },
  "sys:disabled-accent": {
    kind: "live",
    themes: "both",
    now: () => <Button isDisabled>Send feedback</Button>,
    after: () => (
      <span className="fx-disabled">
        <Button isDisabled>Send feedback</Button>
      </span>
    ),
  },
  "sys:required-mark": {
    kind: "live",
    now: () => (
      <Col className="w-64">
        <Input label="Work email" isRequired placeholder="you@company.com" />
        <Input label="Company" placeholder="Northwind" />
      </Col>
    ),
    after: () => (
      <Col className="w-64">
        <Input label="Work email" placeholder="you@company.com" />
        <Input label="Company (optional)" placeholder="Northwind" />
      </Col>
    ),
  },

  /* components */
  "button-group:four-looks": {
    kind: "live",
    now: () => (
      <Col>
        {(["default", "accent", "solid", "underline"] as const).map((v) => (
          <Range key={v} variant={v} />
        ))}
      </Col>
    ),
    after: () => (
      <Col>
        <Range variant="default" />
        <Range variant="solid" />
      </Col>
    ),
  },
  "social-button:crash": {
    kind: "sketch",
    now: () => (
      <span className="max-w-64 rounded-control-md border border-line-danger bg-danger-subtle px-3 py-2 font-mono text-caption text-fg-danger">
        Error: useGoogleAuth must be used inside GoogleAuthProvider
      </span>
    ),
    after: () => <Button variant="secondary">Continue with Google</Button>,
    note: "After: with no provider the button still renders and calls onPress.",
  },
  "toolbar:link-accent": {
    kind: "live",
    now: () => P("toolbar"),
    after: () => <div className="fx-toolbar">{P("toolbar")}</div>,
  },
  "input-otp:no-label": {
    kind: "live",
    now: () => <InputOtp length={6} aria-label="Verification code" />,
    after: () => (
      <Col className="gap-1.5">
        <span className="text-body-md-strong text-fg">Enter the 6-digit code</span>
        <span className="text-body-sm text-fg-secondary">We sent it to the phone ending in 42.</span>
        <InputOtp length={6} aria-label="Verification code" />
        <span className="text-body-sm text-fg-danger">That code is not right. Check it and try again.</span>
      </Col>
    ),
    note: "After shows the three new slots together: label, hint and error. The error appears only when the code is wrong.",
  },
  "editable-text:no-affordance": {
    kind: "live",
    now: () => P("editable-text"),
    after: () => (
      <span className="fx-editable inline-flex items-center gap-2">
        {P("editable-text")}
        <EditIcon className="size-4 text-icon-secondary" />
      </span>
    ),
    note: "After: the dotted underline is always there. The pencil is drawn here as it would appear on hover and focus.",
  },
  "mentions-input:resize-grip": {
    kind: "live",
    now: () => P("mentions-input"),
    after: () => <div className="fx-nogrip flex w-full justify-center">{P("mentions-input")}</div>,
  },
  "select:list-width": {
    kind: "sketch",
    now: () => <SelectSketch listClass="w-52" />,
    after: () => <SelectSketch listClass="w-64" />,
  },
  "checkbox-card:cut-description": {
    kind: "live",
    now: () => P("checkbox-card"),
    after: () => <div className="fx-wrap2">{P("checkbox-card")}</div>,
  },
  "radio-card:cut-description": {
    kind: "live",
    now: () => <LongRadioCards />,
    after: () => (
      <div className="fx-wrap2">
        <LongRadioCards />
      </div>
    ),
  },
  "radio-card:faint-border": {
    kind: "live",
    themes: "dark",
    now: () => P("radio-card"),
    after: () => <div className="fx-radio-border">{P("radio-card")}</div>,
  },
  "switch-card:cut-description": {
    kind: "live",
    now: () => P("switch-card"),
    after: () => <div className="fx-wrap2">{P("switch-card")}</div>,
  },
  "switch:off-tint": {
    kind: "live",
    themes: "light",
    now: () => P("switch"),
    after: () => <div className="fx-switch">{P("switch")}</div>,
  },
  "slider:thin-track": {
    kind: "live",
    now: () => P("slider"),
    after: () => <div className="fx-slider">{P("slider")}</div>,
  },
  "multi-select:chevron-outside": {
    kind: "live",
    now: () => P("multi-select"),
    after: () => <div className="fx-ms flex w-full justify-center">{P("multi-select")}</div>,
  },
  "tag-group:solid-selected": {
    kind: "live",
    now: () => <SkillTags />,
    after: () => (
      <div className="fx-tags">
        <SkillTags />
      </div>
    ),
  },
  "color-picker:unnamed-swatches": {
    kind: "sketch",
    now: () => <SwatchSketch />,
    after: () => <SwatchSketch fixed />,
  },
  "color-picker:many-radii": {
    kind: "sketch",
    now: () => <RadiiSketch radii={[24, 14, 8, 3, 11]} />,
    after: () => <RadiiSketch radii={[16, 10, 10, 6, 6]} />,
    note: "A simplified picker, drawn to show the radii only.",
  },
  "pill-tabs:theme-look": {
    kind: "live",
    themes: "both",
    now: () => P("pill-tabs"),
    after: () => <div className="fx-pill">{P("pill-tabs")}</div>,
  },
  "pagination:faint-current": {
    kind: "live",
    now: () => P("pagination"),
    after: () => <div className="fx-pagination flex w-full justify-center">{P("pagination")}</div>,
  },
  "stepper:many-accents": {
    kind: "live",
    now: () => P("stepper"),
    after: () => <div className="fx-stepper flex w-full justify-center">{P("stepper")}</div>,
  },
  "citation:tiny-marker": {
    kind: "live",
    themes: "both",
    now: () => P("citation"),
    after: () => <div className="fx-citation">{P("citation")}</div>,
  },
  "spinner:faint-small": {
    kind: "live",
    themes: "dark",
    now: () => P("spinner"),
    after: () => <div className="fx-spinner">{P("spinner")}</div>,
  },
  "dropdown:bare-trigger": {
    kind: "sketch",
    now: () => <span className="text-body-md text-fg">Options</span>,
    after: () => (
      <Button variant="secondary">
        <span className="inline-flex items-center gap-1.5">
          Options <ChevronDownIcon className="size-4 text-icon-secondary" />
        </span>
      </Button>
    ),
  },
  "drawer:native-radios": {
    kind: "live",
    now: () => (
      <Col className="gap-2">
        {["Everyone", "Only me"].map((l, i) => (
          <label key={l} className="flex items-center gap-2 text-body-md text-fg">
            <input type="radio" name="native-demo" defaultChecked={i === 0} /> {l}
          </label>
        ))}
      </Col>
    ),
    after: () => (
      <RadioGroup aria-label="Who can see this" defaultValue="all">
        <Radio value="all">Everyone</Radio>
        <Radio value="me">Only me</Radio>
      </RadioGroup>
    ),
  },
  "menu:disabled-dark": {
    kind: "sketch",
    themes: "dark",
    now: () => <MenuSketch disabledClass="text-fg-disabled" />,
    after: () => <MenuSketch disabledClass="text-fg-tertiary" />,
  },
  "avatar:mixed-fallback": {
    kind: "live",
    now: () => (
      <Row className="gap-2">
        <Avatar size="lg" initials="RC" color="blue" />
        <Avatar size="lg" initials="AM" />
        <Avatar size="lg" initials="JL" color="pink" />
        <Avatar size="lg" initials="GH" />
      </Row>
    ),
    after: () => (
      <Row className="gap-2">
        <Avatar size="lg" initials="RC" color="blue" />
        <Avatar size="lg" initials="AM" color="lime" />
        <Avatar size="lg" initials="JL" color="pink" />
        <Avatar size="lg" initials="GH" color="blue" />
      </Row>
    ),
  },
  "avatar-group:cut-initials": {
    kind: "live",
    themes: "both",
    now: () => P("avatar-group"),
    after: () => <div className="fx-avatars">{P("avatar-group")}</div>,
  },
  "resizable:faint-handle": {
    kind: "sketch",
    now: () => <ResizableSketch />,
    after: () => <ResizableSketch active />,
    note: "After is drawn as it looks while the pointer is over the handle.",
  },
  "calendar:selected-day": {
    kind: "live",
    themes: "both",
    now: () => <div className="-my-10">{P("calendar")}</div>,
    after: () => <div className="fx-cal-solid -my-10">{P("calendar")}</div>,
  },
  "calendar:unavailable": {
    kind: "live",
    now: () => (
      <div className="-my-10">
        <WeekdayCalendar />
      </div>
    ),
    after: () => (
      <div className="fx-cal-off -my-10">
        <WeekdayCalendar />
      </div>
    ),
    note: "Weekends cannot be picked in this example.",
  },
  "date-time-picker:cut-popover": {
    kind: "sketch",
    now: () => <DateTimeSketch />,
    after: () => <DateTimeSketch fixed />,
    note: "A simplified drawing. After: the calendar part scrolls, and the Time row and Done stay in view.",
  },
  "schedule:short-events": {
    kind: "sketch",
    now: () => <ScheduleSketch />,
    after: () => <ScheduleSketch tall />,
  },
};

function LongRadioCards() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="team" className="w-64">
      <RadioCard value="solo" title="Solo" description="For one person working alone." />
      <RadioCard value="team" title="Team" description="Shared projects, roles and one bill." />
    </RadioGroup>
  );
}

function WeekdayCalendar() {
  return (
    <Calendar
      aria-label="Delivery day"
      defaultValue={new CalendarDate(2026, 11, 12)}
      isDateUnavailable={(d) => {
        const day = new Date(d.year, d.month - 1, d.day).getDay();
        return day === 0 || day === 6;
      }}
      className="origin-center scale-75"
    />
  );
}

function AccentSet() {
  return (
    <Row>
      <Button>Save</Button>
      <Checkbox defaultSelected>Remember me</Checkbox>
      <RadioGroup aria-label="Plan" defaultValue="a" orientation="horizontal">
        <Radio value="a">Team</Radio>
      </RadioGroup>
      <Switch defaultSelected>Alerts</Switch>
    </Row>
  );
}

function AccentTextSet() {
  return (
    <Col className="items-center">
      <span className="text-body-md text-fg">
        Read the <Link href="#overview">token guide</Link>
      </span>
      <Button variant="tertiary">Add a step</Button>
      <Tabs defaultSelectedKey="overview">
        <TabList aria-label="Sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="activity">Activity</Tab>
        </TabList>
      </Tabs>
    </Col>
  );
}

function Range({ variant }: { variant: "default" | "accent" | "solid" | "underline" }) {
  return (
    <div className="flex items-center gap-4">
      <span className="w-20 font-mono text-caption text-fg-secondary">{variant}</span>
      <ButtonGroup aria-label={`Range, ${variant}`} variant={variant}>
        {["Day", "Week", "Month"].map((l) => (
          <ButtonGroupItem key={l} selected={l === "Week"}>
            {l}
          </ButtonGroupItem>
        ))}
      </ButtonGroup>
    </div>
  );
}

function SkillTags() {
  return (
    <TagGroup label="Skills" selectionMode="multiple" defaultSelectedKeys={["Typography", "Accessibility"]} size="sm" className="max-w-72">
      {["Typography", "Accessibility", "Motion", "Research"].map((s) => (
        <DsTag key={s} id={s}>
          {s}
        </DsTag>
      ))}
    </TagGroup>
  );
}
