import type { CSSProperties, ReactNode } from "react";
import { CalendarDate } from "@internationalized/date";
import { Calendar, Card, CardPanel, RadioCard, Tag as DsTag, TagGroup } from "@windesign-ds/react";
import {
  Avatar,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Checkbox,
  Chip,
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
  SocialButton,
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
  /** Stack Now and After one under the other, for wide components. */
  wide?: boolean;
}

const bySlug = new Map(CATALOG.map((e) => [e.slug, e]));
const P = (slug: string) => bySlug.get(slug)?.preview() ?? null;
const D = (slug: string) => {
  const e = bySlug.get(slug);
  return e ? (e.demo ?? e.preview)() : null;
};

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
  "social-button:brand-fills": {
    kind: "live",
    now: () => (
      <Col className="w-64">
        <SocialButton brand="google" fullWidth />
        <SocialButton brand="github" fullWidth />
      </Col>
    ),
    after: () => (
      <Col className="w-64">
        <SocialButton brand="google" appearance="white" fullWidth />
        <SocialButton brand="github" appearance="white" fullWidth />
      </Col>
    ),
    note: "After is the appearance the component already has, used as the default.",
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
  /* Pro and the newer system-wide issues */
  "sys:subtle-text-dark": {
    kind: "live",
    themes: "dark",
    now: () => <TrayHeader />,
    after: () => (
      <div className="fx-subtle">
        <TrayHeader />
      </div>
    ),
    note: "The helper line under Plan goes from 3.72:1 to about 5.5:1.",
  },
  "sys:image-text": {
    kind: "sketch",
    now: () => <CaptionSketch />,
    after: () => <CaptionSketch scrim />,
    note: "Artwork drawn for this page. White on this orange is 3.7:1, like the real demo. The scrim is a dark fade under the caption only.",
  },
  "sys:bg-text": {
    kind: "sketch",
    themes: "both",
    now: () => <PatternSketch />,
    after: () => <PatternSketch scrim />,
    note: "A dot pattern drawn for this page. After: the pattern fades to the surface colour behind the text.",
  },
  "step-wizard:position-three-ways": {
    kind: "live",
    wide: true,
    now: () => D("step-wizard"),
    after: () => <div className="fx-wizard flex w-full justify-center">{D("step-wizard")}</div>,
  },
  "stat-card:accent-sparkline": {
    kind: "live",
    now: () => P("stat-card"),
    after: () => <div className="fx-spark flex w-full justify-center">{P("stat-card")}</div>,
    note: "After uses the first chart colour, teal. It is the same on main and in PR 15.",
  },
  "text-highlighter:pale-wash": {
    kind: "live",
    themes: "light",
    now: () => P("text-highlighter"),
    after: () => <div className="fx-mark">{P("text-highlighter")}</div>,
  },
  "hold-button:no-danger-cue": {
    kind: "live",
    now: () => P("hold-button"),
    after: () => <div className="fx-hold">{P("hold-button")}</div>,
  },
  "follow-tooltip:cut-initials": {
    kind: "live",
    now: () => P("follow-tooltip"),
    after: () => <div className="fx-follow">{P("follow-tooltip")}</div>,
  },
  "vanish-input:placeholder-label": {
    kind: "live",
    now: () => P("vanish-input"),
    after: () => (
      <div className="flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-body-md-strong text-fg">Ask about this thread</span>
        {P("vanish-input")}
      </div>
    ),
  },
  "scan-loader:label-on-pixels": {
    kind: "sketch",
    now: () => <ScanSketch />,
    after: () => <ScanSketch strip />,
  },
  /* Agent UI */
  "calendar:today-not-marked": {
    kind: "live",
    now: () => <TodayCalendar />,
    after: () => (
      <div className="fx-cal-today">
        <TodayCalendar />
      </div>
    ),
    note: "The calendar opens on the current month. After: today has a thin ring.",
  },
  "smart-date-picker:today-not-marked": {
    kind: "live",
    now: () => <TodayCalendar />,
    after: () => (
      <div className="fx-cal-today">
        <TodayCalendar />
      </div>
    ),
    note: "Shown on the Calendar that the picker uses. After: today has a thin ring.",
  },
  "citation-card:tiny-marker": {
    kind: "live",
    themes: "both",
    now: () => P("citation-card"),
    after: () => <div className="fx-citation">{P("citation-card")}</div>,
  },
  "period-stats:accent-sparkline": {
    kind: "live",
    wide: true,
    now: () => D("period-stats"),
    after: () => <div className="fx-spark flex w-full justify-center">{D("period-stats")}</div>,
    note: "After uses the first chart colour, teal. It is the same on main and in PR 15.",
  },
  "team-memory:category-colours": {
    kind: "live",
    wide: true,
    now: () => D("team-memory"),
    after: () => <div className="fx-neutral-chips flex w-full justify-center">{D("team-memory")}</div>,
  },
  "inline-text-diff:diff-text-contrast": {
    kind: "live",
    wide: true,
    themes: "light",
    now: () => D("inline-text-diff"),
    after: () => <div className="fx-diff flex w-full justify-center">{D("inline-text-diff")}</div>,
  },
  "decision-prompt:faint-progress": {
    kind: "sketch",
    themes: "light",
    now: () => <SegmentsSketch />,
    after: () => <SegmentsSketch marked />,
  },
  "health-score:dot-only": {
    kind: "sketch",
    now: () => <FactorSketch />,
    after: () => <FactorSketch words />,
  },
  "agent-run-timeline:close-hues": {
    kind: "sketch",
    now: () => <SpanSketch colors={["rgb(56,97,255)", "rgb(230,126,0)", "rgb(240,80,20)"]} labels={["Model", "Tool", "App"]} />,
    after: () => <SpanSketch colors={["var(--ds-color-chart-1)", "var(--ds-color-chart-2)", "var(--ds-color-chart-3)"]} labels={["Model", "Tool", "App"]} />,
    note: "After uses the first three chart colours from PR 15.",
  },
  "trace-view:close-hues": {
    kind: "sketch",
    now: () => <SpanSketch colors={["rgb(56,97,255)", "rgb(230,126,0)", "rgb(240,80,20)", "rgb(0,140,220)"]} labels={["LLM", "Tool", "Retrieval", "Sub-agent"]} />,
    after: () => (
      <SpanSketch colors={["var(--ds-color-chart-1)", "var(--ds-color-chart-2)", "var(--ds-color-chart-3)", "var(--ds-color-chart-5)"]} labels={["LLM", "Tool", "Retrieval", "Sub-agent"]} />
    ),
    note: "After uses four chart colours from PR 15 that are far apart in hue (1, 2, 3 and 5).",
  },
  "parallel-agents:avatar-contrast": {
    kind: "sketch",
    now: () => <SolidAvatars />,
    after: () => <PastelAvatars />,
    note: "Now is drawn with the measured colours. After is the real Avatar.",
  },
  "meeting-card:avatar-contrast": {
    kind: "sketch",
    now: () => <SolidAvatars stacked />,
    after: () => <PastelAvatars stacked />,
    note: "Now is drawn with the measured colours. After is the real Avatar with the smaller overlap.",
  },
  /* Blocks */
  "data-grid:faint-active-cell": {
    kind: "sketch",
    themes: "both",
    now: () => <GridSketch ring="ring-line-pressed" />,
    after: () => <GridSketch ring="ring-focus" />,
    note: "Northwind Freight is the active cell.",
  },
  "data-grid:header-hover": {
    kind: "sketch",
    now: () => <HoverSketch kind="header" />,
    after: () => <HoverSketch kind="header" fixed />,
    note: "Each pair shows the header at rest and with the pointer on it.",
  },
  "data-table:price-format": {
    kind: "sketch",
    now: () => <PriceSketch boxed />,
    after: () => <PriceSketch />,
  },
  "table-card:team-colours": {
    kind: "sketch",
    now: () => <TeamChips />,
    after: () => <TeamChips neutral />,
    note: "Drawn with the real Chip. The green Active chip is the only colour left in the row.",
  },
  "table-card:hidden-selection": {
    kind: "sketch",
    now: () => <SelectionSketch />,
    after: () => <SelectionSketch where />,
  },
  "settings-modal:copy": {
    kind: "sketch",
    now: () => (
      <CopySketch
        lines={[
          ["Plan card", "You are on 7x more usage than Regular."],
          ["Limits", "You are on 7x more usage than Premium"],
          ["Side list", "General, and again General"],
          ["Notifications", "Get notified when the mode needs to make a critical decision"],
        ]}
      />
    ),
    after: () => (
      <CopySketch
        lines={[
          ["Plan card", "You are on 7x more usage than Regular."],
          ["Limits", "Set how much each agent can use."],
          ["Side list", "General, and Desktop"],
          ["Notifications", "Get notified when the model needs to make a critical decision"],
        ]}
      />
    ),
    note: "Only the words change. The new Limits line is a suggestion.",
  },
  "agent-limits:accent-meters": {
    kind: "live",
    wide: true,
    now: () => D("agent-limits"),
    after: () => <div className="fx-limits flex w-full justify-center">{D("agent-limits")}</div>,
  },
  "questionnaire:cut-description": {
    kind: "live",
    wide: true,
    now: () => D("questionnaire"),
    after: () => <div className="fx-wrap2 flex w-full justify-center">{D("questionnaire")}</div>,
  },
  "month-calendar:colour-mismatch": {
    kind: "sketch",
    now: () => <LegendSketch />,
    after: () => <LegendSketch legend />,
    note: "Drawn with the block's own pill and bar colours. Read each pill against the bar of the same event.",
  },
  "table-card:row-action-hover": {
    kind: "sketch",
    now: () => <HoverSketch kind="edit" />,
    after: () => <HoverSketch kind="edit" fixed />,
    note: "Each pair shows the Edit button at rest and with the pointer on it. After is the ghost Icon Button hover tone.",
  },
  "month-calendar:arrow-hover": {
    kind: "sketch",
    themes: "light",
    now: () => <HoverSketch kind="arrow" />,
    after: () => <HoverSketch kind="arrow" fixed />,
    note: "Each pair shows the arrow at rest and with the pointer on it. After is the Icon Button hover tone.",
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

function TrayHeader() {
  return (
    <Card variant="framed" className="w-72">
      <div className="flex flex-col px-4 pt-3 pb-2">
        <span className="text-body-md-strong text-fg">Plan</span>
        <span className="text-caption text-fg-tertiary">4 steps · edit before it runs</span>
      </div>
      <CardPanel className="p-4 text-body-md text-fg">Read last quarter's churn report</CardPanel>
    </Card>
  );
}

function CaptionSketch({ scrim }: { scrim?: boolean }) {
  return (
    <div className="relative h-44 w-36 overflow-hidden rounded-surface" style={{ backgroundColor: "rgb(224 92 20)", backgroundImage: "linear-gradient(160deg, rgb(255 170 110 / 0.7), rgb(255 170 110 / 0) 60%)" }}>
      {scrim && <span className="absolute inset-x-0 bottom-0 h-20" style={{ background: "linear-gradient(to top, rgb(0 0 0 / 0.72), rgb(0 0 0 / 0))" }} />}
      <span className="absolute bottom-3 left-3 text-title-sm-strong" style={{ color: "#fff" }}>
        Kyoto
      </span>
    </div>
  );
}

function PatternSketch({ scrim }: { scrim?: boolean }) {
  return (
    <div
      className="relative flex h-36 w-72 items-center justify-center overflow-hidden rounded-surface border border-line bg-surface"
      style={{ backgroundImage: "radial-gradient(var(--ds-color-icon-tertiary) 1.4px, transparent 1.6px)", backgroundSize: "7px 7px" }}
    >
      {scrim && <span className="absolute inset-0" style={{ background: "radial-gradient(ellipse 62% 70% at center, var(--ds-color-bg-surface) 45%, transparent 100%)" }} />}
      <span className="relative flex flex-col items-center gap-1">
        <span className="text-title-md-strong text-fg">Dither Background</span>
        <span className="text-body-sm text-fg-secondary">Texture rather than colour</span>
      </span>
    </div>
  );
}

function ScanSketch({ strip }: { strip?: boolean }) {
  const cells = Array.from({ length: 120 }, (_, i) => (i * 37) % 11);
  return (
    <div className="relative h-44 w-52 overflow-hidden rounded-surface border border-line bg-surface">
      <span className="grid grid-cols-10 gap-1 p-2">
        {cells.map((v, i) => (
          <span key={i} className={cx("size-3 rounded-[2px]", v < 3 ? "bg-accent-600/40" : v < 5 ? "bg-accent-600/15" : "bg-transparent")} />
        ))}
      </span>
      <span className={cx("absolute inset-x-0 bottom-0 flex items-center justify-between px-2.5 py-1.5 text-caption text-fg", strip && "border-t border-line bg-surface")}>
        <span>Generating image…</span>
        <span>16%</span>
      </span>
    </div>
  );
}

function TodayCalendar() {
  return (
    <div className="-my-10">
      <Calendar aria-label="Day" className="origin-center scale-75" />
    </div>
  );
}

function SegmentsSketch({ marked }: { marked?: boolean }) {
  return (
    <div className="flex w-64 flex-col gap-2">
      <span className="text-body-md-strong text-fg">A few questions first</span>
      <span className="text-caption text-fg-secondary">Question 2 of 3</span>
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cx("h-1 flex-1 rounded-full", marked && i < 2 ? "bg-fg" : "bg-muted")} />
        ))}
      </span>
    </div>
  );
}

const FACTORS: [string, string, string, string][] = [
  ["Weekly active seats", "82%", "rgb(0,150,80)", "On track"],
  ["Open support tickets", "6", "rgb(217,119,6)", "Watch"],
  ["New feature adoption", "18%", "rgb(236,40,48)", "At risk"],
];
function FactorSketch({ words }: { words?: boolean }) {
  return (
    <div className="flex w-72 flex-col rounded-control-md border border-line bg-surface">
      {FACTORS.map(([label, value, color, word], i) => (
        <div key={label} className={cx("flex items-center gap-2 px-3 py-2 text-body-sm text-fg", i > 0 && "border-t border-line")}>
          <span className="size-2 rounded-full" style={{ background: color }} />
          <span className="flex-1">{label}</span>
          {words && <span className="text-caption text-fg-secondary">{word}</span>}
          <span className="w-9 text-end text-body-sm-strong">{value}</span>
        </div>
      ))}
    </div>
  );
}

function SpanSketch({ colors, labels }: { colors: string[]; labels: string[] }) {
  return (
    <div className="flex w-72 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {labels.map((l, i) => (
          <span key={l} className="flex items-center gap-1.5 text-caption text-fg-secondary">
            <span className="size-2 rounded-full" style={{ background: colors[i] }} />
            {l}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {labels.map((l, i) => (
          <span key={l} className="h-2 rounded-full" style={{ background: colors[i], width: `${38 + i * 9}%`, marginInlineStart: `${i * 16}%` }} />
        ))}
      </div>
    </div>
  );
}

const PEOPLE_MARKS: [string, string, "blue" | "lime" | "pink"][] = [
  ["R", "rgb(0,150,137)", "lime"],
  ["CK", "rgb(245,74,0)", "pink"],
  ["BC", "rgb(225,113,0)", "blue"],
];
function SolidAvatars({ stacked }: { stacked?: boolean }) {
  return (
    <div className="flex items-center" style={{ gap: stacked ? 0 : 8 }}>
      {PEOPLE_MARKS.map(([t, bg], i) => (
        <span
          key={t}
          className="flex size-8 items-center justify-center rounded-full text-caption-strong"
          style={{ backgroundColor: bg, color: "#fff", marginInlineStart: stacked && i > 0 ? -12 : 0 }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}
function PastelAvatars({ stacked }: { stacked?: boolean }) {
  return (
    <div className="fx-avatars flex items-center" style={{ gap: stacked ? 0 : 8 }}>
      {PEOPLE_MARKS.map(([t, , color], i) => (
        <span key={t} style={{ marginInlineStart: stacked && i > 0 ? -5 : 0 }}>
          <Avatar size="md" initials={t} color={color} />
        </span>
      ))}
    </div>
  );
}

function HoverSketch({ kind, fixed }: { kind: "header" | "arrow" | "edit"; fixed?: boolean }) {
  const cell = (hover: boolean) =>
    kind === "edit" ? (
      <span
        className={cx("flex size-8 items-center justify-center rounded-control-sm", hover ? "text-fg" : "text-icon-secondary")}
        style={hover && fixed ? { background: "color-mix(in oklch, currentColor 8%, transparent)" } : undefined}
      >
        <EditIcon aria-hidden className="size-4" />
      </span>
    ) : kind === "header" ? (
      <span className={cx("flex w-28 items-center justify-between border border-line px-3 py-2 text-body-sm text-fg-secondary", hover && fixed ? "bg-sunken-hover" : "bg-sunken")}>
        Account
      </span>
    ) : (
      <span className={cx("flex size-8 items-center justify-center rounded-control-sm text-icon-secondary", hover ? (fixed ? "bg-muted" : "bg-surface-hover") : "bg-surface")}>
        <ChevronDownIcon aria-hidden className="size-5 -rotate-90" />
      </span>
    );
  return (
    <Row>
      <Col className="items-center">
        {cell(false)}
        <Tag>rest</Tag>
      </Col>
      <Col className="items-center">
        {cell(true)}
        <Tag>hover</Tag>
      </Col>
    </Row>
  );
}

function GridSketch({ ring }: { ring: "ring-line-pressed" | "ring-focus" }) {
  const rows = [
    ["Northwind Freight", "Owen Park", "Europe"],
    ["Lumen Freight", "Tyler Hayes", "Europe"],
    ["Cedar Freight", "Daniel Kim", "Asia Pacific"],
  ];
  return (
    <div className="grid w-full max-w-md grid-cols-3 overflow-hidden rounded-control-md border border-line bg-surface text-body-sm text-fg">
      {["Account", "Owner", "Region"].map((h) => (
        <span key={h} className="border-b border-line bg-sunken px-3 py-2 text-fg-secondary">
          {h}
        </span>
      ))}
      {rows.map((row, r) =>
        row.map((cell, c) => (
          <span key={`${r}-${c}`} className={cx("truncate border-b border-line px-3 py-2 last:border-b-0", r === 0 && c === 0 && cx("ring-2 ring-inset", ring))}>
            {cell}
          </span>
        )),
      )}
    </div>
  );
}

function PriceSketch({ boxed }: { boxed?: boolean }) {
  const rows: [string, string, string][] = [
    ["Jordan Lee", "$3.412", "$3,412"],
    ["Aspen Lubin", "$1.899", "$1,899"],
    ["Kianna Vaccaro", "$145", "$145"],
  ];
  return (
    <div className="flex w-56 flex-col rounded-control-md border border-line bg-surface text-body-sm text-fg">
      <div className="flex justify-between border-b border-line px-3 py-2 text-fg-secondary">
        <span>Customer</span>
        <span>Price</span>
      </div>
      {rows.map(([name, dot, comma]) => (
        <div key={name} className="flex items-center justify-between border-b border-line px-3 py-2 last:border-b-0">
          <span>{name}</span>
          {boxed ? <span className="rounded-control-xs border border-line px-1.5 py-0.5">{dot}</span> : <span className="tabular-nums">{comma}</span>}
        </div>
      ))}
    </div>
  );
}

function TeamChips({ neutral }: { neutral?: boolean }) {
  const teams: [string, "blue" | "rose" | "purple" | "orange" | "cyan"][] = [
    ["Product", "blue"],
    ["Finance", "rose"],
    ["Design", "purple"],
    ["Engineering", "orange"],
    ["Marketing", "cyan"],
  ];
  return (
    <Col className="items-start">
      <Row>
        <Chip color="lime" className="text-caption-strong">
          Active
        </Chip>
        <span className="text-body-sm text-fg-secondary">Status</span>
      </Row>
      <Row className="flex-wrap">
        {teams.map(([team, color]) => (
          <Chip key={team} color={neutral ? "soft" : color} className="text-caption-strong">
            {team}
          </Chip>
        ))}
      </Row>
    </Col>
  );
}

function SelectionSketch({ where }: { where?: boolean }) {
  return (
    <div className="flex w-96 max-w-full flex-col gap-2 rounded-control-md border border-line bg-surface p-3 text-body-sm text-fg">
      <Row className="flex-nowrap whitespace-nowrap">
        <span className="text-body-md-strong">Team members</span>
        <span className="text-fg-secondary">{where ? "1 selected, on page 2" : "1 selected"}</span>
        {where && (
          <Button variant="tertiary" size="xs">
            Clear
          </Button>
        )}
      </Row>
      {["Andi Lane", "Ava Wright", "Candice Wu"].map((name) => (
        <Row key={name}>
          <span aria-hidden className="size-4 rounded-control-xs border border-line-control bg-surface" />
          <span>{name}</span>
        </Row>
      ))}
    </div>
  );
}

function CopySketch({ lines }: { lines: [string, string][] }) {
  return (
    <dl className="flex w-full max-w-xs flex-col gap-2 text-body-sm">
      {lines.map(([where, text]) => (
        <div key={where} className="flex flex-col">
          <dt className="text-caption text-fg-secondary">{where}</dt>
          <dd className="text-fg">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function LegendSketch({ legend }: { legend?: boolean }) {
  // name, pill classes, the bar the block draws today, the matching ink for After, sample title, agenda time
  const cats: [string, string, string, string, string, string][] = [
    ["Team", "bg-tag-purple text-tag-purple-fg", "bg-chart-5", "text-tag-purple-fg", "Team lunch", "12:30"],
    ["Deadline", "bg-tag-rose text-tag-rose-fg", "bg-chart-3", "text-tag-rose-fg", "Release v3.0", "16:00"],
    ["Work", "bg-tag-blue text-tag-blue-fg", "bg-chart-6", "text-tag-blue-fg", "Customer call", "17:30"],
    ["Personal", "bg-tag-lime text-tag-lime-fg", "bg-chart-2", "text-tag-lime-fg", "Dentist", "08:30"],
  ];
  return (
    <div className="flex w-64 flex-col gap-3 rounded-control-md border border-line bg-surface p-3">
      <span className="text-body-md-strong text-fg">October 2026</span>
      {legend && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-fg-secondary">
          {cats.map(([name, , , ink]) => (
            <li key={name} className="flex items-center gap-1.5">
              <span aria-hidden className={cx("size-2 rounded-full bg-current", ink)} />
              <span className="text-fg-secondary">{name}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-1.5">
        {cats.map(([name, pill, , , title]) => (
          <span key={name} className={cx("truncate rounded-control-xs px-1.5 py-0.5 text-caption-strong", pill)}>
            {title}
          </span>
        ))}
      </div>
      <ul className="flex flex-col gap-1.5 border-t border-line pt-3 text-body-sm text-fg">
        {cats.map(([name, , bar, ink, title, time]) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden className={cx("h-4 w-1 rounded-full", legend ? cx("bg-current", ink) : bar)} />
            <span className="tabular-nums text-fg-secondary">{time}</span>
            <span>{title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
