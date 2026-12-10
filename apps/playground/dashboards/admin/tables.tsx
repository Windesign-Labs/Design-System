import { useMemo, useState } from "react";
import { Pressable } from "react-aria-components";
import type { Selection, SortDescriptor } from "react-aria-components";
import {
  DownloadIcon, EditIcon, MoreHorizontalIcon, ReceiptIcon, SearchIcon, TrashIcon,
  Avatar, AvatarGroup, Button, Card, CardPanel, Chip, EmptyState, IconButton, Menu, MenuItem, MenuTrigger, Pagination, SearchField, Select, SelectItem, SmoothHeight, StatusDot,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSelectionCell, TableSelectionColumn, cx, toast,
} from "@agenticuix/react";
import type { ChipColor } from "@agenticuix/react";
import { Columns, Group, money, swapClass, useSwap } from "./parts";

/* ---------------------------------------------------------------- orders */

type Status = "Paid" | "Pending" | "Shipped" | "Refunded";
const STATUS_COLOR: Record<Status, ChipColor> = { Paid: "lime", Pending: "yellow", Shipped: "blue", Refunded: "rose" };
const CUSTOMERS = ["Aarav Mehta", "Lena Okafor", "Tomas Vidal", "Noor Haddad", "Ishaan Rao", "Clara Jensen", "Kofi Mensah", "Yuki Tanaka", "Sofia Marin", "Dev Kapoor", "Maya Lindqvist", "Omar Farouk"];
const ITEMS = ["Linen throw, sand", "Oak serving board", "Ceramic pour-over set", "Wool socks, 3 pairs", "Desk lamp, brass", "Canvas tote", "Enamel mug, pair"];
const STATUSES: Status[] = ["Paid", "Shipped", "Pending", "Paid", "Refunded", "Paid", "Shipped"];

type Order = { id: string; number: number; customer: string; item: string; date: string; day: number; total: number; status: Status };
const ORDERS: Order[] = Array.from({ length: 128 }, (_, i) => {
  const day = 10 - Math.floor(i / 6);
  const date = new Date(2026, 11, day);
  return {
    id: `o${4821 - i}`,
    number: 4821 - i,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length]!,
    item: ITEMS[(i * 3) % ITEMS.length]!,
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    day: date.getTime(),
    total: 18 + ((i * 37) % 23) * 9.5 + (i % 4) * 0.25,
    status: STATUSES[(i * 2 + (i % 3)) % STATUSES.length]!,
  };
});
const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2);
const SIZE = 8;

function Orders() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortDescriptor>({ column: "number", direction: "descending" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [gone, setGone] = useState<Set<string>>(new Set());

  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = ORDERS.filter((o) => !gone.has(o.id) && (status === "all" || o.status === status) && (!q || `${o.number} ${o.customer} ${o.item}`.toLowerCase().includes(q)));
    const key = sort.column as "number" | "customer" | "day" | "total";
    return rows.sort((a, b) => {
      const d = typeof a[key] === "string" ? String(a[key]).localeCompare(String(b[key])) : Number(a[key]) - Number(b[key]);
      return sort.direction === "descending" ? -d : d;
    });
  }, [query, status, sort, gone]);
  const pages = Math.max(1, Math.ceil(all.length / SIZE));
  const view = useMemo(() => ({ rows: all.slice((Math.min(page, pages) - 1) * SIZE, Math.min(page, pages) * SIZE), total: all.length, at: Math.min(page, pages) }), [all, page, pages]);
  const [shown, leaving] = useSwap(view);
  const from = shown.total ? (shown.at - 1) * SIZE + 1 : 0;

  const remove = (ids: string[]) => {
    setGone((g) => new Set([...g, ...ids]));
    setSelected((s) => new Set([...s].filter((id) => !ids.includes(id))));
    toast.success(`${ids.length === 1 ? "Order" : `${ids.length} orders`} removed. This is a sample, so nothing was deleted.`);
  };

  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2">
        <div className="flex min-w-0 flex-col">
          <h2 className="text-body-md-strong text-fg">Orders</h2>
          <p className="text-body-sm text-fg-secondary">Search, filter, sort and select. Everything here works.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selected.size > 0 && (
            <span className="flex animate-reveal items-center gap-2">
              <span className="text-body-sm tabular-nums text-fg-secondary">{selected.size} selected</span>
              <Button variant="secondary" size="sm" leadingIcon={TrashIcon} onPress={() => remove([...selected])}>Remove</Button>
            </span>
          )}
          <SearchField aria-label="Search orders" placeholder="Search orders" size="sm" className="w-full sm:w-56" value={query} onChange={(v) => { setQuery(v); setPage(1); }} />
          <Select aria-label="Status" size="sm" className="w-36" selectedKey={status} onSelectionChange={(k) => { if (k) { setStatus(String(k)); setPage(1); } }}>
            <SelectItem id="all">All statuses</SelectItem>
            {(Object.keys(STATUS_COLOR) as Status[]).map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
          </Select>
          <Button variant="secondary" size="sm" leadingIcon={DownloadIcon} onPress={() => toast.info("Export is not part of this demo")}>Export</Button>
        </div>
      </div>
      <CardPanel>
        <SmoothHeight innerClassName="flex flex-col">
        <div className={cx("min-h-96", swapClass(leaving))}>
          {shown.rows.length === 0 ? (
            <div className="flex min-h-96 items-center justify-center">
              <EmptyState
                icon={SearchIcon}
                headingLevel={3}
                title="No orders match"
                description={query ? `Nothing found for "${query}" with this status.` : "No orders have this status."}
                actions={<Button variant="secondary" size="sm" onPress={() => { setQuery(""); setStatus("all"); }}>Clear filters</Button>}
              />
            </div>
          ) : (
            <Table
              aria-label="Orders"
              className="min-w-180"
              containerClassName="rounded-none border-0"
              selectionMode="multiple"
              selectionBehavior="toggle"
              selectedKeys={new Set(shown.rows.filter((r) => selected.has(r.id)).map((r) => r.id))}
              onSelectionChange={(s: Selection) => {
                const here = new Set(shown.rows.map((r) => r.id));
                const kept = [...selected].filter((id) => !here.has(id));
                setSelected(new Set([...kept, ...(s === "all" ? here : [...s].map(String))]));
              }}
              sortDescriptor={sort}
              onSortChange={(next) => { setSort(next); setPage(1); }}
            >
              <TableHeader>
                <TableSelectionColumn />
                <TableHead id="number" label="Order" isRowHeader allowsSorting className="w-28" />
                <TableHead id="customer" label="Customer" allowsSorting />
                <TableHead id="item" label="Item" />
                <TableHead id="day" label="Date" allowsSorting className="w-28" />
                <TableHead id="total" label="Total" allowsSorting className="w-28" />
                <TableHead id="status" label="Status" className="w-32" />
                <TableHead id="actions" label="Actions" hideLabel className="w-14" />
              </TableHeader>
              <TableBody items={shown.rows}>
                {(o) => (
                  <TableRow id={o.id}>
                    <TableSelectionCell />
                    <TableCell textValue={String(o.number)}><span className="text-body-sm-strong tabular-nums text-fg">#{o.number}</span></TableCell>
                    <TableCell textValue={o.customer}>
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Avatar size="xs" initials={initials(o.customer)} alt="" />
                        <span className="truncate text-body-sm text-fg" title={o.customer}>{o.customer}</span>
                      </span>
                    </TableCell>
                    <TableCell><span className="block max-w-56 truncate text-body-sm text-fg-secondary" title={o.item}>{o.item}</span></TableCell>
                    <TableCell><span className="text-body-sm tabular-nums text-fg-secondary">{o.date}</span></TableCell>
                    <TableCell><span className="text-body-sm tabular-nums text-fg">{money(o.total, true)}</span></TableCell>
                    <TableCell><Chip variant="compact" color={STATUS_COLOR[o.status]}>{o.status}</Chip></TableCell>
                    <TableCell>
                      <MenuTrigger>
                        <Pressable><IconButton variant="ghost" size="sm" icon={MoreHorizontalIcon} aria-label={`Actions for order ${o.number}`} /></Pressable>
                        <Menu placement="bottom end" onAction={(k) => (k === "remove" ? remove([o.id]) : toast.info(`${k === "edit" ? "Editing" : "Receipt for"} order ${o.number} is not part of this demo`))}>
                          <MenuItem id="edit" icon={EditIcon}>Edit order</MenuItem>
                          <MenuItem id="receipt" icon={ReceiptIcon}>View receipt</MenuItem>
                          <MenuItem id="remove" icon={TrashIcon} variant="danger">Remove</MenuItem>
                        </Menu>
                      </MenuTrigger>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line px-4 py-3">
          <span className={cx("text-body-sm tabular-nums text-fg-secondary", swapClass(leaving))}>{shown.total ? `${from} to ${Math.min(shown.at * SIZE, shown.total)} of ${shown.total}` : "No results"}</span>
          <Pagination aria-label="Pages of orders" className="w-full lg:w-auto lg:gap-4" page={Math.min(page, pages)} totalPages={pages} onChange={setPage} />
        </div>
        </SmoothHeight>
      </CardPanel>
    </Card>
  );
}

/* --------------------------------------------------------------- simpler */

const PROJECTS = [
  { id: "p1", name: "Spring catalogue", client: "Halcyon Market", team: ["IR", "LO", "TV"], state: "On track", dot: "green" as const },
  { id: "p2", name: "Checkout refresh", client: "Tidal Coffee", team: ["NH", "CJ"], state: "At risk", dot: "yellow" as const },
  { id: "p3", name: "Warehouse labels", client: "Vega Outfitters", team: ["KM", "YT", "SM", "DK"], state: "On track", dot: "green" as const },
  { id: "p4", name: "Loyalty emails", client: "Nimbus Studio", team: ["ML"], state: "Paused", dot: "gray" as const },
];

function Projects({ size }: { size?: "sm" }) {
  return (
    <Table aria-label={size ? "Projects, compact" : "Projects"} size={size} className="min-w-120" containerClassName="rounded-none border-0">
      <TableHeader>
        <TableHead id="name" label="Project" isRowHeader />
        <TableHead id="client" label="Client" />
        <TableHead id="team" label="Team" />
        <TableHead id="state" label="Status" />
      </TableHeader>
      <TableBody items={PROJECTS}>
        {(p) => (
          <TableRow id={p.id}>
            <TableCell textValue={p.name}><span className="text-body-sm-strong text-fg">{p.name}</span></TableCell>
            <TableCell><span className="text-body-sm text-fg-secondary">{p.client}</span></TableCell>
            <TableCell textValue={`${p.team.length} people`}>
              <AvatarGroup aria-label={`Team of ${p.name}`} size="xs" max={3}>
                {p.team.map((t) => <Avatar key={t} initials={t} aria-label={t} />)}
              </AvatarGroup>
            </TableCell>
            <TableCell textValue={p.state}><span className="flex items-center gap-2 text-body-sm text-fg"><StatusDot color={p.dot} aria-hidden />{p.state}</span></TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

const STOCK = Array.from({ length: 14 }, (_, i) => ({ id: `s${i}`, item: ITEMS[i % ITEMS.length]!, sku: `FG-${1040 + i * 7}`, left: (i * 13) % 41 }));

export function TablesPage() {
  return (
    <div className="flex flex-col gap-4">
      <Orders />
      <Columns>
        <Group title="Basic" description="Rows, a header, and nothing to press." panelClassName="overflow-hidden"><Projects /></Group>
        <Group title="Compact" description="Tighter rows for dense lists." panelClassName="overflow-hidden"><Projects size="sm" /></Group>
      </Columns>
      <Columns>
        <Group title="Fixed header" description="The header stays while the rows scroll.">
          <Table aria-label="Stock" size="sm" stickyHeader containerClassName="max-h-64 rounded-none border-0">
            <TableHeader>
              <TableHead id="item" label="Item" isRowHeader />
              <TableHead id="sku" label="Code" />
              <TableHead id="left" label="In stock" />
            </TableHeader>
            <TableBody items={STOCK}>
              {(s) => (
                <TableRow id={s.id}>
                  <TableCell textValue={s.item}><span className="text-body-sm text-fg">{s.item}</span></TableCell>
                  <TableCell><span className="font-mono text-caption text-fg-secondary">{s.sku}</span></TableCell>
                  <TableCell textValue={String(s.left)}><span className={cx("text-body-sm tabular-nums", s.left < 8 ? "text-status-danger-text" : "text-fg")}>{s.left}{s.left < 8 ? ", low" : ""}</span></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Group>
        <Group title="Long text wraps" description="Cells can wrap in place of cutting the text.">
          <Table aria-label="Notes" wrap containerClassName="rounded-none border-0">
            <TableHeader>
              <TableHead id="who" label="From" isRowHeader className="w-32" />
              <TableHead id="note" label="Note" />
            </TableHeader>
            <TableBody>
              <TableRow id="n1">
                <TableCell><span className="text-body-sm-strong text-fg">Noor Haddad</span></TableCell>
                <TableCell><span className="text-body-sm text-fg-secondary">The lamp arrived a day early and the packing was careful. Could the next order come without the paper invoice?</span></TableCell>
              </TableRow>
              <TableRow id="n2">
                <TableCell><span className="text-body-sm-strong text-fg">Kofi Mensah</span></TableCell>
                <TableCell><span className="text-body-sm text-fg-secondary">One mug of the pair was chipped. A photo is attached, and a replacement would be welcome.</span></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Group>
      </Columns>
    </div>
  );
}
