// The shared date-picker chrome was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Button as AriaButton,
  ButtonContext,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  RangeCalendarStateContext,
  useLocale,
} from "react-aria-components";
import type { CalendarCellRenderProps } from "react-aria-components";
import { CalendarDate, endOfWeek, getLocalTimeZone, isSameDay, isToday, startOfWeek } from "@internationalized/date";
import { ChevronDownSmall, ChevronLeft16, ChevronRight16 } from "../../icons/chevrons";
import { easing } from "../../motion/tokens";
import { focusRing, focusRingInset, focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Shared chrome for the date-picker family. `DateRangePicker` (dual month)
 * and `DatePicker` (single month) are the same visual system around
 * different React Aria roots (`RangeCalendar` vs `Calendar`), so a fix only
 * has to happen here. Set flat: hairline-bordered paper month cards on a
 * sunken panel, triggers that ink in on hover like the secondary Button, and
 * tabular figures in the grid.
 */

export function formatTriggerDate(date: CalendarDate, locale?: string) {
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(
    date.toDate(getLocalTimeZone()),
  );
}

export function formatChipDate(date: CalendarDate) {
  return `${String(date.day).padStart(2, "0")}/${String(date.month).padStart(2, "0")}/${date.year}`;
}

/** Parses the chip's "DD/MM/YYYY" text back into a date, or null when it isn't one. */
export function parseChipDate(text: string): CalendarDate | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return new CalendarDate(year, month, day);
}

export function DayCell(props: CalendarCellRenderProps & { isRange: boolean }) {
  const { locale } = useLocale();
  const { date, formattedDate, isSelected, isSelectionStart, isSelectionEnd, isHovered, isFocusVisible, isDisabled, isUnavailable, isOutsideMonth, isRange } = props;

  if (isOutsideMonth) {
    return <div className="size-8" />;
  }

  const isWeekStart = isSameDay(date, startOfWeek(date, locale));
  const isWeekEnd = isSameDay(date, endOfWeek(date, locale));

  // A plain Calendar never sets isSelectionStart/End, so the single selected
  // day must be detected through isSelected or it would render as a range middle.
  const isSingleDay = isRange ? isSelectionStart && isSelectionEnd : isSelected;
  const isEdge = isRange ? isSelectionStart || isSelectionEnd : isSelected;
  const today = isToday(date, getLocalTimeZone());
  const isOff = isDisabled || isUnavailable;

  // Cells sit 12px apart. A selected range should read as one band, so its
  // background reaches 6px toward each selected neighbour — never past the
  // first or last column of a week, where there is no neighbour.
  const extendStart = isRange && isSelected && !isSelectionStart && !isWeekStart;
  const extendEnd = isRange && isSelected && !isSelectionEnd && !isWeekEnd;

  // Both background layers always render and fade on opacity, so changing a
  // range is a cheap CSS transition across ~70 cells instead of remounts.
  // border-radius transitions too, so corners ease in sync with the fade.
  return (
    <div className="relative size-8">
      <span
        aria-hidden
        className={cx(
          "absolute inset-y-0 bg-selection-range transition-[opacity,border-radius] duration-(--ds-motion-duration-fast) ease-out",
          isSelectionStart ? "start-1/2" : extendStart ? "-start-1.5" : "start-0",
          isSelectionEnd ? "end-1/2" : extendEnd ? "-end-1.5" : "end-0",
          !isSelectionStart && isWeekStart && "rounded-s-item",
          !isSelectionEnd && isWeekEnd && "rounded-e-item",
          isSelected && !isSingleDay ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cx(
          "relative flex size-8 items-center justify-center rounded-item outline-none",
          // Days that cannot be picked take no hover.
          !isSelected && isHovered && !isOff && "bg-sunken-hover",
          "transition-colors duration-(--ds-motion-duration-fast) ease-out",
          isFocusVisible && focusRingInset,
        )}
      >
        {/* Today: a thin neutral ring, kept when another day is selected. */}
        {today && <span aria-hidden className="absolute inset-0 rounded-item ring ring-inset ring-line-control" />}
        {/* The chosen day (and each end of a range) is one strong choice: solid
            accent with white text, the same in light and dark. */}
        <span
          aria-hidden
          className={cx(
            "absolute inset-0 bg-accent-600 transition-[opacity,border-radius] duration-(--ds-motion-duration-fast) ease-out",
            isSingleDay && "rounded-item",
            isSelectionStart && !isSingleDay && "rounded-s-item",
            isSelectionEnd && !isSingleDay && "rounded-e-item",
            isEdge ? "opacity-100" : "opacity-0",
          )}
        />
        <span
          className={cx(
            "relative text-body-md-strong tabular-nums transition-colors duration-(--ds-motion-duration-fast) ease-out",
            isEdge ? "text-on-action" : isOff ? "text-fg-disabled" : "text-fg",
            isUnavailable && !isEdge && "line-through",
          )}
        >
          {formattedDate}
        </span>
      </div>
    </div>
  );
}

const monthNavButton = cx(
  // A 16px arrow on a 32×32 squircle tile: the whole tile is the target, and it washes in on hover.
  "relative -my-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--shape-icon,25%)] text-fg-secondary",
  // Touch screens: the tile keeps its size and an unseen 44px area around it takes the tap.
  "pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5 pointer-coarse:before:content-['']",
  // The wash eases; the press is the shared one (motion.press.*, small target).
  "press-motion press-small hover:bg-fg/5 hover:text-fg active:bg-fg/8",
  focusRing,
);

export function MonthPanel({
  offset,
  showPrev,
  showNext,
  bare = false,
  hideHeader = false,
}: {
  offset: number;
  showPrev?: boolean;
  showNext?: boolean;
  /** Skip the card chrome so the grid can sit inside a caller-styled container. */
  bare?: boolean;
  /** Skip the title and prev/next row when the caller renders its own. */
  hideHeader?: boolean;
}) {
  const { locale } = useLocale();
  // Works inside a RangeCalendar or a plain Calendar: exactly one context is set.
  const rangeState = useContext(RangeCalendarStateContext);
  const singleState = useContext(CalendarStateContext);
  const state = rangeState ?? singleState;
  const isRange = rangeState != null;
  const panelDate = state ? state.visibleRange.start.add({ months: offset }) : null;
  const title = panelDate
    ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(panelDate.toDate(getLocalTimeZone()))
    : "";
  // The title opens a scrolling list of years in place of the days.
  const [pickingYear, setPickingYear] = useState(false);
  const pickYear = (year: number) => {
    if (state && panelDate) state.setFocusedDate(panelDate.set({ year }).subtract({ months: offset }));
    setPickingYear(false);
  };
  const arrowHidden = pickingYear ? "pointer-events-none opacity-0" : "opacity-100";

  return (
    // w-81.5 = 326px card; w-74 = 296px bare grid.
    <div className={bare ? "w-74 shrink-0" : "w-81.5 shrink-0 rounded-surface border border-line bg-surface p-3.75"}>
      <div className="flex flex-col gap-5">
        {!hideHeader && (
          <div className="flex items-center justify-between">
            {showPrev ? (
              <AriaButton slot="previous" className={cx(monthNavButton, arrowHidden)}>
                <ChevronLeft16 />
              </AriaButton>
            ) : (
              <span className="size-8" aria-hidden />
            )}
            <span className="flex flex-1 justify-center">
              <button
                type="button"
                aria-expanded={pickingYear}
                aria-label={`${title}, choose a year`}
                onClick={() => setPickingYear((open) => !open)}
                className={cx(
                  "relative -my-1 inline-flex cursor-pointer items-center gap-1 rounded-control-sm py-1 ps-2 pe-1.5 text-body-md-strong text-fg",
                  "pointer-coarse:before:absolute pointer-coarse:before:-inset-y-2 pointer-coarse:before:inset-x-0 pointer-coarse:before:content-['']",
                  "press-motion hover:bg-fg/5",
                  pickingYear && "bg-fg/5",
                  focusRingNative,
                )}
              >
                {title}
                <ChevronDownSmall
                  aria-hidden
                  className={cx("size-4 text-icon-secondary transition-transform duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none", pickingYear && "rotate-180")}
                />
              </button>
            </span>
            {showNext ? (
              <AriaButton slot="next" className={cx(monthNavButton, arrowHidden)}>
                <ChevronRight16 />
              </AriaButton>
            ) : (
              <span className="size-8" aria-hidden />
            )}
          </div>
        )}
        <div className="relative">
        <CalendarGrid
          offset={{ months: offset }}
          weekdayStyle="short"
          aria-hidden={pickingYear || undefined}
          className={cx("-m-3 self-start border-separate border-spacing-3 outline-none transition-opacity duration-(--ds-motion-duration-base)", pickingYear && "invisible opacity-0")}
        >
          <CalendarGridHeader>
            {(day) => (
              <CalendarHeaderCell className="size-6 pb-0 text-center text-body-md-strong text-fg-secondary">
                {day.slice(0, 2)}
              </CalendarHeaderCell>
            )}
          </CalendarGridHeader>
          <CalendarGridBody>
            {(date) => (
              <CalendarCell date={date} className="relative p-0 outline-none pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5 pointer-coarse:before:content-['']">
                {(cellProps) => <DayCell {...cellProps} isRange={isRange} />}
              </CalendarCell>
            )}
          </CalendarGridBody>
        </CalendarGrid>
        {pickingYear && panelDate && (
          <YearList
            selected={panelDate.year}
            min={state?.minValue?.year ?? panelDate.year - 100}
            max={state?.maxValue?.year ?? panelDate.year + 20}
            onPick={pickYear}
            onClose={() => setPickingYear(false)}
          />
        )}
        </div>
      </div>
    </div>
  );
}

/**
 * The years as a scrolling grid laid over the days, opened from the month
 * title: the shown year is selected and scrolled to the middle, the current
 * year is ringed, and picking one keeps the month. Escape goes back to the days.
 */
function YearList({ selected, min, max, onPick, onClose }: { selected: number; min: number; max: number; onPick: (year: number) => void; onClose: () => void }) {
  const list = useRef<HTMLDivElement>(null);
  const thisYear = new Date().getFullYear();
  useLayoutEffect(() => {
    const el = list.current;
    const current = el?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!el || !current) return;
    el.scrollTop = current.offsetTop - el.clientHeight / 2 + current.offsetHeight / 2;
    current.focus({ preventScroll: true });
  }, []);
  const years = Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i);
  return (
    <div
      ref={list}
      role="group"
      aria-label="Years"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      className="absolute inset-0 grid animate-fade-in [scrollbar-width:thin] [mask-image:linear-gradient(transparent,black_16px,black_calc(100%-16px),transparent)] py-3 auto-rows-min grid-cols-3 gap-1.5 overflow-y-auto overscroll-contain px-0.5"
    >
      {years.map((year) => (
        <button
          key={year}
          type="button"
          aria-pressed={year === selected}
          onClick={() => onPick(year)}
          className={cx(
            "h-9 cursor-pointer rounded-control-sm text-body-md-strong tabular-nums pointer-coarse:h-11",
            "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out",
            year === selected ? "bg-accent-600 text-on-action" : "text-fg hover:bg-fg/5",
            year === thisYear && year !== selected && "ring ring-inset ring-line-field",
            focusRingNative,
          )}
        >
          {year}
        </button>
      ))}
    </div>
  );
}

/**
 * One editable "DD/MM/YYYY" chip. It keeps its own draft while typing, commits
 * on blur or Enter, and reverts to the last valid date if the text doesn't parse.
 */
export function DateChipInput({
  date,
  label,
  onCommit,
}: {
  date: CalendarDate;
  label: string;
  onCommit: (date: CalendarDate) => void;
}) {
  const formatted = formatChipDate(date);
  const [text, setText] = useState(formatted);

  useEffect(() => {
    setText(formatted);
  }, [formatted]);

  const commit = () => {
    const parsed = parseChipDate(text);
    if (parsed) onCommit(parsed);
    else setText(formatted);
  };

  return (
    <input
      type="text"
      dir="ltr"
      inputMode="numeric"
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setText(formatted);
      }}
      aria-label={label}
      className={cx(
        "w-26 rounded-control-md border border-line-field bg-surface p-2 text-body-md-strong tabular-nums text-fg outline-none pointer-coarse:min-h-11",
        "transition-colors duration-(--ds-motion-duration-fast) ease-out focus-visible:border-focus",
      )}
    />
  );
}

/**
 * React Aria's Calendar and RangeCalendar slot every React Aria Button inside
 * them as month navigation and throw when one has no `previous`/`next` slot.
 * Footer actions (Cancel/Apply) aren't navigation, so they opt out here.
 */
export function CalendarActions({ children }: { children: ReactNode }) {
  return (
    <ButtonContext.Provider value={null}>
      <div className="flex items-center gap-2.5">{children}</div>
    </ButtonContext.Provider>
  );
}

/** Trigger chrome shared by both pickers: calendar icon + value on a paper outline that inks in on hover. */
export const triggerButtonClassName = cx(
  // The control height (40), like a Button or a field beside it; the edge darkens softly on hover.
  "bui-picker-trigger inline-flex h-control-md shrink-0 cursor-pointer items-center gap-0.5 rounded-control-md border border-line-field bg-surface px-2 pointer-coarse:min-h-11",
  "transition-[background-color,border-color] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
  "hover:border-line-field-hover",
  focusRingNative,
  "disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-fg-tertiary",
);

/** Popover chrome shared by both pickers: a sunken panel holding paper month cards; it slides out from the trigger like the menus. */
export const popoverClassName = cx(
  "bui-date-popover overflow-y-auto rounded-panel border border-line bg-sunken shadow-overlay",
  "transition-[opacity,translate] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
  "data-[entering]:opacity-0 data-[exiting]:opacity-0",
  "data-[placement=bottom]:data-[entering]:-translate-y-1 data-[placement=top]:data-[entering]:translate-y-1",
);

/** The footer's slide-down entrance for the selected-date summary. */
export const summaryMotion = {
  initial: { opacity: 0, y: -12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.25, ease: easing.overshoot },
};
