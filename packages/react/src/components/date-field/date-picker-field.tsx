"use client";

import { useId, useState, type ReactNode } from "react";
import {
  Button as AriaButton,
  Calendar,
  DateInput,
  DatePicker as AriaDatePicker,
  DateSegment,
  Dialog,
  DialogTrigger,
  Group,
  Popover,
  useLocale,
} from "react-aria-components";
import type { DatePickerProps as AriaDatePickerProps, DateValue, ValidationResult } from "react-aria-components";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { CalendarIcon } from "../../icons/generated/calendar";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { FIELD_BUTTON, FIELD_DESCRIPTION, FIELD_LABEL, FIELD_SEGMENT, fieldShell, type FieldSize } from "../../recipes/field";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { FieldDescription, FieldError, FieldLabel } from "../form/form";
import { MonthPanel, popoverClassName } from "../date-picker/shared";

/**
 * DatePickerField: a labelled form field for one date. People can type the
 * date segment by segment (like DateField) or open a calendar from the
 * button at the end. It fills the width of its container, so it lines up with
 * Input and Select in a form.
 *
 * Values are @internationalized/date objects (`CalendarDate`).
 */
export interface DatePickerFieldProps<T extends DateValue> extends Omit<AriaDatePickerProps<T>, "className" | "children"> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: string | ((validation: ValidationResult) => string);
  size?: FieldSize;
  className?: string;
}

export function DatePickerField<T extends DateValue>({ label, description, errorMessage, size = "md", className, ...props }: DatePickerFieldProps<T>) {
  return (
    <AriaDatePicker {...props} className={cx("group flex w-full flex-col gap-1", className)}>
      {({ isInvalid }) => (
        <>
          {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
          <Group className={(state) => cx(fieldShell({ ...state, isInvalid }, size), "gap-0 pe-1.5 text-body-md")}>
            <DateInput className="flex flex-1 items-center">
              {(segment) => <DateSegment segment={segment} className={FIELD_SEGMENT} />}
            </DateInput>
            <AriaButton aria-label="Open calendar" className={FIELD_BUTTON}>
              <CalendarIcon aria-hidden className="size-4" />
            </AriaButton>
          </Group>
          {description && !isInvalid && <FieldDescription>{description}</FieldDescription>}
          <FieldError>{errorMessage}</FieldError>
          <Popover offset={4} placement="bottom start" className={popoverClassName}>
            <Dialog aria-label={typeof label === "string" ? label : "Calendar"} className="p-2 outline-none">
              <Calendar>
                <MonthPanel offset={0} showPrev showNext />
              </Calendar>
            </Dialog>
          </Popover>
        </>
      )}
    </AriaDatePicker>
  );
}

/**
 * MonthField: a labelled form field for a month and year (payroll runs,
 * billing periods, reports). The button opens a year with twelve months;
 * the value is a `CalendarDate` on the first of the month.
 */
export interface MonthFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  value?: CalendarDate | null;
  defaultValue?: CalendarDate | null;
  onChange?: (value: CalendarDate) => void;
  placeholder?: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  size?: FieldSize;
  className?: string;
  "aria-label"?: string;
}

const MONTH_CELL = cx(
  "flex h-9 cursor-pointer items-center justify-center rounded-control-sm text-body-md text-fg",
  "transition-colors duration-(--ds-motion-duration-fast) ease-out motion-reduce:transition-none",
  "data-[hovered]:bg-surface-hover data-[pressed]:bg-surface-pressed",
  focusRing,
);

export function MonthField({
  label,
  description,
  value,
  defaultValue = null,
  onChange,
  placeholder = "Select month",
  isDisabled,
  isRequired,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: MonthFieldProps) {
  const { locale } = useLocale();
  const labelId = useId();
  const isControlled = value !== undefined;
  const [inner, setInner] = useState<CalendarDate | null>(defaultValue);
  const current = isControlled ? (value ?? null) : inner;
  const [year, setYear] = useState(() => (current ?? today(getLocalTimeZone())).year);
  const monthName = (m: number, style: "short" | "long") =>
    new Intl.DateTimeFormat(locale, { month: style, timeZone: "UTC" }).format(new Date(Date.UTC(2000, m - 1, 1)));
  const shown = current
    ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(current.year, current.month - 1, 1)))
    : null;

  const pick = (month: number, close: () => void) => {
    const next = new CalendarDate(year, month, 1);
    if (!isControlled) setInner(next);
    onChange?.(next);
    close();
  };

  return (
    <div className={cx("group flex w-full flex-col gap-1", className)}>
      {label && (
        <span id={labelId} className={cx(FIELD_LABEL, "cursor-default")}>
          {label}
          {isRequired && <span aria-hidden className="text-fg-danger">*</span>}
        </span>
      )}
      <DialogTrigger onOpenChange={(open) => open && setYear((current ?? today(getLocalTimeZone())).year)}>
        <AriaButton
          isDisabled={isDisabled}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : (ariaLabel ?? "Month")}
          className={(state) => cx(fieldShell(state, size), "cursor-pointer justify-between text-start text-body-md", focusRing)}
        >
          <span className={cx("min-w-0 flex-1 truncate", shown ? "text-fg" : "text-fg-tertiary")}>{shown ?? placeholder}</span>
          <CalendarIcon aria-hidden className="size-4 shrink-0 text-icon-tertiary" />
        </AriaButton>
        <Popover offset={4} placement="bottom start" className={popoverClassName}>
          <Dialog aria-label={typeof label === "string" ? label : (ariaLabel ?? "Month")} className="outline-none">
            {({ close }) => (
              <div className="flex w-72 flex-col gap-3 rounded-surface border border-line bg-surface p-3">
                <div className="flex items-center justify-between">
                  <AriaButton aria-label="Previous year" onPress={() => setYear((y) => y - 1)} className={FIELD_BUTTON}>
                    <ChevronLeftIcon aria-hidden className="size-4 rtl:-scale-x-100" />
                  </AriaButton>
                  <span className="text-body-md-strong tabular-nums text-fg">{year}</span>
                  <AriaButton aria-label="Next year" onPress={() => setYear((y) => y + 1)} className={FIELD_BUTTON}>
                    <ChevronRightIcon aria-hidden className="size-4 rtl:-scale-x-100" />
                  </AriaButton>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                    const selected = current?.year === year && current?.month === m;
                    return (
                      <AriaButton
                        key={m}
                        aria-label={`${monthName(m, "long")} ${year}`}
                        aria-pressed={selected}
                        onPress={() => pick(m, close)}
                        className={cx(MONTH_CELL, selected && "bg-accent-600 text-on-action data-[hovered]:bg-accent-700")}
                      >
                        {monthName(m, "short")}
                      </AriaButton>
                    );
                  })}
                </div>
              </div>
            )}
          </Dialog>
        </Popover>
      </DialogTrigger>
      {description && <span className={FIELD_DESCRIPTION}>{description}</span>}
    </div>
  );
}
