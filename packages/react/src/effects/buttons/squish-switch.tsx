"use client";

import type { ReactNode } from "react";
import type { SwitchProps as AriaSwitchProps } from "react-aria-components";
import { Switch } from "../../components/switch/switch";

/**
 * SquishSwitch is the base Switch with `squish` on: the knob stretches toward
 * where it is going while pressed and lands with a small overshoot. There is
 * one switch in the system and one look; this name is kept so existing imports
 * keep working. Prefer `<Switch squish />` in new code.
 *
 * `shape`: `circle` (the default pill) or `squircle` (the Switch's `rectangle`).
 */

export type SquishSwitchShape = "circle" | "squircle";

export interface SquishSwitchProps extends Omit<AriaSwitchProps, "children" | "className"> {
  children?: ReactNode;
  /** Corner style. Default `circle`. */
  shape?: SquishSwitchShape;
  className?: string;
}

export function SquishSwitch({ children, shape = "circle", className, ...props }: SquishSwitchProps) {
  return (
    <Switch {...props} squish size="lg" shape={shape === "squircle" ? "rectangle" : "pill"} className={className}>
      {children}
    </Switch>
  );
}
