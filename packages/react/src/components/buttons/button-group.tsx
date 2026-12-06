"use client";

// The group structure was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.
import { createContext, useContext } from "react";
import type {
  ButtonHTMLAttributes,
  ComponentType,
  ReactNode,
  Ref,
} from "react";
import { cx, sortCx } from "../../utils/cx";
import { directionalIconClass } from "../../utils/directional-icon";

/**
 * Button group — a row of secondary-style buttons fused into one control:
 * shared 1px border/button/default container with radius/2lg and shadow/xs,
 * items divided by 1px hairlines, only the outer corners rounded. The classic
 * toolbar / filter pattern ("Left | Center | Right").
 *
 * Sizing follows Button's secondary sizes:
 *   medium  h=36, px=12, Body 1/Medium, 20px icons
 *   small   h=32, px=10, Body 1/Medium, 18px icons
 *
 * Items can be text, icon + text, or icon-only (pass `iconOnly` +
 * `aria-label`). A pressed/selected item (`selected`) keeps the hover fill —
 * drive it from state for single or multi select toolbars, or leave every
 * item unselected for pure action rows. For a full segmented switcher with
 * animated thumb, see SegmentedControl instead.
 *
 * Hover is always a light wash of the text colour; `variant` picks how the
 * selected item reads, so it never looks like a hover:
 *   default  a sunken grey face with an inset shade
 *   accent   a Cobalt tint with Cobalt text
 *   solid    a solid Cobalt face with white text
 *   underline  plain face with a Cobalt bar along the bottom
 */

export type ButtonGroupVariant = "default" | "accent" | "solid" | "underline";
const VariantContext = createContext<ButtonGroupVariant>("default");

/** `md` / `sm` match Button; `medium` / `small` are kept as deprecated aliases. */
type ButtonGroupSize = "md" | "sm" | "medium" | "small";
const normalizeSize = (size: ButtonGroupSize): "md" | "sm" => (size === "medium" ? "md" : size === "small" ? "sm" : size);

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const styles = sortCx({
  group: [
    "inline-flex items-stretch isolate",
    "bui-control rounded-control-md border border-line-field bg-surface",
    // Hairlines between items, outer corners rounded-sm on the first/last item
    "divide-x divide-line overflow-hidden",
  ].join(" "),

  item: [
    "inline-flex items-center justify-center gap-1 whitespace-nowrap",
    "bg-surface text-fg font-sans select-none cursor-pointer",
    "transition-[background-color,color] duration-(--ds-motion-duration-base) ease-out",
    "focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
    // Hover: a faint wash of the text colour, lighter than any selected face.
    "hover:not-aria-pressed:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_4%,var(--ds-color-bg-surface))]",
    "active:not-aria-pressed:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_8%,var(--ds-color-bg-surface))]",
    "disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-fg-disabled",
  ].join(" "),

  size: {
    // The group's 1px border sits outside the items, so the whole group is a control height.
    md: "h-[calc(var(--ds-size-control-md)-2px)] px-3 text-body-md-strong",
    sm: "h-[calc(var(--ds-size-control-sm)-2px)] px-2.5 text-body-md-strong",
  },

  iconOnlySize: {
    md: "w-[calc(var(--ds-size-control-md)-2px)] px-0",
    sm: "w-[calc(var(--ds-size-control-sm)-2px)] px-0",
  },

  icon: {
    md: "size-icon-md shrink-0",
    sm: "size-icon-sm shrink-0",
  },

  // Selected faces, each clearly unlike the hover wash.
  selected: {
    default: "bg-[color-mix(in_oklch,var(--ds-color-text-primary)_10%,var(--ds-color-bg-surface))] text-fg shadow-[inset_0_1px_2px_rgb(10_13_18/0.12)]",
    accent: "bg-accent-600/12 text-accent-600 dark:text-accent-400",
    solid: "bg-accent-600 text-on-action",
    underline: "relative text-fg after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent-600",
  } as Record<ButtonGroupVariant, string>,
  // Unselected items in the underline group read quieter, so the bar leads.
  rest: { underline: "text-fg-secondary hover:text-fg" } as Partial<Record<ButtonGroupVariant, string>>,
});

/* ------------------------------------------------------------------- group */

export interface ButtonGroupProps {
  size?: ButtonGroupSize;
  /** How the selected item reads. Default `default`. */
  variant?: ButtonGroupVariant;
  /** ButtonGroupItem children. */
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  ref?: Ref<HTMLDivElement>;
}

export function ButtonGroup({ size = "md", variant = "default", children, className, ref, ...props }: ButtonGroupProps) {
  return (
    <VariantContext.Provider value={variant}>
      <div ref={ref} role="group" data-size={size} data-variant={variant} className={cx(styles.group, className)} {...props}>
        {children}
      </div>
    </VariantContext.Provider>
  );
}

/* -------------------------------------------------------------------- item */

export interface ButtonGroupItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  size?: ButtonGroupSize;
  /** Highlights the item like its hover state; sets aria-pressed. */
  selected?: boolean;
  iconOnly?: boolean;
  leadingIcon?: IconComponent;
  trailingIcon?: IconComponent;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function ButtonGroupItem({
  size = "md",
  selected = false,
  iconOnly = false,
  leadingIcon: Leading,
  trailingIcon: Trailing,
  children,
  className,
  type = "button",
  ref,
  ...props
}: ButtonGroupItemProps) {
  const variant = useContext(VariantContext);
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={selected || undefined}
      className={cx(
        styles.item,
        styles.size[normalizeSize(size)],
        iconOnly && styles.iconOnlySize[normalizeSize(size)],
        selected ? styles.selected[variant] : styles.rest[variant],
        className,
      )}
      {...props}
    >
      {Leading ? <Leading className={cx(styles.icon[normalizeSize(size)], directionalIconClass(Leading))} aria-hidden /> : null}
      {!iconOnly && children !== undefined && children !== null && <span>{children}</span>}
      {!iconOnly && Trailing ? <Trailing className={cx(styles.icon[normalizeSize(size)], directionalIconClass(Trailing))} aria-hidden /> : null}
    </button>
  );
}
