"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Switch as AriaSwitch } from "react-aria-components";
import type { SwitchProps as AriaSwitchProps } from "react-aria-components";
import { cx } from "../../utils/cx";
import { useCalmMotion } from "../shared";

/**
 * SquishSwitch: a switch whose knob behaves like something soft. Pressing
 * stretches it toward where it's going; it slides over on a spring and squashes
 * as it lands. It's the React Aria switch underneath, so the keyboard, labels
 * and states all work as usual. With reduced motion the knob just moves.
 *
 * It wears the base Switch's colours (accent when on, the control edge when
 * off, a deeper shade on hover) in two shapes: `circle` (the default, a pill
 * with a round knob) and `squircle`, whose knob takes the xs control corner
 * and whose track runs concentric around it.
 */

export type SquishSwitchShape = "circle" | "squircle";

const SHAPES: Record<SquishSwitchShape, { track: string; knob: string }> = {
  circle: { track: "rounded-full", knob: "rounded-full" },
  // 1px border + 2px padding sit between knob and track.
  squircle: { track: "rounded-[calc(var(--radius-control-xs)+3px)]", knob: "rounded-control-xs" },
};

export interface SquishSwitchProps extends Omit<AriaSwitchProps, "children" | "className"> {
  children?: ReactNode;
  /** Corner style. Default `circle`. */
  shape?: SquishSwitchShape;
  className?: string;
}

const spring = { type: "spring", stiffness: 520, damping: 26, mass: 0.7 } as const;

export function SquishSwitch({ children, shape = "circle", className, ...props }: SquishSwitchProps) {
  const calm = useCalmMotion();
  const corners = SHAPES[shape];
  return (
    <AriaSwitch {...props} className={cx("group inline-flex cursor-pointer items-center gap-3 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50", className)}>
      {({ isSelected, isPressed, isHovered, isFocusVisible }) => (
        <>
          <span
            className={cx(
              "flex h-7 w-12 shrink-0 items-center border p-0.5 transition-colors duration-(--ds-motion-duration-moderate) ease-in-out",
              corners.track,
              isSelected
                ? cx("justify-end", isHovered ? "border-accent-700 bg-accent-700" : "border-accent-600 bg-accent-600")
                : cx("justify-start bg-muted", isHovered ? "border-line-control-hover" : "border-line-control"),
              isFocusVisible && "outline-2 outline-offset-2 outline-focus",
            )}
          >
            <motion.span
              layout={!calm}
              transition={spring}
              animate={calm ? undefined : { scaleY: isPressed ? 0.82 : 1 }}
              className={cx("block h-6 bg-surface shadow-switch-thumb", corners.knob, !isSelected && "ring ring-line-control", isPressed && !calm ? "w-8" : "w-6")}
            />
          </span>
          {children && <span className="text-body-md text-fg">{children}</span>}
        </>
      )}
    </AriaSwitch>
  );
}
