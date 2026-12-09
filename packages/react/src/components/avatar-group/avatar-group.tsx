"use client";

import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Avatar, type AvatarProps } from "../avatar/avatar";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * AvatarGroup: overlapping avatars for the people on something (a document's
 * editors, a meeting's guests), with the rest counted as "+N". Each avatar
 * gets a ring in the surface colour so the overlaps stay crisp.
 *
 * Give every Avatar an `aria-label` (the person's name) and the group a
 * label ("Editors"); the count is read as "N more".
 */

type Size = NonNullable<AvatarProps["size"]>;

const OVERLAP: Record<Size, string> = {
  // About a fifth of the disc, so the initials of the avatar underneath stay whole.
  xs: "*:not-first:-ms-1",
  sm: "*:not-first:-ms-1",
  md: "*:not-first:-ms-1.5",
  lg: "*:not-first:-ms-2",
  xl: "*:not-first:-ms-2.5",
  "2xl": "*:not-first:-ms-3",
};

/* A pressable avatar rises out of the stack on hover (over its neighbours,
   with a soft lift), dips on press, and names the person in a tooltip. */
const PRESSABLE = cx(
  "relative cursor-pointer rounded-full outline-none",
  // The lift eases over moderate; the dip is the shared press (motion.press.*, small target).
  "[transition:translate_var(--ds-motion-duration-moderate)_var(--ds-motion-easing-out),scale_var(--ds-motion-duration-press-out)_var(--ds-motion-press-easing)] motion-reduce:transition-none",
  "data-[pressed]:[transition-duration:var(--ds-motion-duration-moderate),var(--ds-motion-duration-press-in)]",
  "data-[hovered]:z-10 data-[hovered]:-translate-y-0.5 data-[focus-visible]:z-10 data-[pressed]:scale-(--ds-motion-press-scale-small)",
  "*:transition-shadow *:duration-(--ds-motion-duration-moderate) data-[hovered]:*:shadow-raised",
  focusRing,
);

export interface AvatarGroupProps {
  "aria-label": string;
  /** Avatar elements. */
  children: ReactNode;
  size?: Size;
  /** Show at most this many; the rest become "+N". */
  max?: number;
  /** The real total, when only some avatars are passed (e.g. 3 of 48). */
  total?: number;
  className?: string;
  /**
   * Makes each avatar pressable (open a profile, filter by person). Called
   * with the avatar's index. Each avatar needs an `aria-label`: it names the
   * button and shows in its tooltip.
   */
  onAvatarPress?: (index: number) => void;
  /** Makes the "+N" pressable too, e.g. to open the full list. */
  onMorePress?: () => void;
}

export function AvatarGroup({ "aria-label": ariaLabel, children, size = "md", max, total, className, onAvatarPress, onMorePress }: AvatarGroupProps) {
  const avatars = Children.toArray(children).filter(isValidElement) as ReactElement<AvatarProps>[];
  const shown = max !== undefined ? avatars.slice(0, max) : avatars;
  const rest = (total ?? avatars.length) - shown.length;

  return (
    <div role="group" aria-label={ariaLabel} className={cx("flex items-center", OVERLAP[size], className)}>
      {shown.map((avatar, i) => {
        const label = avatar.props["aria-label"];
        if (!onAvatarPress) {
          return cloneElement(avatar, {
            key: avatar.key ?? i,
            size,
            role: label ? "img" : undefined,
            className: cx("ring-2 ring-surface outline-0", avatar.props.className),
          });
        }
        return (
          <Pressable key={avatar.key ?? i} label={label ?? `Person ${i + 1}`} onPress={() => onAvatarPress(i)}>
            {cloneElement(avatar, { size, "aria-label": undefined, className: cx("ring-2 ring-surface outline-0", avatar.props.className) })}
          </Pressable>
        );
      })}
      {rest > 0 &&
        (onMorePress ? (
          <Pressable label={`${rest} more`} onPress={onMorePress}>
            <Avatar size={size} initials={`+${rest}`} className="ring-2 ring-surface outline-0 tabular-nums" />
          </Pressable>
        ) : (
          <Avatar size={size} role="img" aria-label={`${rest} more`} initials={`+${rest}`} className="ring-2 ring-surface outline-0 tabular-nums" />
        ))}
    </div>
  );
}

function Pressable({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <TooltipTrigger delay={300}>
      <AriaButton aria-label={label} onPress={onPress} className={PRESSABLE}>
        {children}
      </AriaButton>
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  );
}
