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
    note: "The smallest avatar shows an icon, and the next size sets its initials at 12px, the caption step.",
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
  // ─── Charts ──────────────────────────────────────────────
  "sys:chart-palette": {
    kind: "sketch",
    themes: "both",
    now: (theme) => <PaletteSketch set={theme === "light" ? "main-light" : "main-dark"} />,
    after: () => <PaletteSketch set="pr15" />,
    note: "Nine swatches in slot order. Now is main today: a different set in each theme. After is PR 15: the same nine in both themes.",
  },
  "sys:chart-oranges": {
    kind: "sketch",
    now: () => <OrangesSketch order={[1, 2, 3, 4, 5, 6]} />,
    after: () => <OrangesSketch order={[1, 2, 3, 5, 6, 7]} />,
    note: "Six series in slot order. Now: slots 2 and 4, Search and Social, are orange and amber. After: amber moves to slot 7, so the first six are teal, orange, violet, sky, pink and green.",
  },
  "sys:chart-status-hues": {
    kind: "sketch",
    now: () => <OrdersSketch color="var(--ds-color-chart-9-active)" />,
    after: () => <OrdersSketch color={cv(1)} />,
    note: "A small copy of the Orders card. After uses slot 1, teal.",
  },
  "sys:chart-mark-labels": {
    kind: "sketch",
    themes: "both",
    now: () => <LabelBars />,
    after: () => <LabelBars fixed />,
    note: "Four bars in PR 15 colours. Now: white values inside the bar, 3.58:1 to 4.40:1. After: the value sits outside in the normal text colour.",
  },
  "activity-rings:overlaps": {
    kind: "sketch",
    now: () => <RingsSketch />,
    after: () => <RingsSketch fixed />,
    note: "The rings and the weekday row are redrawn to show the two overlaps.",
  },
  "most-active-days:day-hover": {
    kind: "sketch",
    themes: "light",
    now: () => <DayHoverSketch />,
    after: () => <DayHoverSketch fixed />,
    note: "Each pair shows a day at rest and with the pointer on it, on the card tone of the block.",
  },
  "combo-chart:unnamed-axes": {
    kind: "sketch",
    now: () => <AxesSketch {...COMBO_AXES} />,
    after: () => <AxesSketch {...COMBO_AXES} named />,
    note: "After: each axis has a small title with the mark of its series.",
  },
  "line-chart:unlabelled-target": {
    kind: "sketch",
    now: () => <TargetSketch />,
    after: () => <TargetSketch labelled />,
  },
  "radar-chart:overlap": {
    kind: "sketch",
    now: () => <RadarSketch />,
    after: () => <RadarSketch fixed />,
    note: "After: v3.0 keeps its fill and v2.8 is a dashed neutral outline.",
  },
  "sankey-chart:headline-format": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Headline", "$1,000k"]]} />,
    after: () => <CopySketch lines={[["Headline", "$1.0M"]]} />,
    note: "Only the number format changes.",
  },
  "scatter-chart:hue-only": {
    kind: "sketch",
    now: () => <ScatterSketch />,
    after: () => <ScatterSketch fixed />,
    note: "After: Expansion is a ring, in the chart and in the legend. Colours stay the same.",
  },
  "steps-chart:axis-labels": {
    kind: "sketch",
    now: () => <StepsSketch />,
    after: () => <StepsSketch fixed />,
    note: "After: ticks at 0, 5K, 10K and 15K, so the 10K goal line sits on a tick and no label is cut.",
  },
  "drilldown-chart:headline-100": {
    kind: "sketch",
    now: () => <HeadlineSketch title="Browser share" headline="100.0%" />,
    after: () => <HeadlineSketch title="Browser share" headline="Chrome 61.4%" />,
    note: "The bars use the values of the demo.",
  },
  "semi-donut-chart:headline-100": {
    kind: "sketch",
    now: () => <HeadlineSketch title="Payment methods" headline="100%" sub="5 methods" />,
    after: () => <HeadlineSketch title="Payment methods" headline="Card 58.9%" sub="largest of 5 methods" />,
    note: "Only the words in the middle change. Drawn as text here, not as the half ring.",
  },
  "variwide-chart:subtitle": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Subtitle", "Height k per person, width people"]]} />,
    after: () => <CopySketch lines={[["Subtitle", "Bar height is revenue per person, in $K. Bar width is team size."]]} />,
    note: "Only the words change.",
  },
  "multi-axis-chart:three-axes": {
    kind: "sketch",
    wide: true,
    now: () => <AxesSketch {...MULTI_AXES} lines={MULTI_AXES.lines.map((l) => (l.dashed ? { ...l, color: "var(--ds-color-chart-4-active)" } : l))} right={MULTI_AXES.right.map((a, i) => (i === 0 ? { ...a, color: "var(--ds-color-chart-4-active)" } : a))} />,
    after: () => <AxesSketch {...MULTI_AXES} named />,
    note: "After: each axis has a title with its unit, and Pressure is sky.",
  },
  "sunburst-chart:centre-label": {
    kind: "sketch",
    now: () => <HoleSketch />,
    after: () => <HoleSketch fixed />,
    note: "The hole is drawn at the size of the demo.",
  },
  "network-graph:lines-through-labels": {
    kind: "sketch",
    now: () => <NetSketch />,
    after: () => <NetSketch halo />,
    note: "After: each name has the card colour behind it, so the lines stop at the text.",
  },
  "waterfall-chart:total-colour": {
    kind: "sketch",
    now: () => <WaterfallSketch />,
    after: () => <WaterfallSketch neutral />,
  },
  "pyramid-chart:one-measure-colours": {
    kind: "sketch",
    now: () => <FunnelSketch />,
    after: () => <FunnelSketch ramp />,
    note: "After: one teal, a step lighter at each stage.",
  },
  "word-cloud:colour-meaning": {
    kind: "sketch",
    themes: "both",
    now: () => <WordsSketch />,
    after: () => <WordsSketch ink />,
    note: "Ten words from the demo. After: the normal text colour, with size alone showing the count.",
  },
  "timeline-chart:cut-card": {
    kind: "sketch",
    now: () => <TimelineSketch />,
    after: () => <TimelineSketch fixed />,
    note: "After: the edge fades out and two arrow buttons move the timeline.",
  },
  "polar-chart:ordered-bands": {
    kind: "sketch",
    themes: "both",
    now: () => <BandsSketch />,
    after: (theme) => <BandsSketch ramp={theme} />,
    note: "Three directions drawn as bars to show the idea. After: four steps of teal that get stronger with speed, deeper in light and brighter in dark.",
  },
  // ─── Templates ────────────────────────────────────────────
  "ai-chat:code-twice": {
    kind: "sketch",
    now: () => <FileChipSketch />,
    after: () => <FileChipSketch chip />,
    note: "The left box is the chat and the right box is the side panel.",
  },
  "multi-agent-chat:cut-role": {
    kind: "sketch",
    now: () => <RoleSketch />,
    after: () => <RoleSketch wrap />,
    note: "Drawn at the width of the sidebar.",
  },
  "ai-profile:radar-overlap": {
    kind: "sketch",
    now: () => <RadarSketch names={["Mia", "Team average"]} />,
    after: () => <RadarSketch names={["Mia", "Team average"]} fixed />,
    note: "After: Mia keeps the fill and Team average is a dashed neutral outline.",
  },
  "ai-profile:half-empty-card": {
    kind: "sketch",
    wide: true,
    now: () => <HeatFillSketch weeks={22} />,
    after: () => <HeatFillSketch weeks={52} />,
    note: "After: a full year fills the card, and the key sits under the grid.",
  },
  "home-dashboard:two-orders": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Tile", "Orders 1,394"], ["Chart", "Orders 25,162"]]} />,
    after: () => <CopySketch lines={[["Tile", "Orders, this month 1,394"], ["Chart", "Orders, this year 25,162"]]} />,
    note: "The period names are an example. The real ones must come from the data.",
  },
  "home-dashboard:copy": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Tile label", "Unit sold"], ["Chip at zero", "0.00%"]]} />,
    after: () => <CopySketch lines={[["Tile label", "Units sold"], ["Chip at zero", "No change"]]} />,
    note: "Only the words change.",
  },
  "finance-dashboard:accent-sparkline": {
    kind: "live",
    wide: true,
    now: () => D("stat-card"),
    after: () => <div className="fx-spark flex w-full justify-center">{D("stat-card")}</div>,
    note: "Shown on Stat Card, the tile this template uses. After uses the first chart colour, teal.",
  },
  "marketing-dashboard:uneven-tiles": {
    kind: "sketch",
    wide: true,
    now: () => <TilesSketch titles={["Spend", "Signups", "Cost per signup", "Return on spend"]} values={["$45,200", "1,285", "$35.17", "3.4"]} lines={2} />,
    after: () => <TilesSketch titles={["Spend", "Signups", "Cost per signup", "Return on spend"]} values={["$45,200", "1,285", "$35.17", "3.4"]} lines={4} />,
    note: "After: every tile has a sparkline. The two new lines are made up for this sketch.",
  },
  "marketing-dashboard:accent-sparkline": {
    kind: "live",
    wide: true,
    now: () => D("stat-card"),
    after: () => <div className="fx-spark flex w-full justify-center">{D("stat-card")}</div>,
    note: "Shown on Stat Card, the tile this template uses. After uses the first chart colour, teal.",
  },
  "medical-profile:two-heart-rates": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Tile", "Resting heart rate 62"], ["Chart", "Resting heart rate 59 bpm"]]} />,
    after: () => <CopySketch lines={[["Tile", "Resting heart rate, average 62"], ["Chart", "Resting heart rate, latest 59 bpm"]]} />,
    note: "Average and latest are an example. The real meaning of each number must come from the data.",
  },
  "medical-profile:zero-chip": {
    kind: "sketch",
    now: () => <ZeroChipSketch />,
    after: () => <ZeroChipSketch words />,
    note: "Drawn with the real Chip.",
  },
  "medical-profile:uneven-tiles": {
    kind: "sketch",
    wide: true,
    now: () => <TilesSketch titles={["Resting heart rate", "Blood pressure", "Oxygen saturation", "Temperature"]} values={["62", "128", "97%", "36.8"]} lines={1} />,
    after: () => <TilesSketch titles={["Resting heart rate", "Blood pressure", "Oxygen saturation", "Temperature"]} values={["62", "128", "97%", "36.8"]} lines={4} />,
    note: "After: every tile has a sparkline. The three new lines are made up for this sketch.",
  },
  "project-board:priority-dots": {
    kind: "sketch",
    themes: "both",
    now: () => <PrioritySketch />,
    after: () => <PrioritySketch bars />,
    note: "Four cards, from low to urgent. After: bars show the level, and Urgent adds red and the word.",
  },
  "project-board:cut-initials": {
    kind: "live",
    themes: "both",
    now: () => P("avatar-group"),
    after: () => <div className="fx-avatars">{P("avatar-group")}</div>,
    note: "Shown on Avatar Group, the component this template uses.",
  },
  "calendar-template:squashed-button": {
    kind: "live",
    now: () => (
      <span className="fx-squash">
        <Button>New event</Button>
      </span>
    ),
    after: () => <Button>New event</Button>,
    note: "Now is held at 21px, the height measured in the template.",
  },
  "calendar-template:week-arrows": {
    kind: "sketch",
    themes: "light",
    now: () => <ArrowPairSketch />,
    after: () => <ArrowPairSketch fixed />,
    note: "The two pairs of arrows as they look at rest in light.",
  },
  "calendar-template:colour-mismatch": {
    kind: "sketch",
    now: () => <CalMatchSketch />,
    after: () => <CalMatchSketch fixed />,
    note: "Each row is one calendar: its dot in the list and its event in the grid. Drawn with the PR 15 chart colours for the dots.",
  },
  // ─── Foundations ──────────────────────────────────────────
  "color:same-values": {
    kind: "sketch",
    themes: "light",
    now: () => <SurfaceHoverSketch />,
    after: () => <SurfaceHoverSketch fixed />,
    note: "Three rows on a white card. The middle row has the pointer on it. Now uses surface-hover, After uses muted.",
  },
  "color:token-order": {
    kind: "sketch",
    wide: true,
    now: () => <TokenOrderSketch />,
    after: () => <TokenOrderSketch grouped />,
    note: "Now: nine status tokens in three columns, in raw order. After: one row per status, with three of its four tokens shown.",
  },
  "typography:cut-samples": {
    kind: "sketch",
    wide: true,
    now: () => <TypeSampleSketch text="The quick brown fox jumps over the lazy dog" />,
    after: () => <TypeSampleSketch text="Quarterly revenue" />,
    note: "Drawn smaller than the real 56px so it fits here.",
  },
  "radius:intro-numbers": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Intro", "Corners are crisp: 4px on controls, 6px on surfaces."], ["Table", "rounded-control-md 14px, rounded-surface 24px"]]} />,
    after: () => <CopySketch lines={[["Intro", "Controls are 14px and surfaces are 24px."], ["Table", "rounded-control-md 14px, rounded-surface 24px"]]} />,
    note: "Only the intro changes. Its numbers are read from the tokens.",
  },
  "radius:missing-descriptions": {
    kind: "sketch",
    now: () => <CopySketch lines={[["rounded-dialog", "(no description)"], ["rounded-action", "(no description)"]]} />,
    after: () => <CopySketch lines={[["rounded-dialog", "Modal dialogs and drawers"], ["rounded-action", "The action that commits a panel, such as Apply"]]} />,
    note: "The After lines are the descriptions already in the token file.",
  },
  "elevation:invisible-samples": {
    kind: "sketch",
    themes: "light",
    now: () => <ShadowSketch />,
    after: () => <ShadowSketch canvas />,
    note: "The real shadow-raised and shadow-hairline tokens on two white cards. After: the panel behind them is the strong surface tone.",
  },
  "motion:missing-notes": {
    kind: "sketch",
    now: () => <CopySketch lines={[["move · 300ms", "(no note)"], ["hold · 1200ms", "(no note)"], ["ambient · 12000ms", "(no note)"]]} />,
    after: () => (
      <CopySketch
        lines={[
          ["move · 300ms", "Selection highlights sliding, panels expanding, content cross-fades"],
          ["hold · 1200ms", "How long a hold-to-confirm control must be held"],
          ["ambient · 12000ms", "Slow background drift: auroras, orbits, retro grids"],
        ]}
      />
    ),
    note: "Three of the seven rows. The After lines are the descriptions already in the token file.",
  },
  "icons:source-name": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Under the title", "Remix Icon, line style, in three sizes"], ["First section", "Icons come from Smart Icons, our own set"]]} />,
    after: () => <CopySketch lines={[["Under the title", "Smart Icons, line style, in three sizes"], ["First section", "Icons come from Smart Icons, our own set"]]} />,
    note: "Only the line under the title changes.",
  },
  "icons:numbered-names": {
    kind: "sketch",
    now: () => <CopySketch lines={[["Filter icon", "Filter3"], ["Settings icon", "Settings3"]]} />,
    after: () => <CopySketch lines={[["Filter icon", "Filter"], ["Settings icon", "Settings"]]} />,
    note: "Only the names change.",
  },
  "theming:status-accent": {
    kind: "sketch",
    now: () => <AccentRedSketch />,
    after: () => <AccentRedSketch fixed />,
    note: "Two buttons drawn for this page. Now: the accent is the Red preset. After: the accent is a preset that is not a status colour.",
  },
  // ─── Earlier findings that had no preview ─────────────────
  "hold-button:no-hover-dark": {
    kind: "sketch",
    themes: "dark",
    now: () => <HoldHoverSketch />,
    after: () => <HoldHoverSketch fixed />,
    note: "Each pair shows the button at rest and with the pointer on it, in dark.",
  },
  "squish-switch:second-switch": {
    kind: "live",
    now: () => (
      <Row className="gap-8">
        <Col className="items-center">
          <Switch aria-label="Switch" defaultSelected />
          <Tag>Switch</Tag>
        </Col>
        <Col className="items-center">
          {P("squish-switch")}
          <Tag>Squish Switch</Tag>
        </Col>
      </Row>
    ),
    after: () => (
      <Col className="items-center">
        <Switch aria-label="Switch" defaultSelected />
        <Tag>Switch</Tag>
      </Col>
    ),
    note: "After: one switch. The squish motion becomes an option on it, which a still picture cannot show.",
  },
  "border-beam:faint-beam": {
    kind: "sketch",
    themes: "light",
    now: () => <BeamSketch />,
    after: () => <BeamSketch strong />,
    note: "A still frame drawn for this page. The strength of the Now beam is approximate.",
  },
  "terminal-stream:failed-text": {
    kind: "sketch",
    themes: "light",
    now: () => <FailedLineSketch />,
    after: () => <FailedLineSketch darker />,
    note: "Two log lines at 12px. After uses the next darker red.",
  },
  "source-stack:unlabelled-number": {
    kind: "sketch",
    now: () => <SourceRowSketch />,
    after: () => <SourceRowSketch fixed />,
    note: "After shows the row without the number. If the number stays, it needs a heading.",
  },
  "agent-search:field-radius": {
    kind: "sketch",
    now: () => <FieldRadiusSketch />,
    after: () => <FieldRadiusSketch fixed />,
    note: "The search field next to a normal field. Now: 10px corners against the field radius.",
  },
  "agent-banner:eyebrow-contrast": {
    kind: "sketch",
    themes: "both",
    now: () => <EyebrowSketch />,
    after: (theme) => <EyebrowSketch fixed={theme} />,
    note: "After: a darker accent step in light and a lighter one in dark, so the label passes 4.5:1 in both.",
  },
  "spend-limit:legend-mismatch": {
    kind: "sketch",
    now: () => <SpendSketch />,
    after: () => <SpendSketch fixed />,
    note: "After: the Forecast swatch in the legend is the same red hatch as the bar.",
  },
  "tools-and-connections:accent-tiles": {
    kind: "sketch",
    now: () => <ToolTilesSketch />,
    after: () => <ToolTilesSketch fixed />,
    note: "Three tools, two of them connected.",
  },
  "approval-queue:count-contrast": {
    kind: "sketch",
    themes: "light",
    now: () => <CountSketch />,
    after: () => <CountSketch fixed />,
    note: "Now is drawn at the measured contrast, 3.9:1. After is the secondary text colour.",
  },
  "pace-chart:today-accent": {
    kind: "sketch",
    now: () => <PaceSketch />,
    after: () => <PaceSketch fixed />,
    note: "After: Today takes the first chart colour, teal. Yesterday stays dashed.",
  },
  "meeting-card:cut-labels": {
    kind: "sketch",
    now: () => <DayStripSketch />,
    after: () => <DayStripSketch fixed />,
    note: "After: the strip only shows when the day is busy, and the current meeting is named in the title above.",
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

/* ─── Charts ─────────────────────────────────────────────── */

const cv = (n: number) => `var(--ds-color-chart-${n})`;
const raw = (name: string) => `var(--ds-color-${name})`;

const Box = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("flex w-72 max-w-full flex-col gap-3 rounded-control-md border border-line bg-surface p-3", className)}>{children}</div>
);

function Mark({ color, kind = "dot" }: { color: string; kind?: "dot" | "ring" | "dash" }) {
  if (kind === "dash") return <span aria-hidden className="w-4 shrink-0 border-t-2 border-dashed" style={{ borderColor: color }} />;
  return <span aria-hidden className="size-2 shrink-0 rounded-full" style={kind === "ring" ? { boxShadow: `inset 0 0 0 2px ${color}` } : { background: color }} />;
}

function Legend({ items, className }: { items: [string, string, ("dot" | "ring" | "dash")?][]; className?: string }) {
  return (
    <ul className={cx("flex flex-wrap gap-x-3 gap-y-1 text-caption text-fg-secondary", className)}>
      {items.map(([name, color, kind]) => (
        <li key={name} className="flex items-center gap-1.5">
          <Mark color={color} kind={kind} />
          {name}
        </li>
      ))}
    </ul>
  );
}

function PaletteSketch({ set }: { set: "main-light" | "main-dark" | "pr15" }) {
  const hues = ["teal", "terracotta", "yellow", "sky", "purple", "emerald", "rose", "lime", "indigo"];
  const lightSteps = [600, 600, 700, 700, 600, 700, 600, 800, 600];
  const colors =
    set === "pr15" ? hues.map((_, i) => cv(i + 1)) : hues.map((h, i) => raw(`${h}-${set === "main-light" ? lightSteps[i] : 400}`));
  return (
    <Col className="items-center">
      <div className="flex flex-wrap justify-center gap-1.5">
        {colors.map((c, i) => (
          <span key={i} aria-hidden className="size-6 rounded-control-xs" style={{ background: c }} />
        ))}
      </div>
      <Tag>{set === "pr15" ? "PR 15, both themes" : set === "main-light" ? "main, light" : "main, dark"}</Tag>
    </Col>
  );
}

function OrangesSketch({ order }: { order: number[] }) {
  const heights = [56, 44, 36, 30, 22, 16];
  const names = ["Direct", "Search", "Referral", "Social", "Email", "Ads"];
  return (
    <Col className="items-center">
      <div aria-hidden className="flex h-14 items-end gap-1.5">
        {order.map((n, i) => (
          <span key={n} className="w-6 rounded-t-control-xs" style={{ height: heights[i], background: cv(n) }} />
        ))}
      </div>
      <Legend items={order.map((n, i) => [names[i], cv(n)] as [string, string])} className="max-w-60 justify-center" />
    </Col>
  );
}

function OrdersSketch({ color }: { color: string }) {
  const pairs = [
    [30, 34],
    [31, 37],
    [34, 41],
    [35, 44],
    [37, 47],
    [38, 50],
    [36, 48],
    [37, 49],
  ];
  return (
    <Box>
      <div className="flex items-start justify-between gap-3">
        <Col className="gap-1">
          <span className="text-caption text-fg-secondary">Orders</span>
          <span className="flex items-center gap-2">
            <span className="text-heading-sm text-fg">25,162</span>
            <Chip variant="bold" color="lime">
              +20%
            </Chip>
          </span>
        </Col>
        <Legend items={[["This year", color], ["Last year", "var(--ds-color-chart-neutral)"]]} className="justify-end" />
      </div>
      <div className="flex h-14 items-end justify-between">
        {pairs.map(([last, now], i) => (
          <span key={i} aria-hidden className="flex items-end gap-0.5">
            <span className="w-1.5 rounded-t-full" style={{ height: last, background: "var(--ds-color-chart-neutral)" }} />
            <span className="w-1.5 rounded-t-full" style={{ height: now, background: color }} />
          </span>
        ))}
      </div>
    </Box>
  );
}

function LabelBars({ fixed }: { fixed?: boolean }) {
  // PR 15 fills written as rgb() so the white labels can be measured.
  const rows: [string, number, string][] = [
    ["Cinder", 710, "rgb(142, 81, 255)"],
    ["Aurora", 590, "rgb(0, 150, 137)"],
    ["Fjord", 560, "rgb(246, 51, 154)"],
    ["Beacon", 410, "rgb(245, 73, 0)"],
  ];
  return (
    <div className="flex w-64 max-w-full flex-col gap-1.5 text-caption">
      {rows.map(([name, value, color]) => (
        <div key={name} className="flex items-center gap-2">
          <span className="w-12 shrink-0 text-fg-secondary">{name}</span>
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex h-5 items-center justify-end rounded-full px-2" style={{ width: `${(value / 710) * (fixed ? 78 : 100)}%`, background: color }}>
              {!fixed && <span className="text-caption-strong tabular-nums" style={{ color: "rgb(255, 255, 255)" }}>{value}</span>}
            </span>
            {fixed && <span className="text-caption-strong tabular-nums text-fg">{value}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

function RingsSketch({ fixed }: { fixed?: boolean }) {
  const ring = (r: number, color: string, part: number) => {
    const c = 2 * Math.PI * r;
    return (
      <g key={r}>
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="12" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${c * part} ${c}`} transform="rotate(-90 60 60)" />
      </g>
    );
  };
  return (
    <Row className="items-start gap-6">
      <Box className="w-40 items-center">
        <span className="self-start text-heading-sm text-fg">71.6%</span>
        <span className="relative flex size-[7.5rem] items-center justify-center">
          <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 size-full">
            {ring(52, cv(3), 0.63)}
            {ring(38, cv(2), 0.71)}
            {ring(24, cv(4), 0.67)}
          </svg>
          {!fixed && (
            <span className="relative flex flex-col items-center leading-none">
              <span className="text-body-lg text-fg">71.6%</span>
              <span className="text-caption text-fg-secondary">overall</span>
            </span>
          )}
        </span>
      </Box>
      <Box className="w-48">
        {fixed && <span className="self-start rounded-full border border-line bg-surface px-2 py-0.5 text-caption-strong text-fg">October 2026</span>}
        <span className="relative grid grid-cols-7 text-center text-caption text-fg-secondary">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
          {!fixed && <span className="absolute -left-1 top-0.5 rounded-full border border-line bg-surface px-2 py-0.5 text-caption-strong text-fg">October 2026</span>}
        </span>
        <span aria-hidden className="grid grid-cols-7 justify-items-center gap-y-1.5 pt-2">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="size-4 rounded-full border-2" style={{ borderColor: cv(5) }} />
          ))}
        </span>
      </Box>
    </Row>
  );
}

interface AxisSpec {
  ticks: string[];
  title: string;
  color: string;
  kind?: "dot" | "dash";
}
interface AxesSpec {
  left: AxisSpec;
  right: AxisSpec[];
  bars: number[];
  lines: { color: string; d: string; dashed?: boolean }[];
}

const COMBO_AXES: AxesSpec = {
  left: { ticks: ["1.5K", "1K", "500", "0"], title: "Signups", color: cv(6) },
  right: [{ ticks: ["15%", "10%", "5%", "0%"], title: "Converted", color: "var(--ds-color-chart-3-active)", kind: "dash" }],
  bars: [44, 50, 58, 54, 66, 70, 76, 74, 84],
  lines: [{ color: "var(--ds-color-chart-3-active)", dashed: true, d: "M6 30 C 30 22, 50 34, 76 24 S 130 20, 160 16 S 200 14, 214 12" }],
};

const MULTI_AXES: AxesSpec = {
  left: { ticks: ["220", "110", "0"], title: "Rain, mm", color: cv(1) },
  right: [
    { ticks: ["1025", "1014", "1000"], title: "Pressure, hPa", color: "var(--ds-color-chart-5-active)", kind: "dash" },
    { ticks: ["28°", "14°", "0°"], title: "Temp, °C", color: "var(--ds-color-chart-2-active)", kind: "dash" },
  ],
  bars: [20, 28, 42, 52, 58, 70, 54, 60, 88, 78, 38, 22],
  lines: [
    { color: "var(--ds-color-chart-2-active)", d: "M6 70 C 40 72, 70 40, 110 22 S 160 4, 180 30 S 205 56, 214 62" },
    { color: "var(--ds-color-chart-5-active)", dashed: true, d: "M6 34 C 40 30, 60 44, 100 50 S 150 58, 180 34 S 205 28, 214 32" },
  ],
};

function AxesSketch({ left, right, bars, lines, named }: AxesSpec & { named?: boolean }) {
  const axis = (a: AxisSpec, align: "items-end" | "items-start") => (
    <span key={a.title} className={cx("flex shrink-0 flex-col gap-1", align)}>
      {named && (
        <span className="flex h-4 items-center gap-1 whitespace-nowrap text-caption-strong text-fg">
          <Mark color={a.color} kind={a.kind === "dash" ? "dash" : "dot"} />
          {a.title}
        </span>
      )}
      <span className={cx("flex h-20 flex-col justify-between text-caption tabular-nums text-fg-secondary", align)}>
        {a.ticks.map((t) => (
          <span key={t} className="leading-none">
            {t}
          </span>
        ))}
      </span>
    </span>
  );
  return (
    <Box className="w-auto">
      <div className="flex items-end gap-2">
        {axis(left, "items-end")}
        <span className="relative flex h-20 w-56 items-end justify-between border-b border-line">
          {bars.map((h, i) => (
            <span key={i} aria-hidden className="w-3 rounded-t-control-xs" style={{ height: `${h}%`, background: left.color }} />
          ))}
          <svg aria-hidden viewBox="0 0 220 80" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {lines.map((l, i) => (
              <path key={i} d={l.d} fill="none" stroke={l.color} strokeWidth="2" strokeDasharray={l.dashed ? "4 3" : undefined} />
            ))}
          </svg>
        </span>
        {right.map((a) => axis(a, "items-start"))}
      </div>
    </Box>
  );
}

function TargetSketch({ labelled }: { labelled?: boolean }) {
  return (
    <Box>
      <Col className="gap-0.5">
        <span className="text-caption text-fg-secondary">API latency (p95)</span>
        <span className="text-heading-sm text-fg">208 ms</span>
      </Col>
      <div className="flex gap-2">
        <span className="flex h-20 flex-col justify-between text-caption tabular-nums leading-none text-fg-secondary">
          <span>361</span>
          <span>298</span>
          <span>233</span>
          <span>168</span>
        </span>
        <span className="relative h-20 flex-1">
          <svg aria-hidden viewBox="0 0 200 80" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <line x1="0" y1="46" x2="200" y2="46" stroke="var(--ds-color-border-control)" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M0 22 C 20 30, 24 8, 34 8 S 50 30, 66 32 S 80 22, 92 30 S 112 46, 128 42 S 150 50, 164 52 S 190 60, 200 62" fill="none" stroke="var(--ds-color-chart-4-active)" strokeWidth="2" />
          </svg>
          {labelled && <span className="absolute right-0 top-[1.55rem] bg-surface pl-1 text-caption-strong text-fg-secondary">Target 250 ms</span>}
        </span>
      </div>
    </Box>
  );
}

function RadarSketch({ fixed, names = ["v3.0", "v2.8"] }: { fixed?: boolean; names?: [string, string] }) {
  const pt = (i: number, r: number) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${60 + r * Math.cos(a)},${60 + r * Math.sin(a)}`;
  };
  const poly = (rs: number[]) => rs.map((r, i) => pt(i, r)).join(" ");
  const v3 = [44, 40, 46, 30, 34, 42];
  const v28 = [34, 42, 28, 40, 38, 30];
  const neutral = "var(--ds-color-border-control)";
  return (
    <Col className="items-center">
      <Legend items={[[names[0], cv(5)], [names[1], fixed ? neutral : cv(1), fixed ? "dash" : "dot"]]} />
      <svg aria-hidden viewBox="0 0 120 120" className="size-32">
        {[50, 34, 18].map((r) => (
          <polygon key={r} points={poly(Array(6).fill(r))} fill="none" stroke="var(--ds-color-border-default)" />
        ))}
        {fixed ? (
          <polygon points={poly(v28)} fill="none" stroke={neutral} strokeWidth="1.75" strokeDasharray="4 3" />
        ) : (
          <polygon points={poly(v28)} fill={cv(1)} fillOpacity="0.4" stroke={cv(1)} strokeWidth="1.5" />
        )}
        <polygon points={poly(v3)} fill={cv(5)} fillOpacity="0.4" stroke={cv(5)} strokeWidth="1.5" />
      </svg>
    </Col>
  );
}

function ScatterSketch({ fixed }: { fixed?: boolean }) {
  const a = [
    [36, 60],
    [70, 52],
    [96, 40],
    [128, 30],
    [150, 34],
    [176, 14],
  ];
  const b = [
    [18, 66],
    [30, 58],
    [48, 54],
    [62, 56],
    [84, 48],
    [100, 42],
  ];
  return (
    <Col className="items-center">
      <Legend items={[["New business", cv(6)], ["Expansion", cv(3), fixed ? "ring" : "dot"]]} />
      <svg aria-hidden viewBox="0 0 200 80" className="h-24 w-60 border-b border-l border-line">
        {a.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="4" fill={cv(6)} />
        ))}
        {b.map(([x, y]) => (fixed ? <circle key={x} cx={x} cy={y} r="3.25" fill="none" stroke={cv(3)} strokeWidth="2" /> : <circle key={x} cx={x} cy={y} r="4" fill={cv(3)} />))}
      </svg>
    </Col>
  );
}

function StepsSketch({ fixed }: { fixed?: boolean }) {
  const top = fixed ? 15 : 16.5;
  const ticks = fixed ? ["15K", "10K", "5K", "0"] : ["16.5K", "11K", "5.5K", "0"];
  const days = [9, 10.5, 7.5, 11.5, 9.8, 14.8, 8];
  return (
    <Box>
      <div className="flex gap-2">
        <span className={cx("flex h-24 shrink-0 flex-col items-end justify-between overflow-hidden text-caption tabular-nums leading-none text-fg-secondary", fixed ? "w-7" : "w-[1.7rem]")}>
          {ticks.map((t) => (
            <span key={t} className="whitespace-nowrap">
              {t}
            </span>
          ))}
        </span>
        <span className="relative flex h-24 flex-1 items-end justify-around">
          {days.map((d, i) => (
            <span key={i} aria-hidden className="w-2.5 rounded-t-full" style={{ height: `${(d / top) * 100}%`, background: d >= 10 ? cv(7) : "var(--ds-color-chart-neutral)" }} />
          ))}
          <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-line-control" style={{ bottom: `${(10 / top) * 100}%` }} />
        </span>
      </div>
      <Legend items={[["Goal met", cv(7)], ["Goal 10K", "var(--ds-color-border-control)", "dash"]]} />
    </Box>
  );
}

function HeadlineSketch({ title, headline, sub }: { title: string; headline: string; sub?: string }) {
  const bars: [number, number][] = [
    [61.4, 1],
    [19.4, 2],
    [6, 3],
    [3, 4],
    [10.2, 5],
  ];
  return (
    <Box className="w-56">
      <Col className="gap-0.5">
        <span className="text-caption text-fg-secondary">{title}</span>
        <span className="text-heading-sm text-fg">{headline}</span>
        {sub && <span className="text-caption text-fg-secondary">{sub}</span>}
      </Col>
      {!sub && (
        <span aria-hidden className="flex h-12 items-end gap-3 border-b border-line">
          {bars.map(([v, n]) => (
            <span key={n} className="w-5 rounded-t-control-xs" style={{ height: `${(v / 61.4) * 100}%`, background: cv(n) }} />
          ))}
        </span>
      )}
    </Box>
  );
}

function HoleSketch({ fixed }: { fixed?: boolean }) {
  return (
    <Col className="items-center">
      <span className="relative flex size-28 items-center justify-center">
        <svg aria-hidden viewBox="0 0 112 112" className="absolute inset-0 size-full">
          <circle cx="56" cy="56" r="38" fill="none" stroke={cv(1)} strokeWidth="30" strokeDasharray="110 239" />
          <circle cx="56" cy="56" r="38" fill="none" stroke={cv(2)} strokeWidth="30" strokeDasharray="70 239" strokeDashoffset="-112" />
          <circle cx="56" cy="56" r="38" fill="none" stroke={cv(3)} strokeWidth="30" strokeDasharray="53 239" strokeDashoffset="-184" />
        </svg>
        <span className="relative flex flex-col items-center leading-tight">
          {!fixed && <span className="text-caption-strong text-fg">Company</span>}
          <span className={fixed ? "text-body-md-strong tabular-nums text-fg" : "text-caption tabular-nums text-fg-secondary"}>137</span>
        </span>
      </span>
      <Tag>{fixed ? "Company, 137 people" : "137 people"}</Tag>
    </Col>
  );
}

function NetSketch({ halo }: { halo?: boolean }) {
  const nodes: [string, number, number, number][] = [
    ["Gateway", 50, 22, 1],
    ["Postgres", 120, 40, 3],
    ["Orders", 104, 78, 2],
    ["Billing", 44, 88, 2],
    ["Search", 170, 14, 2],
  ];
  const lines = [
    [50, 22, 104, 78],
    [50, 22, 190, 62],
    [44, 88, 170, 14],
    [44, 88, 120, 40],
    [20, 50, 150, 50],
    [60, 96, 160, 96],
    [104, 78, 170, 14],
  ];
  return (
    <span className="relative block h-32 w-56">
      <svg aria-hidden viewBox="0 0 224 128" className="absolute inset-0 size-full">
        {lines.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ds-color-border-control)" />
        ))}
        {nodes.map(([name, x, y, n]) => (
          <circle key={name} cx={x} cy={y} r="6" fill={cv(n)} />
        ))}
      </svg>
      {nodes.map(([name, x, y]) => (
        <span key={name} className={cx("absolute -translate-x-1/2 rounded-control-xs px-0.5 text-caption leading-tight text-fg", halo && "bg-surface")} style={{ left: x, top: y + 8 }}>
          {name}
        </span>
      ))}
    </span>
  );
}

function WaterfallSketch({ neutral }: { neutral?: boolean }) {
  const up = "var(--ds-color-status-success-solid)";
  const down = "var(--ds-color-status-danger-solid)";
  const total = neutral ? "var(--ds-color-text-secondary)" : cv(1);
  // bottom %, height %, colour, label
  const bars: [number, number, string, string][] = [
    [0, 56, total, "Start"],
    [56, 22, up, "New"],
    [78, 10, up, "Expansion"],
    [74, 14, down, "Churn"],
    [0, 74, total, "Q1 end"],
  ];
  return (
    <Col className="items-center">
      <Legend items={[["Increase", up], ["Decrease", down], ["Total", total]]} />
      <span className="flex h-24 w-60 items-stretch justify-between border-b border-line">
        {bars.map(([bottom, height, color, label]) => (
          <span key={label} className="relative w-8">
            <span aria-hidden className="absolute inset-x-0 rounded-control-xs" style={{ bottom: `${bottom}%`, height: `${height}%`, background: color }} />
          </span>
        ))}
      </span>
      <span className="flex w-60 justify-between text-caption text-fg-secondary">
        {bars.map(([, , , label]) => (
          <span key={label} className="w-8 whitespace-nowrap text-center">
            {label === "Expansion" ? "Exp." : label}
          </span>
        ))}
      </span>
    </Col>
  );
}

function FunnelSketch({ ramp }: { ramp?: boolean }) {
  const stages: [string, string, number][] = [
    ["Website visits", "15.7K", 100],
    ["Downloads", "4.1K", 78],
    ["Requested quote", "2K", 56],
    ["Invoice sent", "976", 36],
    ["Closed", "846", 30],
  ];
  const teal = [600, 500, 400, 300, 200];
  return (
    <div className="flex w-72 max-w-full flex-col gap-0.5 text-caption">
      {stages.map(([name, value, width], i) => (
        <div key={name} className="flex items-center gap-3">
          <span className="flex w-28 shrink-0 justify-center">
            <span aria-hidden className="h-5 rounded-control-xs" style={{ width: `${width}%`, background: ramp ? raw(`teal-${teal[i]}`) : cv(i + 1) }} />
          </span>
          <span className="text-fg-secondary">
            {name} <span className="tabular-nums text-fg">{value}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function WordsSketch({ ink }: { ink?: boolean }) {
  const words: [string, number][] = [
    ["mobile", 15],
    ["simple", 24],
    ["onboarding", 14],
    ["pricing", 17],
    ["fast", 26],
    ["support", 19],
    ["reliable", 21],
    ["API", 13],
    ["export", 15],
    ["dark mode", 15],
  ];
  return (
    <span className="flex w-64 max-w-full flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5 font-semibold leading-tight">
      {words.map(([w, size], i) => (
        <span key={w} className={ink ? "text-fg" : undefined} style={{ fontSize: size, color: ink ? undefined : `var(--ds-color-chart-${(i % 5) + 1}-active)` }}>
          {w}
        </span>
      ))}
    </span>
  );
}

function TimelineSketch({ fixed }: { fixed?: boolean }) {
  const items: [string, string, number][] = [
    ["Aug 2024", "Private beta", 2],
    ["Mar 2025", "Public launch", 5],
    ["Sep 2025", "Mobile app", 6],
  ];
  return (
    <Box className="relative overflow-hidden pr-0">
      <div className="flex items-center justify-between pr-3">
        <span className="text-body-md-strong text-fg">7 milestones</span>
        {fixed && (
          <span aria-hidden className="flex gap-1">
            {["rotate-90", "-rotate-90"].map((r) => (
              <span key={r} className="flex size-6 items-center justify-center rounded-control-sm border border-line text-icon-secondary">
                <ChevronDownIcon className={cx("size-4", r)} />
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="relative flex w-[21rem] gap-3">
        {items.map(([date, name, n]) => (
          <span key={name} className="flex w-28 shrink-0 flex-col items-center gap-2">
            <span className="flex w-full flex-col items-center rounded-control-sm border border-line bg-surface px-2 py-1">
              <span className="text-caption text-fg-secondary">{date}</span>
              <span className="whitespace-nowrap text-caption-strong text-fg">{name}</span>
            </span>
            <span aria-hidden className="size-2 rounded-full" style={{ background: cv(n) }} />
          </span>
        ))}
        <span aria-hidden className="absolute inset-x-0 bottom-[3px] -z-0 border-t border-line" />
      </div>
      {fixed && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16" style={{ background: "linear-gradient(to right, transparent, var(--ds-color-bg-surface))" }} />}
    </Box>
  );
}

function BandsSketch({ ramp }: { ramp?: "light" | "dark" }) {
  const names = ["< 2 m/s", "2–4 m/s", "4–6 m/s", "> 6 m/s"];
  const teal = ramp === "dark" ? [800, 600, 400, 200] : [200, 400, 600, 800];
  const color = (i: number) => (ramp ? raw(`teal-${teal[i]}`) : cv(i + 1));
  const rows: [string, number[]][] = [
    ["N", [14, 20, 12, 6]],
    ["SW", [18, 30, 26, 18]],
    ["S", [16, 24, 18, 10]],
  ];
  return (
    <Col className="w-64 max-w-full">
      <Legend items={names.map((n, i) => [n, color(i)] as [string, string])} />
      <div className="flex flex-col gap-1.5 text-caption text-fg-secondary">
        {rows.map(([dir, parts]) => (
          <div key={dir} className="flex items-center gap-2">
            <span className="w-6 shrink-0">{dir}</span>
            <span aria-hidden className="flex h-4 flex-1 gap-px">
              {parts.map((p, i) => (
                <span key={i} className="first:rounded-l-control-xs last:rounded-r-control-xs" style={{ width: `${p}%`, background: color(i) }} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </Col>
  );
}

function DayHoverSketch({ fixed }: { fixed?: boolean }) {
  const day = (hover: boolean) => (
    <span className={cx("flex size-10 items-center justify-center rounded-control-sm", hover && (fixed ? "bg-muted" : "bg-surface"))}>
      <span className="flex size-6 items-center justify-center rounded-full border-2 text-caption tabular-nums text-fg" style={{ borderColor: cv(5) }}>
        7
      </span>
    </span>
  );
  return (
    <span className="flex gap-4 rounded-control-md bg-sunken p-3">
      <Col className="items-center gap-1">
        {day(false)}
        <Tag>rest</Tag>
      </Col>
      <Col className="items-center gap-1">
        {day(true)}
        <Tag>hover</Tag>
      </Col>
    </span>
  );
}

/* ─── Templates and Foundations ──────────────────────────── */

function FileChipSketch({ chip }: { chip?: boolean }) {
  const code = (
    <span aria-hidden className="flex flex-col gap-1 rounded-control-sm border border-line bg-sunken p-2">
      {[70, 90, 55, 80, 40].map((w, i) => (
        <span key={i} className="h-1.5 rounded-full bg-strong" style={{ width: `${w}%` }} />
      ))}
    </span>
  );
  return (
    <div className="flex w-80 max-w-full gap-2">
      <Box className="w-auto flex-1 p-2">
        <span className="text-caption text-fg-secondary">Here's a toggle on the segmented control:</span>
        {chip ? (
          <span className="flex flex-col gap-1">
            <span className="self-start whitespace-nowrap rounded-control-sm border border-line bg-surface px-2 py-1 text-caption-strong text-fg">BillingToggle.tsx</span>
            <span className="text-caption text-fg-secondary">Open in the panel</span>
          </span>
        ) : (
          code
        )}
      </Box>
      <Box className="w-28 shrink-0 p-2">
        <span className="font-mono text-caption text-fg-secondary">BillingToggle.tsx</span>
        {code}
      </Box>
    </div>
  );
}

function RoleSketch({ wrap }: { wrap?: boolean }) {
  return (
    <div className="flex w-56 items-start gap-3 rounded-control-md border border-line bg-surface p-3">
      <span aria-hidden className="size-8 shrink-0 rounded-full" style={{ background: cv(6) }} />
      <span className="flex min-w-0 flex-col">
        <span className="text-body-sm-strong text-fg">Scout</span>
        <span className={cx("text-caption text-fg-secondary", !wrap && "truncate")}>Finds sources and checks facts.</span>
      </span>
    </div>
  );
}

function HeatFillSketch({ weeks }: { weeks: number }) {
  const steps = ["var(--ds-color-chart-track)", raw("green-300"), raw("green-500"), raw("green-700")];
  const cell = (i: number) => steps[(i * 7 + (i % 5) * 3) % 4];
  const key = (
    <span className="flex items-center gap-1 text-caption text-fg-secondary">
      Less
      {steps.map((c) => (
        <span key={c} aria-hidden className="size-2 rounded-[2px]" style={{ background: c }} />
      ))}
      More
    </span>
  );
  return (
    <Box className="w-full max-w-xl">
      <span className="text-body-sm-strong text-fg">916 prompts</span>
      <span aria-hidden className="grid grid-flow-col grid-rows-5 justify-start gap-[3px]">
        {Array.from({ length: weeks * 5 }, (_, i) => (
          <span key={i} className="size-2 rounded-[2px]" style={{ background: cell(i) }} />
        ))}
      </span>
      <span className={cx("flex", weeks < 52 && "justify-end")}>{key}</span>
    </Box>
  );
}

function TilesSketch({ titles, values, lines }: { titles: string[]; values: string[]; lines: number }) {
  const paths = ["M0 16 C 20 14, 30 18, 50 10 S 80 4, 100 6", "M0 18 C 25 18, 35 8, 60 6 S 85 8, 100 6", "M0 8 C 20 10, 40 16, 60 12 S 85 16, 100 18", "M0 14 C 20 6, 40 16, 60 8 S 85 4, 100 8"];
  return (
    <div className="grid w-full max-w-2xl grid-cols-4 gap-2">
      {titles.map((t, i) => (
        <div key={t} className="flex h-24 flex-col gap-1 rounded-control-md border border-line bg-surface p-2">
          <span className="truncate text-caption text-fg-secondary">{t}</span>
          <span className="text-body-md-strong tabular-nums text-fg">{values[i]}</span>
          {i < lines && (
            <svg aria-hidden viewBox="0 0 100 22" preserveAspectRatio="none" className="mt-auto h-6 w-full">
              <path d={paths[i]} fill="none" stroke={cv(1)} strokeWidth="1.5" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

function ZeroChipSketch({ words }: { words?: boolean }) {
  return (
    <Box className="w-64">
      <span className="flex items-center justify-between gap-2">
        <span className="whitespace-nowrap text-body-sm text-fg-secondary">Oxygen saturation</span>
        <Chip>{words ? "No change" : "0%"}</Chip>
      </span>
      <span className="text-heading-sm text-fg">97%</span>
    </Box>
  );
}

function PrioritySketch({ bars }: { bars?: boolean }) {
  const danger = "var(--ds-color-status-danger-solid)";
  const levels: [string, string, number][] = [
    ["Audit icon sizes", "var(--ds-color-chart-neutral)", 1],
    ["Toast timing", cv(4), 2],
    ["Keyboard reorder", cv(8), 3],
    ["Token sync", danger, 3],
  ];
  return (
    <div className="flex w-56 flex-col gap-1.5">
      {levels.map(([title, color, n], i) => (
        <div key={title} className="flex items-center justify-between gap-2 rounded-control-sm border border-line bg-surface px-2.5 py-1.5">
          <span className="text-body-sm text-fg">{title}</span>
          {bars ? (
            <span className="flex items-center gap-1.5">
              {i === 3 && <span className="text-caption-strong text-status-danger-text">Urgent</span>}
              <span aria-hidden className="flex items-end gap-0.5">
                {[1, 2, 3].map((b) => (
                  <span key={b} className="w-1 rounded-full" style={{ height: 3 + b * 3, background: b <= n ? (i === 3 ? danger : "var(--ds-color-text-secondary)") : "var(--ds-color-border-default)" }} />
                ))}
              </span>
            </span>
          ) : (
            <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
          )}
        </div>
      ))}
    </div>
  );
}

function CalMatchSketch({ fixed }: { fixed?: boolean }) {
  // calendar, the dot today (chart slot), the pill the grid draws, the pill ink, sample event
  const rows: [string, number, string, string, string][] = [
    ["Work", 6, "bg-tag-blue text-tag-blue-fg", "text-tag-blue-fg", "Design review"],
    ["Team", 5, "bg-tag-purple text-tag-purple-fg", "text-tag-purple-fg", "Standup"],
    ["Personal", 2, "bg-tag-lime text-tag-lime-fg", "text-tag-lime-fg", "Gym"],
  ];
  return (
    <div className="flex w-64 flex-col gap-1.5 text-body-sm">
      {rows.map(([name, slot, pill, ink, event]) => (
        <div key={name} className="flex items-center gap-2">
          <span aria-hidden className={cx("size-2 shrink-0 rounded-full", fixed && cx("bg-current", ink))} style={fixed ? undefined : { background: cv(slot) }} />
          <span className="w-20 text-fg">{name}</span>
          <span className={cx("flex-1 truncate rounded-control-xs px-1.5 py-0.5 text-caption-strong", pill)}>{event}</span>
        </div>
      ))}
    </div>
  );
}

function SurfaceHoverSketch({ fixed }: { fixed?: boolean }) {
  return (
    <div className="flex w-56 flex-col rounded-control-md border border-line bg-surface p-1 text-body-sm text-fg">
      {["Profile", "Billing", "Members"].map((row, i) => (
        <span key={row} className={cx("rounded-control-sm px-2.5 py-1.5", i === 1 && (fixed ? "bg-muted" : "bg-surface-hover"))}>
          {row}
        </span>
      ))}
    </div>
  );
}

function TokenOrderSketch({ grouped }: { grouped?: boolean }) {
  const t = (name: string) => [name, `var(--ds-color-${name})`] as [string, string];
  const rawOrder = ["status-warning", "status-warning-fg", "status-warning-solid", "status-warning-text", "status-danger", "status-danger-fg", "status-danger-solid", "status-success-text", "status-danger-text"].map(t);
  const families = ["success", "warning", "danger"].map((s) => [s, ["", "-fg", "-solid"].map((x) => t(`status-${s}${x}`))] as [string, [string, string][]]);
  const sw = ([name, color]: [string, string], label?: string) => (
    <span key={name} className="flex min-w-0 items-center gap-1.5">
      <span aria-hidden className="size-4 shrink-0 rounded-control-xs border border-line" style={{ background: color }} />
      <span className="truncate font-mono text-caption text-fg-secondary">{label ?? name}</span>
    </span>
  );
  return grouped ? (
    <div className="grid w-full max-w-xl grid-cols-[5rem_repeat(3,minmax(0,1fr))] items-center gap-x-3 gap-y-2">
      {families.map(([s, items]) => [
        <span key={s} className="text-caption-strong text-fg">
          {s}
        </span>,
        ...items.map((it, i) => sw(it, ["tint", "fg", "solid"][i])),
      ])}
    </div>
  ) : (
    <div className="grid w-full max-w-xl grid-cols-3 gap-x-3 gap-y-2">{rawOrder.map((it) => sw(it))}</div>
  );
}

function TypeSampleSketch({ text }: { text: string }) {
  return (
    <div className="flex w-full max-w-md items-center gap-4 border-b border-line pb-2">
      <span className="flex shrink-0 flex-col">
        <span className="font-mono text-caption text-fg">text-display-lg</span>
        <span className="font-mono text-caption text-fg-secondary">56px / 60px · 400</span>
      </span>
      <span className="min-w-0 truncate text-display-sm font-normal text-fg">{text}</span>
    </div>
  );
}

function ShadowSketch({ canvas }: { canvas?: boolean }) {
  return (
    <div className={cx("flex gap-4 rounded-control-md p-4", canvas ? "bg-strong" : "bg-surface")}>
      {["shadow-raised", "shadow-hairline"].map((s) => (
        <span key={s} className={cx("flex h-14 w-32 items-center justify-center rounded-control-md bg-surface font-mono text-caption text-fg", s)}>
          {s}
        </span>
      ))}
    </div>
  );
}

function AccentRedSketch({ fixed }: { fixed?: boolean }) {
  const pill = (label: string, bg: string) => (
    <span className="rounded-control-md px-3 py-1.5 text-body-sm-strong" style={{ background: bg, color: "rgb(255, 255, 255)" }}>
      {label}
    </span>
  );
  return (
    <Row>
      {pill("Save changes", fixed ? "rgb(39, 69, 245)" : "rgb(231, 0, 11)")}
      {pill("Delete project", "rgb(231, 0, 11)")}
    </Row>
  );
}

function ArrowPairSketch({ fixed }: { fixed?: boolean }) {
  const pair = (label: string, accent: boolean) => (
    <Col className="items-center gap-1">
      <span aria-hidden className={cx("flex gap-1", accent ? "text-accent-600" : "text-icon-secondary")}>
        <span className="flex size-8 items-center justify-center rounded-control-sm">
          <ChevronDownIcon className="size-5 rotate-90" />
        </span>
        <span className="flex size-8 items-center justify-center rounded-control-sm">
          <ChevronDownIcon className="size-5 -rotate-90" />
        </span>
      </span>
      <Tag>{label}</Tag>
    </Col>
  );
  return (
    <Row className="gap-8">
      {pair("small calendar", false)}
      {pair("week view", !fixed)}
    </Row>
  );
}

/* ─── Earlier findings that had no preview ───────────────── */

function HoldHoverSketch({ fixed }: { fixed?: boolean }) {
  const btn = (hover: boolean) => (
    <span className={cx("rounded-control-md border border-line-control px-3 py-1.5 text-body-sm-strong text-fg", hover && fixed ? "bg-muted" : "bg-surface")}>Hold to delete</span>
  );
  return (
    <Row>
      <Col className="items-center">
        {btn(false)}
        <Tag>rest</Tag>
      </Col>
      <Col className="items-center">
        {btn(true)}
        <Tag>hover</Tag>
      </Col>
    </Row>
  );
}

function BeamSketch({ strong }: { strong?: boolean }) {
  return (
    <span className="relative flex h-20 w-48 items-center justify-center rounded-control-md border border-line bg-surface text-body-sm text-fg-secondary">
      Card
      <span
        aria-hidden
        className="absolute -top-px left-6 h-0.5 w-20 rounded-full"
        style={{ background: "linear-gradient(to right, transparent, var(--ds-color-accent-500), transparent)", opacity: strong ? 1 : 0.25 }}
      />
    </span>
  );
}

function FailedLineSketch({ darker }: { darker?: boolean }) {
  return (
    <span className="flex w-64 flex-col gap-1 rounded-control-md bg-sunken p-3 font-mono text-caption" style={{ color: raw(darker ? "red-700" : "red-600") }}>
      <span>Failed · exit 1</span>
      <span>✗ renders the yearly saving</span>
    </span>
  );
}

function SourceRowSketch({ fixed }: { fixed?: boolean }) {
  return (
    <span className="flex w-72 max-w-full items-center gap-3 rounded-control-md border border-line bg-surface px-3 py-2 text-body-sm">
      <span className="min-w-0 flex-1 truncate text-fg">Quarterly retention report</span>
      <span className="tabular-nums text-fg">46%</span>
      {!fixed && <span className="tabular-nums text-fg-secondary">66</span>}
    </span>
  );
}

function FieldRadiusSketch({ fixed }: { fixed?: boolean }) {
  const field = (label: string, radius?: number) => (
    <span className={cx("flex h-9 w-36 items-center border border-line-field bg-surface px-3 text-body-sm text-fg-secondary", radius ? "" : "rounded-control-md")} style={radius ? { borderRadius: radius } : undefined}>
      {label}
    </span>
  );
  return (
    <Row>
      {field("Search agents", fixed ? undefined : 10)}
      {field("Input")}
    </Row>
  );
}

function EyebrowSketch({ fixed }: { fixed?: "light" | "dark" }) {
  return (
    <span className="flex w-56 flex-col gap-0.5 rounded-control-md border border-line bg-surface p-3">
      <span className={cx("text-caption-strong", fixed === "light" ? "text-accent-700" : fixed === "dark" ? "text-accent-300" : "text-accent-500")}>New</span>
      <span className="text-body-md-strong text-fg">Agents can now run on a schedule</span>
    </span>
  );
}

function SpendSketch({ fixed }: { fixed?: boolean }) {
  const hatch = "repeating-linear-gradient(135deg, var(--ds-color-status-danger-solid) 0 2px, transparent 2px 5px)";
  return (
    <Col className="w-64 max-w-full">
      <span aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-muted">
        <span className="w-[55%] bg-accent-500" />
        <span className="w-[30%]" style={{ background: hatch }} />
      </span>
      <ul className="flex gap-4 text-caption text-fg-secondary">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-accent-500" />
          Spent
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className={cx("size-2.5 rounded-[2px]", !fixed && "rounded-full bg-accent-200")} style={fixed ? { background: hatch } : undefined} />
          Forecast
        </li>
      </ul>
    </Col>
  );
}

function ToolTilesSketch({ fixed }: { fixed?: boolean }) {
  const tools: [string, boolean][] = [
    ["Web search", true],
    ["Calendar", true],
    ["Files", false],
  ];
  return (
    <div className="flex w-56 flex-col gap-1.5">
      {tools.map(([name, on]) => (
        <div key={name} className="flex items-center gap-2.5 rounded-control-md border border-line bg-surface p-2 text-body-sm text-fg">
          <span aria-hidden className={cx("flex size-7 items-center justify-center rounded-control-sm text-caption-strong", !(on && !fixed) && "bg-muted text-fg-secondary")} style={on && !fixed ? { background: "rgb(56, 97, 255)", color: "rgb(255, 255, 255)" } : undefined}>
            {name[0]}
          </span>
          <span className="flex-1">{name}</span>
          <span className="text-caption text-fg-secondary">{on ? "Connected" : "Off"}</span>
        </div>
      ))}
    </div>
  );
}

function CountSketch({ fixed }: { fixed?: boolean }) {
  return (
    <span className="flex gap-5 text-body-sm-strong text-fg">
      {[
        ["Needs you", 3],
        ["Running", 2],
        ["Done", 8],
      ].map(([label, n]) => (
        <span key={label} className="flex items-baseline gap-1.5">
          {label}
          <span className={cx("text-caption tabular-nums", fixed && "text-fg-secondary")} style={fixed ? undefined : { color: "rgb(129, 129, 129)" }}>
            {n}
          </span>
        </span>
      ))}
    </span>
  );
}

function PaceSketch({ fixed }: { fixed?: boolean }) {
  const today = fixed ? cv(1) : "var(--ds-color-accent-500)";
  return (
    <Col className="items-center">
      <Legend items={[["Today", today], ["Yesterday", "var(--ds-color-border-control)", "dash"]]} />
      <svg aria-hidden viewBox="0 0 200 70" className="h-20 w-56 border-b border-line">
        <path d="M0 60 C 40 56, 60 44, 100 38 S 160 24, 200 20" fill="none" stroke="var(--ds-color-border-control)" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M0 62 C 30 52, 60 34, 90 28 S 120 18, 130 14" fill="none" stroke={today} strokeWidth="2.25" />
      </svg>
    </Col>
  );
}

function DayStripSketch({ fixed }: { fixed?: boolean }) {
  const blocks: [string, number][] = [
    ["S.", 8],
    ["Pricin…", 22],
    ["Design …", 26],
  ];
  return (
    <Box className="w-64">
      <span className="text-body-sm-strong text-fg">Pricing review</span>
      <span className="flex h-6 items-stretch gap-1 rounded-control-xs bg-sunken p-0.5">
        {blocks.map(([label, w], i) => (
          <span key={label} className={cx("flex items-center overflow-hidden rounded-[3px] px-1 text-fg", i === 1 ? "bg-strong-hover" : "bg-strong")} style={{ width: `${w}%`, fontSize: 10 }}>
            {!fixed && label}
          </span>
        ))}
      </span>
    </Box>
  );
}
