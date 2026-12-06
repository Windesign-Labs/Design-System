// The shared-recipe split was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.

/**
 * Shared visual recipe for menu surfaces: Select, Dropdown, Menu, ComboBox
 * and the other popover lists keep their own React Aria semantics but import
 * their panel, motion and row styles from here, so they can't drift apart.
 *
 * The panel lifts off the page (the overlay shadow) and slides a few pixels
 * out from its trigger's side as it fades in. Rows nest inside the panel's
 * corner (Untitled UI: 8px panel, 6px rows in a 6px inset);
 * the row under the pointer or keyboard takes the hover surface, and the
 * chosen row carries a short accent rule in its margin.
 */
export const MENU_POPOVER_SURFACE = [
  "max-w-[calc(100vw-32px)] overflow-y-auto",
  "rounded-overlay border glass-panel px-1.5 py-1 shadow-overlay",
  "transition-[opacity,translate] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
  "data-[entering]:opacity-0 data-[exiting]:opacity-0",
  "data-[placement=bottom]:data-[entering]:-translate-y-1 data-[placement=top]:data-[entering]:translate-y-1",
  "data-[placement=left]:data-[entering]:translate-x-1 data-[placement=right]:data-[entering]:-translate-x-1",
  "data-[placement=bottom]:origin-top-left rtl:data-[placement=bottom]:origin-top-right",
  "data-[placement=top]:origin-bottom-left rtl:data-[placement=top]:origin-bottom-right",
  "data-[placement=left]:origin-right data-[placement=right]:origin-left",
].join(" ");

/** 266px, shared by every menu surface. */
export const MENU_POPOVER_WIDTH = "w-66.5";

export const MENU_ITEMS_CONTAINER = "flex w-full flex-col gap-0.5 outline-none";

export const MENU_ITEM = [
  "relative flex min-h-control-sm w-full cursor-pointer items-center gap-2 rounded-item px-2.5 py-2 text-start",
  "text-body-md-strong text-fg outline-none transition-[background-color,color] duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none",
  "data-[focus-visible]:ring-emphasis data-[focus-visible]:ring-inset data-[focus-visible]:ring-focus",
].join(" ");

/**
 * The row under the pointer or keyboard: a light wash of the text colour, so
 * it shows on the glass panel in light and dark alike (a fixed grey can match
 * the panel and vanish). It fades in and out with MENU_ITEM's transition.
 */
export const MENU_ITEM_ACTIVE = "bg-fg/5";
export const MENU_ITEM_PRESSED = "bg-fg/8";

/** The chosen row: the hover fill plus a trailing accent check (Untitled UI). */
export const MENU_ITEM_CHOSEN = "bui-menu-chosen bg-fg/5";

/** A group heading inside a menu panel, set like a running head. */
export const MENU_GROUP_LABEL = "px-2 pt-2 pb-1 font-mono text-eyebrow uppercase text-fg-secondary";

/** For rows that track hover and keyboard focus with CSS rather than render state. */
export const MENU_ITEM_INTERACTIVE = "hover:bg-fg/5 focus-visible:bg-fg/5 active:bg-fg/8";
