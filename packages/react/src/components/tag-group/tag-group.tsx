"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import { Button as AriaButton, Tag as AriaTag, TagGroup as AriaTagGroup, TagList, Text } from "react-aria-components";
import type { TagGroupProps as AriaTagGroupProps, TagListProps, TagProps as AriaTagProps } from "react-aria-components";
import { CloseIcon } from "../../icons/generated/close";
import { AnimatedTick } from "../../icons/animated-tick";
import type { IconComponent } from "../button/button";
import { focusRing } from "../../recipes/focus-ring";
import { FIELD_ERROR } from "../../recipes/field";
import { cx } from "../../utils/cx";
import { useChipMotion } from "../../motion/chip-motion";
import { FieldDescription, FieldLabel } from "../form/form";

/**
 * TagGroup: a set of tags that can be removed, selected, or both (applied
 * filters, recipients, skills). Arrow keys move between tags, Delete or
 * Backspace removes the focused one when `onRemove` is set, and with a
 * `selectionMode` Space and Enter toggle them.
 *
 * ```tsx
 * <TagGroup label="Filters" onRemove={(keys) => remove(keys)}>
 *   <Tag id="design">Design</Tag>
 * </TagGroup>
 * ```
 */

export interface TagGroupProps<T extends object> extends Omit<AriaTagGroupProps, "className" | "children">, Pick<TagListProps<T>, "items" | "children" | "renderEmptyState"> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "md" | "sm";
  className?: string;
}

/** Lets each Tag grow in when it's added after the group first showed. */
const ChipEnterContext = createContext<((el: HTMLElement | null) => void) | null>(null);

export function TagGroup<T extends object>({ label, description, errorMessage, size = "md", className, items, children, renderEmptyState, onRemove, ...props }: TagGroupProps<T>) {
  // Tags grow in and shrink away (width included) so the row slides instead
  // of jumping; a removed tag finishes shrinking before onRemove runs.
  const chips = useChipMotion();
  const listRef = useRef<HTMLDivElement>(null);
  return (
    <AriaTagGroup
      {...props}
      onRemove={onRemove && ((keys) => void chips.exit(listRef.current, keys).then(() => onRemove(keys)))}
      data-size={size}
      className={cx("group/tags flex flex-col gap-1.5", className)}
    >
      {label && <FieldLabel>{label}</FieldLabel>}
      <ChipEnterContext.Provider value={chips.enter}>
      <TagList
        ref={listRef}
        items={items}
        renderEmptyState={renderEmptyState ?? (() => <span className="text-body-sm text-fg-tertiary">None</span>)}
        className="flex flex-wrap items-center gap-1.5"
      >
        {children}
      </TagList>
      </ChipEnterContext.Provider>
      {description && <FieldDescription>{description}</FieldDescription>}
      {errorMessage && (
        <Text slot="errorMessage" className={FIELD_ERROR}>
          {errorMessage}
        </Text>
      )}
    </AriaTagGroup>
  );
}

export interface TagProps extends Omit<AriaTagProps, "children" | "className"> {
  children: ReactNode;
  icon?: IconComponent;
  className?: string;
}

export function Tag({ children, icon: Icon, className, textValue, ...props }: TagProps) {
  const enter = useContext(ChipEnterContext);
  return (
    <AriaTag
      {...props}
      ref={enter ?? undefined}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={(state) => cx(
        "group inline-flex max-w-full cursor-default items-center gap-1 rounded-chip border border-line-field bg-surface text-fg",
        "transition-[background-color,border-color,color] duration-(--ds-motion-duration-base)",
        "group-data-[size=md]/tags:h-7 group-data-[size=md]/tags:px-2 group-data-[size=md]/tags:text-body-sm-strong",
        "group-data-[size=sm]/tags:h-6 group-data-[size=sm]/tags:px-1.5 group-data-[size=sm]/tags:text-caption-strong",
        state.selectionMode !== "none" && "cursor-pointer",
        "data-[hovered]:border-line-field-hover data-[hovered]:bg-surface-hover",
        // Selected: the same tile with an accent edge and a tick, so several
        // selected tags stay quiet and the state is not colour-only.
        "data-[selected]:border-accent-600 data-[selected]:bg-surface data-[selected]:text-fg",
        "data-[disabled]:cursor-not-allowed data-[disabled]:border-line data-[disabled]:text-fg-disabled",
        "data-[allows-removing]:pe-0.5",
        focusRing,
        className,
      )}
    >
      {({ allowsRemoving, isSelected, selectionMode }) => (
        <>
          {/* The tick's slot opens smoothly, so the row never jumps; the tick
              then draws in. Closed, the negative margin cancels the gap. */}
          {selectionMode !== "none" && (
            <span
              aria-hidden
              className={cx(
                "flex shrink-0 items-center overflow-hidden text-fg-accent",
                "transition-[width,margin] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none",
                isSelected ? "w-3.5" : "-me-1 w-0",
              )}
            >
              {isSelected && <AnimatedTick className="size-3.5" delay={80} />}
            </span>
          )}
          {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
          <span className="truncate">{children}</span>
          {allowsRemoving && (
            <AriaButton
              slot="remove"
              className={cx(
                // Remove: 20px visible, 24px hit area; same as MultiSelect's.
                "relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-control-xs text-icon-secondary before:absolute before:start-1/2 before:top-1/2 before:size-6 before:-translate-1/2 rtl:before:translate-x-1/2",
                "press-icon data-[hovered]:bg-muted data-[hovered]:text-fg",
              )}
            >
              <CloseIcon aria-hidden className="size-3.5" />
            </AriaButton>
          )}
        </>
      )}
    </AriaTag>
  );
}
