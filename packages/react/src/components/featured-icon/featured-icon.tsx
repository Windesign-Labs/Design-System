// Adapted from Untitled UI's FeaturedIcon (MIT); see THIRD_PARTY_NOTICES.md.
import type { HTMLAttributes, Ref } from "react";
import type { IconComponent } from "../button/button";
import { cx, sortCx } from "../../utils/cx";

/**
 * FeaturedIcon: an icon set in a tinted or outlined tile, to head an empty
 * state, an alert, a modal or a feature list.
 *
 * ```tsx
 * <FeaturedIcon icon={RiCheckLine} color="success" />
 * <FeaturedIcon icon={RiUploadCloud2Line} theme="modern" size="lg" />
 * ```
 *
 *   light   a soft round tint in the tone's colour (the default)
 *   modern  a white tile with the field border and an xs shadow
 *   outline the icon alone, ringed by two fading circles
 *
 * Sizes sm 32, md 40, lg 48, xl 56. Decorative: the icon is aria-hidden, so
 * put the meaning in nearby text.
 */

export type FeaturedIconColor = "brand" | "gray" | "success" | "warning" | "danger";
export type FeaturedIconTheme = "light" | "modern" | "outline";
export type FeaturedIconSize = "sm" | "md" | "lg" | "xl";

export interface FeaturedIconProps extends HTMLAttributes<HTMLSpanElement> {
  icon: IconComponent;
  color?: FeaturedIconColor;
  theme?: FeaturedIconTheme;
  size?: FeaturedIconSize;
  ref?: Ref<HTMLSpanElement>;
}

const styles = sortCx({
  base: "relative inline-flex shrink-0 items-center justify-center",
  box: {
    sm: "size-8",
    md: "size-10",
    lg: "size-12",
    xl: "size-14",
  },
  outlineBox: {
    sm: "size-8",
    md: "size-10",
    lg: "size-12",
    xl: "size-14",
  },
  icon: {
    sm: "size-4",
    md: "size-5",
    lg: "size-6",
    xl: "size-7",
  },
  modernRadius: {
    sm: "rounded-control-xs",
    md: "rounded-control-md",
    lg: "rounded-control-md",
    xl: "rounded-surface",
  },
  light: {
    brand: "bg-accent-600/12 text-action-tertiary-fg",
    gray: "bg-muted text-icon-secondary",
    success: "bg-status-success text-status-success-fg",
    warning: "bg-status-warning text-status-warning-fg",
    danger: "bg-status-danger text-status-danger-fg",
  },
  fg: {
    brand: "text-action-tertiary-fg",
    gray: "text-icon-secondary",
    success: "text-status-success-fg",
    warning: "text-status-warning-fg",
    danger: "text-status-danger-fg",
  },
});

export function FeaturedIcon({ icon: Icon, color = "brand", theme = "light", size = "md", className, ref, ...props }: FeaturedIconProps) {
  if (theme === "outline") {
    return (
      <span ref={ref} {...props} className={cx(styles.base, styles.outlineBox[size], styles.fg[color], className)}>
        <span aria-hidden className="bui-featured-ring absolute inset-0 rounded-full border-emphasis border-current opacity-10" />
        <span aria-hidden className="bui-featured-ring absolute inset-1.5 rounded-full border-emphasis border-current opacity-30" />
        <Icon aria-hidden className={cx("relative", styles.icon[size])} />
      </span>
    );
  }
  return (
    <span
      ref={ref}
      {...props}
      className={cx(
        styles.base,
        styles.box[size],
        theme === "light" ? cx("bui-featured-icon-light rounded-full", styles.light[color]) : cx("border border-line-field bg-surface shadow-raised", styles.modernRadius[size], styles.fg[color]),
        className,
      )}
    >
      <Icon aria-hidden className={styles.icon[size]} />
    </span>
  );
}
