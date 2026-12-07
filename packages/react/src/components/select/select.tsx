// The non-modal popover handling was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look and motion are our own.
import { createContext, useContext, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import {
  Autocomplete,
  Button as AriaButton,
  Group,
  Input,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  SearchField,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
} from "react-aria-components";
import { useFilter } from "react-aria";
import { CheckIcon } from "../../icons/generated/check";
import { SearchIcon } from "../../icons/generated/search";
import type {
  ListBoxItemProps as AriaListBoxItemProps,
  SelectProps as AriaSelectProps,
  SelectValueRenderProps as AriaSelectValueRenderProps,
} from "react-aria-components";
import { ChevronDownSmall } from "../../icons/chevrons";
import { Label } from "../input/label";
import { focusRing } from "../../recipes/focus-ring";
import { FIELD_INPUT, fieldShell } from "../../recipes/field";
import {
  MENU_ITEM,
  MENU_ITEM_ACTIVE,
  MENU_ITEM_CHOSEN,
  MENU_ITEMS_CONTAINER,
  MENU_POPOVER_SURFACE,
  MENU_POPOVER_WIDTH,
} from "../../recipes/menu";
import { cx } from "../../utils/cx";
import { useDismissOnOutsidePress, useTriggerToggle } from "../../utils/use-dismiss-on-outside-press";

/**
 * Select, set as a ledger field like Input:
 *
 *   trigger  the field outline (no shadow), px 10, body-md value text, a 16px
 *            chevron that turns while open; open draws the same pen rule
 *            along the bottom edge that a focused field does
 *   popover  shared menu recipe (recipes/menu.ts)
 *   option   the focused row takes the hover surface; the chosen row carries
 *            a short accent rule in its margin and the strong weight
 *
 * The popover is `isNonModal` (as in BoardUI): React Aria's modal scroll lock
 * sets `overflow: hidden` on <html>, which jumps sticky layouts. Non-modal
 * also turns off outside-press dismissal, so open state is controlled here
 * and dismissal is restored with `useDismissOnOutsidePress`.
 *
 * Item content is free-form (status dots, avatars). Always pass `textValue`
 * so typeahead and the trigger label stay correct.
 */

export type SelectSize = "sm" | "md";

const SelectSizeContext = createContext<SelectSize>("md");

export interface SelectProps<T extends object> extends Omit<AriaSelectProps<T>, "children"> {
  /** Width of the whole control. The menu always uses the shared 266px width. */
  className?: string;
  triggerClassName?: string;
  /** Classes for the open popover (e.g. to constrain its width). */
  popoverClassName?: string;
  /** `md` (default) or `sm` for dense contexts such as compact tables. */
  size?: SelectSize;
  children: ReactNode;
  items?: Iterable<T>;
  /**
   * Put a search field at the top of the list that filters the options as
   * you type (by each option's `textValue`). Worth it past a dozen options.
   */
  isSearchable?: boolean;
  /** Placeholder for the search field. Default "Search". */
  searchPlaceholder?: string;
  /** Visible label above the trigger, wired to it for assistive tech. Without it, pass `aria-label`. */
  label?: ReactNode;
  /** Adds "(optional)" after the label. Required fields carry no mark. */
  isOptional?: boolean;
  /** Custom trigger content. Falls back to the selected item's own content. */
  renderValue?: ReactNode | ((values: AriaSelectValueRenderProps<T>) => ReactNode);
  ref?: Ref<HTMLDivElement>;
}

export function Select<T extends object>({
  className,
  triggerClassName,
  popoverClassName,
  size = "md",
  children,
  items,
  renderValue,
  label,
  isOptional,
  isSearchable = false,
  searchPlaceholder = "Search",
  ref,
  ...props
}: SelectProps<T>) {
  const { contains } = useFilter({ sensitivity: "base" });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  useDismissOnOutsidePress(isOpen, () => setIsOpen(false), [triggerRef, popoverRef]);
  // Pressing the trigger while open closes the popover instead of reopening it.
  const allowOpenChange = useTriggerToggle(isOpen, triggerRef);

  return (
    <AriaSelect
      ref={ref}
      {...props}
      isOpen={isOpen}
      onOpenChange={(open) => allowOpenChange(open) && setIsOpen(open)}
      className={cx("group flex flex-col", label != null && "gap-1", className)}
    >
      {({ isOpen, isInvalid, isRequired }) => (
        <>
          {label != null && <Label isRequired={isRequired} isOptional={isOptional}>{label}</Label>}
          <AriaButton
            ref={triggerRef}
            className={cx(
              "relative flex w-full cursor-pointer items-center justify-between rounded-control-md",
              "bui-control bg-surface text-fg shadow-raised ring ring-inset ring-line-field outline-none",
              "transition-[background-color,box-shadow] duration-(--ds-motion-duration-fast)",
              "data-[hovered]:ring-line-field-hover",
              (isOpen || undefined) && "ring-emphasis ring-focus",
              "data-[focus-visible]:ring-emphasis data-[focus-visible]:ring-focus",
              // Invalid: a danger edge that thickens to 2px on focus or while open, like Input.
              isInvalid && "ring-line-danger data-[hovered]:ring-line-danger data-[focus-visible]:ring-line-danger",
              "data-[disabled]:cursor-not-allowed data-[disabled]:bg-surface-disabled data-[disabled]:text-fg-tertiary data-[disabled]:shadow-none",
              size === "sm" ? "min-h-control-sm gap-2 px-3 text-body-md" : "min-h-control-md gap-2 px-3 text-body-md",
              triggerClassName,
            )}
          >
            <AriaSelectValue
              className={cx("flex min-w-0 items-center truncate", size === "sm" ? "gap-1" : "gap-1.25")}
            >
              {renderValue as never /* React Aria accepts a node or a render prop */}
            </AriaSelectValue>
            <ChevronDownSmall
              className={cx(
                "shrink-0 text-fg-secondary transition-transform duration-(--ds-motion-duration-moderate)",
                size === "sm" ? "size-3.5" : "size-4",
                isOpen && "rotate-180",
              )}
            />
          </AriaButton>
          <AriaPopover
            ref={popoverRef}
            isNonModal
            offset={4}
            className={cx(
              MENU_POPOVER_WIDTH,
              // Never narrower than the field, so the two right edges line up.
              "min-w-(--trigger-width)",
              MENU_POPOVER_SURFACE,
              // Listbox rows already sit 4px apart, so this surface is a touch tighter than a menu's.
              "p-2",
              popoverClassName,
            )}
          >
            {isSearchable ? (
              <Autocomplete filter={contains}>
                <SearchField aria-label={searchPlaceholder} autoFocus className="mb-1.5">
                  <Group className={(state) => fieldShell(state, "sm")}>
                    <SearchIcon aria-hidden className="size-4 shrink-0" />
                    <Input placeholder={searchPlaceholder} className={cx(FIELD_INPUT, "text-body-sm [&::-webkit-search-cancel-button]:hidden")} />
                  </Group>
                </SearchField>
                <AriaListBox
                  items={items}
                  renderEmptyState={() => <p className="px-2 py-3 text-center text-body-sm text-fg-secondary">No matches</p>}
                  className={cx(MENU_ITEMS_CONTAINER, "max-h-60 overflow-auto")}
                >
                  <SelectSizeContext.Provider value={size}>{children}</SelectSizeContext.Provider>
                </AriaListBox>
              </Autocomplete>
            ) : (
              <AriaListBox items={items} className={cx(MENU_ITEMS_CONTAINER, "max-h-60 overflow-auto")}>
                <SelectSizeContext.Provider value={size}>{children}</SelectSizeContext.Provider>
              </AriaListBox>
            )}
          </AriaPopover>
        </>
      )}
    </AriaSelect>
  );
}

export interface SelectItemProps extends Omit<AriaListBoxItemProps, "children"> {
  children?: ReactNode;
}

export function SelectItem({ className, children, ...props }: SelectItemProps) {
  const size = useContext(SelectSizeContext);
  return (
    <AriaListBoxItem
      {...props}
      className={(state) =>
        cx(
          MENU_ITEM,
          size === "sm" && "px-2 py-1.5",
          state.isFocused && MENU_ITEM_ACTIVE,
          // The chosen option: the hover fill and a trailing accent check.
          state.isSelected && MENU_ITEM_CHOSEN,
          state.isDisabled && "cursor-not-allowed text-fg-disabled",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {(state) => (
        <>
          <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
          {state.isSelected && <CheckIcon aria-hidden className="size-4 shrink-0 text-action-tertiary-fg" />}
        </>
      )}
    </AriaListBoxItem>
  );
}
