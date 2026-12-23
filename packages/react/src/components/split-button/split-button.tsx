"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { cx } from "../../utils/cx";
import { Button } from "../button/button";
import type { ButtonSize, IconComponent } from "../button/button";
import { StableLabel } from "../button/stable-label";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";

/**
 * SplitButton: one press for the usual action, and a joined chevron for its
 * siblings (Merge / Squash and merge, Send / Schedule send).
 *
 * With `options` the menu chooses what the button does: picking a row changes
 * the label and nothing runs until the button itself is pressed. The button
 * keeps the width of its longest label, so nothing beside it moves.
 *
 * ```tsx
 * <SplitButton
 *   menuLabel="Merge options"
 *   options={[{ id: "merge", label: "Merge" }, { id: "squash", label: "Squash and merge" }]}
 *   onPress={(id) => run(id)}
 * />
 * ```
 *
 * Pass `menu` (a `Menu`) instead when the extra rows are actions that run at once.
 */

export interface SplitButtonOption {
  id: string;
  label: string;
  description?: ReactNode;
  icon?: IconComponent;
  isDisabled?: boolean;
}

interface SplitButtonBaseProps {
  /** Names the chevron: "Merge options". */
  menuLabel: string;
  variant?: "primary" | "secondary" | "danger";
  size?: Extract<ButtonSize, "md" | "sm">;
  isDisabled?: boolean;
  /** Shows a spinner and holds both halves while the action runs. */
  isPending?: boolean;
  className?: string;
}

export type SplitButtonProps = SplitButtonBaseProps &
  (
    | {
        options: SplitButtonOption[];
        selectedKey?: string;
        defaultSelectedKey?: string;
        onSelectionChange?: (id: string) => void;
        /** Runs the chosen option. */
        onPress?: (id: string) => void;
        menu?: undefined;
        children?: undefined;
        leadingIcon?: undefined;
      }
    | {
        /** A `Menu` of further actions. */
        menu: ReactNode;
        children: ReactNode;
        leadingIcon?: IconComponent;
        onPress?: () => void;
        options?: undefined;
      }
  );

// Joined halves keep still when pressed (motion pattern 12): a shrinking half would open a gap at the seam.
const HALF = "scale-none data-[focus-visible]:z-10";

export function SplitButton(props: SplitButtonProps) {
  const { menuLabel, variant = "primary", size = "md", isDisabled, isPending, className } = props;
  const [uncontrolled, setUncontrolled] = useState(props.options ? (props.defaultSelectedKey ?? props.options[0]?.id) : undefined);

  const options = props.options;
  const selected = options ? (props.selectedKey ?? uncontrolled) : undefined;
  const current = options?.find((option) => option.id === selected) ?? options?.[0];

  return (
    <div role="group" className={cx("inline-flex max-w-full items-stretch isolate", className)}>
      <Button
        variant={variant}
        size={size}
        isDisabled={isDisabled}
        isPending={isPending}
        leadingIcon={props.options ? current?.icon : props.leadingIcon}
        onPress={() => (props.options ? current && props.onPress?.(current.id) : props.onPress?.())}
        className={cx(HALF, "min-w-0 rounded-e-none")}
      >
        {options && current ? <StableLabel text={current.label} options={options.map((option) => option.label)} className="justify-items-start" /> : props.children}
      </Button>
      <MenuTrigger>
        <Button
          variant={variant}
          size={size}
          iconOnly
          leadingIcon={ChevronDownIcon}
          aria-label={menuLabel}
          isDisabled={isDisabled || isPending}
          className={cx(HALF, "group/split rounded-s-none", variant === "secondary" ? "-ms-px" : "ms-px")}
        />
        {options ? (
          <Menu
            placement="bottom end"
            aria-label={menuLabel}
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={current ? [current.id] : []}
            disabledKeys={options.filter((option) => option.isDisabled).map((option) => option.id)}
            onSelectionChange={(keys) => {
              if (keys === "all") return;
              const id = [...keys][0];
              if (id === undefined) return;
              setUncontrolled(String(id));
              if (props.options) props.onSelectionChange?.(String(id));
            }}
          >
            {options.map((option) => (
              <MenuItem key={option.id} id={option.id} icon={option.icon} description={option.description} textValue={option.label}>
                {option.label}
              </MenuItem>
            ))}
          </Menu>
        ) : (
          props.menu
        )}
      </MenuTrigger>
    </div>
  );
}
