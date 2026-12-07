"use client";
// Adapted from BoardUI (MIT) — components/application/settings/settings-profile.tsx. See THIRD_PARTY_NOTICES.md.

import { useTemplateCopy } from "../../foundations/template-copy";

import { useRef, useState, type ComponentProps } from "react";
import { CalendarDate } from "@internationalized/date";
import { CalendarIcon } from "../../icons/generated/calendar";
import { ExternalLinkIcon } from "../../icons/generated/external-link";
import { LogOutIcon } from "../../icons/generated/log-out";
import { MailIcon } from "../../icons/generated/mail";
import { Button } from "../../components/button/button";
import { DatePicker } from "../../components/date-picker/date-picker";
import { Input } from "../../components/input/input";
import { Switch } from "../../components/switch/switch";
import { cx } from "../../utils/cx";
import {
  SettingsCard,
  SettingsRow,
  SettingsValueField,
} from "./settings-rows";

/**
 * Figma source: Board UI → "Settings/Profile" (node 4081:13943), the right
 * pane of the settings modal.
 *
 * Two cards, 24px apart:
 *   1. identity   Email / First name / Last name as editable design-system
 *                 Inputs (small, 202px — mail icon on Email), Date of birth
 *                 (white date-picker trigger, 202px)
 *   2. account    BoardUI account → "Manage", Public profile toggle (on),
 *                 Device ID (muted, truncated), Log out from all devices.
 */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatBirthDate(date: CalendarDate) {
  return `${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
}

/**
 * Design-system Input that commits on Enter / blur: Enter just blurs the
 * field, and blur fires `onSaved` only when the value actually changed since
 * the last commit — so clicking in and out without typing stays silent.
 */
function SavableInput({
  initialValue,
  onSaved,
  ...inputProps
}: { initialValue: string; onSaved?: () => void } & Omit<
  ComponentProps<typeof Input>,
  "value" | "onChange" | "defaultValue"
>) {
  const localize = useTemplateCopy();
  const [value, setValue] = useState(initialValue);
  const committed = useRef(initialValue);

  return localize((
    <Input
      size="small"
      {...inputProps}
      value={value}
      onChange={setValue}
      onKeyDown={(event) => {
        if (event.key === "Enter") (event.target as HTMLElement).blur();
      }}
      onBlur={() => {
        if (value !== committed.current) {
          committed.current = value;
          onSaved?.();
        }
      }}
      className={cx("w-50.5 shrink-0", inputProps.className)}
    />
  ));
}

export function SettingsProfile({ onSaved }: { onSaved?: () => void } = {}) {
  const localize = useTemplateCopy();
  const [birthDate, setBirthDate] = useState<CalendarDate>(new CalendarDate(1997, 7, 28));
  const [birthOpen, setBirthOpen] = useState(false);
  const birthTriggerRef = useRef<HTMLButtonElement>(null);
  const [publicProfile, setPublicProfile] = useState(true);

  return localize((
    <div className="flex w-full flex-col gap-6">
      <SettingsCard>
        <SettingsRow label="Email">
          <SavableInput
            aria-label="Email"
            type="email"
            leadingIcon={MailIcon}
            initialValue="alex@example.com"
            onSaved={onSaved}
          />
        </SettingsRow>
        <SettingsRow label="First name">
          <SavableInput aria-label="First name" initialValue="Alex" onSaved={onSaved} />
        </SettingsRow>
        <SettingsRow label="Last name">
          <SavableInput aria-label="Last name" initialValue="Esmergül" onSaved={onSaved} />
        </SettingsRow>
        <SettingsRow label="Date of birth">
          <button
            ref={birthTriggerRef}
            type="button"
            onClick={() => setBirthOpen((o) => !o)}
            className={[
              "flex h-8 w-50.5 shrink-0 cursor-pointer items-center gap-0.5 rounded-lg px-2",
              "border border-line bg-surface shadow-raised",
              "transition-colors duration-(--ds-motion-duration-base) ease-out hover:bg-surface-hover",
              "focus-visible:outline-2 focus-visible:outline-focus",
            ].join(" ")}
          >
            <CalendarIcon className="size-4.5 shrink-0 text-icon" aria-hidden />
            <span className="px-0.5 text-body-md whitespace-nowrap text-fg">
              {formatBirthDate(birthDate)}
            </span>
          </button>
          <DatePicker
            aria-label="Date of birth"
            triggerRef={birthTriggerRef}
            isOpen={birthOpen}
            onOpenChange={setBirthOpen}
            value={birthDate}
            onChange={(next) => next && setBirthDate(next)}
          />
        </SettingsRow>
      </SettingsCard>

      <SettingsCard>
        <SettingsRow label="Account">
          <Button variant="secondary" size="sm" leadingIcon={ExternalLinkIcon}>
            Manage
          </Button>
        </SettingsRow>
        <SettingsRow
          label="Public profile"
          description="When enabled your profile page will be visible to anyone"
        >
          <Switch
            aria-label="Public profile"
            isSelected={publicProfile}
            onChange={setPublicProfile}
          />
        </SettingsRow>
        <SettingsRow label="Device ID">
          <SettingsValueField muted>593e2611-b9e3-44e2-1289-ab3f9d21</SettingsValueField>
        </SettingsRow>
        <SettingsRow label="Log out from all devices">
          <Button variant="secondary" size="sm" leadingIcon={LogOutIcon}>
            Logout
          </Button>
        </SettingsRow>
      </SettingsCard>
    </div>
  ));
}
