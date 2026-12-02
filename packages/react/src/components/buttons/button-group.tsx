// The group structure was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is Windesign's own.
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
 */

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
    "bui-control rounded-control-md border border-line-control bg-surface",
    // Hairlines between items, outer corners rounded-sm on the first/last item
    "divide-x divide-line overflow-hidden",
  ].join(" "),

  item: [
    "inline-flex items-center justify-center gap-1 whitespace-nowrap",
    "bg-surface text-fg font-sans select-none cursor-pointer",
    "transition-[background-color,color] duration-(--ds-motion-duration-base) ease-out",
    "focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
    "hover:bg-surface-hover active:bg-surface-pressed",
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

  // A step above hover, so the selected item stays visible while another is hovered.
  selected: "bg-surface-pressed",
});

/* ------------------------------------------------------------------- group */

export interface ButtonGroupProps {
  size?: ButtonGroupSize;
  /** ButtonGroupItem children. */
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  ref?: Ref<HTMLDivElement>;
}

export function ButtonGroup({ size = "md", children, className, ref, ...props }: ButtonGroupProps) {
  return (
    <div ref={ref} role="group" data-size={size} className={cx(styles.group, className)} {...props}>
      {children}
    </div>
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
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={selected || undefined}
      className={cx(
        styles.item,
        styles.size[normalizeSize(size)],
        iconOnly && styles.iconOnlySize[normalizeSize(size)],
        selected && styles.selected,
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
