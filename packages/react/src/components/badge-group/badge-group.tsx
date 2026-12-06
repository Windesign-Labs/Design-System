// Adapted from Untitled UI's BadgeGroup (MIT); see THIRD_PARTY_NOTICES.md.
import type { ReactNode, Ref } from "react";
import { Link as AriaLink } from "react-aria-components";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import { ArrowRightIcon } from "../../icons/generated/arrow-right";
import { focusRingNative } from "../../recipes/focus-ring";
import { cx, sortCx } from "../../utils/cx";

/**
 * BadgeGroup: a pill that pairs a short badge with a message, for "New
 * feature" or "We're hiring" announcements above a heading. Pass `href` (or
 * `onPress`) to make the whole pill a link; it then gains a trailing arrow
 * that steps forward on hover.
 *
 * ```tsx
 * <BadgeGroup badge="New" href="/changelog">Dark mode is here</BadgeGroup>
 * ```
 *
 * `align="trailing"` puts the badge after the message.
 */

export type BadgeGroupColor = "brand" | "gray" | "success" | "warning" | "danger";

export interface BadgeGroupProps extends Omit<AriaLinkProps, "children" | "className"> {
  badge: ReactNode;
  children: ReactNode;
  color?: BadgeGroupColor;
  size?: "sm" | "md";
  align?: "leading" | "trailing";
  className?: string;
  ref?: Ref<HTMLAnchorElement>;
}

const styles = sortCx({
  root: {
    brand: "bg-accent-600/8 text-action-tertiary-fg ring-accent-600/25",
    gray: "bg-sunken text-fg-secondary ring-line",
    success: "bg-status-success text-status-success-text ring-status-success-fg/25",
    warning: "bg-status-warning text-status-warning-text ring-status-warning-fg/25",
    danger: "bg-status-danger text-status-danger-text ring-status-danger-fg/25",
  },
  badge: "bui-badge-group-badge rounded-full bg-surface px-2 py-0.5 shadow-raised ring ring-inset ring-current/20",
  size: {
    sm: "gap-2 p-1 text-caption-strong",
    md: "gap-2 p-1 text-body-md-strong",
  },
});

export function BadgeGroup({ badge, children, color = "brand", size = "md", align = "leading", className, ref, ...props }: BadgeGroupProps) {
  const interactive = Boolean(props.href || props.onPress);
  const pill = <span className={styles.badge}>{badge}</span>;
  const content = (
    <>
      {align === "leading" && pill}
      <span className={cx("inline-flex items-center gap-1", align === "leading" ? "pe-1.5" : "ps-2")}>
        {children}
        {interactive && (
          <ArrowRightIcon
            aria-hidden
            className="size-4 shrink-0 transition-[translate] duration-(--ds-motion-duration-base) ease-out group-data-[hovered]/bg:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-data-[hovered]/bg:-translate-x-0.5"
          />
        )}
      </span>
      {align === "trailing" && pill}
    </>
  );
  const classes = cx("bui-badge-group group/bg inline-flex w-max items-center rounded-full ring ring-inset", styles.root[color], styles.size[size], className);
  if (!interactive) return <span className={classes}>{content}</span>;
  return (
    <AriaLink ref={ref} {...props} className={cx(classes, "cursor-pointer", focusRingNative)}>
      {content}
    </AriaLink>
  );
}
