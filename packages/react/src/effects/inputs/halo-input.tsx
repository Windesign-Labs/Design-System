"use client";

import type { ReactNode } from "react";
import { Input as AriaInput, Label, Text, TextField } from "react-aria-components";
import type { TextFieldProps } from "react-aria-components";
import type { IconComponent } from "../../components/button/button";
import { cx } from "../../utils/cx";

/**
 * HaloInput: a text field ringed by a slowly turning halo of the theme's glow
 * colours, which wakes when the field has focus. Use it for the one field on a
 * page that matters most, like a prompt or a search. It's a React Aria text
 * field, with its label and description wired up. With reduced motion the halo
 * still lights on focus but doesn't turn.
 *
 * The field itself follows the base field rules (the soft field edge, a darker
 * edge on hover, the 2px focus edge, all easing in and out) and the halo is
 * drawn in the accent shades. Two shapes: `squircle` (the default) and `pill`.
 */

export type HaloInputShape = "squircle" | "pill";

const SHAPES: Record<HaloInputShape, string> = {
  squircle: "rounded-[calc(var(--radius-control-md)+4px)]",
  pill: "rounded-full",
};

/** The halo's four stops, re-pointed at the accent so it wears the theme. */
const ACCENT_HALO =
  "[--ds-color-effect-1:var(--ds-color-accent-300)] [--ds-color-effect-2:var(--ds-color-accent-500)] [--ds-color-effect-3:var(--ds-color-accent-600)] [--ds-color-effect-4:var(--ds-color-accent-400)]";

export interface HaloInputProps extends Omit<TextFieldProps, "children" | "className"> {
  label?: ReactNode;
  description?: ReactNode;
  placeholder?: string;
  icon?: IconComponent;
  /** Corner style. Default `squircle`. */
  shape?: HaloInputShape;
  className?: string;
}

export function HaloInput({ label, description, placeholder, icon: Icon, shape = "squircle", className, ...props }: HaloInputProps) {
  return (
    <TextField {...props} className={cx("flex w-full max-w-md flex-col gap-1.5", className)}>
      {label && <Label className="text-body-md-strong text-fg">{label}</Label>}
      <div
        className={cx(
          "halo flex h-12 items-center gap-2 bg-surface px-4 shadow-raised ring ring-inset ring-line-field",
          "transition-[box-shadow,background-color] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none",
          "hover:not-has-[input:focus]:ring-line-field-hover has-[input:focus]:ring-emphasis has-[input:focus]:ring-focus",
          ACCENT_HALO,
          SHAPES[shape],
        )}
      >
        {Icon && <Icon aria-hidden className="size-5 shrink-0 text-icon-secondary" />}
        <AriaInput placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-body-md text-fg outline-hidden placeholder:text-fg-tertiary" />
      </div>
      {description && (
        <Text slot="description" className="text-body-sm text-fg-secondary">
          {description}
        </Text>
      )}
    </TextField>
  );
}
