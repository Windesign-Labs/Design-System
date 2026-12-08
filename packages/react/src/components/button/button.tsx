// The props API and icon-only typing were first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look and motion are our own.
import type { ComponentType, ReactNode, Ref } from "react";
import {
  Button as AriaButton,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";
import { LoaderIcon } from "../../icons/generated/loader";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Button, on the Untitled UI button spec.
 *
 *                  md (default)        sm                  xs
 *   height         control-md (40)     control-sm (36)     control-xs (24)
 *   padding        px 14               px 12               px 8
 *   gap            4                   4                   4
 *   icon           20                  18                  14
 *   text           body-md-strong      body-md-strong      caption-emphasis
 *   icon-only      square at the control height
 *
 *   primary    solid accent with a soft inner edge; hover deepens the fill
 *              (Untitled UI's skeuomorphic primary, see theme-smooth.css)
 *   danger     solid red, deepening the same way
 *   secondary  white with the field border and an xs shadow; hover fills grey
 *   tertiary   quiet: no fill until hover tints it
 *   ink        always the text colour, in light or dark, for an action
 *              that belongs with black-and-white selection rather than the accent
 *
 * Only the xs shadow on outlined buttons. A trailing icon (usually an arrow) steps forward on hover.
 *
 * Built on React Aria's Button, so state styling uses its data attributes
 * (`data-hovered`, `data-pressed`, `data-disabled`, `data-focus-visible`)
 * instead of `:hover`/`:active`, which behave inconsistently across touch,
 * keyboard and pointer input. `size` is md/sm/xs and handlers are React
 * Aria's `onPress` / `isDisabled`.
 */

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "ghost" | "danger" | "ink";
export type ButtonSize = "md" | "sm" | "xs";

export type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

interface CommonProps extends Omit<AriaButtonProps, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Pass the icon component itself (`PlusIcon`), not an element, so the button controls its size. */
  leadingIcon?: IconComponent;
  trailingIcon?: IconComponent;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * An icon-only button without an accessible name is a type error. When
 * `iconOnly` is decided at runtime (e.g. a responsive layout), `aria-label`
 * must always be provided so the compact state is still named.
 */
export type ButtonProps =
  | (CommonProps & { iconOnly?: false; children?: ReactNode })
  | (CommonProps & { iconOnly: true; leadingIcon: IconComponent; "aria-label": string; children?: never })
  | (CommonProps & { iconOnly: boolean; "aria-label": string; children?: ReactNode });

const styles = {
  base: [
    "group/button inline-flex items-center justify-center overflow-hidden whitespace-nowrap",
    "cursor-pointer select-none font-sans press-motion",
    focusRing,
    "data-[disabled]:cursor-not-allowed data-[pending]:cursor-progress",
  ].join(" "),

  size: {
    md: "bui-button-md h-control-md gap-1 rounded-control-md px-3.5 text-body-md-strong",
    sm: "h-control-sm gap-1 rounded-control-sm px-3 text-body-md-strong",
    xs: "h-control-xs gap-1 rounded-control-xs px-2 text-caption-emphasis pointer-coarse:h-11 pointer-coarse:px-3",
  },

  iconOnlySize: {
    md: "size-control-md p-0",
    sm: "size-control-sm p-0",
    xs: "size-control-xs p-0 pointer-coarse:size-11",
  },

  icon: {
    md: "size-icon-md shrink-0",
    sm: "size-icon-sm shrink-0",
    xs: "size-icon-xs shrink-0",
  },

  // The label may shrink when the button is capped (max-w-full), so a long
  // label inside a <span className="truncate"> ends in an ellipsis instead of
  // pushing the icons out of a centred box.
  label: {
    md: "inline-flex min-w-0 shrink items-center justify-center",
    sm: "inline-flex min-w-0 shrink items-center justify-center",
    xs: "inline-flex min-w-0 shrink items-center justify-center",
  },

  // A trailing arrow steps forward on hover.
  trailing:
    "transition-[translate] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none group-data-[hovered]/button:translate-x-0.5 rtl:group-data-[hovered]/button:-translate-x-0.5",

  variant: {
    primary: "bui-button-solid bg-action-primary text-on-action data-[disabled]:text-action-primary-fg-disabled",
    danger: "bui-button-solid bg-action-danger text-on-action data-[disabled]:text-action-danger-fg-disabled",
    ink: "bg-fg text-canvas transition-colors data-[hovered]:bg-fg-secondary data-[pressed]:bg-fg-secondary data-[disabled]:bg-muted data-[disabled]:text-fg-disabled",
    secondary: [
      "bui-button-secondary border border-line-field bg-surface text-fg shadow-raised",
      "transition-colors duration-(--ds-motion-duration-fast) data-[hovered]:bg-surface-hover data-[pressed]:bg-surface-pressed",
      "data-[disabled]:border-line data-[disabled]:bg-surface-disabled data-[disabled]:text-fg-disabled data-[disabled]:shadow-none",
    ].join(" "),
    tertiary: [
      "bg-transparent text-action-tertiary-fg",
      "data-[hovered]:not-data-[pressed]:bg-action-tertiary data-[pressed]:bg-action-tertiary-hover",
      "data-[disabled]:bg-transparent data-[disabled]:text-action-tertiary-fg-disabled",
    ].join(" "),
    // Neutral and boxless at rest: a tool among other tools, where the accent
    // is kept for the one that is active.
    ghost: [
      "bg-transparent text-fg-secondary transition-colors duration-(--ds-motion-duration-fast)",
      "data-[hovered]:not-data-[pressed]:bg-muted data-[hovered]:text-fg data-[pressed]:bg-strong data-[pressed]:text-fg",
      "data-[disabled]:bg-transparent data-[disabled]:text-fg-disabled",
    ].join(" "),
  },
} as const;

/** The Button look as a class string, for a trigger that must be its own element (DropdownTrigger). */
export function buttonClass(variant: ButtonVariant = "secondary", size: ButtonSize = "md") {
  return cx(styles.base, styles.size[size], styles.variant[variant]);
}

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    iconOnly = false,
    leadingIcon: Leading,
    trailingIcon: Trailing,
    children,
    className,
    ...rest
  } = props;

  return (
    <AriaButton
      {...rest}
      className={composeRenderProps(className, (className) =>
        cx(styles.base, styles.size[size], styles.variant[variant], iconOnly && styles.iconOnlySize[size], iconOnly && "press-small", className),
      )}
    >
      {/* Pending (isPending): React Aria blocks further presses and announces the
          state; the leading slot shows a spinner so the label stays readable. */}
      {rest.isPending ? (
        <LoaderIcon className={cx(styles.icon[size], "animate-spin motion-reduce:animate-none")} aria-hidden />
      ) : Leading ? (
        <Leading className={styles.icon[size]} aria-hidden />
      ) : null}
      {!iconOnly && children != null ? <span className={styles.label[size]}>{children}</span> : null}
      {!iconOnly && Trailing ? <Trailing className={cx(styles.icon[size], styles.trailing)} aria-hidden /> : null}
    </AriaButton>
  );
}

/** Style maps, exported for advanced composition. Semi-public: may change in minor versions. */
export const buttonStyles = styles;
