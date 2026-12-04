"use client";
// The collection re-export approach was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.

import type { Ref } from "react";
import {
  Cell,
  Column,
  Row,
  Table as AriaTable,
  TableBody,
  TableHeader,
} from "react-aria-components";
import type { TableProps as AriaTableProps } from "react-aria-components";
import { cx } from "../../utils/cx";

/**
 * Table primitive — built on react-aria-components `Table` for semantic markup,
 * keyboard navigation, row selection and sortable columns.
 *
 * React Aria's `Column`, `Row`, `Cell`, `TableHeader` and `TableBody` are
 * *collection* components: React Aria introspects them at build time, so they
 * can't be wrapped in custom components without losing that behaviour. We
 * therefore re-export them as-is and style them through scoped CSS keyed on
 * `.bui-table` (see styles/src/utilities.css): a printed-ledger look with
 * mono header labels, an ink rule under the header and tabular figures. Only
 * the root `<Table>` is wrapped — to add the scroll container and the size
 * flag.
 *
 * Sizes: `md` (h-16 rows) and `sm` (h-12 rows), set once via `data-size`.
 *
 * Pair with @tanstack/react-table when you need sorting / filtering /
 * pagination logic (see the advanced Data Table example).
 */

export type TableSize = "sm" | "md";

export interface TableProps extends Omit<AriaTableProps, "className"> {
  size?: TableSize;
  className?: string;
  /** Class for the scroll container that wraps the table. */
  containerClassName?: string;
  /**
   * Keep the header row in view while the body scrolls. Give the container a
   * height (`containerClassName="max-h-96"`) so the table scrolls inside it.
   */
  stickyHeader?: boolean;
  /** Let cell text wrap, for tables of prose (docs, plan comparisons). Cells stay on one line by default. */
  wrap?: boolean;
  ref?: Ref<HTMLTableElement>;
}

export function Table({ size = "md", className, containerClassName, stickyHeader = false, wrap = false, ref, ...props }: TableProps) {
  return (
    // relative: the hidden inputs of selection checkboxes are absolutely positioned; without a
    // positioned frame they escape the horizontal scroll and widen the whole page.
    <div className={cx("bui-table-frame scrollbar-thin relative w-full overflow-x-auto", stickyHeader && "overflow-y-auto", containerClassName)}>
      <AriaTable
        ref={ref}
        {...props}
        className={cx("bui-table", size === "sm" && "bui-table-sm", stickyHeader && "bui-table-sticky", wrap && "bui-table-wrap", className)}
      />
    </div>
  );
}

export {
  TableHeader,
  Column as TableColumn,
  TableBody,
  Row as TableRow,
  Cell as TableCell,
};
