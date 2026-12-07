// The size scale was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.
/* eslint-disable @next/next/no-img-element */
import type { HTMLAttributes, Ref } from "react";
import { cx, sortCx } from "../../utils/cx";

/**
 * Avatar. Initials are set as a serif monogram (the display face); photos sit
 * in a hairline frame so light pictures keep their edge on the paper.
 *
 * Sizes (px):
 *   xs = 20   breadcrumb workspace marks     (initials 10/15 semibold)
 *   sm = 24   table rows                     (initials 12/16 semibold)
 *   md = 32   sidebar workspace / team card  (initials 16/22 semibold)
 *   lg = 36   people cards                   (initials 18/24 semibold)
 *
 * Renders a photo when `src` is given, otherwise centred initials on a
 * tinted disc (neutral, blue, lime or pink, from the avatar tokens).
 */

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarColor = "neutral" | "blue" | "lime" | "pink";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  size?: AvatarSize;
  /** Tint of the initials disc. Default: a pastel picked from the name, the same one every time. */
  color?: AvatarColor;
  /** Photo URL. Wins over `initials`. */
  src?: string;
  alt?: string;
  /** Fallback initials, e.g. "M". */
  initials?: string;
  ref?: Ref<HTMLSpanElement>;
}

const styles = sortCx({
  base: "inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full text-center align-middle font-display outline-1 -outline-offset-1 outline-line",
  // Initials sit at about 40% of the circle, so they have air around them
  // instead of filling it edge to edge.
  size: {
    xs: "size-5 text-micro-emphasis leading-none font-semibold",
    sm: "size-6 text-micro-emphasis leading-none font-semibold",
    md: "size-8 text-body-sm-strong leading-none",
    lg: "size-10 text-headline-emphasis leading-none",
    xl: "size-12 text-title-sm-emphasis leading-none",
    "2xl": "size-16 text-title-lg-strong leading-none",
  },
  color: {
    neutral: "bg-avatar text-fg-secondary",
    blue: "bg-avatar-blue text-avatar-blue-fg",
    lime: "bg-avatar-lime text-avatar-lime-fg",
    pink: "bg-avatar-pink text-avatar-pink-fg",
  },
});

const PASTELS: AvatarColor[] = ["blue", "lime", "pink"];

/** The same name always lands on the same pastel. */
function pastelFor(name: string): AvatarColor {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PASTELS[hash % PASTELS.length]!;
}

export function Avatar({
  size = "md",
  color: colorProp,
  src,
  alt,
  initials,
  className,
  ref,
  ...props
}: AvatarProps) {
  // No colour given: a pastel picked from the name (alt, else the initials),
  // so every initials avatar is tinted by one rule. Pass `color="neutral"`
  // for the grey disc.
  const name = alt || initials;
  const color = colorProp ?? (name ? pastelFor(name) : "neutral");
  return (
    <span
      ref={ref}
      data-avatar=""
      className={cx(styles.base, styles.size[size], styles.color[color], className)}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={alt ?? ""}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
