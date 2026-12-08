import "@fontsource-variable/inter";
import "../src/styles.css";
import { EmbedTheme } from "./embed";
import { createContext, StrictMode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Pressable } from "react-aria-components";
import type { Selection, SortDescriptor } from "react-aria-components";
import {
  BellIcon, BriefcaseIcon, BuildingIcon, ClipboardCheckIcon, CloseIcon, DashboardIcon, EditIcon, FileChartIcon, FilterLinesIcon, HistoryIcon,
  LayersIcon, MenuIcon, MoonIcon, MoreHorizontalIcon, PlusIcon, SearchIcon, ServerIcon, SunIcon, TrashIcon, UserCheckIcon, UserMinusIcon, UsersIcon,
  AlertDialog, Avatar, Button, Card, CardPanel, Chip, Dialog, Drawer, EmptyState, IconButton, Input, Link, Menu, MenuItem, MenuTrigger, Pagination,
  ProgressBar, SearchField, SegmentedControl, SegmentedControlItem, Select, SelectItem, SideNavigation, Skeleton, StatusDot, Switch,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSelectionCell, TableSelectionColumn, ThemeProvider, Toaster,
  duration, toast, useTheme,
} from "@agenticuix/react";

/* Cawar, option A (standard corners). Default cobalt accent, the same step in light and dark. */
document.documentElement.dataset.shape = "cawar";
document.documentElement.dataset.radius = "standard";

const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
/* Opacity may still fade under reduced motion, so a swap never blanks and pops. */
const SWAP = "transition-[opacity,filter] duration-(--ds-motion-duration-base) ease-out";

/* A layer that fades out also leaves the pointer and the tab order once it is gone. */
const HIDE = "transition-[opacity,visibility] duration-(--ds-motion-duration-base) ease-out";

const params = new URLSearchParams(location.search);
const SCALE = Math.max(1, Number(params.get("scale")) || 1);
const LONG = params.has("long");
const count = (n: number) => new Intl.NumberFormat("en-US").format(n);

const Loading = createContext(false);

/* ------------------------------------------------------------------ data */
/* Everything here is made up: people, companies, 555 phone numbers and example.com addresses. */

const DEPARTMENTS = ["Finance", "Operations", "Engineering", "People", "Legal", "Sales"] as const;
const DEPT_COLOR = { Finance: "lime", Operations: "orange", Engineering: "blue", People: "rose", Legal: "purple", Sales: "cyan" } as const;
const ROLES = ["Admin", "Approver", "Member", "Viewer"] as const;
const ENTERPRISES = [LONG ? "Alder & Finch International Holdings and Subsidiaries" : "Alder & Finch", "Brightwater Group", "Cinder Labs", "Marlow Freight", "Oakline Foods", "Pinecrest Clinics"];
const APPROVERS = ["Dalia Brandt", "Emeka Castell", "Hana Dvorak", "Mateo Ferro", "Priya Okafor"];
const FIRST = ["Amara", "Bastien", "Chidi", "Dalia", "Emeka", "Farah", "Goran", "Hana", "Idris", "Jun", "Kavya", "Lior", "Mateo", "Nadia", "Oskar", "Priya"];
const LAST = ["Abara", "Brandt", "Castell", "Dvorak", "Ferro", "Halloran", "Okafor", "Lindqvist"];
const AVATAR = ["blue", "lime", "pink", "neutral"] as const;

type Department = (typeof DEPARTMENTS)[number];
type Role = (typeof ROLES)[number];
type User = { id: string; name: string; email: string; phone: string; enterprise: string; department: Department; role: Role; approver: string; active: boolean };

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
const two = (n: number) => String(n).padStart(2, "0");

function makeUser(i: number): User {
  const j = (i * 37) % 128;
  const round = Math.floor(i / 128);
  const first = FIRST[j % 16]!;
  const last = LAST[Math.floor(j / 16)]!;
  const name = LONG && i === 0 ? "Maximiliana Oluwaseun Vandenberg-Castellanos" : `${first} ${last}`;
  const role: Role = i % 11 === 0 ? "Admin" : i % 4 === 1 ? "Approver" : i % 7 === 3 ? "Viewer" : "Member";
  return {
    id: `u${i}`,
    name,
    email: LONG && i === 0 ? "maximiliana.vandenberg-castellanos@example.com" : `${first}.${last}${round ? round + 1 : ""}@example.com`.toLowerCase(),
    phone: `+1 (415) 555-01${two(i % 100)}`,
    enterprise: ENTERPRISES[(i * 5 + 1) % ENTERPRISES.length]!,
    department: DEPARTMENTS[(i * 7 + 3) % DEPARTMENTS.length]!,
    role,
    approver: APPROVERS[(i * 3 + Math.floor(i / 5)) % APPROVERS.length]!,
    active: i % 6 !== 4,
  };
}
const SEED: User[] = Array.from({ length: 128 * SCALE }, (_, i) => makeUser(i));
const SEATS = 150 * SCALE;

/* ---------------------------------------------------------------- pieces */

/* Shows `value` after the old view has faded out, so a swap cross-fades instead of snapping. */
function useSwap<T>(value: T) {
  const [shown, setShown] = useState(value);
  const leaving = !Object.is(value, shown);
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setShown(value), duration.base * 1000);
    return () => window.clearTimeout(t);
  }, [value, leaving]);
  return [shown, leaving] as const;
}
const swapClass = (leaving: boolean) => `${SWAP} ${leaving ? "opacity-0 blur-enter" : "opacity-100 blur-none"}`;

const Logo = () => (
  <div className="flex shrink-0 items-center gap-2.5">
    <span className="grid size-9 place-items-center rounded-control-sm bg-accent-600 text-on-action"><LayersIcon className="size-5" aria-hidden /></span>
    <span className="text-title-sm-strong text-fg">Atrium</span>
  </div>
);

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  /* The new theme spreads from the switch, as a view transition. */
  const pick = (next: "light" | "dark") => {
    const r = ref.current?.getBoundingClientRect();
    setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };
  return (
    <div ref={ref}>
      <SegmentedControl aria-label="Theme" selectedKeys={[resolvedTheme]} onSelectionChange={(k) => { const v = [...k][0]; if (v) pick(v as "light" | "dark"); }}>
        <SegmentedControlItem id="light" aria-label="Light"><SunIcon className="size-4" /></SegmentedControlItem>
        <SegmentedControlItem id="dark" aria-label="Dark"><MoonIcon className="size-4" /></SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

const SECTIONS = [
  { items: [
    { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
    { id: "users", label: "User management", icon: UsersIcon },
    { id: "organization", label: "Organization profile", icon: BuildingIcon },
    { id: "systems", label: "Systems", icon: ServerIcon },
    { id: "outstanding", label: "Outstanding items", icon: ClipboardCheckIcon, badge: 4 },
    { id: "projects", label: "Projects", icon: BriefcaseIcon },
    { id: "approvals", label: "Approvals", icon: FileChartIcon },
  ] },
];

function Nav({ total, onNavigate }: { total: number; onNavigate?: () => void }) {
  const booting = useContext(Loading);
  const cur = "users";
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {booting ? (
        <div className="flex flex-col gap-3 px-2 pt-1" aria-hidden>{Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="h-5 w-4/5 rounded-item" />)}</div>
      ) : (
        <div className="animate-reveal">
          <SideNavigation aria-label="Main" sections={SECTIONS} currentId={cur} onNavigate={(id, e) => { e.preventDefault(); if (id !== "users") toast.info(`${SECTIONS[0]!.items.find((x) => x.id === id)?.label ?? "This page"} is not part of this demo`); onNavigate?.(); }} />
        </div>
      )}
      <div className="mt-auto">
        <Card variant="framed">
          <CardPanel className="flex flex-col gap-2 p-3">
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-body-sm-strong whitespace-nowrap text-fg">Seats in use</span>
              <span className="text-caption text-fg-secondary tabular-nums">{count(total)} of {count(SEATS)}</span>
            </span>
            <ProgressBar aria-label="Seats in use" size="sm" value={booting ? 0 : total} maxValue={SEATS} />
            <span className="text-caption text-fg-secondary">{total < SEATS ? `${count(SEATS - total)} seats left on this plan` : total === SEATS ? "No seats left on this plan" : `${count(total - SEATS)} over this plan`}</span>
          </CardPanel>
        </Card>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- user drawer */

type Draft = Omit<User, "id">;
const BLANK: Draft = { name: "", email: "", phone: "", enterprise: ENTERPRISES[1]!, department: "Finance", role: "Member", approver: APPROVERS[0]!, active: true };

function UserForm({ user, onSave, close }: { user: User | null; onSave: (d: Draft) => void; close: () => void }) {
  const [d, setD] = useState<Draft>(user ?? BLANK);
  const [tried, setTried] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const nameError = !d.name.trim() ? "Enter the person's full name." : "";
  const emailError = !d.email.trim() ? "Enter a work email." : !/^\S+@\S+\.\S+$/.test(d.email.trim()) ? "Use the form name@company.com." : "";
  const body = useRef<HTMLDivElement>(null);
  const submit = () => {
    setTried(true);
    if (nameError || emailError) {
      /* Focus goes to the first field that needs fixing. */
      window.setTimeout(() => body.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid] input")?.focus(), 0);
      return;
    }
    onSave({ ...d, name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim() });
    close();
  };
  const pick = (k: "enterprise" | "department" | "role" | "approver") => (key: unknown) => { if (key != null) set(k, String(key) as never); };
  return (
    <Dialog
      title={user ? "Edit user" : "Add user"}
      description={user ? "Changes apply as soon as you save." : "This demo adds them to the list. No invite email is sent."}
      footer={
        <>
          <Button variant="secondary" onPress={close}>Cancel</Button>
          <Button variant="primary" onPress={submit}>{user ? "Save changes" : "Add user"}</Button>
        </>
      }
    >
      <div ref={body} className="flex flex-col gap-4" onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") submit(); }}>
        <Input label="Full name" isRequired autoFocus value={d.name} onChange={(v) => set("name", v)} isInvalid={tried && !!nameError} hint={tried && nameError ? nameError : undefined} />
        <Input label="Work email" type="email" isRequired placeholder="name@company.com" value={d.email} onChange={(v) => set("email", v)} isInvalid={tried && !!emailError} hint={tried && emailError ? emailError : undefined} />
        <Input label="Phone number" type="tel" placeholder="+1 (415) 555-0100" value={d.phone} onChange={(v) => set("phone", v)} />
        <Select label="Enterprise" selectedKey={d.enterprise} onSelectionChange={pick("enterprise")}>
          {ENTERPRISES.map((e) => <SelectItem key={e} id={e}>{e}</SelectItem>)}
        </Select>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Department" selectedKey={d.department} onSelectionChange={pick("department")}>
            {DEPARTMENTS.map((e) => <SelectItem key={e} id={e}>{e}</SelectItem>)}
          </Select>
          <Select label="Role" selectedKey={d.role} onSelectionChange={pick("role")}>
            {ROLES.map((e) => <SelectItem key={e} id={e}>{e}</SelectItem>)}
          </Select>
        </div>
        <Select label="Approver" selectedKey={d.approver} onSelectionChange={pick("approver")}>
          {APPROVERS.map((e) => <SelectItem key={e} id={e}>{e}</SelectItem>)}
        </Select>
        <Switch isSelected={d.active} onChange={(v) => set("active", v)}>Active, can sign in</Switch>
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------- the table */

type View = { query: string; department: string; status: string; approver: string; role: string; page: number; pageSize: number; sort: SortDescriptor | null };
const START_VIEW: View = { query: "", department: "all", status: "all", approver: "all", role: "all", page: 1, pageSize: 12, sort: null };

function applyView(users: User[], v: View) {
  const q = v.query.trim().toLowerCase();
  const rows = users.filter((u) =>
    (v.department === "all" || u.department === v.department) &&
    (v.status === "all" || (v.status === "active") === u.active) &&
    (v.approver === "all" || u.approver === v.approver) &&
    (v.role === "all" || u.role === v.role) &&
    (!q || `${u.name} ${u.email} ${u.enterprise} ${u.phone}`.toLowerCase().includes(q)),
  );
  if (!v.sort) return rows;
  const key = v.sort.column as "name" | "enterprise" | "department" | "role" | "active";
  const sorted = [...rows].sort((a, b) => (key === "active" ? Number(b.active) - Number(a.active) : String(a[key]).localeCompare(String(b[key]))) || a.name.localeCompare(b.name));
  return v.sort.direction === "descending" ? sorted.reverse() : sorted;
}

const WIDTH = { name: "w-72", enterprise: "w-48", phone: "w-44", department: "w-36", role: "w-28", active: "w-40", actions: "w-14" };

function Users({ users, setUsers }: { users: User[]; setUsers: (fn: (u: User[]) => User[]) => void }) {
  const booting = useContext(Loading);
  const [view, setView] = useState<View>(START_VIEW);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditingRaw] = useState<User | "new" | null>(null);
  /* Old messages close when the form opens, so none sits over its buttons. */
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const setEditing = (v: User | "new" | null) => { if (v) { toast.clear(); setEditingRaw(v); setFormKey((k) => k + 1); setFormOpen(true); } else setFormOpen(false); };
  const card = useRef<HTMLDivElement>(null);
  /* When the selection bar goes away, focus moves to the search field instead of falling to the page. */
  const focusSearch = () => window.setTimeout(() => card.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), 0);
  const [deleting, setDeleting] = useState<User[] | null>(null);
  const [shown, leaving] = useSwap(view);

  /* Filters and search go back to page 1; paging and sorting keep the filters. */
  const filter = (patch: Partial<View>) => { setView((v) => ({ ...v, ...patch, page: 1 })); if (!("pageSize" in patch)) setSelected(new Set()); };
  const filtered = view.department !== "all" || view.status !== "all" || view.approver !== "all" || view.role !== "all";
  const clear = () => filter({ query: "", department: "all", status: "all", approver: "all", role: "all" });

  const all = useMemo(() => applyView(users, shown), [users, shown]);
  const totalPages = Math.max(1, Math.ceil(all.length / shown.pageSize));
  const page = Math.min(shown.page, totalPages);
  const rows = all.slice((page - 1) * shown.pageSize, page * shown.pageSize);
  const from = all.length ? (page - 1) * shown.pageSize + 1 : 0;
  const picked = users.filter((u) => selected.has(u.id));

  const setActive = (ids: string[], active: boolean) => setUsers((list) => list.map((u) => (ids.includes(u.id) ? { ...u, active } : u)));
  const remove = (gone: User[]) => {
    const ids = new Set(gone.map((u) => u.id));
    /* Undo puts back only these people, each where they were, and leaves later changes alone. */
    const place = new Map(users.map((u, i) => [u.id, i]));
    const undo = () => setUsers((list) => [...list, ...gone.filter((g) => !list.some((u) => u.id === g.id))].sort((a, b) => (place.get(a.id) ?? -1) - (place.get(b.id) ?? -1)));
    setUsers((list) => list.filter((u) => !ids.has(u.id)));
    if (gone.length > 1) focusSearch();
    setSelected((s) => new Set([...s].filter((id) => !ids.has(id))));
    toast.success(gone.length === 1 ? `${gone[0]!.name} was deleted` : `${count(gone.length)} users were deleted`, { action: { label: "Undo", onAction: undo }, timeout: 10000 });
  };
  const save = (d: Draft) => {
    if (editing && editing !== "new") {
      const id = editing.id;
      setUsers((list) => list.map((u) => (u.id === id ? { ...d, id } : u)));
      toast.success(`${d.name} was updated`);
    } else {
      setUsers((list) => [{ ...d, id: `n${Date.now()}` }, ...list]);
      /* The new person is on top of the full list, so filters step aside to show them. */
      setView((v) => ({ ...START_VIEW, pageSize: v.pageSize }));
      setSelected(new Set());
      toast.success(`${d.name} was added`);
    }
  };
  const act = (key: string, u: User) => {
    if (key === "edit") setEditing(u);
    else if (key === "delete") setDeleting([u]);
    else toast.info(key === "audit" ? "Audit logs are not part of this demo" : "Reporting is not part of this demo", { description: `In the product this opens for ${u.name}.` });
  };

  const selects = (
    <>
      <Select aria-label="Department" size="sm" className="w-full sm:w-44" selectedKey={view.department} onSelectionChange={(k) => { if (k) filter({ department: String(k) }); }}>
        <SelectItem id="all">All departments</SelectItem>
        {DEPARTMENTS.map((d) => <SelectItem key={d} id={d}>{d}</SelectItem>)}
      </Select>
      <Select aria-label="Status" size="sm" className="w-full sm:w-36" selectedKey={view.status} onSelectionChange={(k) => { if (k) filter({ status: String(k) }); }}>
        <SelectItem id="all">Any status</SelectItem>
        <SelectItem id="active">Active</SelectItem>
        <SelectItem id="inactive">Inactive</SelectItem>
      </Select>
      <Select aria-label="Approver" size="sm" className="w-full sm:w-44" selectedKey={view.approver} onSelectionChange={(k) => { if (k) filter({ approver: String(k) }); }}>
        <SelectItem id="all">Any approver</SelectItem>
        {APPROVERS.map((d) => <SelectItem key={d} id={d}>{d}</SelectItem>)}
      </Select>
      <Select aria-label="Role" size="sm" className="w-full sm:w-36" selectedKey={view.role} onSelectionChange={(k) => { if (k) filter({ role: String(k) }); }}>
        <SelectItem id="all">Any role</SelectItem>
        {ROLES.map((d) => <SelectItem key={d} id={d}>{d}</SelectItem>)}
      </Select>
    </>
  );

  const anyPicked = picked.length > 0;
  const allActive = anyPicked && picked.every((u) => u.active);

  return (
    <>
      <div ref={card} className="contents">
      <Card variant="framed">
        <div className="flex flex-col gap-3 px-2 pt-2 pb-3 sm:px-3">
          <div className="flex flex-wrap items-center gap-3">
            <SearchField aria-label="Search users" placeholder="Search users" className="min-w-0 flex-1 basis-40 sm:max-w-md" value={view.query} onChange={(q) => filter({ query: q })} />
            <Button variant="primary" leadingIcon={PlusIcon} className="ms-auto" onPress={() => setEditing("new")}>Add user</Button>
          </div>
          {/* Filters and the actions for selected rows share one cell, so the table never jumps when rows are picked. */}
          <div className="grid">
            <div inert={anyPicked} className={`col-start-1 row-start-1 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap ${HIDE} ${anyPicked ? "invisible opacity-0" : "visible opacity-100"}`}>
              {selects}
              <Button variant="tertiary" size="sm" leadingIcon={FilterLinesIcon} isDisabled={!filtered && !view.query} onPress={clear} className="col-span-2 justify-self-start">Clear filters</Button>
            </div>
            <div inert={!anyPicked} className={`col-start-1 row-start-1 flex flex-wrap items-center gap-2 self-center ${HIDE} ${anyPicked ? "visible opacity-100" : "invisible opacity-0"}`}>
              <span className="pe-1 ps-1 text-body-sm-strong text-fg tabular-nums">{count(picked.length || 1)} selected</span>
              <Button variant="secondary" size="sm" leadingIcon={allActive ? UserMinusIcon : UserCheckIcon} onPress={() => { setActive(picked.map((u) => u.id), !allActive); toast.success(`${count(picked.length)} ${picked.length === 1 ? "user" : "users"} set to ${allActive ? "inactive" : "active"}`); setSelected(new Set()); focusSearch(); }}>{allActive ? "Set inactive" : "Set active"}</Button>
              <Button variant="secondary" size="sm" leadingIcon={TrashIcon} onPress={() => setDeleting(picked)}>Delete</Button>
              <Button variant="tertiary" size="sm" onPress={() => { setSelected(new Set()); focusSearch(); }}>Clear selection</Button>
            </div>
          </div>
        </div>
        <CardPanel>
          <p role="status" className="sr-only">{booting ? "" : all.length ? `${count(all.length)} users, page ${page} of ${count(totalPages)}` : "No users match"}</p>
          <div className="min-h-180">
            {booting ? (
              <div className="flex flex-col" aria-hidden>
                {Array.from({ length: 13 }, (_, i) => (
                  <div key={i} className="flex h-12 items-center gap-4 border-b border-line px-4">
                    <Skeleton className="size-4 rounded-item" />
                    <Skeleton className="h-4 w-1/5 rounded-item" />
                    <Skeleton className="hidden h-4 w-1/6 rounded-item md:block" />
                    <Skeleton className="hidden h-4 w-1/6 rounded-item lg:block" />
                    <Skeleton className="ms-auto h-4 w-16 rounded-item" />
                  </div>
                ))}
              </div>
            ) : (
              <div className={`animate-reveal ${swapClass(leaving)}`}>
                {all.length === 0 ? (
                  <div className="grid min-h-180 place-items-center p-6">
                    <EmptyState
                      icon={SearchIcon}
                      title="No users match"
                      description={shown.query ? `Nothing found for "${shown.query}" with these filters.` : "No one fits this mix of filters."}
                      headingLevel={2}
                      actions={<Button variant="secondary" size="sm" onPress={clear}>Clear filters</Button>}
                    />
                  </div>
                ) : (
                  <Table
                    aria-label="Users"
                    size="sm"
                    className="min-w-250"
                    selectionMode="multiple"
                    selectionBehavior="toggle"
                    selectedKeys={new Set(rows.filter((r) => selected.has(r.id)).map((r) => r.id))}
                    onSelectionChange={(s: Selection) => { const here = new Set(rows.map((r) => r.id)); const kept = [...selected].filter((id) => !here.has(id)); setSelected(new Set([...kept, ...(s === "all" ? here : [...s].map(String).filter((id) => here.has(id)))])); }}
                    sortDescriptor={view.sort ?? undefined}
                    onSortChange={(sort) => setView((v) => ({ ...v, sort }))}
                  >
                    <TableHeader>
                      <TableSelectionColumn />
                      <TableHead id="name" label="User" isRowHeader allowsSorting className={WIDTH.name} />
                      <TableHead id="enterprise" label="Enterprise" allowsSorting className={WIDTH.enterprise} />
                      <TableHead id="phone" label="Phone number" className={WIDTH.phone} />
                      <TableHead id="department" label="Department" allowsSorting className={WIDTH.department} />
                      <TableHead id="role" label="Role" allowsSorting className={WIDTH.role} />
                      <TableHead id="active" label="Status" allowsSorting className={WIDTH.active} />
                      <TableHead id="actions" label="Actions" hideLabel className={WIDTH.actions} />
                    </TableHeader>
                    <TableBody items={rows}>
                      {(u) => (
                        <TableRow id={u.id}>
                          <TableSelectionCell />
                          <TableCell textValue={u.name} className={WIDTH.name}>
                            <div className="flex max-w-60 min-w-0 items-center gap-3">
                              <span aria-hidden className="shrink-0"><Avatar size="sm" color={AVATAR[u.name.length % AVATAR.length]} initials={initials(u.name)} alt="" /></span>
                              <div className="flex min-w-0 flex-col">
                                <Link variant="standalone" className="truncate text-body-sm-strong" onPress={() => setEditing(u)}><span title={u.name}>{u.name}</span></Link>
                                <span className="truncate text-caption text-fg-secondary" title={u.email}>{u.email}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className={WIDTH.enterprise}><span className="block max-w-40 truncate text-body-sm text-fg" title={u.enterprise}>{u.enterprise}</span></TableCell>
                          <TableCell className={WIDTH.phone}><span className="block truncate text-body-sm text-fg-secondary tabular-nums">{u.phone || "Not given"}</span></TableCell>
                          <TableCell className={WIDTH.department}><Chip variant="compact" color={DEPT_COLOR[u.department]}>{u.department}</Chip></TableCell>
                          <TableCell className={WIDTH.role}><span className="text-body-sm text-fg">{u.role}</span></TableCell>
                          <TableCell className={WIDTH.active}>
                            <div className="flex items-center justify-between gap-3">
                              <span className="flex items-center gap-2 text-body-sm text-fg"><StatusDot color={u.active ? "green" : "gray"} aria-hidden />{u.active ? "Active" : "Inactive"}</span>
                              <Switch size="sm" aria-label={`${u.name} can sign in`} isSelected={u.active} onChange={(v) => setActive([u.id], v)} />
                            </div>
                          </TableCell>
                          <TableCell className={WIDTH.actions}>
                            <MenuTrigger>
                              {/* Pressable lets the menu trigger open from the system icon button, which is a plain button. */}
                              <Pressable><IconButton variant="ghost" size="sm" icon={MoreHorizontalIcon} aria-label={`Actions for ${u.name}`} /></Pressable>
                              <Menu placement="bottom end" onAction={(k) => act(String(k), u)}>
                                <MenuItem id="edit" icon={EditIcon}>Edit user</MenuItem>
                                <MenuItem id="audit" icon={HistoryIcon}>Audit logs</MenuItem>
                                <MenuItem id="report" icon={FileChartIcon}>Reporting</MenuItem>
                                <MenuItem id="delete" icon={TrashIcon} variant="danger">Delete user</MenuItem>
                              </Menu>
                            </MenuTrigger>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </div>
            )}
          </div>
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-3 sm:px-4">
            <div className="flex items-center gap-3">
              <Select aria-label="Rows per page" size="sm" className="w-32" selectedKey={String(view.pageSize)} onSelectionChange={(k) => { if (k) filter({ pageSize: Number(k) }); }}>
                <SelectItem id="12">Show 12</SelectItem>
                <SelectItem id="24">Show 24</SelectItem>
                <SelectItem id="48">Show 48</SelectItem>
              </Select>
              <span className={`text-body-sm text-fg-secondary tabular-nums ${swapClass(leaving)}`}>{booting ? "" : all.length ? `${count(from)} to ${count(Math.min(page * shown.pageSize, all.length))} of ${count(all.length)}` : "No results"}</span>
            </div>
            <Pagination aria-label="Pages of users" className="w-full lg:w-auto lg:gap-4" page={Math.min(view.page, totalPages)} totalPages={totalPages} onChange={(p) => setView((v) => ({ ...v, page: p }))} />
          </div>
        </CardPanel>
      </Card>
      </div>

      <Drawer placement="end" isOpen={formOpen} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        {editing !== null && <UserForm key={formKey} user={editing === "new" ? null : editing} onSave={save} close={() => setEditing(null)} />}
      </Drawer>
      <AlertDialog
        isOpen={deleting !== null}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        variant="danger"
        title={deleting && deleting.length > 1 ? `Delete ${count(deleting.length)} users?` : `Delete ${deleting?.[0]?.name ?? "this user"}?`}
        primaryActionLabel={deleting && deleting.length > 1 ? "Delete users" : "Delete user"}
        onPrimaryAction={() => { if (deleting) remove(deleting); }}
      >
        This takes them off the list. You can undo it from the message that follows.
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ page */

function Page() {
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 900);
    return () => window.clearTimeout(t);
  }, []);
  const [users, setUsers] = useState<User[]>(SEED);
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLDivElement>(null);
  const closeMenu = () => { setMenu(false); menuButton.current?.querySelector<HTMLElement>("button")?.focus(); };
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeMenu(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);
  const active = users.filter((u) => u.active).length;
  return (
    <Loading.Provider value={booting}>
      <div className="flex min-h-screen bg-canvas text-fg">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto border-e border-line bg-surface p-3 lg:flex">
          <div className="px-1 pt-1"><Logo /></div>
          <Nav total={users.length} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          {/* The page header sits on the canvas, as in the reference. It scrolls with the page. */}
          <header className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 pt-4 sm:px-6 lg:pt-6">
            <div ref={menuButton} className="lg:hidden"><IconButton variant="ghost" icon={menu ? CloseIcon : MenuIcon} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu((m) => !m)} /></div>
            <div className="lg:hidden"><Logo /></div>
            <div className="order-last flex min-w-0 basis-full flex-col gap-0.5 lg:order-none lg:basis-auto lg:flex-1">
              <h1 className="truncate text-title-lg-strong text-fg">User management</h1>
              <p className="text-body-sm text-fg-secondary">{booting ? <Skeleton className="h-4 w-56 rounded-item" /> : <span className="animate-reveal">{count(users.length)} people across {ENTERPRISES.length} enterprises, {count(active)} active</span>}</p>
            </div>
            <div className="ms-auto flex shrink-0 items-center gap-2">
              <ThemeSwitch />
              <IconButton variant="secondary" icon={BellIcon} aria-label="Notifications" tooltip="Notifications" className="hidden sm:inline-flex" onClick={() => toast.info("No new notifications")} />
              <div className="flex items-center gap-3 rounded-control-md bg-surface py-2 ps-2 pe-2 ring ring-inset ring-line xl:pe-3">
                <span aria-hidden><Avatar size="sm" color="blue" initials="NO" alt="" /></span>
                <span className="sr-only xl:hidden">Nadia Okafor, workspace admin</span>
                <div className="hidden min-w-0 max-w-40 flex-col xl:flex">
                  <span className="truncate text-body-sm-strong text-fg" title="Nadia Okafor">Nadia Okafor</span>
                  <span className="truncate text-caption text-fg-secondary">Workspace admin</span>
                </div>
              </div>
            </div>
          </header>
          <div id="mobile-nav" inert={!menu} className={`grid transition-[grid-template-rows,opacity] lg:hidden ${MOVE} ${menu ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden"><div className="mx-4 mt-3 flex flex-col gap-3 rounded-panel bg-surface p-3 ring ring-inset ring-line sm:mx-6"><Nav total={users.length} onNavigate={closeMenu} /></div></div>
          </div>
          <main className="flex flex-1 flex-col gap-4 px-4 py-4 sm:px-6 lg:py-6">
            <Users users={users} setUsers={setUsers} />
            <p className="text-caption text-fg-secondary">Sample data for a design demo. The people, companies, phone numbers and email addresses are made up.</p>
          </main>
        </div>
      </div>
      <Toaster position="top-center" />
    </Loading.Provider>
  );
}

const START = params.get("theme") === "dark" || (!params.get("theme") && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme={START} storageKey={null} accentStorageKey={null}>
      <EmbedTheme />
      <Page />
    </ThemeProvider>
  </StrictMode>,
);
