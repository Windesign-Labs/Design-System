// The colour set was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look follows Untitled UI's pill badge (MIT).
import type { HTMLAttributes, Ref } from "react";
import { cx, sortCx } from "../../utils/cx";

/**
 * Coloured label chip (Untitled UI pill badge): a tinted pill, px 8, with a
 * hairline ring in its own colour in Windesign. Three emphasis
 * levels:
 *
 *   bold    py 2, text-body-md-strong, tabular figures — status and deltas
 *   subtle  py 4, text-body-md-strong, tabular figures — prices
 *   caption py 4, mono capitals — role tags, set like the site's chapter labels
 *   compact py 1, text-caption-strong — status inside dense rows and cards
 *
 * Status pairs are semantic so the same component follows both Figma modes:
 *   lime    light 200/800 · dark 950 @ 60% / 500
 *   rose    light 200/800 · dark 950 @ 60% / 500
 *   yellow  light 200/800 · dark 950 @ 60% / 500
 *   cyan    light 200/800 · dark 950 @ 60% / 400
 *   blue    light 200/800 · dark 950 @ 60% / 300 (same dark status recipe;
 *           first needed by the medical template's "In treatment" status)
 *   purple  light 100/600 · dark 900/300 (AI profile delta chips)
 *   neutral bg color/neutral/200 text color/neutral/500
 *   gray    bg color/neutral/100 text color/neutral/800
 *   soft    bg background/secondary/default text text/secondary
 */

export type ChipVariant = "bold" | "subtle" | "caption" | "compact";
export type ChipColor = "orange" | "lime" | "rose" | "yellow" | "cyan" | "blue" | "purple" | "neutral" | "gray" | "soft";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  color?: ChipColor;
  ref?: Ref<HTMLSpanElement>;
}

const styles = sortCx({
  base: "bui-chip inline-flex items-center justify-center rounded-chip px-2 whitespace-nowrap tabular-nums",
  variant: {
    bold: "py-0.5 text-body-md-strong",
    subtle: "py-1 text-body-md-strong",
    caption: "py-1 font-mono text-eyebrow uppercase",
    compact: "px-1.5 py-px text-caption-strong",
  },
  color: {
    orange: "bg-tag-orange text-tag-orange-fg",
    lime: "bg-tag-lime text-tag-lime-fg",
    rose: "bg-tag-rose text-tag-rose-fg",
    yellow: "bg-tag-yellow text-tag-yellow-fg",
    cyan: "bg-tag-cyan text-tag-cyan-fg",
    blue: "bg-tag-blue text-tag-blue-fg",
    purple: "bg-tag-purple text-tag-purple-fg",
    neutral: "bg-muted text-fg-secondary",
    gray: "bg-sunken text-fg",
    soft: "bg-sunken text-fg-secondary",
  },
});

export function Chip({
  variant = "bold",
  color = "neutral",
  className,
  ref,
  ...props
}: ChipProps) {
  return (
    <span
      ref={ref}
      className={cx(styles.base, styles.variant[variant], styles.color[color], className)}
      {...props}
    />
  );
}
