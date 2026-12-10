import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { SortDescriptor } from "react-aria-components";
import { SearchIcon, Button, Card, CardPanel, EmptyState, Pagination, SearchField, Select, SelectItem, SmoothHeight, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, cx, toast } from "@agenticuix/react";
import { num, swapClass, useSwap } from "./parts";

/* One table card for every list in the workspace: filters, search, sorting, paging, and rows that can change. */

export type ListFilter<T> = { id: string; label: string; all: string; options: readonly string[]; pick: (row: T) => string; width?: string };
export type ListApi<T> = { patch: (id: string, change: Partial<T>) => void; remove: (id: string) => void };
export type ListColumn<T> = {
  id: string;
  label: string;
  width?: string;
  rowHeader?: boolean;
  /** Makes the column sortable. */
  sort?: (a: T, b: T) => number;
  text?: (row: T) => string;
  cell: (row: T, api: ListApi<T>) => ReactNode;
};

export function Listing<T extends { id: string }>({
  title,
  label,
  noun,
  rows: source,
  columns,
  filters = [],
  search,
  defaultSort,
  size = 10,
  tableClassName = "min-w-200",
  tools,
}: {
  title: string;
  /** The table's name for screen readers. */
  label: string;
  /** Singular and plural, for the count. */
  noun: [string, string];
  rows: T[];
  columns: ListColumn<T>[];
  filters?: ListFilter<T>[];
  search?: (row: T) => string;
  defaultSort?: SortDescriptor;
  size?: number;
  tableClassName?: string;
  /** Extra buttons beside the filters. */
  tools?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<SortDescriptor | undefined>(defaultSort);
  const [page, setPage] = useState(1);
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [patches, setPatches] = useState<Record<string, Partial<T>>>({});

  const rows = useMemo(() => source.filter((r) => !gone.has(r.id)).map((r) => (patches[r.id] ? { ...r, ...patches[r.id] } : r)), [source, gone, patches]);
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter((r) => filters.every((f) => !picked[f.id] || picked[f.id] === "all" || f.pick(r) === picked[f.id]) && (!q || !search || search(r).toLowerCase().includes(q)));
    const by = sort && columns.find((c) => c.id === sort.column)?.sort;
    if (by) out.sort((a, b) => (sort!.direction === "descending" ? -by(a, b) : by(a, b)));
    return out;
  }, [rows, query, picked, sort, filters, columns, search]);
  const pages = Math.max(1, Math.ceil(all.length / size));
  const at = Math.min(page, pages);
  const view = useMemo(() => ({ rows: all.slice((at - 1) * size, at * size), total: all.length, at }), [all, at, size]);
  const [shown, leaving] = useSwap(view);
  const filtered = query !== "" || filters.some((f) => picked[f.id] && picked[f.id] !== "all");
  const reset = () => { setQuery(""); setPicked({}); setPage(1); };
  const api: ListApi<T> = {
    patch: (id, change) => setPatches((p) => ({ ...p, [id]: { ...p[id], ...change } })),
    remove: (id) => {
      setGone((g) => new Set([...g, id]));
      toast.success(`${noun[0][0]!.toUpperCase()}${noun[0].slice(1)} removed. This is a sample, so nothing was deleted.`);
    },
  };

  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5">
        <div className="flex min-w-0 flex-col">
          <h2 className="text-body-sm text-fg-secondary">{title}</h2>
          <p className={cx("text-body-md-strong tabular-nums text-fg", swapClass(leaving))}>{num(shown.total)} {shown.total === 1 ? noun[0] : noun[1]}</p>
        </div>
        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:max-w-full sm:flex-wrap">
          {filters.map((f) => (
            <Select key={f.id} aria-label={f.label} size="sm" className={f.width ?? "sm:w-40"} selectedKey={picked[f.id] ?? "all"} onSelectionChange={(k) => { if (k) { setPicked((p) => ({ ...p, [f.id]: String(k) })); setPage(1); } }}>
              <SelectItem id="all">{f.all}</SelectItem>
              {f.options.map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}
            </Select>
          ))}
          {search && <SearchField aria-label={`Search ${noun[1]}`} placeholder="Search" size="sm" className="sm:w-44" value={query} onChange={(v) => { setQuery(v); setPage(1); }} />}
          {tools}
        </div>
      </div>
      <CardPanel>
        {/* Rows come and go with a filter, a search or a page: the panel eases to its new height. */}
        <SmoothHeight innerClassName="flex flex-col">
        <div className={swapClass(leaving)}>
          {shown.rows.length === 0 ? (
            <div className="flex min-h-72 items-center justify-center px-4 py-8">
              <EmptyState
                icon={SearchIcon}
                headingLevel={3}
                title={`No ${noun[1]} match`}
                description={filtered ? "Try other filters or a shorter search." : `Every ${noun[0]} was removed from this sample.`}
                actions={filtered ? <Button variant="secondary" size="sm" onPress={reset}>Clear filters</Button> : undefined}
              />
            </div>
          ) : (
            <Table aria-label={label} className={tableClassName} containerClassName="rounded-none border-0" sortDescriptor={sort} onSortChange={(next) => { setSort(next); setPage(1); }}>
              <TableHeader>
                {columns.map((c) => <TableHead key={c.id} id={c.id} label={c.label} isRowHeader={c.rowHeader} allowsSorting={!!c.sort} className={c.width} />)}
              </TableHeader>
              <TableBody items={shown.rows}>
                {(row) => (
                  <TableRow id={row.id}>
                    {columns.map((c) => <TableCell key={c.id} textValue={c.text?.(row) ?? c.label}>{c.cell(row, api)}</TableCell>)}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
        {pages > 1 || shown.total === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line px-4 py-3">
            <span className={cx("text-body-sm tabular-nums text-fg-secondary", swapClass(leaving))}>{shown.total ? `${(shown.at - 1) * size + 1} to ${Math.min(shown.at * size, shown.total)} of ${num(shown.total)}` : "No results"}</span>
            <Pagination aria-label={`Pages of ${noun[1]}`} className="w-full lg:w-auto lg:gap-4" page={at} totalPages={pages} onChange={setPage} />
          </div>
        ) : null}
        </SmoothHeight>
      </CardPanel>
    </Card>
  );
}

/** One line over a quieter one, for the first cell of a row. */
export function TwoLine({ title, note, lead }: { title: string; note?: string; lead?: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {lead}
      <span className="flex min-w-0 flex-col">
        <span className="max-w-64 truncate text-body-sm-strong text-fg" title={title}>{title}</span>
        {note && <span className="max-w-64 truncate text-caption text-fg-tertiary" title={note}>{note}</span>}
      </span>
    </span>
  );
}
export const CELL = "text-body-sm tabular-nums whitespace-nowrap text-fg-secondary";
