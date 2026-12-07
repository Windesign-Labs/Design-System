"use client";
// Structure follows Untitled UI's table card (MIT); see THIRD_PARTY_NOTICES.md.

import { Children, createContext, isValidElement, useContext } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { ArrowDownIcon } from "../../icons/generated/arrow-down";
import { ChevronsUpDownIcon } from "../../icons/generated/chevrons-up-down";
import { QuestionCircleIcon } from "../../icons/generated/question-circle";
import { Button as AriaButton, Cell, Column, useTableOptions } from "react-aria-components";
import type { CellProps, ColumnProps } from "react-aria-components";
import { Badge } from "../badges/badge";
import { Checkbox } from "../checkbox/checkbox";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import { cx } from "../../utils/cx";

/**
 * Table card: a table in a card with a title row above it and an optional
 * footer (pagination, totals) below it.
 *
 * ```tsx
 * <TableCard>
 *   <TableCardHeader title="Team members" badge="100 users" actions={<Button>Add</Button>} />
 *   <Table aria-label="Team members" selectionMode="multiple" selectionBehavior="toggle">
 *     <TableHeader>
 *       <TableSelectionColumn />
 *       <TableHead id="name" label="Name" isRowHeader allowsSorting />
 *     </TableHeader>
 *     <TableBody>
 *       <TableRow id="1"><TableSelectionCell /><TableCell>Olivia Rhye</TableCell></TableRow>
 *     </TableBody>
 *   </Table>
 *   <TableCardFooter><Pagination … /></TableCardFooter>
 * </TableCard>
 * ```
 *
 * `TableHead` is a `TableColumn` with a label, an optional help tooltip and a
 * sort arrow when the column sorts. `TableSelectionColumn` and
 * `TableSelectionCell` are the checkbox column for `selectionMode="multiple"`.
 */

export type TableCardVariant = "default" | "framed";

const VariantContext = createContext<TableCardVariant>("default");

export interface TableCardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `default`: one white card, the header ruled off above the table.
   * `framed`: a soft-cornered shell with the header in it and the table and
   * footer in an inset panel (the Card `framed` look).
   */
  variant?: TableCardVariant;
  ref?: Ref<HTMLDivElement>;
}

export function TableCard({ variant = "default", className, children, ref, ...props }: TableCardProps) {
  if (variant === "framed") {
    const items = Children.toArray(children);
    const isHeader = (c: unknown) => isValidElement(c) && c.type === TableCardHeader;
    return (
      <VariantContext.Provider value="framed">
        <div
          ref={ref}
          {...props}
          className={cx("bui-table-card bui-card-framed flex flex-col overflow-hidden border border-line bg-muted p-1 shadow-raised", className)}
        >
          {items.filter(isHeader)}
          <div className="bui-card-panel overflow-hidden border border-line bg-surface">{items.filter((c) => !isHeader(c))}</div>
        </div>
      </VariantContext.Provider>
    );
  }
  return (
    <div
      ref={ref}
      {...props}
      className={cx("bui-table-card overflow-hidden rounded-surface border border-line bg-surface shadow-raised", className)}
    >
      {children}
    </div>
  );
}

export interface TableCardHeaderProps {
  title: ReactNode;
  /** Shown beside the title, e.g. a count. A string becomes a neutral badge. */
  badge?: ReactNode;
  description?: ReactNode;
  /** Buttons or a search field, at the end of the row (below the title on narrow screens). */
  actions?: ReactNode;
  className?: string;
}

export function TableCardHeader({ title, badge, description, actions, className }: TableCardHeaderProps) {
  const framed = useContext(VariantContext) === "framed";
  return (
    <div
      className={cx(
        "flex flex-col items-start gap-4 md:flex-row md:items-center",
        framed ? "px-3 pt-2 pb-3 sm:px-4" : "border-b border-line px-4 py-5 sm:px-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-title-sm-strong text-fg">{title}</h2>
          {typeof badge === "string" || typeof badge === "number" ? <Badge>{badge}</Badge> : badge}
        </div>
        {description && <p className="text-body-sm text-fg-tertiary">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export interface TableCardFooterProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function TableCardFooter({ className, ref, ...props }: TableCardFooterProps) {
  return (
    <div
      ref={ref}
      {...props}
      className={cx("flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6", className)}
    />
  );
}

export interface TableHeadProps extends Omit<ColumnProps, "children"> {
  label: string;
  /** Help text in a tooltip on a ? icon after the label. */
  tooltip?: string;
  /** Keep the label for screen readers only, e.g. on an actions column. */
  hideLabel?: boolean;
}

export function TableHead({ label, tooltip, hideLabel = false, className, ...props }: TableHeadProps) {
  return (
    <Column {...props} className={cx("bui-table-head", props.allowsSorting && "cursor-pointer select-none", className as string)}>
      {({ allowsSorting, sortDirection }) => (
        <span className="inline-flex items-center gap-1">
          <span className={cx(hideLabel && "sr-only")}>{label}</span>
          {tooltip && (
            <TooltipTrigger delay={200}>
              <AriaButton aria-label={`About ${label}`} className="relative inline-flex cursor-pointer rounded-full text-icon-tertiary outline-none transition-colors duration-(--ds-motion-duration-base) ease-out before:absolute before:-inset-1 before:content-[''] hover:text-fg motion-reduce:transition-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus">
                <QuestionCircleIcon aria-hidden className="size-4" />
              </AriaButton>
              <Tooltip>{tooltip}</Tooltip>
            </TooltipTrigger>
          )}
          {allowsSorting &&
            (sortDirection ? (
              <ArrowDownIcon aria-hidden className={cx("size-3.5 text-icon-secondary", sortDirection === "ascending" && "rotate-180")} />
            ) : (
              <ChevronsUpDownIcon aria-hidden className="size-3.5 text-icon-tertiary" />
            ))}
        </span>
      )}
    </Column>
  );
}

/** The checkbox column for a table with `selectionMode="multiple"`: a select-all box in the header. */
export function TableSelectionColumn({ className, ...props }: Omit<ColumnProps, "children">) {
  const { selectionMode } = useTableOptions();
  return (
    <Column {...props} className={cx("bui-table-select", className as string)}>
      {selectionMode === "multiple" ? <Checkbox slot="selection" /> : null}
    </Column>
  );
}

/** The checkbox cell that goes first in every row of a selectable table. */
export function TableSelectionCell({ className, ...props }: Omit<CellProps, "children">) {
  return (
    <Cell {...props} className={cx("bui-table-select", className as string)}>
      <Checkbox slot="selection" />
    </Cell>
  );
}
