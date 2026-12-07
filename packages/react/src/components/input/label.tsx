"use client";
// Adapted from BoardUI (MIT) — components/base/input/label.tsx. See THIRD_PARTY_NOTICES.md.

import type { ReactNode, Ref } from "react";
import { InfoCircleSolidIcon } from "../../icons/generated/info-circle";
import type { LabelProps as AriaLabelProps } from "react-aria-components";
import { Label as AriaLabel } from "react-aria-components";
import { cx } from "../../utils/cx";

/**
 * Field label. Wraps `react-aria-components`' Label so the parent `TextField`
 * automatically wires `htmlFor` / `aria-labelledby`.
 *
 * Look: text-body-md-strong in fg; a 2px gap between the label, the
 * optional mark (fg-tertiary) and the 16px info icon (icon-quaternary).
 *
 * Required fields carry no mark; pass `isOptional` to add "(optional)".
 * Pass `tooltip` to show the info
 * icon (currently a static glyph — when the Tooltip component lands it'll
 * wire up here).
 */

export interface LabelProps extends AriaLabelProps {
  children: ReactNode;
  /** Sets aria-required on the field. Draws nothing: most fields are required, so the optional ones are marked instead. */
  isRequired?: boolean;
  /** Adds "(optional)" after the label. */
  isOptional?: boolean;
  /** Reserved for invalid-aware styling (asterisk color, etc.) once we need it. */
  isInvalid?: boolean;
  /** Show the info icon next to the label. */
  tooltip?: boolean | string;
  ref?: Ref<HTMLLabelElement>;
}

/** The quiet "(optional)" after a label. Required fields carry no mark. */
export function OptionalMark() {
  return <span className="text-body-md font-normal text-fg-tertiary">(optional)</span>;
}

export function Label({
  isRequired: _isRequired,
  isOptional = false,
  isInvalid: _isInvalid,
  tooltip,
  className,
  children,
  ...props
}: LabelProps) {
  void _isInvalid;
  void _isRequired;
  return (
    <AriaLabel
      data-label="true"
      {...props}
      className={cx(
        "flex cursor-default items-center gap-1",
        "text-body-md-strong text-fg",
        className,
      )}
    >
      {children}
      {isOptional && <OptionalMark />}
      {tooltip && (
        <InfoCircleSolidIcon
          className="size-4 shrink-0 text-icon-quaternary"
          aria-hidden
        />
      )}
    </AriaLabel>
  );
}
