"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { getLocalTimeZone, fromDate, startOfWeek, toCalendarDate, today } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { Button as AriaButton, MenuTrigger, useLocale } from "react-aria-components";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { ClockIcon } from "../../icons/generated/clock";
import { MapPinIcon } from "../../icons/generated/map-pin";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { ToggleButton, ToggleButtonGroup } from "../toggle-button/toggle-button";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Schedule: a week or a day as a time grid, with events placed by their
 * start and end (side by side when they overlap) and a terracotta line at
 * the current time. Step through weeks or days, jump to today, switch view.
 *
 * Each day is a labelled group of event buttons in time order, read as
 * "Design review, 10:00 to 11:00, Room 2". Clicking an empty slot calls
 * `onSlotPress` with that time; offer a separate "New event" button too,
 * since slots aren't keyboard targets.
 *
 * For a team's day, pass `resources` (people, rooms): the day view then has
 * one column each, and every event sits in the column of its `resource`.
 * `density="comfortable"` with a taller `hourHeight` gives each block room
 * for its note, time range, place and people. An event with `blocked` is
 * time that is held (lunch, travel): hatched, neutral, and not a button.
 *
 * `appearance="card"` draws each event as a neutral card on a sunken grid,
 * with its colour as a small dot, and `selectedId` outlines the open one.
 * With `slotMenu`, pressing an empty slot holds it as a dashed block and
 * opens that Menu beside it ("Add an event", "Block time").
 */

export type ScheduleTone = "blue" | "cyan" | "lime" | "orange" | "purple" | "rose" | "yellow";

export interface ScheduleEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  tone?: ScheduleTone;
  /** A second line under the title, e.g. the project or the service. */
  note?: string;
  /** Who is in it, by name. Read out with the event; drawn as initials when the block has room. */
  people?: string[];
  /** The resource (a person, a room) it belongs to, when the day is split by `resources`. */
  resource?: string;
  /** Held time that can't be booked, e.g. lunch: drawn hatched and neutral, and not pressable. */
  blocked?: boolean;
}

export interface ScheduleResource {
  id: string;
  name: string;
  /** Shown before the name, e.g. an Avatar. */
  icon?: ReactNode;
  /** A short line under the name, e.g. a role. */
  note?: string;
}

const TONE: Record<ScheduleTone, string> = {
  blue: "bg-tag-blue text-tag-blue-fg",
  cyan: "bg-tag-cyan text-tag-cyan-fg",
  lime: "bg-tag-lime text-tag-lime-fg",
  orange: "bg-tag-orange text-tag-orange-fg",
  purple: "bg-tag-purple text-tag-purple-fg",
  rose: "bg-tag-rose text-tag-rose-fg",
  yellow: "bg-tag-yellow text-tag-yellow-fg",
};

/** The same tones as a dot, for the card appearance. */
const TONE_DOT: Record<ScheduleTone, string> = {
  blue: "text-tag-blue-fg",
  cyan: "text-tag-cyan-fg",
  lime: "text-tag-lime-fg",
  orange: "text-tag-orange-fg",
  purple: "text-tag-purple-fg",
  rose: "text-tag-rose-fg",
  yellow: "text-tag-yellow-fg",
};

/** An empty slot that was pressed: an hour from `start`, in `resource`'s column when the day is split. */
export interface ScheduleSlot {
  start: Date;
  end: Date;
  resource?: string;
}

const HOUR = 48; // px per hour row, unless `hourHeight` says otherwise
const HATCH = "repeating-linear-gradient(135deg, transparent 0 7px, var(--ds-color-border-default) 7px 8px)";
const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export interface ScheduleProps {
  events: ScheduleEvent[];
  view?: "week" | "day";
  defaultView?: "week" | "day";
  onViewChange?: (view: "week" | "day") => void;
  /** Any day in the period to show (controlled). */
  date?: Date;
  /** Any day in the period to show first. Default today. */
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** Show the Day / Week switch in the header. Default true. */
  showViewSwitch?: boolean;
  /** First and last hours on the grid. Default 8 and 19. */
  startHour?: number;
  endHour?: number;
  onEventPress?: (event: ScheduleEvent) => void;
  /** Called with the time of an empty slot, and the resource of its column when the day is split. */
  onSlotPress?: (start: Date, resource?: string) => void;
  /** Splits the day view into one column per resource (a person, a room). The week view is unchanged. */
  resources?: ScheduleResource[];
  /** Height of one hour row in px. Default 48. */
  hourHeight?: number;
  /** "comfortable" gives each block room for its note, time range, place and people. Default "compact". */
  density?: "compact" | "comfortable";
  /** "card" draws events as neutral cards on a sunken grid, with the tone as a dot. Default "tinted". */
  appearance?: "tinted" | "card";
  /** The event to outline as selected, e.g. the one whose details are open. */
  selectedId?: string;
  /**
   * A Menu for an empty slot. Pressing a slot then holds it as a dashed block and opens this
   * menu beside it, instead of calling `onSlotPress`.
   */
  slotMenu?: (slot: ScheduleSlot) => ReactNode;
  /** The time the grid treats as now, for a fixed demo or a test. Default the real time, refreshed each minute. */
  now?: Date;
  /** Shows the current time as a small label where the line meets the hour column. */
  showNowLabel?: boolean;
  /** Classes for the scrolling grid, e.g. a taller max height. */
  gridClassName?: string;
  /** Show Monday to Friday only in the week view. */
  workWeek?: boolean;
  /**
   * Lets events be dragged to a new time or day (snapping to 15 minutes), or
   * moved with Alt and the arrow keys. Called with the event's new start.
   */
  onEventMove?: (event: ScheduleEvent, start: Date) => void;
  /** Proposed times, drawn as outlined blocks with Book and Other. */
  suggestions?: ScheduleSuggestion[];
  onSuggestion?: (suggestion: ScheduleSuggestion, choice: "book" | "other") => void;
  /** Extra controls at the end of the header, e.g. "Find a time". */
  headerActions?: ReactNode;
  "aria-label"?: string;
  className?: string;
}

export interface ScheduleSuggestion {
  id: string;
  start: Date;
  end: Date;
  label?: string;
}

const SNAP = 15;

const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** Lays overlapping events side by side: each gets a column and the cluster's column count. */
function layout(events: ScheduleEvent[]) {
  const sorted = [...events].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const placed: { event: ScheduleEvent; column: number; columns: number }[] = [];
  let cluster: typeof placed = [];
  let clusterEnd = 0;
  const flush = () => {
    const columns = Math.max(1, ...cluster.map((p) => p.column + 1));
    cluster.forEach((p) => (p.columns = columns));
    cluster = [];
  };
  for (const event of sorted) {
    if (event.start.getTime() >= clusterEnd) flush();
    const taken = new Set(cluster.filter((p) => p.event.end.getTime() > event.start.getTime()).map((p) => p.column));
    let column = 0;
    while (taken.has(column)) column++;
    const entry = { event, column, columns: 1 };
    cluster.push(entry);
    placed.push(entry);
    clusterEnd = Math.max(clusterEnd, event.end.getTime());
  }
  flush();
  return placed;
}

export function Schedule({
  events,
  view: controlledView,
  defaultView = "week",
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  showViewSwitch = true,
  startHour = 8,
  endHour = 19,
  onEventPress,
  onSlotPress,
  resources,
  hourHeight = HOUR,
  density = "compact",
  appearance = "tinted",
  selectedId,
  slotMenu,
  now: fixedNow,
  showNowLabel = false,
  gridClassName,
  workWeek = false,
  onEventMove,
  suggestions = [],
  onSuggestion,
  headerActions,
  "aria-label": ariaLabel = "Schedule",
  className,
}: ScheduleProps) {
  const [drag, setDrag] = useState<{ id: string; dMin: number; dDay: number } | null>(null);
  const [slot, setSlot] = useState<ScheduleSlot | null>(null);
  const moved = useRef(false);
  const { locale } = useLocale();
  const tz = getLocalTimeZone();
  const [uncontrolledView, setUncontrolledView] = useState(defaultView);
  const view = controlledView ?? uncontrolledView;
  const [uncontrolledAnchor, setUncontrolledAnchor] = useState<CalendarDate>(() => (defaultDate ? toCalendarDate(fromDate(defaultDate, tz)) : fixedNow ? toCalendarDate(fromDate(fixedNow, tz)) : today(tz)));
  const anchor = date ? toCalendarDate(fromDate(date, tz)) : uncontrolledAnchor;
  const setAnchor = (next: CalendarDate) => {
    setUncontrolledAnchor(next);
    onDateChange?.(next.toDate(tz));
  };
  const [liveNow, setNow] = useState(() => new Date());
  const now = fixedNow ?? liveNow;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const days = useMemo(() => {
    if (view === "day") return [anchor];
    // A work week starts on Monday whatever the locale's first day is.
    const first = workWeek ? startOfWeek(anchor, "en-GB") : startOfWeek(anchor, locale);
    return Array.from({ length: workWeek ? 5 : 7 }, (_, i) => first.add({ days: i }));
  }, [anchor, view, locale, workWeek]);

  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const span = (endHour - startHour) * 60;
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longFmt = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
  const timeFmt = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const hourFmt = new Intl.DateTimeFormat(locale, { hour: "numeric" });
  const titleFmt = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const todayDate = fixedNow ? toCalendarDate(fromDate(fixedNow, tz)) : today(tz);
  const fullFmt = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
  // "10:40", without the day period, so it fits the hour column.
  const clock = (d: Date) => timeFmt.formatToParts(d).filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();

  // A day split by resource has one column each; otherwise one column per day.
  const split = view === "day" && !!resources?.length;
  const columns: { key: string; day: CalendarDate; resource?: ScheduleResource }[] = split
    ? resources!.map((resource) => ({ key: resource.id, day: anchor, resource }))
    : days.map((day) => ({ key: day.toString(), day }));
  const roomy = density === "comfortable";
  const card = appearance === "card";
  // On a card the lines under the title step back; on a tint they keep the tone's own colour.
  const sub = card ? "text-fg-secondary" : undefined;
  const nowOffset = minutesOf(now) - startHour * 60;
  const nowShown = nowOffset >= 0 && nowOffset <= span && columns.some((c) => c.day.compare(todayDate) === 0);

  const setView = (next: "week" | "day") => {
    setUncontrolledView(next);
    onViewChange?.(next);
  };
  const step = (direction: 1 | -1) => setAnchor(anchor.add(view === "week" ? { weeks: direction } : { days: direction }));

  const onColumnClick = (event: MouseEvent<HTMLDivElement>, day: CalendarDate, resource?: string) => {
    if ((!onSlotPress && !slotMenu) || event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const minutes = Math.floor(((event.clientY - rect.top) / rect.height) * span / 30) * 30 + startHour * 60;
    const start = day.toDate(tz);
    start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    if (slotMenu) {
      // Hold an hour, or what is left of the day.
      const last = day.toDate(tz);
      last.setHours(endHour, 0, 0, 0);
      setSlot({ start, end: new Date(Math.min(start.getTime() + 3_600_000, last.getTime())), resource });
      return;
    }
    onSlotPress?.(start, resource);
  };

  const shifted = (e: { start: Date; end: Date }, dMin: number, dDay: number) => {
    const start = new Date(e.start.getTime() + (dMin + dDay * 1440) * 60_000);
    return { start, end: new Date(e.end.getTime() + (dMin + dDay * 1440) * 60_000) };
  };

  /** Pointer drag: vertical moves time, horizontal moves day. A press that doesn't move stays a click. */
  const startDrag = (event: ScheduleEvent, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!onEventMove || e.button !== 0) return;
    const column = e.currentTarget.parentElement!;
    const rect = column.getBoundingClientRect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    moved.current = false;
    const move = (ev: PointerEvent) => {
      const dMin = Math.round((((ev.clientY - y0) / rect.height) * span) / SNAP) * SNAP;
      const dDay = view === "week" ? Math.round((ev.clientX - x0) / rect.width) : 0;
      if (Math.abs(ev.clientY - y0) > 3 || Math.abs(ev.clientX - x0) > 3) moved.current = true;
      last = { id: event.id, dMin, dDay };
      setDrag(last);
    };
    let last: { id: string; dMin: number; dDay: number } | null = null;
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (last && moved.current && (last.dMin || last.dDay)) onEventMove(event, shifted(event, last.dMin, last.dDay).start);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const keyMove = (event: ScheduleEvent, e: KeyboardEvent<HTMLButtonElement>) => {
    if (!onEventMove || !e.altKey) return;
    const d = { ArrowUp: [-SNAP, 0], ArrowDown: [SNAP, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    onEventMove(event, shifted(event, d[0]!, d[1]!).start);
  };

  return (
    <section aria-label={ariaLabel} className={cx("flex flex-col overflow-hidden rounded-surface border border-line bg-surface", className)}>
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <h2 className="me-auto text-title-sm-strong text-fg">{split ? fullFmt.format(anchor.toDate(tz)) : titleFmt.format(days[0]!.toDate(tz))}</h2>
        <Button size="sm" variant="secondary" onPress={() => setAnchor(todayDate)}>
          Today
        </Button>
        <Button size="sm" variant="ghost" iconOnly leadingIcon={ChevronLeftIcon} aria-label={view === "week" ? "Previous week" : "Previous day"} onPress={() => step(-1)} className="rtl:-scale-x-100" />
        <Button size="sm" variant="ghost" iconOnly leadingIcon={ChevronRightIcon} aria-label={view === "week" ? "Next week" : "Next day"} onPress={() => step(1)} className="rtl:-scale-x-100" />
        {showViewSwitch && (
          <ToggleButtonGroup aria-label="View" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(keys) => setView([...keys][0] as "week" | "day")}>
            <ToggleButton id="day" size="sm">
              Day
            </ToggleButton>
            <ToggleButton id="week" size="sm">
              Week
            </ToggleButton>
          </ToggleButtonGroup>
        )}
        {headerActions}
      </header>

      <div className={cx("scrollbar-thin max-h-120 overflow-auto", gridClassName)}>
        <div className={cx(view === "week" && (workWeek ? "min-w-2xl" : "min-w-3xl"))} style={split ? { minWidth: `${3.5 + columns.length * 9}rem` } : undefined}>
          {/* Day headings */}
          <div className="sticky top-0 z-20 grid border-b border-line bg-surface" style={{ gridTemplateColumns: `3.5rem repeat(${columns.length}, minmax(0, 1fr))` }}>
            <span />
            {columns.map(({ key, day, resource }) => {
              const isToday = day.compare(todayDate) === 0;
              if (resource) {
                return (
                  <span key={key} className="flex min-w-0 items-center gap-2 border-s border-line px-3 py-2">
                    {resource.icon}
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-body-sm-strong text-fg" title={resource.name}>{resource.name}</span>
                      {resource.note && <span className="truncate text-caption text-fg-tertiary" title={resource.note}>{resource.note}</span>}
                    </span>
                  </span>
                );
              }
              return (
                <span key={key} className="flex items-baseline justify-center gap-1.5 border-s border-line py-2 text-body-sm text-fg-secondary">
                  {dayFmt.format(day.toDate(tz))}
                  <span className={cx("flex size-6 items-center justify-center rounded-full text-body-sm-strong tabular-nums", isToday ? "bg-accent-600 text-on-action" : "text-fg")}>{day.day}</span>
                </span>
              );
            })}
          </div>

          {/* Time grid */}
          <div className={cx("grid", card && "bg-sunken")} style={{ gridTemplateColumns: `3.5rem repeat(${columns.length}, minmax(0, 1fr))` }}>
            <div aria-hidden className="relative">
              {hours.map((h) => (
                <span key={h} className="block pe-2 text-end font-mono text-caption text-fg-tertiary" style={{ height: hourHeight }}>
                  <span className="relative -top-2">{h === startHour ? "" : hourFmt.format(new Date(2000, 0, 1, h))}</span>
                </span>
              ))}
              {showNowLabel && nowShown && (
                <span className="absolute end-0 z-10 -translate-y-1/2 rounded-xs bg-accent-600 px-1 font-mono text-caption-strong text-on-action tabular-nums" style={{ top: `${(nowOffset / span) * 100}%` }}>
                  {clock(now)}
                </span>
              )}
            </div>
            {columns.map(({ key, day, resource }, index) => {
              const start = day.toDate(tz).getTime();
              // While dragging, the event is drawn where it would land.
              const placedEvents = events.map((e) => (drag?.id === e.id ? { ...e, ...shifted(e, drag.dMin, drag.dDay) } : e));
              const dayEvents = placedEvents.filter((e) => e.start.getTime() < start + 86400000 && e.end.getTime() > start && (!resource || e.resource === resource.id));
              const daySuggestions = suggestions.filter((g) => g.start.getTime() < start + 86400000 && g.end.getTime() > start);
              const isToday = day.compare(todayDate) === 0;
              return (
                <div
                  key={key}
                  role="group"
                  aria-label={resource ? `${resource.name}, ${longFmt.format(day.toDate(tz))}` : longFmt.format(day.toDate(tz))}
                  onClick={(event) => onColumnClick(event, day, resource?.id)}
                  className={cx("relative border-s border-line", (onSlotPress || slotMenu) && "cursor-copy")}
                  style={{ height: hourHeight * hours.length, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${hourHeight - 1}px, var(--ds-color-border-default) ${hourHeight - 1}px ${hourHeight}px)` }}
                >
                  {layout(dayEvents).map(({ event, column, columns }) => {
                    const top = Math.max(0, minutesOf(event.start) - startHour * 60);
                    const bottom = Math.min(span, minutesOf(event.end) - startHour * 60);
                    if (bottom <= 0 || top >= span) return null;
                    const label = `${event.title}, ${timeFmt.format(event.start)} to ${timeFmt.format(event.end)}${event.location ? `, ${event.location}` : ""}${event.people?.length ? `, with ${event.people.join(", ")}` : ""}`;
                    const place = {
                      top: `${(top / span) * 100}%`,
                      height: `calc(${((bottom - top) / span) * 100}% - 2px)`,
                      insetInlineStart: `calc(${(column / columns) * 100}% + 2px)`,
                      width: `calc(${100 / columns}% - 4px)`,
                    };
                    // How tall the block is, and so which lines it has room for.
                    const tall = ((bottom - top) / 60) * hourHeight;
                    if (event.blocked) {
                      return (
                        <div
                          key={event.id}
                          role="note"
                          aria-label={`Blocked: ${label}`}
                          title={label}
                          className={cx("absolute flex flex-col overflow-hidden border border-line bg-sunken text-fg-secondary", roomy ? "rounded-md px-2 py-1.5" : "rounded-xs px-1.5 py-1")}
                          style={{ ...place, backgroundImage: HATCH }}
                        >
                          <span className={cx("min-w-0 truncate", roomy ? "text-body-sm-strong" : "text-caption-strong")}>{event.title}</span>
                          {tall >= 40 && <span className="truncate text-caption">{clock(event.start)} to {clock(event.end)}</span>}
                        </div>
                      );
                    }
                    // Comfortable blocks add lines while there is room: time range, note, place, people.
                    let room = tall - 34;
                    const fits = (height: number, has: boolean) => { if (!has || room < height) return false; room -= height; return true; };
                    const oneLine = roomy ? tall < 44 : bottom - top < 45;
                    const showRange = roomy && !oneLine && fits(18, true);
                    const showNote = roomy && !oneLine && fits(18, !!event.note);
                    const showPlace = roomy && !oneLine && fits(18, !!event.location);
                    const showPeople = roomy && !oneLine && fits(28, !!event.people?.length);
                    return (
                      <button
                        key={event.id}
                        type="button"
                        aria-label={label}
                        title={label}
                        aria-keyshortcuts={onEventMove ? "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight" : undefined}
                        onClick={() => { if (!moved.current) onEventPress?.(events.find((x) => x.id === event.id)!); moved.current = false; }}
                        onPointerDown={(e) => startDrag(events.find((x) => x.id === event.id)!, e)}
                        onKeyDown={(e) => keyMove(events.find((x) => x.id === event.id)!, e)}
                        aria-current={selectedId === event.id ? "true" : undefined}
                        className={cx(
                          "absolute flex cursor-pointer overflow-hidden text-start",
                          card
                            ? cx(
                                // Above the now line, which runs behind the cards and shows in the gaps.
                                "z-1 border bg-surface text-fg shadow-raised transition-[background-color,border-color,box-shadow] duration-(--ds-motion-duration-base) ease-in-out hover:bg-surface-hover motion-reduce:transition-none",
                                selectedId === event.id ? "border-accent-600" : "border-line",
                              )
                            : cx("border-s-emphasis border-current transition-[filter,box-shadow] hover:brightness-95", TONE[event.tone ?? "blue"]),
                          // The edge in the block's own colour. Named after border-current, or the merge drops it.
                          roomy ? cx("rounded-md px-2", !card && "border-s-emphasis") : "rounded-xs px-1.5",
                          // A short event (under 45 minutes) has room for one line: title, then time.
                          oneLine ? "items-center gap-1 py-0" : roomy ? "flex-col gap-0.5 py-1.5" : "flex-col py-1",
                          onEventMove && "touch-none",
                          drag?.id === event.id && "z-10 cursor-grabbing shadow-overlay",
                          focusRingNative,
                        )}
                        // Never thinner than 24px, so a 15-minute event can still be read and hit.
                        style={{ ...place, minHeight: 24 }}
                      >
                        <span className={cx("min-w-0 truncate", roomy ? "text-body-sm-strong" : "text-caption-strong", card && !oneLine && "pe-3")}>{event.title}</span>
                        {/* The card keeps its colour as a dot in the corner. */}
                        {card && <span aria-hidden className={cx("size-1.5 shrink-0 rounded-full bg-current", oneLine ? "order-last ms-auto" : "absolute end-2 top-2", TONE_DOT[event.tone ?? "blue"])} />}
                        {roomy ? (
                          <>
                            {oneLine && <span className={cx("shrink-0 truncate text-caption max-sm:hidden", sub)}>{clock(event.start)}</span>}
                            {showNote && <span className={cx("truncate text-caption", sub)}>{event.note}</span>}
                            {showRange && (
                              <span className={cx("flex min-w-0 items-center gap-1 text-caption", sub)}>
                                <ClockIcon aria-hidden className="size-3 shrink-0" />
                                <span className="truncate tabular-nums">{clock(event.start)} to {clock(event.end)}</span>
                              </span>
                            )}
                            {showPlace && (
                              <span className={cx("flex min-w-0 items-center gap-1 text-caption", sub)}>
                                <MapPinIcon aria-hidden className="size-3 shrink-0" />
                                <span className="truncate">{event.location}</span>
                              </span>
                            )}
                            {showPeople && (
                              <span aria-hidden className="mt-auto flex items-center pt-1 *:not-first:-ms-1">
                                {event.people!.slice(0, 3).map((name) => <Avatar key={name} size="xs" initials={initialsOf(name)} alt={name} />)}
                                {event.people!.length > 3 && <span className="ps-1.5 text-caption-strong tabular-nums">+{event.people!.length - 3}</span>}
                              </span>
                            )}
                          </>
                        ) : (
                          // Under 30 minutes there is room for the title only; the time is in the tooltip.
                          bottom - top >= 30 && <span className={cx("truncate text-caption", sub, bottom - top < 45 && "shrink-0 max-sm:hidden")}>{timeFmt.format(event.start)}</span>
                        )}
                      </button>
                    );
                  })}
                  {daySuggestions.map((g) => {
                    const top = Math.max(0, minutesOf(g.start) - startHour * 60);
                    const bottom = Math.min(span, minutesOf(g.end) - startHour * 60);
                    return (
                      <div
                        key={g.id}
                        role="group"
                        aria-label={`Suggested: ${g.label ? `${g.label}, ` : ""}${timeFmt.format(g.start)} to ${timeFmt.format(g.end)}`}
                        title={`${g.label ?? "Suggested"} ${timeFmt.format(g.start)}`}
                        className="absolute inset-x-0.5 z-[5] flex animate-reveal flex-col justify-center gap-1 overflow-hidden rounded-xs border border-dashed border-accent-600 bg-accent-600/8 p-1"
                        style={{ top: `${(top / span) * 100}%`, height: `calc(${((bottom - top) / span) * 100}% - 2px)` }}
                      >
                        {bottom - top >= 75 && <span className="truncate text-caption-strong text-fg-accent">{g.label ?? "Suggested"} {timeFmt.format(g.start)}</span>}
                        {onSuggestion && (
                          <span className="flex flex-wrap gap-1">
                            <Button size="xs" onPress={() => onSuggestion(g, "book")}>Book</Button>
                            <Button size="xs" variant="tertiary" onPress={() => onSuggestion(g, "other")}>Other</Button>
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {slot && slot.resource === resource?.id && slot.start.getTime() >= start && slot.start.getTime() < start + 86400000 && (
                    <MenuTrigger isOpen onOpenChange={(open) => { if (!open) setSlot(null); }}>
                      {/* reuse-ok: the held slot must be a React Aria button, so the Menu can anchor to it and hand focus back. */}
                      <AriaButton
                        aria-label={`New at ${timeFmt.format(slot.start)}`}
                        className={cx("absolute inset-x-0.5 z-[6] flex animate-reveal cursor-pointer items-start overflow-hidden border border-dashed border-accent-600 bg-accent-600/8 p-1 outline-none", roomy ? "rounded-md" : "rounded-xs")}
                        style={{
                          top: `${((minutesOf(slot.start) - startHour * 60) / span) * 100}%`,
                          height: `calc(${((slot.end.getTime() - slot.start.getTime()) / 60_000 / span) * 100}% - 2px)`,
                        }}
                      >
                        <span className="truncate rounded-xs bg-accent-600 px-1 font-mono text-caption-strong text-on-action tabular-nums">
                          {clock(slot.start)} to {clock(slot.end)}
                        </span>
                      </AriaButton>
                      {slotMenu?.(slot)}
                    </MenuTrigger>
                  )}
                  {isToday && nowShown && (
                    <span aria-hidden className={cx("pointer-events-none absolute inset-x-0 h-px bg-accent-600", !card && "z-10")} style={{ top: `${(nowOffset / span) * 100}%` }}>
                      {/* One dot where the line starts: on the day, or on the first column of a split day. */}
                      {(!resource || index === 0) && <span className="absolute -start-1 -top-1 size-2 rounded-full bg-accent-600" />}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
