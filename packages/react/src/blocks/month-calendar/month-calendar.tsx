"use client";

import { useMemo, useRef, useState } from "react";
import { Button as AriaButton, Calendar, CalendarCell, CalendarGrid, CalendarGridBody, CalendarGridHeader, CalendarHeaderCell, Heading } from "react-aria-components";
import type { CalendarDate, DateValue } from "@internationalized/date";
import { getLocalTimeZone, isSameDay, parseDate, today } from "@internationalized/date";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { Button } from "../../components/button/button";
import { focusRing, focusRingInset } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Calendar: a full month with events as pills inside each day. Built on React
 * Aria's Calendar, so arrow keys move between days and Page Up/Down between
 * months. Days show up to two pills and "+N more"; the selected day's agenda
 * is listed below the grid.
 *
 * `variant="grid"` rules every day off with lines and shows events as neutral
 * rows with a dot and their time. Set `showAgenda={false}` when the selected
 * day opens somewhere else (a drawer, a side panel) through `onSelectDate`.
 */

export type EventCategory = "work" | "personal" | "team" | "deadline";

export interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date, e.g. "2026-10-14". */
  date: string;
  /** Display time, e.g. "09:30". Omit for all-day. */
  time?: string;
  category?: EventCategory;
}

const PILL: Record<EventCategory, string> = {
  work: "bg-tag-blue text-tag-blue-fg",
  personal: "bg-tag-lime text-tag-lime-fg",
  team: "bg-tag-purple text-tag-purple-fg",
  deadline: "bg-tag-rose text-tag-rose-fg",
};

const DOT: Record<EventCategory, string> = {
  // The same hue family as the pill above, so an event keeps one colour in
  // the month and in the agenda.
  work: "bg-chart-4",
  personal: "bg-chart-6",
  team: "bg-chart-3",
  deadline: "bg-chart-5",
};

const LEGEND: EventCategory[] = ["team", "deadline", "work", "personal"];
const CATEGORY_LABEL: Record<EventCategory, string> = { team: "Team", deadline: "Deadline", work: "Work", personal: "Personal" };

// reuse-ok: the month arrows must be React Aria buttons (slot="previous" / "next"),
// so they wear the ghost Icon Button look instead of being the component itself.
const NAV_ARROW = [
  "flex size-8 cursor-pointer items-center justify-center rounded-control-sm border border-transparent text-icon-secondary press-motion press-small",
  "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none",
  "data-[hovered]:bg-[color-mix(in_oklch,currentColor_8%,transparent)] data-[hovered]:text-fg",
  "data-[pressed]:bg-[color-mix(in_oklch,currentColor_12%,transparent)]",
].join(" ");

export const DEMO_EVENTS: CalendarEvent[] = [
  { id: "1", title: "Design review", date: "2026-10-05", time: "10:00", category: "work" },
  { id: "2", title: "Sprint planning", date: "2026-10-05", time: "14:00", category: "team" },
  { id: "3", title: "Dentist", date: "2026-10-07", time: "08:30", category: "personal" },
  { id: "4", title: "Q4 roadmap due", date: "2026-10-09", category: "deadline" },
  { id: "5", title: "1:1 with Sam", date: "2026-10-12", time: "11:00", category: "work" },
  { id: "6", title: "Team lunch", date: "2026-10-14", time: "12:30", category: "team" },
  { id: "7", title: "Release v3.0", date: "2026-10-14", time: "16:00", category: "deadline" },
  { id: "8", title: "Customer call", date: "2026-10-14", time: "17:30", category: "work" },
  { id: "9", title: "Yoga", date: "2026-10-16", time: "07:00", category: "personal" },
  { id: "10", title: "Retro", date: "2026-10-19", time: "15:00", category: "team" },
  { id: "11", title: "Board update", date: "2026-10-22", time: "09:00", category: "work" },
  { id: "12", title: "Invoices due", date: "2026-10-26", category: "deadline" },
  { id: "13", title: "Hack day", date: "2026-10-29", category: "team" },
  { id: "14", title: "Birthday dinner", date: "2026-10-30", time: "19:30", category: "personal" },
];

const MAX_PILLS = 2;
const agendaFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

export interface MonthCalendarProps {
  events?: CalendarEvent[];
  /** Initially selected day (ISO). Defaults to the first event's day, else today. */
  defaultDate?: string;
  onSelectDate?: (date: string) => void;
  /** "grid" draws a line around every day and shows events as neutral rows with a dot and time. Default "pills". */
  variant?: "pills" | "grid";
  /** List the selected day's events under the grid. Default true. */
  showAgenda?: boolean;
  className?: string;
}

export function MonthCalendar({ events = DEMO_EVENTS, defaultDate, onSelectDate, variant = "pills", showAgenda = true, className }: MonthCalendarProps) {
  const grid = variant === "grid";
  // Whether the day under the pointer was already the selected one when the press began.
  const pressedSelected = useRef(false);
  const initial = useMemo(() => parseDate(defaultDate ?? events[0]?.date ?? today(getLocalTimeZone()).toString()), [defaultDate, events]);
  const [value, setValue] = useState<CalendarDate>(initial);
  const [focused, setFocused] = useState<DateValue>(initial);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of [...events].sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))) {
      map.set(e.date, [...(map.get(e.date) ?? []), e]);
    }
    return map;
  }, [events]);

  const agenda = byDay.get(value.toString()) ?? [];
  const tz = getLocalTimeZone();
  const goToday = () => {
    const now = today(tz);
    setValue(now);
    setFocused(now);
  };

  return (
    <section className={cx("flex w-full flex-col rounded-2xl border border-line bg-surface", grid ? "overflow-hidden" : "gap-4 p-4", className)}>
      <Calendar
        aria-label="Events"
        value={value}
        onChange={(date) => {
          setValue(date);
          onSelectDate?.(date.toString());
        }}
        focusedValue={focused}
        onFocusChange={setFocused}
        className={cx("flex flex-col", !grid && "gap-3")}
      >
        {/* The legend sits under the month title, so colour is never the only cue. */}
        <header className={cx("flex flex-wrap items-center gap-2", grid && "px-4 py-3")}>
          <Heading className="flex-1 text-title-sm-emphasis text-fg" />
          {!showAgenda && (
            <Button slot={null} size="sm" variant="secondary" onPress={goToday}>
              Today
            </Button>
          )}
          <AriaButton
            slot="previous"
            className={cx(NAV_ARROW, focusRing)}
          >
            <ChevronLeftIcon aria-hidden className="size-5 rtl:rotate-180" />
          </AriaButton>
          <AriaButton
            slot="next"
            className={cx(NAV_ARROW, focusRing)}
          >
            <ChevronRightIcon aria-hidden className="size-5 rtl:rotate-180" />
          </AriaButton>
          <ul aria-label="Event categories" className="flex w-full flex-wrap items-center gap-x-4 gap-y-1">
            {LEGEND.map((c) => (
              <li key={c} className="flex items-center gap-1.5 text-caption text-fg-secondary">
                <span aria-hidden className={cx("size-2 rounded-full", DOT[c])} />
                {CATEGORY_LABEL[c]}
              </li>
            ))}
          </ul>
        </header>
        {/* The same for the keyboard: Enter or Space on the day that is already selected. */}
        <div
          className="contents"
          // In the capture phase: the day's own press handling stops the key from bubbling.
          onKeyDownCapture={(e) => {
            if ((e.key === "Enter" || e.key === " ") && (e.target as HTMLElement).closest("[data-selected]")) onSelectDate?.(value.toString());
          }}
        >
        <CalendarGrid
          weekdayStyle="short"
          className={cx(
            "w-full table-fixed border-collapse [&_td]:border-line",
            grid
              ? // Every day ruled off, each line drawn once (a day draws its top and start edge);
                // the outer edge is left to whatever frames the calendar.
                "border-t border-line bg-sunken [&_td]:border-s [&_td]:border-t [&_td]:p-0 [&_td:first-child]:border-s-0"
              : "[&_td]:border-t [&_td]:p-0.5",
          )}
        >
          <CalendarGridHeader>
            {(day) => <CalendarHeaderCell className={cx("text-start text-caption-strong text-fg-secondary", grid ? "bg-surface px-2 py-2" : "pb-2")}>{day}</CalendarHeaderCell>}
          </CalendarGridHeader>
          <CalendarGridBody>
            {(date) => {
              const dayEvents = byDay.get(date.toString()) ?? [];
              // The taller grid day fits three rows, or two and "+N more".
              const shown = grid ? (dayEvents.length <= 3 ? 3 : 2) : MAX_PILLS;
              return (
                <CalendarCell
                  date={date}
                  // React Aria reports a change only; pressing the selected day again is reported here,
                  // so whatever opens for a day (a drawer, a panel) can open a second time.
                  onPointerDown={() => { pressedSelected.current = isSameDay(date, value); }}
                  onClick={() => { if (pressedSelected.current) onSelectDate?.(date.toString()); pressedSelected.current = false; }}
                  className={({ isFocusVisible }) =>
                    cx(
                      "group flex cursor-pointer flex-col gap-1 overflow-hidden p-1.5 outline-none",
                      "transition-colors duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
                      "data-[hovered]:bg-surface-hover data-[outside-month]:opacity-40",
                      grid ? "h-24 data-[selected]:bg-accent-600/8 sm:h-32" : "h-24 rounded-tile data-[selected]:bg-sunken",
                      isFocusVisible && focusRingInset,
                    )
                  }
                >
                  {({ formattedDate, isToday }) => (
                    <>
                      <span
                        className={cx(
                          "flex size-6 items-center justify-center rounded-chip text-body-sm-strong tabular-nums",
                          "transition-colors duration-(--ds-motion-duration-base) motion-reduce:transition-none",
                          isToday ? "bg-action-primary text-on-action" : "text-fg group-data-[selected]:bg-strong",
                        )}
                      >
                        {formattedDate}
                      </span>
                      {grid
                        ? dayEvents.slice(0, shown).map((e) => (
                            // One line tall and clipped: in a narrow day the time wraps under the title and is cut off,
                            // so the title keeps the row instead of shrinking to a letter.
                            <span key={e.id} title={e.time ? `${e.title}, ${e.time}` : e.title} className="box-content flex h-4 shrink-0 flex-wrap content-start items-center gap-x-1.5 overflow-hidden rounded-md border border-line bg-surface px-1.5 py-0.5 text-caption-strong text-fg shadow-raised max-sm:hidden">
                              <span className="flex h-4 min-w-16 flex-1 items-center gap-1.5">
                                <span aria-hidden className={cx("size-1.5 shrink-0 rounded-full", DOT[e.category ?? "work"])} />
                                <span className="min-w-0 flex-1 truncate">{e.title}</span>
                              </span>
                              {e.time && <span className="flex h-4 shrink-0 items-center text-caption text-fg-tertiary tabular-nums">{e.time}</span>}
                            </span>
                          ))
                        : dayEvents.slice(0, shown).map((e) => (
                            <span key={e.id} className={cx("truncate rounded-md px-1.5 py-0.5 text-caption-strong max-sm:hidden", PILL[e.category ?? "work"])}>
                              {e.title}
                            </span>
                          ))}
                      {/* Small screens: dots instead of pills */}
                      {dayEvents.length > 0 && (
                        <span className="flex gap-0.5 sm:hidden">
                          {dayEvents.slice(0, 3).map((e) => (
                            <span key={e.id} className={cx("size-1.5 rounded-full", DOT[e.category ?? "work"])} />
                          ))}
                        </span>
                      )}
                      {dayEvents.length > shown && (
                        <span className="px-1.5 text-caption text-fg-secondary max-sm:hidden">+{dayEvents.length - shown} more</span>
                      )}
                      {dayEvents.length > 0 && <span className="sr-only">, {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}</span>}
                    </>
                  )}
                </CalendarCell>
              );
            }}
          </CalendarGridBody>
        </CalendarGrid>
        </div>
      </Calendar>

      {showAgenda && (
      <div className={cx("flex flex-col gap-2 border-t border-line", grid ? "p-4" : "pt-3")}>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-body-md-strong text-fg">{agendaFormat.format(value.toDate(tz))}</h4>
          {!isSameDay(value, today(tz)) && (
            <Button
              size="xs"
              variant="secondary"
              onPress={goToday}
            >
              Today
            </Button>
          )}
        </div>
        <ul aria-live="polite" className="flex flex-col gap-1">
          {agenda.length === 0 && <li className="text-body-sm text-fg-secondary">Nothing scheduled.</li>}
          {agenda.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
              <span aria-hidden className={cx("h-6 w-1 shrink-0 rounded-full", DOT[e.category ?? "work"])} />
              <span className="w-12 shrink-0 text-body-sm text-fg-secondary tabular-nums">{e.time ?? "All day"}</span>
              <span className="truncate text-body-md-strong text-fg">{e.title}</span>
            </li>
          ))}
        </ul>
      </div>
      )}
    </section>
  );
}
