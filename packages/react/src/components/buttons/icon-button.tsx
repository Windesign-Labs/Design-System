// The icon-button API was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ComponentType,
  ReactNode,
  Ref,
} from "react";
import { Focusable } from "react-aria-components";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx, sortCx } from "../../utils/cx";
import { directionalIconClass } from "../../utils/directional-icon";

/**
 * Square icon-only button, the icon twin of Button's secondary variant: a
 * flat paper square with a control outline that inks in on hover. No shadow.
 *
 *            container   icon
 *   medium   36×36       20×20
 *   small    32×32       16×16
 */

/** `md` / `sm` match Button; `medium` / `small` are kept as deprecated aliases. */
type IconButtonSize = "md" | "sm" | "medium" | "small";

/** `secondary` (default) is the outlined square; `ghost` has no box at rest
 * and shows a soft wash of its own colour on hover, for row actions such as
 * delete, close and more. */
type IconButtonVariant = "secondary" | "ghost";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconComponent;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
  /** Accessible name — required since there is no visible label. */
  "aria-label": string;
  /**
   * Words shown in a tooltip on hover and keyboard focus. The button is a
   * native element, so a bare TooltipTrigger around it never opens; this
   * prop wires it up correctly.
   */
  tooltip?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export interface IconLinkButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  icon: IconComponent;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
  /** Accessible name — required since there is no visible label. */
  "aria-label": string;
  ref?: Ref<HTMLAnchorElement>;
}

const normalizeSize = (size: IconButtonSize): "md" | "sm" => (size === "medium" ? "md" : size === "small" ? "sm" : size);

const styles = sortCx({
  base: [
    "bui-icon-button relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-control-md",
    "select-none cursor-pointer press-motion press-small",
    focusRingNative,
  ].join(" "),
  variant: {
    // Same outline, hover and press as Button's secondary variant, so the two sit together.
    secondary: [
      "bui-button-secondary bg-surface text-icon border border-line-field",
      "hover:border-fg hover:text-fg",
      "active:bg-surface-pressed active:border-fg",
      "disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:border-line disabled:text-icon-disabled",
    ].join(" "),
    // No box at rest. On hover, 8% of the icon's own colour sits behind it, so
    // it darkens a light surface and lightens a dark one and always shows.
    ghost: [
      "bui-icon-button-ghost border border-transparent bg-transparent text-icon-secondary",
      "transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none",
      "hover:bg-[color-mix(in_oklch,currentColor_8%,transparent)] hover:text-fg",
      "active:bg-[color-mix(in_oklch,currentColor_12%,transparent)]",
      "disabled:cursor-not-allowed disabled:bg-transparent disabled:text-icon-disabled",
    ].join(" "),
  },
  size: {
    md: "size-control-md",
    sm: "size-control-sm",
  },
  icon: {
    md: "size-icon-md shrink-0",
    sm: "size-icon-sm shrink-0",
  },
});

export function IconButton({
  icon: Icon,
  size = "md",
  variant = "secondary",
  className,
  type = "button",
  tooltip,
  ref,
  ...props
}: IconButtonProps) {
  const button = (
    <button
      ref={ref}
      type={type}
      className={cx(styles.base, styles.variant[variant], styles.size[normalizeSize(size)], className)}
      {...props}
    >
      <Icon className={cx(styles.icon[normalizeSize(size)], directionalIconClass(Icon))} aria-hidden />
    </button>
  );
  if (!tooltip) return button;
  return (
    <TooltipTrigger delay={300}>
      <Focusable>{button}</Focusable>
      <Tooltip>{tooltip}</Tooltip>
    </TooltipTrigger>
  );
}

/** Anchor counterpart to IconButton for external and navigational actions. */
export function IconLinkButton({
  icon: Icon,
  size = "md",
  variant = "secondary",
  className,
  ref,
  ...props
}: IconLinkButtonProps) {
  return (
    <a
      ref={ref}
      className={cx(styles.base, styles.variant[variant], styles.size[normalizeSize(size)], className)}
      {...props}
    >
      <Icon className={cx(styles.icon[normalizeSize(size)], directionalIconClass(Icon))} aria-hidden />
    </a>
  );
}
