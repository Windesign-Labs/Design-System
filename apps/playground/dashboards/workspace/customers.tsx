import { useMemo, useState } from "react";
import { Pressable } from "react-aria-components";
import type { Selection, SortDescriptor } from "react-aria-components";
import {
  CopyIcon, EditIcon, MailIcon, MoreVerticalIcon, SearchIcon, TrashIcon,
  Avatar, Button, Card, CardPanel, Chip, Dialog, EmptyState, IconButton, Input, Menu, MenuItem, MenuTrigger, Modal, Pagination, SearchField, Select, SelectItem, SmoothHeight, StatusDot,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSelectionCell, TableSelectionColumn, cx, toast,
} from "@agenticuix/react";
import type { ChipColor, StatusDotColor } from "@agenticuix/react";
import { CUSTOMERS, PRICES, PRODUCTS, PURCHASE, REGIONS } from "./data";
import type { Customer, Delivery, Purchase } from "./data";
import { money, num, swapClass, useSwap } from "./parts";

const DELIVERY_COLOR: Record<Delivery, ChipColor> = { Shipped: "lime", Confirmed: "cyan", "Delivery waiting": "yellow", "Delivery failed": "rose" };
const PURCHASE_DOT: Record<Purchase, StatusDotColor> = { Waiting: "yellow", Processing: "indigo", Completed: "green" };
const SIZE = 10;

/** Change a customer's name, product or region. */
function EditCustomer({ customer, onClose, onSave }: { customer: Customer | null; onClose: () => void; onSave: (id: string, patch: Partial<Customer>) => void }) {
  return (
    <Modal size="md" isOpen={customer !== null} onOpenChange={(open) => !open && onClose()}>
      {customer && <EditForm key={customer.id} customer={customer} onClose={onClose} onSave={onSave} />}
    </Modal>
  );
}

function EditForm({ customer, onClose, onSave }: { customer: Customer; onClose: () => void; onSave: (id: string, patch: Partial<Customer>) => void }) {
  const [name, setName] = useState(customer.name);
  const [product, setProduct] = useState(customer.product);
  const [region, setRegion] = useState(customer.region);
  const clean = name.trim();
  return (
    <Dialog
      title="Edit customer"
      description="Changes stay in this demo; nothing is stored."
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button
            variant="primary"
            isDisabled={!clean}
            onPress={() => {
              const parts = clean.split(/\s+/);
              onSave(customer.id, { name: clean, product, region, initials: `${parts[0]![0] ?? ""}${parts.length > 1 ? parts[parts.length - 1]![0] : ""}`.toUpperCase() });
              onClose();
              toast.success(`${clean} updated`);
            }}
          >
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input label="Customer name" value={name} onChange={setName} isInvalid={!clean} hint={clean ? undefined : "Enter a name."} autoFocus />
        <Select label="Product" selectedKey={product} onSelectionChange={(k) => k && setProduct(String(k))}>
          {PRODUCTS.map((p) => <SelectItem key={p} id={p}>{p}</SelectItem>)}
        </Select>
        <Select label="Region" selectedKey={region} onSelectionChange={(k) => k && setRegion(String(k))}>
          {REGIONS.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
        </Select>
      </div>
    </Dialog>
  );
}

export function Customers({ region, onRegion }: { region: string; onRegion: (region: string) => void }) {
  const [query, setQuery] = useState("");
  const [price, setPrice] = useState("all");
  const [product, setProduct] = useState("all");
  const [sort, setSort] = useState<SortDescriptor>({ column: "day", direction: "descending" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [patches, setPatches] = useState<Record<string, Partial<Customer>>>({});
  const [editing, setEditing] = useState<string | null>(null);

  const rows = useMemo(() => CUSTOMERS.filter((c) => !gone.has(c.id)).map((c) => (patches[c.id] ? { ...c, ...patches[c.id] } : c)), [gone, patches]);
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    const range = PRICES.find((p) => p.id === price);
    const out = rows.filter((c) => (region === "all" || c.region === region) && (product === "all" || c.product === product) && (!range || range.test(c.price)) && (!q || `${c.name} ${c.product} ${c.delivery}`.toLowerCase().includes(q)));
    const key = sort.column as "name" | "day" | "price";
    return out.sort((a, b) => {
      const d = key === "name" ? a.name.localeCompare(b.name) : a[key] - b[key];
      return sort.direction === "descending" ? -d : d;
    });
  }, [rows, query, price, product, region, sort]);
  const pages = Math.max(1, Math.ceil(all.length / SIZE));
  const at = Math.min(page, pages);
  const view = useMemo(() => ({ rows: all.slice((at - 1) * SIZE, at * SIZE), total: all.length, at }), [all, at]);
  const [shown, leaving] = useSwap(view);
  const filtered = query !== "" || price !== "all" || product !== "all" || region !== "all";

  const patch = (id: string, change: Partial<Customer>) => setPatches((p) => ({ ...p, [id]: { ...p[id], ...change } }));
  const remove = (ids: string[]) => {
    setGone((g) => new Set([...g, ...ids]));
    setSelected((s) => new Set([...s].filter((id) => !ids.includes(id))));
    toast.success(`${ids.length === 1 ? "Customer" : `${ids.length} customers`} removed. This is a sample, so nothing was deleted.`);
  };
  const reset = () => { setQuery(""); setPrice("all"); setProduct("all"); onRegion("all"); setPage(1); };
  const change = (set: (v: string) => void) => (k: unknown) => { if (k) { set(String(k)); setPage(1); } };

  return (
    <Card variant="framed">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5">
        <div className="flex min-w-0 flex-col">
          <h2 className="text-body-sm text-fg-secondary">Total results</h2>
          <p className={cx("text-body-md-strong tabular-nums text-fg", swapClass(leaving))}>{num(shown.total)} {shown.total === 1 ? "customer" : "customers"}</p>
        </div>
        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:max-w-full sm:flex-wrap">
          {selected.size > 0 && (
            <span className="col-span-2 flex animate-reveal items-center gap-2">
              <span className="text-body-sm tabular-nums text-fg-secondary">{selected.size} selected</span>
              <Button variant="secondary" size="sm" leadingIcon={TrashIcon} onPress={() => remove([...selected])}>Remove</Button>
            </span>
          )}
          <Select aria-label="Price" size="sm" className="sm:w-36" selectedKey={price} onSelectionChange={change(setPrice)}>
            <SelectItem id="all">All prices</SelectItem>
            {PRICES.map((p) => <SelectItem key={p.id} id={p.id}>{p.label}</SelectItem>)}
          </Select>
          <Select aria-label="Product" size="sm" className="sm:w-40" selectedKey={product} onSelectionChange={change(setProduct)}>
            <SelectItem id="all">All products</SelectItem>
            {PRODUCTS.map((p) => <SelectItem key={p} id={p}>{p}</SelectItem>)}
          </Select>
          <Select aria-label="Region" size="sm" className="sm:w-36" selectedKey={region} onSelectionChange={change(onRegion)}>
            <SelectItem id="all">All regions</SelectItem>
            {REGIONS.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
          </Select>
          <SearchField aria-label="Search customers" placeholder="Search" size="sm" className="sm:w-44" value={query} onChange={(v) => { setQuery(v); setPage(1); }} />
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
                title="No customers match"
                description={filtered ? "Try a wider price range, another product or region, or a shorter search." : "Every customer was removed from this sample."}
                actions={filtered ? <Button variant="secondary" size="sm" onPress={reset}>Clear filters</Button> : undefined}
              />
            </div>
          ) : (
            <Table
              aria-label="Customers"
              className="min-w-220"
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
                <TableHead id="name" label="Customer name" isRowHeader allowsSorting />
                <TableHead id="purchase" label="Purchase" className="w-44" />
                <TableHead id="delivery" label="Status" className="w-40" />
                <TableHead id="day" label="Last updated" allowsSorting className="w-36" />
                <TableHead id="price" label="Price" allowsSorting className="w-28" />
                <TableHead id="actions" label="Actions" className="w-32" />
              </TableHeader>
              <TableBody items={shown.rows}>
                {(c) => (
                  <TableRow id={c.id}>
                    <TableSelectionCell />
                    <TableCell textValue={c.name}>
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Avatar size="xs" initials={c.initials} alt="" />
                        <span className="flex min-w-0 flex-col">
                          <span className="max-w-56 truncate text-body-sm-strong text-fg" title={c.name}>{c.name}</span>
                          <span className="max-w-56 truncate text-caption text-fg-tertiary" title={`${c.product}, ${c.region}`}>{c.product}, {c.region}</span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell textValue={c.purchase}>
                      <Select aria-label={`Purchase for ${c.name}`} size="sm" className="w-36" selectedKey={c.purchase} onSelectionChange={(k) => k && patch(c.id, { purchase: String(k) as Purchase })}>
                        {PURCHASE.map((p) => (
                          <SelectItem key={p} id={p} textValue={p}>
                            <span className="flex items-center gap-2"><StatusDot color={PURCHASE_DOT[p]} aria-hidden />{p}</span>
                          </SelectItem>
                        ))}
                      </Select>
                    </TableCell>
                    <TableCell textValue={c.delivery}><Chip variant="compact" color={DELIVERY_COLOR[c.delivery]}>{c.delivery}</Chip></TableCell>
                    <TableCell><span className="text-body-sm tabular-nums whitespace-nowrap text-fg-secondary">{c.date}</span></TableCell>
                    <TableCell><span className="text-body-sm tabular-nums text-fg" title={money(c.price)}>{money(c.price)}</span></TableCell>
                    <TableCell textValue="Actions">
                      <span className="flex items-center gap-0.5">
                        <IconButton variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove ${c.name}`} tooltip="Remove" onClick={() => remove([c.id])} />
                        <IconButton variant="ghost" size="sm" icon={EditIcon} aria-label={`Edit ${c.name}`} tooltip="Edit" onClick={() => setEditing(c.id)} />
                        <MenuTrigger>
                          <Pressable><IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label={`More for ${c.name}`} /></Pressable>
                          <Menu placement="bottom end" onAction={(k) => toast.info(k === "email" ? `Email to ${c.name} is not part of this demo` : `Copied ${c.id.toUpperCase()}`)}>
                            <MenuItem id="email" icon={MailIcon}>Send an email</MenuItem>
                            <MenuItem id="copy" icon={CopyIcon}>Copy customer ID</MenuItem>
                          </Menu>
                        </MenuTrigger>
                      </span>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line px-4 py-3">
          <span className={cx("text-body-sm tabular-nums text-fg-secondary", swapClass(leaving))}>{shown.total ? `${(shown.at - 1) * SIZE + 1} to ${Math.min(shown.at * SIZE, shown.total)} of ${num(shown.total)}` : "No results"}</span>
          <Pagination aria-label="Pages of customers" className="w-full lg:w-auto lg:gap-4" page={at} totalPages={pages} onChange={setPage} />
        </div>
        </SmoothHeight>
      </CardPanel>
      <EditCustomer customer={editing ? rows.find((r) => r.id === editing) ?? null : null} onClose={() => setEditing(null)} onSave={patch} />
    </Card>
  );
}
