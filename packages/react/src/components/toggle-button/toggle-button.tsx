"use client";

import { createContext, useContext, type ReactNode } from "react";
import { ToggleButton as AriaToggleButton, ToggleButtonGroup as AriaToggleButtonGroup, composeRenderProps } from "react-aria-components";
import type { ToggleButtonGroupProps as AriaToggleButtonGroupProps, ToggleButtonProps as AriaToggleButtonProps } from "react-aria-components";
import type { IconComponent } from "../button/button";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { SelectionHighlight } from "../../motion/hover-highlight";

/**
 * ToggleButton: a button that stays pressed (bold, italic, "pin", "mute").
 * Screen readers hear it as a pressed / not pressed toggle.
 *
 * ToggleButtonGroup joins several into one control. With
 * `selectionMode="single"` it behaves like a segmented choice (text
 * alignment); with `"multiple"`, each toggles on its own (bold, italic,
 * underline). Arrow keys move between the buttons.
 */

export type ToggleButtonSize = "md" | "sm";

export interface ToggleButtonProps extends Omit<AriaToggleButtonProps, "children" | "className"> {
  icon?: IconComponent;
  children?: ReactNode;
  size?: ToggleButtonSize;
  className?: string;
}

/* Heights stay on the control scale: a lone toggle is the control height
   (md 40, sm 36). Inside a group the track adds a 1px border and 4px padding,
   so the buttons take the inset height (md 30, sm 26) and the whole group is
   40 or 36, the same as a Button, a field or a SegmentedControl beside it. */
const SIZE: Record<ToggleButtonSize, { box: string; icon: string; h: string; square: string; hIn: string; squareIn: string }> = {
  md: { box: "gap-1.5 px-2.5 text-body-md-strong", icon: "size-icon-md", h: "h-control-md", square: "w-control-md px-0", hIn: "h-7.5", squareIn: "w-7.5 px-0" },
  sm: { box: "gap-1 px-2 text-body-md-strong", icon: "size-icon-sm", h: "h-control-sm", square: "w-control-sm px-0", hIn: "h-6.5", squareIn: "w-6.5 px-0" },
};

/** Inside a group: `slide` when one shared tile marks the choice, `fill` when each button marks itself. */
const GroupContext = createContext<"slide" | "fill" | null>(null);

/* The selected face is the content switcher's (SegmentedControl) thumb: a
   white tile with the field edge and a raised shadow, never a strong rule. */
const SELECTED_FACE = "data-[selected]:bg-surface data-[selected]:text-fg data-[selected]:shadow-raised data-[selected]:ring data-[selected]:ring-inset data-[selected]:ring-line-field";

export function ToggleButton({ icon: Icon, children, size = "md", className, ...props }: ToggleButtonProps) {
  const s = SIZE[size];
  const iconOnly = Icon && children == null;
  const group = useContext(GroupContext);
  return (
    <AriaToggleButton
      {...props}
      className={composeRenderProps(className, (className) =>
        cx(
          "bui-toggle relative inline-flex shrink-0 cursor-pointer items-center justify-center text-fg-secondary select-none press-motion",
          group ? "rounded-item" : "rounded-control-md",
          group === "slide"
            ? // The shared tile shows the choice; a button only changes its text, so nothing flashes over the tile as it slides.
              "data-[hovered]:text-fg data-[selected]:text-fg"
            : group === "fill"
              ? cx("data-[hovered]:not-data-[selected]:text-fg data-[hovered]:not-data-[selected]:bg-surface/60", SELECTED_FACE)
              : cx(
                  "data-[hovered]:not-data-[selected]:bg-surface-hover data-[hovered]:text-fg data-[pressed]:not-data-[selected]:bg-surface-pressed",
                  SELECTED_FACE,
                ),
          "data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled data-[disabled]:data-[selected]:bg-surface-disabled data-[disabled]:data-[selected]:shadow-none",
          s.box,
          group ? s.hIn : s.h,
          iconOnly && (group ? s.squareIn : s.square),
          focusRing,
          className,
        ),
      )}
    >
      {Icon && <Icon aria-hidden className={cx("shrink-0", s.icon)} />}
      {children}
    </AriaToggleButton>
  );
}

export interface ToggleButtonGroupProps extends Omit<AriaToggleButtonGroupProps, "className"> {
  className?: string;
}

export function ToggleButtonGroup({ className, children, ...props }: ToggleButtonGroupProps) {
  // Laid out like the content switcher: a sunken track. A single choice
  // slides one tile between the buttons; with multiple selection each
  // selected button wears the same tile.
  const slides = props.selectionMode === "single";
  return (
    <AriaToggleButtonGroup
      {...props}
      data-slide={slides || undefined}
      className={cx(
        "bui-toggle-group relative inline-flex gap-0.5 rounded-control-md border border-line bg-sunken p-1",
        "data-[orientation=vertical]:flex-col",
        className,
      )}
    >
      {(renderProps) => (
        <GroupContext.Provider value={slides ? "slide" : "fill"}>
          {slides && <SelectionHighlight className="rounded-item bg-surface shadow-raised ring ring-inset ring-line-field" />}
          {typeof children === "function" ? children(renderProps) : children}
        </GroupContext.Provider>
      )}
    </AriaToggleButtonGroup>
  );
}
