import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  CalendarCheckIcon, ClockIcon, CoinsIcon, ForkKnifeIcon, GlobeIcon, MapPinIcon, NavigationIcon, PhoneIcon, QuoteOpenIcon, ShareIcon, StarSolidIcon, TicketIcon, WalkIcon,
  Badge, Button, Card, CardPanel, Chip, IconButton, RatingValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tag, TagGroup, cx, promptArt, toast,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { HOVER, swapClass, useSwap } from "./parts";

/* What an answer in a chat can carry besides words: a map with places, a comparison, one place in full. */

export type Place = {
  id: string;
  name: string;
  kind: string;
  rating: number;
  reviews: number;
  address: string;
  /** Where it sits on the sketch map, as percentages. */
  x: number;
  y: number;
  /** A short line under the name: a free table, a price, a time. */
  note?: string;
  /** What its pin says, when not the rating. */
  pin?: string;
  tags?: string[];
};
type ActionId = "book" | "tickets" | "route" | "call" | "web" | "share";
const ACTIONS: Record<ActionId, { label: string; icon: IconComponent; done: (name: string) => string }> = {
  book: { label: "Book", icon: CalendarCheckIcon, done: (n) => `Asked ${n} for a booking` },
  tickets: { label: "Tickets", icon: TicketIcon, done: (n) => `Tickets at ${n} held for ten minutes` },
  route: { label: "Route", icon: NavigationIcon, done: (n) => `Route to ${n} sent to your phone` },
  call: { label: "Call", icon: PhoneIcon, done: (n) => `Calling ${n}` },
  web: { label: "Website", icon: GlobeIcon, done: (n) => `Opening the site of ${n}` },
  share: { label: "Share", icon: ShareIcon, done: (n) => `Link to ${n} copied` },
};
const act = (id: ActionId, name: string) => toast.success(ACTIONS[id].done(name), { description: "This is a sample, so nothing was sent." });

/** A picture standing in for a photo: one colour per name, so each place keeps its own. */
export function Picture({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cx("block shrink-0 rounded-item", className)} style={{ background: promptArt(name) }} />;
}

/* -------------------------------------------------------------------- map */

const AREAS = [
  { name: "Old town", x: 33, y: 31 },
  { name: "Quayside", x: 76, y: 66 },
  { name: "Northbank", x: 73, y: 27 },
  { name: "The lake", x: 12, y: 92 },
];
const ROAD = "color-mix(in oklch, var(--ds-color-text-primary) 9%, var(--ds-color-bg-surface))";
const WATER = "color-mix(in oklch, var(--ds-color-chart-4) 22%, var(--ds-color-bg-surface))";
const GREEN = "color-mix(in oklch, var(--ds-color-chart-6) 20%, var(--ds-color-bg-surface))";

/** A made-up town, drawn rather than fetched: streets, a river, a lake and two parks. */
function SketchMap({ children, route, label, className = "min-h-64" }: { children: ReactNode; route?: { x: number; y: number }[]; label: string; className?: string }) {
  return (
    <div className={cx("relative size-full overflow-hidden bg-surface", className)} role="group" aria-label={label}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <path d="M-10 250 C40 200 90 215 130 250 C160 278 150 310 150 310 L-10 310 Z" fill={WATER} />
        <path d="M410 150 C340 160 320 120 270 130 C230 138 215 180 170 190 C150 195 130 240 130 250" fill="none" stroke={WATER} strokeWidth="16" strokeLinecap="round" />
        <rect x="42" y="96" width="62" height="44" rx="10" fill={GREEN} />
        <rect x="286" y="196" width="74" height="60" rx="12" fill={GREEN} />
        <g fill="none" stroke={ROAD} strokeLinecap="round">
          <path d="M-10 70 L410 44" strokeWidth="9" />
          <path d="M-10 168 L170 150 L410 226" strokeWidth="9" />
          <path d="M120 -10 L150 310" strokeWidth="9" />
          <path d="M250 -10 L236 120 L300 310" strokeWidth="9" />
          <path d="M-10 118 L120 108" strokeWidth="5" />
          <path d="M196 -10 L190 148" strokeWidth="5" />
          <path d="M140 96 L244 84" strokeWidth="5" />
          <path d="M330 -10 L336 190" strokeWidth="5" />
          <path d="M160 226 L292 250" strokeWidth="5" />
          <path d="M62 -10 L72 100" strokeWidth="5" />
          <path d="M244 196 L410 180" strokeWidth="5" />
        </g>
        {route && route.length > 1 && (
          <polyline points={route.map((p) => `${p.x * 4},${p.y * 3}`).join(" ")} fill="none" stroke="var(--ds-color-accent-600)" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {AREAS.map((a) => (
        <span key={a.name} aria-hidden className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-caption tracking-widest whitespace-nowrap text-fg-tertiary uppercase" style={{ left: `${a.x}%`, top: `${a.y}%` }}>{a.name}</span>
      ))}
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- places */

export type PlacesProps = {
  /** What the list is, for screen readers: "Venues by the lake". */
  label: string;
  places: Place[];
  actions: ActionId[];
  /** Join the places in order with a walking line, and number the pins. */
  ordered?: boolean;
  /** Chips that narrow the list by tag. */
  filters?: string[];
};

/** A sketch map beside a list: a pin and a row for each place, lit together. */
export function Places({ label, places, actions, ordered = false, filters }: PlacesProps) {
  // A pin lights its row; a row lights its pin. Two states, so a row never repaints under the pointer that is on it.
  const [active, setActive] = useState<string | null>(null);
  const [lit, setLit] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [on, setOn] = useState<Set<string>>(new Set());
  const rows = useRef(new Map<string, HTMLLIElement>());
  const kept = useMemo(() => places.filter((p) => [...on].every((tag) => p.tags?.includes(tag))), [places, on]);
  const [shown, leaving] = useSwap(kept);
  const [first, ...rest] = actions;
  return (
    <Card variant="framed" className="w-full">
      {filters && (
        <div className="flex flex-col gap-2 px-2 pt-2 pb-2.5">
          <TagGroup aria-label="Narrow the places" size="sm" selectionMode="multiple" selectedKeys={on} onSelectionChange={(keys) => setOn(new Set([...keys].map(String)))}>
            {filters.map((tag) => <Tag key={tag} id={tag} textValue={tag}>{tag} <span className="tabular-nums opacity-70">{places.filter((p) => p.tags?.includes(tag)).length}</span></Tag>)}
          </TagGroup>
          <p className="flex flex-wrap items-center gap-x-2 px-1 text-caption tabular-nums text-fg-secondary" aria-live="polite">
            {kept.length} of {places.length} places
            {on.size > 0 && <Button variant="ghost" size="xs" onPress={() => setOn(new Set())}>Clear filters</Button>}
          </p>
        </div>
      )}
      <CardPanel className="grid overflow-hidden md:grid-cols-5">
        <div className="relative md:col-span-3">
          <SketchMap label={`Map of ${label.toLowerCase()}`} route={ordered ? shown : undefined}>
            {shown.map((p, i) => (
              <span key={p.id} className={cx("absolute -translate-x-1/2 -translate-y-1/2", swapClass(leaving), (active === p.id || lit === p.id || picked === p.id) && "z-10")} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                <Button
                  size="xs"
                  variant={picked === p.id || lit === p.id ? "primary" : "secondary"}
                  aria-label={`${p.name}, ${ordered ? `stop ${i + 1}` : p.pin ?? `rated ${p.rating}`}. Show in the list`}
                  onPress={() => { setPicked(p.id); rows.current.get(p.id)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }}
                  onHoverChange={(h) => setActive(h ? p.id : null)}
                >
                  <span className="tabular-nums">{ordered ? i + 1 : p.pin ?? p.rating.toFixed(1)}</span>
                </Button>
              </span>
            ))}
          </SketchMap>
        </div>
        <ul aria-label={label} className={cx("flex max-h-96 flex-col overflow-y-auto border-line max-md:border-t md:col-span-2 md:border-s", swapClass(leaving))}>
          {shown.length === 0 && <li className="px-4 py-10 text-center text-body-sm text-fg-secondary">No place has all of these. Clear a filter to see more.</li>}
          {shown.map((p, i) => (
            <li
              key={p.id}
              ref={(el) => { if (el) rows.current.set(p.id, el); else rows.current.delete(p.id); }}
              onMouseEnter={() => setLit(p.id)}
              onMouseLeave={() => setLit(null)}
              className={cx("flex flex-col gap-2.5 border-line p-3", i > 0 && "border-t", HOVER, (active === p.id || picked === p.id) && "bg-action-tertiary-hover")}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Picture name={p.name} className="size-14" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h3 className="truncate text-body-sm-strong text-fg" title={p.name}>{ordered ? `${i + 1}. ${p.name}` : p.name}</h3>
                  <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-secondary">
                    <span className="flex shrink-0 items-center gap-1 text-caption font-semibold tabular-nums text-fg"><StarSolidIcon aria-hidden className="size-3.5 text-accent-600" /><span className="sr-only">Rated </span>{p.rating.toFixed(1)}</span>
                    <span className="truncate" title={p.kind}>{p.kind}</span>
                  </span>
                  <span className="truncate text-caption text-fg-tertiary" title={p.note ?? p.address}>{p.note ?? p.address}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {first && <Button variant="secondary" size="xs" leadingIcon={ACTIONS[first].icon} onPress={() => act(first, p.name)}>{ACTIONS[first].label}</Button>}
                {rest.map((a) => <IconButton key={a} variant="ghost" size="sm" icon={ACTIONS[a].icon} aria-label={`${ACTIONS[a].label}: ${p.name}`} tooltip={ACTIONS[a].label} onClick={() => act(a, p.name)} />)}
              </div>
            </li>
          ))}
        </ul>
      </CardPanel>
    </Card>
  );
}

/* ---------------------------------------------------------------- compare */

export type Compared = { place: Place; price: string; hours: string; days: string; area: string; known: string; say: string; badges?: Partial<Record<"rating" | "price" | "hours", string>>; pick?: boolean };
const ROWS: { id: string; label: string; cell: (c: Compared) => ReactNode }[] = [
  {
    id: "place",
    label: "Place",
    cell: (c) => (
      <span className="flex min-w-0 flex-col gap-2">
        <span className="relative block">
          <Picture name={c.place.name} className="aspect-5/2 w-full" />
          {c.pick && <Badge color="primary" className="absolute start-2 top-2">Our pick</Badge>}
        </span>
        <span className="text-caption text-fg-tertiary">{c.place.kind}</span>
      </span>
    ),
  },
  { id: "rating", label: "Rating", cell: (c) => <Stack top={<RatingValue value={c.place.rating} count={c.place.reviews} />} badge={c.badges?.rating} /> },
  { id: "price", label: "Price", cell: (c) => <Stack top={c.price} note="per person" badge={c.badges?.price} /> },
  { id: "hours", label: "Hours", cell: (c) => <Stack top={c.hours} note={c.days} badge={c.badges?.hours} /> },
  { id: "where", label: "Where", cell: (c) => <Stack top={c.area} note={c.place.address} /> },
  { id: "known", label: "Known for", cell: (c) => <span className="text-body-sm text-pretty text-fg">{c.known}</span> },
  { id: "say", label: "Regulars say", cell: (c) => <span className="text-body-sm text-pretty text-fg">{c.say}</span> },
];
function Stack({ top, note, badge }: { top: ReactNode; note?: string; badge?: string }) {
  return (
    <span className="flex flex-col items-start gap-0.5">
      <span className="text-body-sm-strong tabular-nums text-fg">{top}</span>
      {note && <span className="text-caption text-fg-tertiary">{note}</span>}
      {badge && <Chip variant="compact" color="lime" className="mt-1">{badge}</Chip>}
    </span>
  );
}

/** Three places side by side, a row for each thing worth weighing. */
export function Compare({ label, items }: { label: string; items: Compared[] }) {
  return (
    <Card variant="framed" className="w-full">
      <CardPanel className="overflow-hidden">
        <Table aria-label={label} className="min-w-176 table-fixed" containerClassName="rounded-none border-0">
          <TableHeader>
            <TableHead id="what" label="Compare" isRowHeader className="w-28" />
            {items.map((c) => <TableHead key={c.place.id} id={c.place.id} label={c.place.name} />)}
          </TableHeader>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.id} id={row.id}>
                <TableCell><span className="text-caption text-fg-secondary">{row.label}</span></TableCell>
                {items.map((c) => <TableCell key={c.place.id} className="align-top whitespace-normal">{row.cell(c)}</TableCell>)}
              </TableRow>
            ))}
            <TableRow id="actions">
              <TableCell><span className="text-caption text-fg-secondary">Next step</span></TableCell>
              {items.map((c) => (
                <TableCell key={c.place.id} textValue={`Actions for ${c.place.name}`}>
                  <span className="flex items-center gap-1">
                    <Button variant={c.pick ? "primary" : "secondary"} size="xs" leadingIcon={CalendarCheckIcon} aria-label={`Book ${c.place.name}`} onPress={() => act("book", c.place.name)}>Book</Button>
                    <IconButton variant="ghost" size="sm" icon={NavigationIcon} aria-label={`Route: ${c.place.name}`} tooltip="Route" onClick={() => act("route", c.place.name)} />
                    <IconButton variant="ghost" size="sm" icon={PhoneIcon} aria-label={`Call: ${c.place.name}`} tooltip="Call" onClick={() => act("call", c.place.name)} />
                  </span>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </CardPanel>
    </Card>
  );
}

/* ----------------------------------------------------------------- single */

export type Detail = { place: Place; about: string; facts: { icon: IconComponent; top: string; note: string }[]; why: { text: string; source: string }[]; others: Place[] };
export const FACT_ICONS = { hours: ClockIcon, price: CoinsIcon, menu: ForkKnifeIcon, walk: WalkIcon } as const;

/** One place in full: pictures, the facts, why it was picked, and what else to try. */
export function Single({ detail, onOther }: { detail: Detail; onOther: (place: Place) => void }) {
  const p = detail.place;
  return (
    <Card variant="framed" className="w-full">
      <CardPanel className="grid h-36 flex-none grid-cols-3 overflow-hidden sm:h-56">
        <Picture name={p.name} className="col-span-2 size-full rounded-none" />
        <div className="relative overflow-hidden border-s border-line">
          <SketchMap label={`Map with ${p.name}`} className="min-h-0">
            <span className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><Badge color="primary" className="tabular-nums">{p.rating.toFixed(1)}</Badge></span>
          </SketchMap>
        </div>
      </CardPanel>
      <CardPanel className="mt-1 flex flex-none flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-title-sm-strong text-fg">{p.name}</h3>
          <RatingValue value={p.rating} count={p.reviews} />
          <span className="flex items-center gap-1.5 text-body-sm text-fg-secondary"><MapPinIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />{p.address}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" leadingIcon={CalendarCheckIcon} onPress={() => act("book", p.name)}>Book a table</Button>
          <Button variant="secondary" size="sm" leadingIcon={NavigationIcon} onPress={() => act("route", p.name)}>Route</Button>
          <Button variant="secondary" size="sm" leadingIcon={PhoneIcon} onPress={() => act("call", p.name)}>Call</Button>
          <Button variant="secondary" size="sm" leadingIcon={ShareIcon} onPress={() => act("share", p.name)}>Share</Button>
        </div>
        <p className="text-body-md text-pretty text-fg">{detail.about}</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {detail.facts.map((f) => (
            <li key={f.top} className="flex min-w-0 flex-col gap-2 rounded-item border border-line p-3">
              <f.icon aria-hidden className="size-4 text-icon-secondary" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body-sm-strong tabular-nums text-fg" title={f.top}>{f.top}</span>
                <span className="truncate text-caption text-fg-tertiary" title={f.note}>{f.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <section className="flex flex-col gap-2" aria-labelledby="single-why">
          <h4 id="single-why" className="text-body-md-strong text-fg">Why this one</h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {detail.why.map((w) => (
              <li key={w.source} className="flex flex-col gap-2 rounded-item border border-line p-3">
                <QuoteOpenIcon aria-hidden className="size-4 text-icon-secondary" />
                <p className="text-body-sm text-pretty text-fg">{w.text}</p>
                <span className="text-caption text-fg-tertiary">{w.source}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-2" aria-labelledby="single-others">
          <h4 id="single-others" className="text-body-md-strong text-fg">Or try</h4>
          <div className="flex flex-wrap gap-2">
            {detail.others.map((o) => <Button key={o.id} variant="secondary" size="sm" onPress={() => onOther(o)}>{o.name} <span className="tabular-nums text-fg-tertiary">{o.rating.toFixed(1)}</span></Button>)}
          </div>
        </section>
      </CardPanel>
    </Card>
  );
}
