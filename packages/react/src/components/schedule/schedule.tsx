"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { getLocalTimeZone, fromDate, startOfWeek, toCalendarDate, today } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { useLocale } from "react-aria-components";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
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
 */

export type ScheduleTone = "blue" | "cyan" | "lime" | "orange" | "purple" | "rose" | "yellow";

export interface ScheduleEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  tone?: ScheduleTone;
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

const HOUR = 48; // px per hour row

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
  onSlotPress?: (start: Date) => void;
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
  workWeek = false,
  onEventMove,
  suggestions = [],
  onSuggestion,
  headerActions,
  "aria-label": ariaLabel = "Schedule",
  className,
}: ScheduleProps) {
  const [drag, setDrag] = useState<{ id: string; dMin: number; dDay: number } | null>(null);
  const moved = useRef(false);
  const { locale } = useLocale();
  const tz = getLocalTimeZone();
  const [uncontrolledView, setUncontrolledView] = useState(defaultView);
  const view = controlledView ?? uncontrolledView;
  const [uncontrolledAnchor, setUncontrolledAnchor] = useState<CalendarDate>(() => (defaultDate ? toCalendarDate(fromDate(defaultDate, tz)) : today(tz)));
  const anchor = date ? toCalendarDate(fromDate(date, tz)) : uncontrolledAnchor;
  const setAnchor = (next: CalendarDate) => {
    setUncontrolledAnchor(next);
    onDateChange?.(next.toDate(tz));
  };
  const [now, setNow] = useState(() => new Date());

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
  const todayDate = today(tz);

  const setView = (next: "week" | "day") => {
    setUncontrolledView(next);
    onViewChange?.(next);
  };
  const step = (direction: 1 | -1) => setAnchor(anchor.add(view === "week" ? { weeks: direction } : { days: direction }));

  const onColumnClick = (event: MouseEvent<HTMLDivElement>, day: CalendarDate) => {
    if (!onSlotPress || event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const minutes = Math.floor(((event.clientY - rect.top) / rect.height) * span / 30) * 30 + startHour * 60;
    const start = day.toDate(tz);
    start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    onSlotPress(start);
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
        <h2 className="me-auto text-title-sm-strong text-fg">{titleFmt.format(days[0]!.toDate(tz))}</h2>
        <Button size="sm" variant="secondary" onPress={() => setAnchor(todayDate)}>
          Today
        </Button>
        <Button size="sm" variant="tertiary" iconOnly leadingIcon={ChevronLeftIcon} aria-label={view === "week" ? "Previous week" : "Previous day"} onPress={() => step(-1)} className="rtl:-scale-x-100" />
        <Button size="sm" variant="tertiary" iconOnly leadingIcon={ChevronRightIcon} aria-label={view === "week" ? "Next week" : "Next day"} onPress={() => step(1)} className="rtl:-scale-x-100" />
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

      <div className="scrollbar-thin max-h-120 overflow-auto">
        <div className={cx(view === "week" && (workWeek ? "min-w-2xl" : "min-w-3xl"))}>
          {/* Day headings */}
          <div className="sticky top-0 z-20 grid border-b border-line bg-surface" style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}>
            <span />
            {days.map((day) => {
              const isToday = day.compare(todayDate) === 0;
              return (
                <span key={day.toString()} className="flex items-baseline justify-center gap-1.5 border-s border-line py-2 text-body-sm text-fg-secondary">
                  {dayFmt.format(day.toDate(tz))}
                  <span className={cx("flex size-6 items-center justify-center rounded-full text-body-sm-strong tabular-nums", isToday ? "bg-accent-600 text-on-action" : "text-fg")}>{day.day}</span>
                </span>
              );
            })}
          </div>

          {/* Time grid */}
          <div className="grid" style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}>
            <div aria-hidden className="relative">
              {hours.map((h) => (
                <span key={h} className="block pe-2 text-end font-mono text-caption text-fg-tertiary" style={{ height: HOUR }}>
                  <span className="relative -top-2">{h === startHour ? "" : hourFmt.format(new Date(2000, 0, 1, h))}</span>
                </span>
              ))}
            </div>
            {days.map((day) => {
              const start = day.toDate(tz).getTime();
              // While dragging, the event is drawn where it would land.
              const placedEvents = events.map((e) => (drag?.id === e.id ? { ...e, ...shifted(e, drag.dMin, drag.dDay) } : e));
              const dayEvents = placedEvents.filter((e) => e.start.getTime() < start + 86400000 && e.end.getTime() > start);
              const daySuggestions = suggestions.filter((g) => g.start.getTime() < start + 86400000 && g.end.getTime() > start);
              const isToday = day.compare(todayDate) === 0;
              const nowOffset = minutesOf(now) - startHour * 60;
              return (
                <div
                  key={day.toString()}
                  role="group"
                  aria-label={longFmt.format(day.toDate(tz))}
                  onClick={(event) => onColumnClick(event, day)}
                  className={cx("relative border-s border-line", onSlotPress && "cursor-copy")}
                  style={{ height: HOUR * hours.length, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${HOUR - 1}px, var(--ds-color-border-default) ${HOUR - 1}px ${HOUR}px)` }}
                >
                  {layout(dayEvents).map(({ event, column, columns }) => {
                    const top = Math.max(0, minutesOf(event.start) - startHour * 60);
                    const bottom = Math.min(span, minutesOf(event.end) - startHour * 60);
                    if (bottom <= 0 || top >= span) return null;
                    const label = `${event.title}, ${timeFmt.format(event.start)} to ${timeFmt.format(event.end)}${event.location ? `, ${event.location}` : ""}`;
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
                        className={cx(
                          "absolute flex cursor-pointer overflow-hidden rounded-xs border-s-emphasis border-current px-1.5 text-start transition-[filter,box-shadow] hover:brightness-95",
                          // A short event (under 45 minutes) has room for one line: title, then time.
                          bottom - top < 45 ? "items-center gap-1 py-0" : "flex-col py-1",
                          onEventMove && "touch-none",
                          drag?.id === event.id && "z-10 cursor-grabbing shadow-overlay",
                          TONE[event.tone ?? "blue"],
                          focusRingNative,
                        )}
                        style={{
                          top: `${(top / span) * 100}%`,
                          height: `calc(${((bottom - top) / span) * 100}% - 2px)`,
                          // Never thinner than 20px, so a 15-minute event can still be read and hit.
                          minHeight: 20,
                          insetInlineStart: `calc(${(column / columns) * 100}% + 2px)`,
                          width: `calc(${100 / columns}% - 4px)`,
                        }}
                      >
                        <span className="min-w-0 truncate text-caption-strong">{event.title}</span>
                        {/* Under 30 minutes there is room for the title only; the time is in the tooltip. */}
                        {bottom - top >= 30 && <span className={cx("truncate text-caption", bottom - top < 45 && "shrink-0 max-sm:hidden")}>{timeFmt.format(event.start)}</span>}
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
                  {isToday && nowOffset >= 0 && nowOffset <= span && (
                    <span aria-hidden className="pointer-events-none absolute inset-x-0 z-10 h-px bg-accent-600" style={{ top: `${(nowOffset / span) * 100}%` }}>
                      <span className="absolute -start-1 -top-1 size-2 rounded-full bg-accent-600" />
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
