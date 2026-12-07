"use client";

import { useMemo, useState } from "react";
import type { Selection, SortDescriptor } from "react-aria-components";
import { CloudArrowDownIcon } from "../../icons/generated/cloud-arrow-down";
import { EditIcon } from "../../icons/generated/edit";
import { PlusIcon } from "../../icons/generated/plus";
import { TrashIcon } from "../../icons/generated/trash";
import { Avatar } from "../../components/avatar/avatar";
import { Badge } from "../../components/badges/badge";
import { Chip } from "../../components/badges/chip";
import { Button } from "../../components/button/button";
import { IconButton } from "../../components/buttons/icon-button";
import { Pagination } from "../../components/pagination/pagination";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../components/table/table";
import type { TableCardVariant } from "../../components/table-card/table-card";
import {
  TableCard,
  TableCardFooter,
  TableCardHeader,
  TableHead,
  TableSelectionCell,
  TableSelectionColumn,
} from "../../components/table-card/table-card";
import { cx } from "../../utils/cx";

type Member = {
  id: string;
  name: string;
  handle: string;
  email: string;
  role: string;
  active: boolean;
  teams: string[];
  color: "neutral" | "blue" | "lime" | "pink";
};

const MEMBERS: Member[] = [
  { id: "1", name: "Olivia Rhye", handle: "@olivia", email: "olivia@windesign.io", role: "Product Designer", active: true, teams: ["Design", "Product", "Marketing"], color: "pink" },
  { id: "2", name: "Phoenix Baker", handle: "@phoenix", email: "phoenix@windesign.io", role: "Product Manager", active: true, teams: ["Product", "Engineering"], color: "blue" },
  { id: "3", name: "Lana Steiner", handle: "@lana", email: "lana@windesign.io", role: "Frontend Developer", active: false, teams: ["Engineering", "Design", "Product", "Operations"], color: "lime" },
  { id: "4", name: "Demi Wilkinson", handle: "@demi", email: "demi@windesign.io", role: "Backend Developer", active: true, teams: ["Engineering"], color: "neutral" },
  { id: "5", name: "Candice Wu", handle: "@candice", email: "candice@windesign.io", role: "Fullstack Developer", active: false, teams: ["Engineering", "Operations"], color: "pink" },
  { id: "6", name: "Natali Craig", handle: "@natali", email: "natali@windesign.io", role: "UX Designer", active: true, teams: ["Design", "Marketing"], color: "blue" },
  { id: "7", name: "Drew Cano", handle: "@drew", email: "drew@windesign.io", role: "UX Copywriter", active: true, teams: ["Marketing", "Design", "Product"], color: "lime" },
  { id: "8", name: "Orlando Diggs", handle: "@orlando", email: "orlando@windesign.io", role: "UI Designer", active: false, teams: ["Design"], color: "neutral" },
  { id: "9", name: "Andi Lane", handle: "@andi", email: "andi@windesign.io", role: "Product Manager", active: true, teams: ["Product", "Finance"], color: "pink" },
  { id: "10", name: "Kate Morrison", handle: "@kate", email: "kate@windesign.io", role: "QA Engineer", active: true, teams: ["Engineering", "Product"], color: "blue" },
  { id: "11", name: "Koray Okumus", handle: "@koray", email: "koray@windesign.io", role: "Data Analyst", active: false, teams: ["Finance", "Operations"], color: "lime" },
  { id: "12", name: "Ava Wright", handle: "@ava", email: "ava@windesign.io", role: "Head of Design", active: true, teams: ["Design", "Product", "Marketing", "Operations"], color: "neutral" },
];

const PAGE_SIZE = 6;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cx(
        "bui-chip inline-flex items-center gap-1.5 rounded-chip px-2 py-0.5 text-caption-strong whitespace-nowrap",
        active ? "bg-status-success text-status-success-text" : "bg-sunken text-fg-secondary",
      )}
    >
      <span aria-hidden className={cx("size-1.5 rounded-full", active ? "bg-status-success-solid" : "bg-fg-tertiary")} />
      {active ? "Active" : "Offline"}
    </span>
  );
}

/**
 * Team members table card: title row with a count and actions, a selectable
 * and sortable table with avatars, status and team chips, row actions, and
 * a pagination footer.
 */
export function TableCardExample({ variant, className }: { variant?: TableCardVariant; className?: string }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: "name", direction: "ascending" });
  const [selected, setSelected] = useState<Selection>(new Set(["2"]));
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const key = sort.column as "name" | "role" | "active" | "email";
    const rows = [...MEMBERS].sort((a, b) => String(a[key]).localeCompare(String(b[key])));
    return sort.direction === "descending" ? rows.reverse() : rows;
  }, [sort]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const rows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const count = selected === "all" ? MEMBERS.length : selected.size;
  // Selected rows that are not on this page: say so, or "1 selected" with no tick in sight reads as a bug.
  const hidden = selected === "all" ? MEMBERS.length - rows.length : [...selected].filter((id) => !rows.some((r) => r.id === id)).length;

  return (
    <TableCard variant={variant} className={className}>
      <TableCardHeader
        title="Team members"
        badge={
          <>
            <Badge>{MEMBERS.length} users</Badge>
            <span className="flex items-center gap-1 text-body-sm text-fg-secondary" role="status">
              {count > 0 ? `${count} selected${hidden > 0 ? (hidden === count ? ", on another page" : `, ${hidden} on another page`) : ""}` : ""}
              {count > 0 && (
                <Button variant="tertiary" size="xs" onPress={() => setSelected(new Set())}>
                  Clear
                </Button>
              )}
            </span>
          </>
        }
        description="Manage your team members and their account permissions here."
        actions={
          <>
            <Button variant="secondary" leadingIcon={CloudArrowDownIcon}>
              Export
            </Button>
            <Button leadingIcon={PlusIcon}>Add member</Button>
          </>
        }
      />
      <Table
        aria-label="Team members"
        selectionMode="multiple"
        selectionBehavior="toggle"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        sortDescriptor={sort}
        onSortChange={setSort}
      >
        <TableHeader>
          <TableSelectionColumn />
          <TableHead id="name" label="Name" isRowHeader allowsSorting />
          <TableHead id="active" label="Status" allowsSorting />
          <TableHead id="role" label="Role" tooltip="What this person does on the team." allowsSorting />
          <TableHead id="email" label="Email address" allowsSorting />
          <TableHead id="teams" label="Teams" />
          <TableHead id="actions" label="Actions" hideLabel />
        </TableHeader>
        <TableBody items={rows}>
          {(m) => (
            <TableRow id={m.id}>
              <TableSelectionCell />
              <TableCell textValue={m.name}>
                <div className="flex items-center gap-3">
                  <Avatar size="lg" color={m.color} initials={initials(m.name)} alt="" className="size-10 font-sans text-body-md-strong" />
                  <div className="flex flex-col">
                    <span className="text-body-sm-strong text-fg">{m.name}</span>
                    <span className="text-body-sm text-fg-tertiary">{m.handle}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <StatusBadge active={m.active} />
              </TableCell>
              <TableCell>{m.role}</TableCell>
              <TableCell>{m.email}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  {m.teams.slice(0, 2).map((team) => (
                    <Chip key={team} color="neutral" className="text-caption-strong">
                      {team}
                    </Chip>
                  ))}
                  {m.teams.length > 2 && (
                    <Chip color="soft" className="text-caption-strong">
                      +{m.teams.length - 2}
                    </Chip>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <IconButton icon={TrashIcon} size="sm" aria-label={`Delete ${m.name}`} className="border-transparent shadow-none" />
                  <IconButton variant="ghost" icon={EditIcon} size="sm" aria-label={`Edit ${m.name}`} />
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <TableCardFooter>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} className="w-full" />
      </TableCardFooter>
    </TableCard>
  );
}
